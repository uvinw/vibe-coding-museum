# 🎨 The Museum of Vibe Coding

<div align="center">

A modern platform for showcasing, analyzing, and preserving code repositories with AI-powered insights.

**[Features](#-features) • [Tech Stack](#-tech-stack) • [Quick Start](#-quick-start) • [Documentation](#-documentation)**

</div>

---

## 📖 Overview

**The Museum of Vibe Coding** is a full-stack application that transforms uploaded code repositories into beautifully preserved "museum exhibits". Each repository is stored with its complete file structure, metadata, and screenshots, while an intelligent AI agent automatically analyzes the codebase to detect languages, frameworks, libraries, and tools.

### ✨ Features

- **📦 Repository Upload & Storage** - Upload code repositories as ZIP files with screenshots
- **🤖 AI-Powered Analysis** - Automatic detection of languages, frameworks, UI libraries, build tools, and more
- **🗂️ Smart Organization** - Browse your code library with an elegant, user-friendly interface
- **🔍 Deep Code Exploration** - View complete file trees and read source code directly in the browser
- **☁️ Cloud Storage** - Scalable storage using Google Cloud Storage
- **👤 User Authentication** - Profile management and personalized experiences
- **🎭 Beautiful UI** - Modern, responsive design with psychedelic visual aesthetics
- **📊 Metadata Management** - Comprehensive metadata tracking for each repository

---

## 🛠️ Tech Stack

### Frontend
- **React 19** - Modern UI library with latest features
- **TypeScript** - Type-safe development
- **Vite** - Lightning-fast build tool and dev server
- **Lucide React** - Beautiful icon library
- **Custom CSS** - Tailwind-inspired utility classes with custom "vibe" theme

### Backend
- **Python 3.x** - Core backend language
- **FastAPI** - High-performance async web framework
- **Google Cloud Storage** - Scalable object storage
- **LangChain** - AI agent orchestration
- **Google Gemini** - Advanced LLM for code analysis
- **SQLAlchemy** - Database ORM
- **SQLite** - Lightweight embedded database

### AI Analysis
- **LangChain Agents** - Intelligent tool-using agents
- **Google Gemini API** - State-of-the-art language model
- **Custom Tools** - File listing, reading, and metadata extraction

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v16 or higher)
- **Python 3.8+**
- **Google Cloud Account** (for GCS bucket)
- **Google Gemini API Key** (for AI analysis)

### Installation

#### 1. Clone the Repository

```bash
git clone <repository-url>
cd "the vibes"
```

#### 2. Backend Setup

```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Configure GCP authentication
gcloud auth application-default login

# Create GCS bucket (if needed)
gsutil mb -l europe-west1 gs://vibe-coding-museum-bucket

# Set Gemini API key
export GOOGLE_API_KEY="your-gemini-api-key"

# Start the backend server
python main.py
```

The backend will be running at `http://localhost:8000`

#### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be running at `http://localhost:5173` (or another port shown in terminal)

---

## 📚 Documentation

### Backend Architecture

The backend is organized as a minimal, cloud-native object storage system:

```
backend/
├── api.py                  # FastAPI routes and endpoints
├── storage_backend.py      # GCS operations and data management
├── agentic_analyzer.py     # AI-powered code analysis
├── models.py               # Database models
├── main.py                 # Application entry point
└── requirements.txt        # Python dependencies
```

#### Key API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/repos/` | Upload a new repository with optional screenshots |
| `GET` | `/repos/{repo_id}/meta` | Fetch repository metadata |
| `GET` | `/repos/{repo_id}/tree` | Get the complete file tree structure |
| `GET` | `/repos/{repo_id}/file?path=...` | Retrieve specific file contents |
| `GET` | `/repos/{repo_id}/screenshots` | Get screenshot URLs |

#### Storage Layout

All repositories are stored in GCS with the following structure:

```
gs://vibe-coding-museum-bucket/
└── repos/
    └── {repo_id}/
        ├── meta.json                 # Metadata (URL, timestamps, etc.)
        ├── files/                    # Complete source code
        │   ├── README.md
        │   ├── src/
        │   │   └── main.py
        │   └── ...
        └── screenshots/              # Visual assets
            ├── 0.png
            └── 1.png
```

### Frontend Architecture

The frontend is a modern React application with component-based architecture:

```
frontend/
├── App.tsx                 # Main application component
├── components/
│   ├── AuthModal.tsx       # Authentication interface
│   ├── LibraryView.tsx     # Repository gallery
│   ├── UploadView.tsx      # Upload interface
│   ├── DetailsView.tsx     # Repository details
│   ├── ProfileView.tsx     # User profile
│   ├── RepoCard.tsx        # Repository card component
│   └── ui/                 # Reusable UI components
├── services/
│   ├── authService.ts      # Authentication logic
│   └── repoService.ts      # Repository API calls
└── types.ts                # TypeScript type definitions
```

### AI-Powered Analysis

The agentic analyzer uses LangChain to intelligently explore repositories:

1. **File Discovery** - Lists all files in the repository (excluding build artifacts)
2. **Strategic Reading** - Reads key files like `package.json`, config files, and source code
3. **Pattern Detection** - Identifies languages, frameworks, libraries, and tools
4. **Confidence Scoring** - Assigns confidence levels to detected technologies
5. **Structured Output** - Returns organized JSON with categorized findings

**Detected Categories:**
- Languages (JavaScript, TypeScript, Python, etc.)
- Frameworks (React, Next.js, FastAPI, etc.)
- UI Libraries (Tailwind CSS, Material-UI, etc.)
- Build Tools (Vite, webpack, etc.)
- Testing Frameworks (Jest, Vitest, Cypress, etc.)
- State Management (Redux, Zustand, etc.)

---

## 🎯 Usage Examples

### Upload a Repository (CLI)

```bash
curl -X POST "http://localhost:8000/repos/" \
  -F "repo_zip=@my-project.zip" \
  -F "url=https://github.com/username/my-project" \
  -F "screenshots=@screenshot1.png" \
  -F "screenshots=@screenshot2.png"
```

### Fetch Repository Metadata

```bash
curl "http://localhost:8000/repos/{repo_id}/meta"
```

### Get File Tree

```bash
curl "http://localhost:8000/repos/{repo_id}/tree"
```

### Read a Specific File

```bash
curl "http://localhost:8000/repos/{repo_id}/file?path=src/main.py"
```

---

## 🔧 Configuration

### Environment Variables

**Backend:**
- `GOOGLE_API_KEY` - Your Google Gemini API key for AI analysis
- `GCS_BUCKET_NAME` - Google Cloud Storage bucket name (default: `vibe-coding-museum-bucket`)

**Frontend:**
- `VITE_API_URL` - Backend API URL (default: `http://localhost:8000`)

### GCS Bucket Configuration

1. Create a GCS bucket in your desired region
2. Configure public access for screenshot URLs (optional)
3. Update bucket name in `storage_backend.py` if needed
4. Ensure service account has proper permissions

---

## 🎨 Features in Detail

### Repository Upload Flow

1. User selects a ZIP file and optionally adds screenshots
2. Frontend sends multipart form data to backend
3. Backend extracts the ZIP and uploads files to GCS
4. AI analyzer inspects the code in the background
5. Metadata is stored and repository becomes searchable
6. User can browse, view, and explore the repository

### AI Analysis Process

The agentic analyzer uses a sophisticated multi-step process:

```python
# The agent has access to custom tools:
- list_files()        # Discover repository structure
- read_file()         # Read file contents
- upsert_tool_used()  # Record detected technologies
```

The AI strategically navigates the codebase, reading configuration files and source code to build a comprehensive technology profile.

### User Interface

- **Library View** - Grid of repository cards with screenshots
- **Upload View** - Drag-and-drop file upload with preview
- **Details View** - Complete file browser and code viewer
- **Profile View** - User information and settings
- **Responsive Design** - Works beautifully on desktop and mobile

---

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Test the analyzer
python test_analyzer.py

# Run integration tests
python test_integration.py
```

### Frontend Development

```bash
cd frontend

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🤝 Contributing

This project is designed to be extended by coding agents and developers alike:

1. **Add New Storage Backends** - Implement S3, MinIO, or local filesystem
2. **Enhance AI Analysis** - Add support for more languages and frameworks
3. **Improve UI** - Add new views, visualizations, or features
4. **Extend API** - Create new endpoints for additional functionality

### Development Tips

- Backend uses **hot reload** - changes are reflected immediately
- Frontend uses **Vite HMR** - instant updates in the browser
- All storage operations go through `storage_backend.py` for easy porting
- API endpoints are documented at `http://localhost:8000/docs`

---

## 📄 License

This project is open source and available for educational and demonstration purposes.

---

## 🙏 Acknowledgments

Built with:
- [FastAPI](https://fastapi.tiangolo.com/) - Modern Python web framework
- [React](https://react.dev/) - UI library
- [LangChain](https://python.langchain.com/) - AI orchestration
- [Google Gemini](https://deepmind.google/technologies/gemini/) - Advanced LLM
- [Vite](https://vitejs.dev/) - Next generation frontend tooling

---

<div align="center">

**The Museum of Vibe Coding** © 2025

Made with ❤️ and ✨ vibe energy

</div>

