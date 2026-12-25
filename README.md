# Meetzy

Meetzy is a two-person video calling app. Create a room, share its link or ID, and use the in-call controls to mute your microphone, switch your camera on or off, or leave.

React renders the meeting page. FastAPI serves the built frontend and relays WebRTC connection messages over WebSockets. The browsers exchange audio and video directly.

## Run locally on Windows

Install Python 3.11 and Node.js 22.12 or newer with npm. Open PowerShell in the project root, where `start.cmd`, `backend`, and `frontend` are located.

### First-time setup

```powershell
python -m venv backend\venv
.\backend\venv\Scripts\python.exe -m pip install -r backend\requirements.txt
npm.cmd ci --prefix frontend
```

### Start the app

```powershell
.\start.cmd
```

Open **[Meetzy on port 8002](http://127.0.0.1:8002)**. The script builds the React app and starts Uvicorn. Keep the terminal open while using Meetzy. Press Ctrl+C to stop it.

For later runs, double-click `start.cmd`. Restart it after frontend changes to rebuild the files FastAPI serves.

## Try a meeting

1. Select **Create a meeting** and allow camera and microphone access.
2. Copy the invitation link. The “Meeting link copied!” dialog confirms the copy succeeded.
3. Open the link in a second browser window on the same computer. Alternatively, enter the room ID on the home page and select **Join**.
4. Mute one microphone to avoid feedback. Check that each window shows the other participant, then leave from one window.

A third participant will see a room-full message. If the camera is busy, close other apps using it and check browser permissions.

## Sharing beyond your computer

**A link starting with `127.0.0.1` works only on the computer running Meetzy.** On a friend's device, that address points to their own device.

For remote calls, serve the app from a reachable HTTPS address with WebSocket upgrades enabled for `/ws/`. Create the meeting from that public address before copying the link. The client uses the current host and selects secure WebSockets on HTTPS.

The current setup uses a Google STUN server. Some networks require a TURN relay, which is currently unconfigured. Room membership lives in memory, so use one backend worker. Restarting the server clears membership. Anyone with a room ID can join if a slot is available.

## Development

For live frontend updates, run these commands in two separate PowerShell terminals from the project root after setup.

**Terminal 1 — FastAPI**

```powershell
.\backend\venv\Scripts\python.exe -m uvicorn main:app --app-dir backend --reload --port 8002
```

**Terminal 2 — Vite**

```powershell
npm.cmd run dev --prefix frontend
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173). Vite proxies API requests and WebSockets to port 8002. Stop any existing `start.cmd` process first to free that port.

## Backend routes

| Route | Purpose |
| --- | --- |
| [`GET /api/health`](http://127.0.0.1:8002/api/health) | Check whether the server is running |
| `POST /api/rooms` | Generate a room ID and meeting URL |
| `WS /ws/{room_id}` | Exchange participant events, offers, answers and ICE candidates |
| [`GET /docs`](http://127.0.0.1:8002/docs) | Explore the HTTP API in FastAPI's interactive docs |

## Code guide

- [Frontend](frontend/README.md) — React routes, meeting controls and development commands
- [FastAPI application](backend/main.py) — HTTP endpoints, WebSocket signaling and frontend hosting
- [Connection manager](backend/connection_manager.py) — participant limits, room membership and message forwarding
