from __future__ import annotations

import time
from types import SimpleNamespace

from fastapi.testclient import TestClient

from app.config import Settings
from app.main import app
from app.s2s import ServiceGuard, sign_body
from app.schemas import AskResponse, GameAnswer

SECRET = "dedicated-service-secret"


class _FakePipeline:
    def __init__(self) -> None:
        self.asked = []

    async def ask(self, req) -> AskResponse:
        self.asked.append(req)
        return AskResponse(
            ok=True,
            cached=False,
            cache_tier="miss",
            elapsed_ms=5,
            answer_language="fa",
            query_english="how do I pass this level?",
            markdown="## Elden Ring — a stone ruin",
            structured=GameAnswer(
                game="Elden Ring",
                scene="A stone ruin with a large urn.",
                objective="Get past the ruin.",
                what_to_do="Walk around the right side of the urn.",
                steps=["Walk around the right of the urn."],
                confidence=0.7,
                vision=True,
                language="fa",
            ),
        )


def _client(secret: str = SECRET, rate: int = 5):
    settings = Settings(s2s_secret=secret, s2s_rate_per_minute=rate)
    pipeline = _FakePipeline()
    app.state.services = SimpleNamespace(
        settings=settings,
        guard=ServiceGuard(settings),
        pipeline=pipeline,
    )
    return TestClient(app), pipeline


def test_the_service_route_answers_a_photo_with_its_own_secret() -> None:
    client, pipeline = _client()
    body = {"image": "data:image/png;base64,AAAA", "language": "fa"}
    response = client.post(
        "/api/v1/service/ask",
        json=body,
        headers={"Authorization": f"Bearer {SECRET}"},
    )
    assert response.status_code == 200, response.text
    answer = response.json()
    assert answer["structured"]["game"] == "Elden Ring"
    assert answer["structured"]["vision"] is True
    assert answer["structured"]["image_error"] == ""
    assert pipeline.asked[0].question == "چطور این مرحله را رد کنم؟"
    assert pipeline.asked[0].image == body["image"]

    missing = client.post("/api/v1/service/ask", json=body)
    assert missing.status_code == 401
    wrong = client.post(
        "/api/v1/service/ask", json=body, headers={"Authorization": "Bearer wrong"}
    )
    assert wrong.status_code == 401


def test_the_service_route_accepts_a_signed_body_and_refuses_a_replay() -> None:
    client, pipeline = _client()
    timestamp = str(int(time.time()))
    raw = b'{"image":"data:image/png;base64,AAAA","language":"fa"}'
    headers = {
        "Content-Type": "application/json",
        "x-aigameria-client": "unit-test",
        "x-aigameria-timestamp": timestamp,
        "x-aigameria-signature": sign_body(SECRET, timestamp, raw),
    }
    first = client.post("/api/v1/service/ask", content=raw, headers=headers)
    assert first.status_code == 200, first.text
    replay = client.post("/api/v1/service/ask", content=raw, headers=headers)
    assert replay.status_code == 401
    assert "already used" in replay.json()["detail"]
    assert len(pipeline.asked) == 1


def test_the_service_route_rate_limits_each_client() -> None:
    client, _ = _client(rate=1)
    body = {"question": "چطور این مرحله را رد کنم؟", "image": "data:image/png;base64,AAAA"}
    headers = {"Authorization": f"Bearer {SECRET}", "X-Aigameria-Client": "a-phone"}
    assert client.post("/api/v1/service/ask", json=body, headers=headers).status_code == 200
    limited = client.post("/api/v1/service/ask", json=body, headers=headers)
    assert limited.status_code == 429
    assert int(limited.headers.get("retry-after") or "0") >= 1
    other = {**headers, "X-Aigameria-Client": "another-service"}
    assert client.post("/api/v1/service/ask", json=body, headers=other).status_code == 200


def test_the_service_route_needs_a_question_or_a_photo() -> None:
    client, pipeline = _client()
    response = client.post(
        "/api/v1/service/ask",
        json={},
        headers={"Authorization": f"Bearer {SECRET}"},
    )
    assert response.status_code == 422
    assert not pipeline.asked


def test_the_service_route_is_off_without_a_secret() -> None:
    client, _ = _client(secret="")
    response = client.post(
        "/api/v1/service/ask",
        json={"question": "چطور این مرحله را رد کنم؟"},
        headers={"Authorization": "Bearer anything"},
    )
    assert response.status_code == 503
