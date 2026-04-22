# Tonight - What's the plan? 🎉

A fun full-stack web app for making group decisions! Create a room, everyone submits one suggestion, and the host spins to randomly pick a winner.

## Tech Stack

- **Frontend**: React + Vite (TypeScript), TailwindCSS
- **Backend**: Python FastAPI
- **Database**: SQLite

## Features

- Create or join rooms with 6-character codes
- Each person submits ONE suggestion (updates if they submit again)
- Categories: Movie 🍿, Food 🍜, Bar 🍸, Activity 🎳
- Host can spin to randomly pick a winner
- Fun spin animation
- Winner screen with link and share message
- Real-time updates via polling (every 2 seconds)
- Reset functionality to spin again
- Mobile-friendly design

## Local Setup

### Prerequisites

- Node.js (v18 or higher)
- Python 3.8+
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Run the backend server:
```bash
uvicorn main:app --reload --port 8000
```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

The `.env` should contain:
```
VITE_API_URL=http://localhost:8000
```

4. Run the frontend development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Running Both Servers

You need two terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # If using virtual environment
uvicorn main:app --reload --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Then open your browser to `http://localhost:5173`

## Quick Test Flow

1. Open the app at `http://localhost:5173`
2. Enter your display name (e.g., "Alice")
3. Click "✨ Create Room" - you'll see a 6-character room code
4. Copy the room code
5. Open a new incognito/private window at `http://localhost:5173`
6. Enter a different name (e.g., "Bob")
7. Paste the room code and click "🚀 Join Room"
8. Both users submit suggestions:
   - Pick a category (Movie/Food/Bar/Activity)
   - Enter a title, link (must start with http:// or https://), and optional note
   - Click Submit
9. As the host (Alice), click "🎰 Spin to Pick!"
10. Watch the spin animation and see the winner!
11. Click "Open Link" or "Copy Share Message"
12. As host, click "🔄 Reset & Spin Again" to try again with the same suggestions

## API Endpoints

- `POST /rooms` - Create a new room
- `GET /rooms/{code}` - Get room details
- `POST /rooms/{code}/suggestions` - Add/update a suggestion
- `POST /rooms/{code}/spin` - Spin to pick a winner (host only)
- `POST /rooms/{code}/reset` - Reset the room (host only)

## Project Structure

```
tonight/
├── backend/
│   ├── main.py           # FastAPI application
│   ├── database.py       # SQLite database setup
│   ├── requirements.txt  # Python dependencies
│   └── tonight.db        # SQLite database (created on first run)
├── frontend/
│   ├── src/
│   │   ├── api/          # API client and types
│   │   ├── components/   # React components
│   │   ├── pages/        # Landing and Room pages
│   │   ├── utils/        # Helper utilities
│   │   ├── App.tsx       # Main app component
│   │   ├── main.tsx      # Entry point
│   │   └── index.css     # Global styles
│   ├── index.html        # HTML template
│   ├── package.json      # Node dependencies
│   ├── vite.config.ts    # Vite configuration
│   ├── tailwind.config.js # Tailwind configuration
│   └── .env.example      # Environment variables template
└── README.md             # This file
```

## Notes

- The database (`tonight.db`) is created automatically in the `backend/` directory on first run
- Room codes are 6 characters (uppercase alphanumeric)
- Host authentication is done via a `hostKey` stored in localStorage
- Each user can only submit ONE suggestion per room (subsequent submissions update the existing one)
- Links must start with `http://` or `https://`
- Once a room is "picked", no more suggestions can be added until reset

## Troubleshooting

**CORS errors:** Make sure the backend is running on port 8000 and the frontend is configured to use `http://localhost:8000` in the `.env` file.

**Room not found:** Ensure you're using the exact room code (case-sensitive, 6 characters).

**"Only the host can spin":** This means you didn't create the room on this browser. The host key is stored in localStorage.

**Database errors:** If you encounter database issues, you can delete `backend/tonight.db` to reset the database. It will be recreated on next startup.

## Future Enhancements

- WebSocket support for real-time updates (instead of polling)
- User avatars
- Room expiration
- More categories
- Custom room names
- History of past picks

---

Built with ❤️ using React, FastAPI, and TailwindCSS
