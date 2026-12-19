# AIGAMERIA — Notification Implementation Report

What exists now, what it is made of, and what it cannot do yet.

Commit: `fc71bc1` — `site/social/notifications.js` (new), `site/social/app.js`,
`site/social/app.css`, `site/social/index.html`, `site/hub/index.html`,
`site/hub/hub.css`, `site/hub/app.js`, `site/hub/sw.js`, `publish.yml`,
`front-page-live.yml`.

## 1. What the audit said, and what is true now

| Requirement | Before | Now |
|---|---|---|
| Notification centre | none — Alerts was a follower list | the Alerts view is the notification centre |
| Notification list | followers | one record per real event, newest first, each with its own room link |
| Unread counter | none | count in `AIGAMERIA_NOTIFY.unread()`, drawn on the Alerts tab and on the hub's bell |
| Read / unread state | none | each record keeps its own; a record is never unread again after it is read |
| Mark all as read | none | a button in the Alerts view when anything is unread |
| Dismiss | none | a Dismiss button on every record; it stays gone after a reload |
| Timestamps | none | every record carries the moment of the event, in the visitor's own time zone |
| Destination links | none | each record carries its room address and an Open link |
| History | none | records persist in `localStorage`; the newest 80 are kept per player |
| Preferences | none | one switch per kind (`follow`, `message`, `club`), in a Preferences sheet |
| Event-based creation | none | made from the events the API already gives (below) |
| Per-player isolation | n/a | the store is per `user_id`; one player can never read another's |
| Duplicate prevention | n/a | a record is keyed; recording the same key twice adds nothing |
| Empty / loading / error states | only the empty sentence | loading skeleton, empty sentence, the error sentence when the followers read fails |
| Real push | none | permission, service worker in every room, subscription management, honest states — **delivery is not proven** (§4) |

## 2. Where a record comes from

Only from data the product really reads. A record is written only when the event is
new; the first read of a list writes the baseline and tells nobody about old news.

| Event | Read from | Key | Destination |
|---|---|---|---|
| New follower | `GET /api/v1/users/<id>/followers` | `follow:<follower id>` | `/social/` |
| New message in a lounge | `GET /api/v1/social/rooms` (`message_count` above this device's last count, and not the lounge being read) | `message:<room id>:<count>:<stamp>` | `/social/` |
| A club with unread messages | `GET /api/v1/clubs` (`unread_count`) | `club:<club id>:<count>` | `/social/` |

A message of the player's own is not a notification for them: posting moves that
lounge's seen count past the message. Reading a lounge marks it seen.

**Not created** (the product has no such event in its API, and none is invented): an
arena match, a coach lesson, a reply to a reply, a game room's answer. The centre's
`KINDS` table has only the three kinds above, and `record()` refuses an unknown kind.

## 3. The store

`localStorage` — `aigameria.notifications.v1.<user_id>` holds
`{ at, items: [{ key, kind, title, text, href, room, actor, at, read }] }`;
`aigameria.notifications.prefs.<user_id>` holds the switches. Reading the player from
`aigameria.user` (written by the hub's sign-in): with no player nothing is kept and
nothing is shown — the Alerts view says to sign in at the hub.

A change in one tab reaches the others through a `BroadcastChannel` and the `storage`
event; the hub's bell badge and the Alerts list are subscribed to the same store, so the
number on the bell is always a number the list can show.

## 4. Browser push — implemented, and its one missing dependency

**Implemented**
- `registerWorker()` registers `/sw.js` from the **hub and the Social app** (the Social
  app registered none before, so nothing could reach it).
- `sw.js` now handles `push` (shows only what the payload carries: title, body, a path on
  this origin) and `notificationclick` (focuses a window on this origin and opens the
  message's own path).
- Permission is asked **on a click** ("Turn on browser notifications" in the
  Preferences sheet), never on load. `denied`, `default`, `granted` and a revoked
  subscription each have their own sentence.
- A subscription is created only with a key the server gives, and is sent to the server
  with the bearer token. Turning it off unsubscribes and tells the server.
- **Permission is never shown as delivery**: the state line says "Subscribed in this
  browser… A push arrives only when the server sends one."

**The missing dependency (server, not in this workspace)**
The server's part is two addresses:

```
GET    /api/v1/notifications/push/key            → { "data": { "public_key": "<VAPID public key>" } }
POST   /api/v1/notifications/push/subscriptions  → { user_id, subscription }  (bearer token, 201)
DELETE /api/v1/notifications/push/subscriptions  → { user_id, endpoint }      (bearer token)
```

The deployed server answers 404 for `/api/v1/notifications/push/key` today, so pressing
"Turn on browser notifications" reports, honestly, *"The server has no push key yet:
notifications stay on this device."* No fake delivery was shown and no test claims a
push arrived.

**What is verified here and what is not**
- Verified in the browser (CI): the record store, dedupe, per-player isolation,
  persistence across reload, unread count, mark all as read, dismiss, the bell's badge
  and the Alerts view — see `REGRESSION-RESULTS.md`.
- **Not verified**: a push actually leaving a VAPID server and arriving on a device with
  the page closed. That needs the server's push key, a signing service and a real device;
  none of them exists yet. Nothing in the reports says otherwise.

## 5. Screens

- The hub's bell is now `/social/?tab=alerts`; it carries `#notifBadge` (hidden when the
  count is zero). Its accessible name stays "Notifications".
- `/social/?tab=alerts` (and `#alerts`) open the Alerts tab directly, so the bell lands
  on the list it counts.
- The Alerts view: the toolbar (Mark all as read when anything is unread, Preferences),
  the records with their time, read state, Open, Mark as read and Dismiss, then the
  "Following you" list as it was, so nothing that existed before was removed.
- The Preferences sheet: one switch per kind and the browser-push row with its exact
  state.
