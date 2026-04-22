import sqlite3
from contextlib import contextmanager
from typing import Generator

DATABASE_PATH = "tonight.db"


def init_db():
    """Initialize the database with required tables."""
    conn = sqlite3.connect(DATABASE_PATH)
    cursor = conn.cursor()

    # Create rooms table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS rooms (
            code TEXT PRIMARY KEY,
            created_at TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'open',
            host_key TEXT NOT NULL,
            picked_suggestion_id TEXT NULL
        )
    """)

    # Create suggestions table with unique constraint on (room_code, user_name)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS suggestions (
            id TEXT PRIMARY KEY,
            room_code TEXT NOT NULL,
            user_name TEXT NOT NULL,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            link TEXT NOT NULL,
            note TEXT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (room_code) REFERENCES rooms(code),
            UNIQUE(room_code, user_name)
        )
    """)

    conn.commit()
    conn.close()


@contextmanager
def get_db() -> Generator[sqlite3.Connection, None, None]:
    """Get a database connection context manager."""
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
