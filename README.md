# Monotask

A todo mobile app with accounts, a metrics dashboard, and a calendar view.
React Native (Expo, runs in Expo Go) on the front, FastAPI + SQLite on the back,
gluestack-ui styled to a strictly black and white theme.

```
todo mobile app/
  backend/    FastAPI + SQLAlchemy + SQLite, JWT auth
  mobile/     Expo app (expo-router, gluestack-ui)
```

## Features

- Register, sign in, and stay signed in (token persisted with AsyncStorage)
- Full todo CRUD: title, notes, status, priority, due date
- Four statuses: pending, in progress, completed, unattended
- Dashboard: totals, completion rate, status split, overdue, due today,
  completion streak, a seven-day created-vs-completed chart, priority breakdown
- Calendar tab: month grid with per-day status markers, tap a day to see the
  tasks due on it, filter that day by status
- Calendar date picker when creating or editing a task
- Search, status filters, pull to refresh

### Reading the monochrome UI

There is no colour to separate the statuses, so each one has its own fill weight:

| Status      | Treatment                        |
| ----------- | -------------------------------- |
| Completed   | solid black fill                 |
| In progress | dark grey fill                   |
| Pending     | white with a solid black outline |
| Unattended  | light grey with a dashed outline |

Priority is a three-dot meter: high is three filled dots, low is one.

## Running it

Two processes: the API and the Expo dev server. Start the API first.

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe run.py
```

It binds `0.0.0.0:8000` and prints both its local and its network address.
Interactive API docs are at `http://<your-ip>:8000/docs`.

The SQLite file (`backend/todo.db`) and the tables are created on first start.

### 2. Mobile app

```bash
cd mobile
npm install
npx expo start
```

Scan the QR code with Expo Go: the Camera app on iOS, the Expo Go app itself on
Android. The phone and the computer must be on the same Wi-Fi network.

The app finds the backend automatically. It reads the address Expo Go used to
reach the dev server and swaps in port 8000, so no IP needs hardcoding. To point
it somewhere else, set an env var before starting:

```bash
# mobile/.env
EXPO_PUBLIC_API_URL=http://192.168.1.6:8000
```

## Notes on connecting a phone

- **The project targets Expo SDK 54 on purpose.** The Expo Go builds published
  to the App Store and Play Store track `expoGoSdkVersion`, which is 54. Newer
  SDKs (55, 56, 57) only ship Expo Go as sideloadable GitHub releases, so a
  project on those versions cannot be opened by a store-installed Expo Go: it
  reports "the project you requested requires a newer version of Expo Go".
  Before bumping the SDK, check what store Expo Go supports:

  ```bash
  curl -s https://api.expo.dev/v2/versions/latest | python -c "import sys,json;print(json.load(sys.stdin)['data']['expoGoSdkVersion'])"
  ```
- **Windows Firewall** blocks inbound connections by default. If the phone
  cannot reach the dev server or the API, allow the two ports from an
  Administrator PowerShell:

  ```powershell
  New-NetFirewallRule -DisplayName "Expo dev server" -Direction Inbound -Protocol TCP -LocalPort 8081 -Action Allow
  New-NetFirewallRule -DisplayName "Monotask API" -Direction Inbound -Protocol TCP -LocalPort 8000 -Action Allow
  ```

- On a network that isolates clients (many guest and corporate Wi-Fi networks),
  LAN mode will not work. Use `npx expo start --tunnel` instead, and set
  `EXPO_PUBLIC_API_URL` to a publicly reachable address for the API.
- An Android emulator reaches the host machine at `10.0.2.2`; the app already
  falls back to that.

## API

All todo and metrics routes need `Authorization: Bearer <token>`.

| Method | Path           | Purpose                                       |
| ------ | -------------- | --------------------------------------------- |
| POST   | `/auth/register` | Create an account, returns a token           |
| POST   | `/auth/login`    | Sign in, returns a token                     |
| GET    | `/auth/me`       | Current user                                 |
| GET    | `/todos`         | List, with `status`, `priority`, `search`, `sort_by`, `order` |
| POST   | `/todos`         | Create                                       |
| GET    | `/todos/{id}`    | Read one                                     |
| PATCH  | `/todos/{id}`    | Partial update                               |
| DELETE | `/todos/{id}`    | Delete                                       |
| GET    | `/metrics`       | Dashboard aggregates                         |

Todos are scoped to their owner: another user's id returns 404, never someone
else's data.

`completed_at` is managed by the server. Moving a task to `completed` stamps it;
moving it back to any other status clears it. The completion streak and the
seven-day chart are derived from that field.

## Configuration

Backend settings come from environment variables or `backend/.env`, see
`backend/.env.example`. Before deploying anywhere real, set `SECRET_KEY` to a
long random string and narrow `CORS_ORIGINS` from `*`.

## Project layout

```
backend/app/
  main.py        app factory, CORS, router wiring
  config.py      settings
  database.py    engine and session
  models.py      User, Todo
  schemas.py     request and response models
  security.py    bcrypt hashing, JWT encode/decode
  deps.py        db session and current-user dependencies
  routers/       auth.py, todos.py, metrics.py

mobile/
  app/           expo-router routes
    _layout.tsx    providers and the auth redirect gate
    (auth)/        login, register
    (tabs)/        dashboard, todos, calendar, profile
  src/
    api/client.ts    fetch wrapper, API base URL detection
    store/           auth and todos context
    components/      UI building blocks
    lib/             types, date helpers, status design language
    theme/           the monochrome gluestack config
```

## A note on datetimes

SQLite's `DATETIME` columns carry no offset, so every timestamp is stored naive
and in UTC (`models.utcnow`, `models.to_naive_utc`). The client appends `Z`
before parsing (`lib/dates.parseApiDate`) and does day grouping in local time.
Mixing naive and aware datetimes raises at runtime, so keep to that convention
when adding fields.
