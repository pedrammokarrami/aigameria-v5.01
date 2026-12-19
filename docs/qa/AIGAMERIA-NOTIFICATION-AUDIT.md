# AIGAMERIA — Notification System Audit

This is the dedicated audit the brief asks for. It answers one question first: **is there
a notification system to audit?** As served today, there is not one — there is a follower
list behind a bell, and no delivery path.

## 1. What exists, exactly

| Mechanism | Status | Evidence |
|---|---|---|
| In-app notification feed | **Not implemented** | there is no feed; the Alerts screen is a follower list (below) |
| Notification centre | **Not implemented** | no component, no route, no data source found in `Aigameria-v5.01/site/**` |
| Badges / unread counters | **Not implemented** | the header bell has no badge; the tab bar has no count; `.hdr-icon` is an `<a>` with only an SVG |
| Browser push (`PushManager` / `push`) | **Not implemented** | no `pushManager`, no `Notification.requestPermission`, no `new Notification` anywhere in the site |
| Service worker | **Partially** | `site/hub/app.js` registers `/sw.js` with `updateViaCache: 'none'`. The Social app and the console wall register none, so nothing can reach a closed tab |
| Notification permission request | **None** | no permission is ever asked for |
| Notification preferences | **None** | no setting exists (the wall's settings sheet has sound, motion, touch controls, clears — no notification option) |
| Real-time updates | **None observed** | the live suite notes a `/ws/competitions` socket returning 403 and treats it as optional; no polling of an alerts source was observed |
| Notification history | **None** | the Alerts view lists current followers |
| Mark as read / mark all as read | **None** | no read state exists on any item |
| Delete / dismiss | **None** | no dismiss exists |
| Deep links from notifications | **None** | no notification exists to carry one |
| Email / SMS | **None observed** | no external notification was seen in this audit (a sign-up email was not exercised) |

## 2. The bell

- **Where**: every hub page, top right, `a.hdr-icon[aria-label="Notifications"]`.
- **Target**: `href="/social/"` — the Social app's **default view**.
- **What the user sees**: the Lounges list — "Lounges · 15 open", then 15 lounge cards
  (FC 27 Lounge, TESTER SQUAD, Night Guard, …). **No notification is shown, and the
  word "Notifications" appears nowhere on the page they land on.**
- **Reproduction**:
  1. Open `https://aigameria.com/` at 1280×800.
  2. Click the bell (top right).
  3. Read the page: "Lounges / 15 open" — a list of lounges.
- **To reach Alerts at all** the user must tap the bottom tab bar's fourth item, or:
  1. Open `https://aigameria.com/social/`.
  2. Tap "Alerts" in the bottom tab bar.
  3. Read: title "Alerts", body **"Nobody follows you yet: speak in a lounge and they
     will."**
- **Two further defects on that screen**:
  - the bottom tab bar highlights **Home** while Alerts is the screen on show (visible
    in the phone screenshot);
  - the screen is called **Alerts** in the Social app and **Notifications** in the hub.

## 3. The Alerts list, when it has content

Source: `site/social/app.js` lines ~649–661 (`followers`, `title('Alerts', …)`,
`empty('Nobody follows you yet: speak in a lounge and they will.')`). It reads
`out.data.followers || out.data.users` and renders each entry as a card with an initials
avatar and a display name. Nothing else:

- no event type, no actor-action-object, no timestamp, no unread marker;
- no "who followed you and when";
- no link into the lounge, game or coach room the event belongs to;
- no read state, no mark all as read, no dismiss, no history.

So even with a successful read, the Alerts view is a **followers list** rather than a
notification centre: the "follow" event is the only signal the product can show, and it
can show it only once, as a row with no time on it.

## 4. Permission states

There is nothing to grant or deny: the product never asks. That means:

- **Default** — the shipped state; the user is never asked, so nothing can arrive;
- **Granted** — cannot be reached from the product;
- **Denied** — cannot be reached from the product;
- **Revoked** — cannot be reached from the product.

No claim is made here that push works because a browser would grant permission: it was
not requested, not observed, and not implemented.

## 5. Duplicate / missing / timestamp findings

- **Duplicate notifications**: cannot exist — no notifications are produced. The only
  near-duplicate seen is the "TESTER SQUAD" lounge, which was created twice in the
  fixture set (empty, 0 messages) alongside the seeded FC 27 lounges.
- **Missing notifications**: a new follower produces no alert the user can see; a post in
  a lounge the user speaks in produces no alert for anyone, and there is no unread count
  anywhere in the product. Nothing in this audit observed an event → backend →
  notification → UI hop, because the last three hops do not exist.
- **Incorrect timestamps**: the alert card carries no timestamp at all. The lounge list
  next door carries one and it is **UTC**, not local (message posted at the device's
  12:16 is stamped "08:46 AM"; see QA-12) — so any notification built on the same
  formatter would ship the same 3 h 30 m error.
- **Persistence after refresh**: the Alerts empty state survives a refresh (it is the
  truthful answer); nothing else does, because there is nothing else.
- **Logged-out behaviour**: not driven — the test account was signed in throughout.
- **Mobile behaviour**: the Alerts view renders at 394×669 as a single centred column
  with the tab bar below; the empty sentence is readable and the focus ring is visible.

## 6. What to build, in the order it would be felt

1. **Route the bell.** `href="#alerts"` or `/social/#alerts`, read in the Social app on
   load. A bell that opens a lounge list teaches the user the bell is broken.
2. **An alert record.** `{ id, kind, actor, subject, href, at, read }` from the server
   for the signed-in user — follow, reply in a lounge the user spoke in, a game room's
   answer arriving, an arena match being scheduled, a coach lesson being ready.
3. **Unread and a badge.** A count on the bell (and only on the bell — never a number
   the page cannot back with a list).
4. **Mark as read / mark all as read / dismiss**, with the state kept on the server.
5. **Deep links** from each alert to its room, and **a history** with timestamps in the
   visitor's own time zone (see QA-12 before reusing the Social timestamp formatter).
6. **A service worker registered by every room** before push is even discussed, and a
   permission request on a click ("Turn on notifications") — never on load.

## 7. What could not be verified here

- Real push delivery to a closed tab, and iOS PWA push — no service worker is registered
  outside the hub and no permission API is used, so there is nothing to observe.
- Any email or SMS notification: no provider call was exercised, no sign-up was done.
- The `/ws/competitions` socket: the existing live suite records it as 403 from the host
  and treats it as optional; it was not observed live from this audit.
