# PaperMind — Intelligent Research Platform

<div align="center">

![PaperMind](https://img.shields.io/badge/PaperMind-v1.0-6366F1?style=for-the-badge&logo=bookopen&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Java](https://img.shields.io/badge/Java-17+-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)

**A fully local, privacy-first AI platform for analysing research papers.**
No cloud. No subscriptions. No data ever leaves your machine.

[Features](#-features) • [Architecture](#-architecture) • [Setup](#-setup) • [Usage](#-usage) • [Author](#-author)

</div>

---

## 🧠 What is PaperMind?

PaperMind is a full-stack academic research assistant that lets you upload any research paper (PDF) and instantly get:

- **AI-generated summaries** (short and detailed)
- **Automatic topic / keyword extraction**
- **Interactive AI chat** — ask anything about the paper, general concepts, or any topic
- **Auto-generated study flashcards**
- **Side-by-side paper comparison**
- **Analytics dashboard** with charts and insights
- **Admin panel** for platform management

Everything runs **100% locally** using offline NLP models — no OpenAI, no paid APIs, no internet required after setup.

---

## ✨ Features

| Feature | Description |
|---|---|
| 📄 **PDF Upload & Parse** | Upload any research paper PDF; AI extracts text, topics, and metadata automatically |
| 🧩 **AI Summary** | Short (2-sentence) and detailed (5-sentence) summaries using LexRank NLP |
| 🏷️ **Topic Extraction** | Key topics and keywords extracted using the YAKE algorithm |
| 💬 **3-Tier AI Chat** | Answers from the paper → Wikipedia → conversational fallback |
| 🎴 **Flashcards** | Auto-generated study cards with flip animation for key concepts |
| 📊 **Analytics** | Topic distribution pie chart, upload trends, complexity scores |
| ⚖️ **Paper Comparison** | AI-powered side-by-side methodology and results comparison |
| 🛡️ **Admin Panel** | User stats, system health, AI confidence metrics |
| 🔐 **JWT Authentication** | Secure login with role-based access (Student / Researcher / Admin) |
| 🌙 **Dark UI** | Premium dark theme built with TailwindCSS |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    PaperMind Stack                       │
├──────────────┬──────────────────┬───────────────────────┤
│   Frontend   │     Backend      │      AI Service        │
│  React/Vite  │  Spring Boot     │  FastAPI (Python)     │
│  TailwindCSS │  Java 17         │  Local NLP Models     │
│  Port 5173   │  Port 8080       │  Port 8000            │
└──────┬───────┴────────┬─────────┴──────────┬────────────┘
       │                │                    │
       │   REST API     │   MySQL DB         │  NLP Processing
       └────────────────┤                    │  sumy, yake
                        │  Port 3306         │  nltk, textstat
                        └────────────────────┘
```

**Flow:**
1. User uploads a PDF via the React frontend
2. Spring Boot backend saves the file and calls the FastAPI AI service
3. FastAPI extracts text, runs NLP (summarization, keyword extraction, complexity scoring)
4. Results are stored in MySQL and returned to the frontend
5. Chat queries go through Backend → FastAPI → 3-tier retrieval (paper + Wikipedia + conversational)

---

## 💻 Prerequisites

| Tool | Version | Purpose |
|---|---|---|
| Java JDK | 17+ | Spring Boot backend |
| Maven | 3.8+ | Java build tool |
| Node.js | 18+ | React frontend |
| Python | 3.10+ | AI service |
| MySQL | 8.0+ | Database |

---

## 🛠️ Setup

### 1. Clone the Repository

```bash
git clone https://github.com/malikmahmad/PaperMind.git
cd PaperMind
```

### 2. Database Setup

Start MySQL and ensure it is running on port `3306`. The backend auto-creates the `research_db` database on first run.

Default credentials in `backend/src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/research_db?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=123456
```
> Change `username` and `password` to match your local MySQL setup.

### 3. AI Service Setup

```bash
cd ai-service

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Install dependencies
pip install fastapi uvicorn pydantic PyPDF2 sumy yake textstat nltk python-multipart wikipedia-api six

# Download NLTK data
python -c "import nltk; nltk.download('punkt'); nltk.download('punkt_tab')"
```

### 4. Backend Setup

```bash
cd backend
mvn clean install
```

### 5. Frontend Setup

```bash
cd frontend
npm install
```

---

## 🚀 Running the Application

Open **4 separate terminals** and run each command:

```bash
# Terminal 1 — MySQL
mysql -u root -p

# Terminal 2 — Backend (http://localhost:8080)
cd backend
mvn spring-boot:run

# Terminal 3 — AI Service (http://localhost:8000)
cd ai-service
venv\Scripts\activate
python main.py

# Terminal 4 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

Then open **http://localhost:5173** in your browser.

---

## 📸 Screenshots

### Login Page
> Dark split-screen login with animated gradient background and role selection

### Dashboard — Upload
> Drag-and-drop PDF upload with AI analysis status

### Dashboard — My Library
> Paper library with AI analysis panel (Summary · Chat · Flashcards tabs)

### Analytics Dashboard
> Topic distribution charts and upload trends with Recharts

---

## 🤖 AI Chat — 3-Tier Intelligence

PaperMind's chat works in three layers:

```
User Question
      │
      ▼
1. Paper Search ──── Finds relevant sentences from the uploaded PDF
      │                using intent mapping + stemming + TF-IDF scoring
      │
      ▼
2. Wikipedia ──────── Falls back to Wikipedia for general knowledge
      │                "What is a neural network?" → Wikipedia answer
      │                                            + paper excerpt
      ▼
3. Conversational ─── Handles greetings, identity, capability questions
                       "Hi", "Who are you?", "What can you do?"
```

---

## 📦 Python Libraries

| Library | Purpose |
|---|---|
| **FastAPI** | High-performance async web framework |
| **Uvicorn** | ASGI server |
| **PyPDF2** | PDF text extraction |
| **Sumy** | LexRank extractive summarization |
| **YAKE** | Unsupervised keyword extraction |
| **Textstat** | Readability and complexity scoring |
| **NLTK** | Sentence tokenization |
| **wikipedia-api** | General knowledge fallback for chat |

---

## 🔐 API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get JWT token |

### Papers
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/papers/upload` | Upload and analyse a PDF |
| GET | `/api/papers` | Get all papers for current user |
| POST | `/api/papers/chat` | Chat with a paper |
| GET | `/api/papers/{id}/flashcards` | Get flashcards for a paper |
| POST | `/api/papers/compare` | Compare two papers |

### Analytics & Admin
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/analytics` | Get analytics data |
| GET | `/api/admin/stats` | Admin statistics (Admin role only) |

---

## 🗂️ Project Structure

```
PaperMind/
├── ai-service/                 # Python FastAPI AI microservice
│   └── main.py                 # NLP endpoints (parse, chat, flashcards, compare)
│
├── backend/                    # Java Spring Boot REST API
│   └── src/main/java/
│       ├── controller/         # REST controllers
│       ├── service/            # Business logic
│       ├── entity/             # JPA entities (User, ResearchPaper)
│       ├── repository/         # Spring Data JPA repositories
│       ├── security/           # JWT authentication
│       └── dto/                # Data transfer objects
│
├── frontend/                   # React + Vite frontend
│   └── src/
│       ├── pages/              # Login, Register, Dashboard
│       ├── components/         # PaperUpload, PaperViewer, ChatPanel,
│       │                       # Flashcards, AnalyticsDashboard,
│       │                       # ComparePapers, AdminDashboard
│       └── services/           # Axios API client
│
└── README.md
```

---

## 🔮 Future Improvements

- [ ] Multi-paper chat (ask questions across multiple papers simultaneously)
- [ ] Citation extraction and bibliography generation
- [ ] Export summaries and flashcards to PDF/DOCX
- [ ] Paper recommendation based on topics
- [ ] Advanced NLP with local LLM (Ollama integration)
- [ ] Batch upload multiple papers at once
- [ ] Mobile responsive layout
- [ ] Dark/Light theme toggle

---

## 👨‍💻 Author

**Muhammad Ahmad**

> Built PaperMind as a fully local, privacy-first research assistant platform.
> All NLP processing runs on your machine — no cloud APIs, no subscriptions, no data leaks.

[![GitHub](https://img.shields.io/badge/GitHub-malikmahmad-181717?style=for-the-badge&logo=github)](https://github.com/malikmahmad)

---

## 📄 License

This project is licensed under the **MIT License** — free to use, modify, and distribute.

---

<div align="center">
  <strong>PaperMind</strong> — Read smarter, research faster.
  <br/>
  <sub>Built with React · Spring Boot · FastAPI · MySQL · Local NLP</sub>
</div>
