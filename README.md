<div align="center">

# The Rat ~~Race~~ Lane

**One goal. One lane. One length at a time.**

A small, invite-only goal race for swimmers: set your targets, check in every day,<br>
and get there together with your friends.

[**Open the app →**](https://the-rat-lane.web.app)

![React](https://img.shields.io/badge/React-19-0f1b2d?logo=react&logoColor=61dafb)
![Vite](https://img.shields.io/badge/Vite-PWA-0f1b2d?logo=vite&logoColor=c8f031)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%C2%B7%20Firestore%20%C2%B7%20Hosting-0f1b2d?logo=firebase&logoColor=ffca28)
![Languages](https://img.shields.io/badge/languages-EN%20%C2%B7%20IT-0f1b2d)

![The Rat Lane on a phone: landing page, the monthly pool and the private dashboard](docs/screenshots/hero.jpg)

</div>

---

## Why

A big goal is easier with a route, a few milestones along the way, and people swimming next to you.
The Rat Lane turns a few months of training into a friendly race:

- **A special goal, with an end date.** A race lasts 3–6 months, split into monthly *laps*.
- **The calendar sets the pace.** Everyone moves forward together, one day at a time. Your score comes from what you actually do each day.
- **Consistency beats talent.** Checking in every day is rewarded, whether you swam or rested.
- **Your kilos stay yours.** Weight is never shown to anyone: others only see a progress percentage.

## How it works

| | |
|---|---|
| **1. Sign in with Google**<br>Invite only: the admin approves every new rat. | **2. Pick your rat**<br>20 swimmer rats to choose from, plus a nickname. |
| **3. Set your goals**<br>Pool sessions per week, metres per session, an optional second training of your choice (gym, running, …) and an optional weight target. | **4. Get on the blocks**<br>Everyone sees who has entered and who is ready before the start gun. |
| **5. Check in every day**<br>Log sessions and metres (today or yesterday). Rest days count too. | **6. Swim the laps**<br>Watch the monthly pool, your day-by-day calendar and the leaderboard. |

## Screenshots

<table>
<tr>
<td width="33%" align="center"><img src="docs/screenshots/02-pool.jpg" alt="Monthly pool view"><br><b>This lap</b><br><sub>Every swimmer in their lane, against the ideal pace line. Replay the month with the scrubber.</sub></td>
<td width="33%" align="center"><img src="docs/screenshots/03-calendar.jpg" alt="Calendar board"><br><b>Calendar</b><br><sub>One square per day: swim, other training, rest or missed. Weekly targets get a tick.</sub></td>
<td width="33%" align="center"><img src="docs/screenshots/04-leaderboard.jpg" alt="Leaderboard"><br><b>Leaderboard</b><br><sub>Points, streaks, and how far ahead of (or behind) the pace you are.</sub></td>
</tr>
<tr>
<td align="center"><img src="docs/screenshots/06-checkin.jpg" alt="Daily check-in"><br><b>Daily check-in</b><br><sub>Ten seconds a day. Before the start it works as a warm-up that doesn't count.</sub></td>
<td align="center"><img src="docs/screenshots/05-dashboard.jpg" alt="Private dashboard"><br><b>My dashboard</b><br><sub>Private charts: weight over time, metres per day, sessions per week.</sub></td>
<td align="center"><img src="docs/screenshots/07-blocks.jpg" alt="Starting blocks"><br><b>On the blocks</b><br><sub>Who's in and ready before the race starts.</sub></td>
</tr>
</table>

<sub>Screenshots use demo data.</sub>

## Scoring

Each day you can earn points towards the goals you set. Only the goals you actually chose are counted, and their weights are re-balanced to 100.

| Goal | Weight |
|---|---|
| Pool sessions per week | 30 |
| Metres per session | 20 |
| Second training per week | 25 |
| Weight target (progress %, capped at 1 kg/week) | 25 |
| **Bonus:** checking in on time, every day | +10 |
| **Bonus:** streaks | +5 |

Fair-play caps keep it honest: at most 2 sessions and 10 km per day, and you can only log today or yesterday.

## Privacy by design

| Everyone in the race sees | Only you (and the admin) see |
|---|---|
| Nickname and rat | Your weight in kilos |
| Sessions, metres, check-ins | Your weight target |
| Weight **progress %** only | Your private dashboard |

These rules are enforced by the database itself ([`firestore.rules`](firestore.rules)), not just by the app, and covered by automated tests.

## Features

- 📱 **Installable PWA:** works from the home screen, with an install guide for iPhone, Android and links opened inside WhatsApp.
- 🔄 **Update banner:** the app notices when a new version is out and offers a one-tap refresh.
- 🌍 **English and Italian:** switchable anywhere; follows the phone's language by default.
- 🔔 **Admin notifications:** a real push notification with the app logo when someone asks to join.
- 🔥 **Warm-up mode:** log your days before the start; they show in your charts but never in the race.
- 🛡️ **Admin tools:** approve, reject or remove members, create races (3–6 months).

## Tech stack

- **Front end:** React 19 + Vite, [`vite-plugin-pwa`](https://vite-pwa-org.netlify.app/) (Workbox), hand-made SVG charts, no UI framework.
- **Backend:** Firebase Authentication (Google), Cloud Firestore with offline cache, Firebase Hosting.
- **Notifications:** Firebase Cloud Messaging (web push), sent by a small Google Apps Script owned by the admin ([`tools/notify-admin`](tools/notify-admin)); no paid plan needed.
- **Security tests:** Firestore emulator + `@firebase/rules-unit-testing`.

## Run it yourself

```bash
npm install
npm run dev            # http://localhost:5173
```

Useful extras:

```bash
npm run test:rules     # security rules tests (needs Java for the Firestore emulator)
npm run build          # production build into dist/
npm run deploy         # build + firebase deploy
```

In development, `?demo`, `?demo=stats`, `?demo=lobby` and `?demo=warm` show the screens with fake data (never included in production builds).

To run your own copy, create a Firebase project, put its web config in [`src/firebase.js`](src/firebase.js) and set the admin email there and in [`firestore.rules`](firestore.rules).

## Project structure

```
src/
  components/    screens: Landing, Lobby, Checkin, Track (pool, calendar, leaderboard), Dashboard, Admin…
  scoring.js     points, bonuses, pace line
  dates.js       race calendar and monthly laps
  i18n.jsx       English / Italian dictionaries
  push.js        admin push notifications
firestore.rules  who can read and write what
tests/           security rules tests
tools/           Apps Script for admin notifications
```

---

<div align="center">
<sub>A game among friends: no ads, no business, no costs for anyone. Built with a few spare Claude tokens. 🐀💦</sub>
</div>
