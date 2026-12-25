from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from connection_manager import manager
from uuid import uuid4
from dotenv import load_dotenv
import os

load_dotenv()

app = FastAPI(
    title = "Meetzy API",
    description = "TwoP erson Video Meeting Application"
)

#CORS configuration 

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        os.getenv("FRONTEND_URL","http://localhost:5173")
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

#Home route

@app.get("/")
def home():

    return{
        "message":"Welcome to Meetzy API"
    }

#Create meeting

@app.post("/api/rooms")
def create_room():

    room_id = str(uuid4())[:8]

    return {
        "message":"Meeting created successfully",
        "room_id":room_id,
        "meeting_url":f"http://localhost:5173/room/{room_id}"
    }

#check backend health 
@app.get("/api/health")
def health():

    return{
        "status":"running"
    }

#Websocket signaling

@app.websocket("/ws/{room_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    room_id: str
):

    connected = await manager.connect(room_id, websocket)

    if not connected:
        return

    try:

        while True:

            data = await websocket.receive_json()

            message_type = data.get("type")

            if message_type in [
                "offer",
                "answer",
                "ice-candidate"
            ]:

                await manager.send_signal(
                    room_id,
                    websocket,
                    data
                )

    except WebSocketDisconnect:

        await manager.disconnect(
            room_id,
            websocket
        )

    except Exception as error:

        print("WebSocket error:", error)

        await manager.disconnect(
            room_id,
            websocket
        )

