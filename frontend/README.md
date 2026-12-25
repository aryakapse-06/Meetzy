# Meetzy frontend

See the [project README](../README.md) for installation, starting both services and testing a two-person call.

## Where to make changes

| File | Responsibility |
| --- | --- |
| [App.jsx](src/App.jsx) | Routes for the home page and `/room/:roomId` |
| [Home.jsx](src/components/Home.jsx) | Create a meeting or join by ID |
| [Meeting.jsx](src/components/Meeting.jsx) | Camera, microphone, WebRTC connection, invitation links and call controls |
| [VideoPlayer.jsx](src/components/VideoPlayer.jsx) | Attach a media stream to a labeled video element |
| [websocket.js](src/services/websocket.js) | Connect to the room signaling endpoint on the current host |
| [App.css](src/App.css) | Home page, meeting layout and responsive styles |
| [vite.config.js](vite.config.js) | Development proxy for HTTP and WebSocket requests |

## Commands

Run these from the `frontend` directory after installing dependencies with `npm ci`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite with live updates. Run FastAPI on port 8002 separately. |
| `npm run build` | Generate the files in `dist/` that FastAPI serves |
| `npm run lint` | Check the frontend with Oxlint |

Keep API calls relative to the page origin so the same build works locally and behind an HTTPS proxy.
