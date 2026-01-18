# Marvedge Screen Recorder MVP

A browser-based screen recording MVP built with **Next.js (App Router)** and **TypeScript**.  
This project demonstrates handling browser video APIs, backend integration, and basic product thinking.

## 🎯 Goal

Build a small but real slice of a screen-recording product:
- Record screen in browser
- Optionally trim video
- Upload and share via public link
- Track basic analytics (views & completion)

## 🚀 Features

### 🎥 In-browser Screen Recording
- Record screen + microphone using **MediaRecorder API**
- Start / Stop recording controls
- Output recorded video as **WebM**

### ✂️ Video Trimming
- Select start and end times using sliders
- Trimming implemented using **ffmpeg.wasm**
- Export as **WebM or MP4**
- *(Note: ffmpeg.wasm loading can vary by environment)*

### ☁️ Upload & Share
- Upload recorded (or trimmed) video to server
- Generate a **public shareable link**
- Video served via API route

### 📊 Basic Analytics
- Track **view count**
- Track **watch completion percentage**
- Data persists using file-based storage (JSON)

## 🧱 Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Frontend**: React 19, Tailwind CSS
- **Video**:
  - MediaRecorder API
  - ffmpeg.wasm
- **Backend**:
  - Next.js API routes
  - File-based persistence
- **Runtime**: Node.js 18+

## 🛠 Setup Instructions

### Prerequisites
- Node.js 18+
- Modern Chromium-based browser

### Installation
>git clone https://github.com/<your-username>/marvedge-screen-recorder-mvp.git
>cd marvedge-screen-recorder-mvp
>npm install

### Run locally
>npm run dev

### Open:
> http://localhost:3000

### 📁 Project Structure

src/
├── app/
│   ├── api/
│   │   ├── analytics/[id]/     # Analytics endpoints
│   │   └── videos/[id]/        # Video streaming
│   ├── record/
│   │   ├── api/upload/         # Upload endpoint
│   │   └── page.tsx            # Recorder UI
│   ├── v/[id]/                 # Public share page
│   └── page.tsx                # Home
│
├── lib/
│   ├── ffmpeg-loader.ts        # ffmpeg.wasm loader
│   └── storage.ts              # File persistence
│
├── data/                       # Runtime JSON storage
├── uploads/                    # Uploaded videos

### 🧠 Architecture Decisions
### Frontend
1. Next.js App Router for routing and API colocation
2. Native MediaRecorder API for screen capture
3. Client-side trimming using ffmpeg.wasm
4. Minimal, usable UI

### Backend
1. REST-style API routes
2. File-based persistence for fast MVP iteration
3. Direct video streaming via API

### ⚠️ Known Limitations

1. ffmpeg.wasm may fail to load in some environments due to WASM + blob URL constraints
2. Core recording, upload, sharing, and analytics work reliably
3. Trimming works when ffmpeg loads successfully
4. Local filesystem storage is not production-ready

### 📈 What I’d Improve for Production
1. Move videos to S3 / R2
2. Replace JSON storage with a database
3. Server-side ffmpeg jobs
4. HLS/DASH streaming
5. Authentication & video dashboard
6. Better error handling and progress UI

### 📄 License
MIT