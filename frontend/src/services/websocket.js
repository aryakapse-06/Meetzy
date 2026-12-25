const BACKEND_URL = "ws://localhost:8000";

export function connectWebSocket(roomId) {

    const socket = new WebSocket(
        `${BACKEND_URL}/ws/${roomId}`
    );

    return socket;
}