from fastapi import WebSocket


class ConnectionManager:

    def __init__(self):
        self.rooms = {}

    async def connect(self, room_id: str, websocket: WebSocket):

        await websocket.accept()

        if room_id not in self.rooms:
            self.rooms[room_id] = []

        participants = self.rooms[room_id]

        if len(participants) >= 2:
            await websocket.send_json({
                "type": "room-full"
            })

            await websocket.close()
            return False

        participants.append(websocket)

        role = "host" if len(participants) == 1 else "guest"

        await websocket.send_json({
            "type": "connected",
            "role": role
        })

        if role == "guest":
            await participants[0].send_json({
                "type":"peer-joined"
            })

        return True
    async def disconnect(self,room_id:str,websocket:WebSocket):
        if room_id not in self.rooms:
            return 
        participants = self.rooms[room_id]
        
        if websocket in participants:
            participants.remove(websocket)
        
        for participant in participants:
            try:
                await participant.send_json({
                    "type":"peer-left"
                })
            except Exception:
                pass

            if len(participants) == 0:
                del self.rooms[room_id]

        async def send_signal(
                self,
                room_id:str,
                sender:WebSocket,
                message:dict
        ):
            if room_id not in self.rooms:
                return
            for participant in self.rooms[room_id]:

                if participant != sender:
                    await participant.send_json(message)
manager = ConnectionManager()
    