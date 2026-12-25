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
