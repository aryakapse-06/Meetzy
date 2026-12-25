const BACKEND_URL = window.location.origin.replace(/^http/, "ws");

export function connectWebSocket(roomId) {

    const socket = new WebSocket(
        `${BACKEND_URL}/ws/${roomId}`
    );

    return socket;
}
