# AI 3D Generator

A web application for generating 3D models with AI. Users describe an object with text or upload a reference image, and the service generates a 3D model in GLB format that can be previewed instantly in an interactive 3D viewer right in the browser. Every generation is stored in a history list for later viewing and download.

## Features

- **Text → 3D** — generate a model from a text description (prompt).
- **Image → 3D** — generate a model from an uploaded reference image.
- **Interactive 3D viewer** — rotation, auto-rotate, wireframe mode, open GLB in a new tab, and file download.
- **Generation history** — all results are stored in MongoDB and available for re-viewing.
- **Background processing** — generation runs asynchronously, so the UI stays responsive while waiting for the result.
- **Statistics** — total number of generations, last prompt, and time of the last generation.

## Screenshots

### Text → 3D
Generating a model from a text description with the result shown in the embedded 3D viewer.

![Text to 3D](screenshots/Picture1.png)

### Image → 3D
Uploading a reference image and generating a model based on it.

![Image to 3D](screenshots/Picture2.png)

### Viewing the finished model
Interactive preview of the generated 3D model with export options.

![Model preview](screenshots/Picture3.png)

## Tech Stack

- **[Next.js 16](https://nextjs.org)** (App Router) + **React 19** + **TypeScript**
- **[Three.js](https://threejs.org)** + **[@react-three/fiber](https://github.com/pmndrs/react-three-fiber)** + **[@react-three/drei](https://github.com/pmndrs/drei)** — 3D rendering and viewing
- **[MongoDB](https://www.mongodb.com)** + **Mongoose** — generation storage
- **[Tailwind CSS 4](https://tailwindcss.com)** — styling
- **Meshy AI API** — external 3D model generation service

## Architecture

```
src/
├── app/
│   ├── page.tsx                      # Home page (UI)
│   ├── layout.tsx
│   └── api/
│       ├── generate/                 # POST — text → 3D
│       ├── generate-from-image/      # POST — image → 3D
│       ├── generations/              # GET — history / single generation
│       └── proxy/                    # GET — proxy for GLB files
├── components/
│   ├── PromptForm.tsx                # Text prompt form
│   ├── ImageTo3DForm.tsx             # Image upload form
│   ├── CurrentGeneration.tsx         # Current result
│   ├── Viewer3D.tsx                  # Interactive 3D viewer
│   └── HistoryList.tsx               # History list
├── lib/
│   ├── aiClient.ts                   # Meshy AI API client
│   ├── backgroundWorker.ts           # Background task processing
│   ├── generationModel.ts            # Mongoose model
│   ├── db.ts                         # MongoDB connection
│   ├── storage.ts
│   └── glbCache.ts                   # GLB file cache
└── types/
    └── generation.ts                 # Shared types
```

## Getting Started

### Prerequisites

- Node.js 18+
- A running MongoDB database
- An API key for the [Meshy AI](https://www.meshy.ai) service

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env.local` file in the project root:

   ```env
   AI3D_API_URL=https://api.meshy.ai/openapi/v2/text-to-3d
   AI3D_IMAGE_API_URL=https://api.meshy.ai/openapi/v1/image-to-3d
   AI3D_API_KEY=your_meshy_key
   MONGODB_URI=mongodb://localhost:27017/ai-3d-generator
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command         | Description                       |
| --------------- | --------------------------------- |
| `npm run dev`   | Start the development server      |
| `npm run build` | Build the production version      |
| `npm run start` | Start the production server       |
| `npm run lint`  | Lint the code with ESLint         |

## How It Works

1. The user picks a mode — text or image — and submits a request.
2. The backend (`/api/generate` or `/api/generate-from-image`) creates a task in Meshy AI and stores its status in MongoDB.
3. A background worker polls the task status until generation completes.
4. The finished model (GLB) and metadata are stored in the database.
5. The client loads the model through the `/api/proxy` endpoint and renders it in the Three.js-based 3D viewer.
