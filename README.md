# SoilGuard AI Assistant

SoilGuard AI Assistant is a farmer-friendly full-stack chatbot application designed to answer questions about soil health, crop recommendations, fertilizer usage, and sustainable farming practices.

## Tech Stack

- Frontend: React.js + Vite
- Backend: Node.js + Express
- AI Integration: OpenAI API
- Database: MongoDB

## Project Structure

- `/client` — React frontend app
- `/server` — Express backend API

## Local Setup

1. Clone the repository.
2. Copy environment variables:
   - `cp server/.env.example server/.env`
3. Install dependencies:
   - `cd server && npm install`
   - `cd ../client && npm install`
4. Start the backend:
   - `cd server && npm run dev`
5. Start the frontend:
   - `cd client && npm run dev`
6. Open the UI at `http://localhost:5173`

## Environment Variables

Create `server/.env` with:

- `OPENAI_API_KEY` — your OpenAI API key
- `MONGODB_URI` — your MongoDB connection string
- `PORT` — backend port (default `4000`)
- `CLIENT_URL` — frontend origin for CORS (default `http://localhost:5173`)

## Deployment

- Frontend: Deploy `/client` to Vercel.
- Backend: Deploy `/server` to Render or Railway.
- Set production environment variables in your hosting provider.

## Features

- Clean agriculture-themed chat UI
- AI-powered farming advice
- Conversation memory with MongoDB
- Mock soil report upload
- English + Hindi/Bengali response support

## Notes

This project uses prompt engineering in the backend to keep responses focused on farming, soil health, crop recommendations, and sustainability.
