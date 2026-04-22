from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl
from typing import Optional, List
from datetime import datetime
import random
import string
import uuid

from database import init_db, get_db

app = FastAPI(title="Tonight API")

# Configure CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Models
class CreateRoomRequest(BaseModel):
    hostKey: str


class CreateRoomResponse(BaseModel):
    code: str


class Suggestion(BaseModel):
    id: str
    roomCode: str
    userName: str
    title: str
    category: str
    link: str
    note: Optional[str] = None
    createdAt: str


class RoomResponse(BaseModel):
    code: str
    status: str
    pickedSuggestion: Optional[Suggestion] = None
    suggestions: List[Suggestion]


class CreateSuggestionRequest(BaseModel):
    userName: str
    title: str
    category: str
    link: str
    note: Optional[str] = None


class SuccessResponse(BaseModel):
    ok: bool = True


class SpinResponse(BaseModel):
    pickedSuggestion: Suggestion


# Helper functions
def generate_room_code() -> str:
    """Generate a 6-character alphanumeric room code."""
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))


def dict_to_suggestion(row) -> Suggestion:
    """Convert database row to Suggestion model."""
    return Suggestion(
        id=row["id"],
        roomCode=row["room_code"],
        userName=row["user_name"],
        title=row["title"],
        category=row["category"],
        link=row["link"],
        note=row["note"],
        createdAt=row["created_at"]
    )


# Endpoints
@app.on_event("startup")
async def startup_event():
    """Initialize database on startup."""
    init_db()


@app.get("/")
async def root():
    return {"message": "Tonight API"}


@app.post("/rooms", response_model=CreateRoomResponse)
async def create_room(request: CreateRoomRequest):
    """Create a new room."""
    code = generate_room_code()
    created_at = datetime.utcnow().isoformat()

    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO rooms (code, created_at, status, host_key) VALUES (?, ?, ?, ?)",
            (code, created_at, "open", request.hostKey)
        )

    return CreateRoomResponse(code=code)


@app.get("/rooms/{code}", response_model=RoomResponse)
async def get_room(code: str):
    """Get room details including all suggestions."""
    with get_db() as conn:
        cursor = conn.cursor()

        # Get room
        cursor.execute("SELECT * FROM rooms WHERE code = ?", (code,))
        room_row = cursor.fetchone()

        if not room_row:
            raise HTTPException(status_code=404, detail="Room not found")

        # Get all suggestions for the room
        cursor.execute(
            "SELECT * FROM suggestions WHERE room_code = ? ORDER BY created_at ASC",
            (code,)
        )
        suggestion_rows = cursor.fetchall()
        suggestions = [dict_to_suggestion(row) for row in suggestion_rows]

        # Get picked suggestion if exists
        picked_suggestion = None
        if room_row["picked_suggestion_id"]:
            cursor.execute(
                "SELECT * FROM suggestions WHERE id = ?",
                (room_row["picked_suggestion_id"],)
            )
            picked_row = cursor.fetchone()
            if picked_row:
                picked_suggestion = dict_to_suggestion(picked_row)

        return RoomResponse(
            code=room_row["code"],
            status=room_row["status"],
            pickedSuggestion=picked_suggestion,
            suggestions=suggestions
        )


@app.post("/rooms/{code}/suggestions", response_model=SuccessResponse)
async def create_suggestion(code: str, request: CreateSuggestionRequest):
    """Create or update a suggestion for a room."""
    # Validate link format
    if not (request.link.startswith("http://") or request.link.startswith("https://")):
        raise HTTPException(status_code=400, detail="Link must start with http:// or https://")

    with get_db() as conn:
        cursor = conn.cursor()

        # Check if room exists and is open
        cursor.execute("SELECT status FROM rooms WHERE code = ?", (code,))
        room_row = cursor.fetchone()

        if not room_row:
            raise HTTPException(status_code=404, detail="Room not found")

        if room_row["status"] == "picked":
            raise HTTPException(status_code=409, detail="Room is already picked, cannot add suggestions")

        # Upsert suggestion (update if user_name exists, insert otherwise)
        suggestion_id = str(uuid.uuid4())
        created_at = datetime.utcnow().isoformat()

        try:
            cursor.execute(
                """
                INSERT INTO suggestions (id, room_code, user_name, title, category, link, note, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(room_code, user_name) DO UPDATE SET
                    title = excluded.title,
                    category = excluded.category,
                    link = excluded.link,
                    note = excluded.note,
                    created_at = excluded.created_at
                """,
                (suggestion_id, code, request.userName, request.title, request.category,
                 request.link, request.note, created_at)
            )
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    return SuccessResponse()


@app.post("/rooms/{code}/spin", response_model=SpinResponse)
async def spin_room(code: str, x_host_key: str = Header(..., alias="X-Host-Key")):
    """Spin to randomly pick a suggestion (host only)."""
    with get_db() as conn:
        cursor = conn.cursor()

        # Check if room exists and verify host key
        cursor.execute("SELECT * FROM rooms WHERE code = ?", (code,))
        room_row = cursor.fetchone()

        if not room_row:
            raise HTTPException(status_code=404, detail="Room not found")

        if room_row["host_key"] != x_host_key:
            raise HTTPException(status_code=403, detail="Only the host can spin")

        # If already picked, return the current picked suggestion (idempotent)
        if room_row["status"] == "picked" and room_row["picked_suggestion_id"]:
            cursor.execute(
                "SELECT * FROM suggestions WHERE id = ?",
                (room_row["picked_suggestion_id"],)
            )
            picked_row = cursor.fetchone()
            if picked_row:
                return SpinResponse(pickedSuggestion=dict_to_suggestion(picked_row))

        # Get all suggestions for the room
        cursor.execute(
            "SELECT * FROM suggestions WHERE room_code = ?",
            (code,)
        )
        suggestion_rows = cursor.fetchall()

        if not suggestion_rows:
            raise HTTPException(status_code=400, detail="No suggestions to pick from")

        # Randomly pick one
        picked_row = random.choice(suggestion_rows)

        # Update room status
        cursor.execute(
            "UPDATE rooms SET status = ?, picked_suggestion_id = ? WHERE code = ?",
            ("picked", picked_row["id"], code)
        )

        return SpinResponse(pickedSuggestion=dict_to_suggestion(picked_row))


@app.post("/rooms/{code}/reset", response_model=SuccessResponse)
async def reset_room(code: str, x_host_key: str = Header(..., alias="X-Host-Key")):
    """Reset room to open status (host only)."""
    with get_db() as conn:
        cursor = conn.cursor()

        # Check if room exists and verify host key
        cursor.execute("SELECT host_key FROM rooms WHERE code = ?", (code,))
        room_row = cursor.fetchone()

        if not room_row:
            raise HTTPException(status_code=404, detail="Room not found")

        if room_row["host_key"] != x_host_key:
            raise HTTPException(status_code=403, detail="Only the host can reset")

        # Reset room
        cursor.execute(
            "UPDATE rooms SET status = ?, picked_suggestion_id = NULL WHERE code = ?",
            ("open", code)
        )

    return SuccessResponse()
