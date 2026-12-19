<div align="center">

<img src="docs/screenshots/login.png" alt="PaperMind Logo" width="80" style="border-radius:16px"/>

# PaperMind

### Intelligent Research Platform

**A fully local, privacy-first AI assistant for analysing research papers.**
No cloud. No subscriptions. No data ever leaves your machine.

<br/>

![Version](https://img.shields.io/badge/version-1.0.0-6366F1?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-10B981?style=flat-square)
![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square&logo=python&logoColor=white)
![Java](https://img.shields.io/badge/Java-17+-ED8B00?style=flat-square&logo=openjdk&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat-square&logo=mysql&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.168-009688?style=flat-square&logo=fastapi&logoColor=white)

<br/>

[🚀 Getting Started](#-setup) · [✨ Features](#-features) · [🏗️ Architecture](#-architecture) · [📸 Screenshots](#-screenshots) · [👨‍💻 Author](#-author)

</div>

---

## 🧠 What is PaperMind?

**PaperMind** is a full-stack academic research assistant built by **Muhammad Ahmad**. Upload any research paper in PDF format and the platform instantly analyses it using local offline NLP models — generating summaries, extracting key topics, building study flashcards, and enabling intelligent AI-powered chat with the document.

The entire platform runs on your local machine. There are no external API calls, no subscriptions, and no data ever leaves your device. It is designed for students, researchers, and academics who need powerful AI analysis tools without the cost or privacy concerns of cloud services.

---

## ✨ Features

<table>
<tr>
<td width="50%">

### 📄 PDF Upload & Analysis
Drag and drop any research paper PDF. The AI service automatically extracts full text, identifies structure, and runs all NLP pipelines in seconds.

### 🧩 AI Summarization
Get a **short 2-sentence summary** for a quick overview and a **detailed 5-sentence analysis** for deeper understanding — both generated using the LexRank extractive summarization algorithm.

### 🏷️ Topic Extraction
Automatically identifies the **top 4 key topics and keywords** from each paper using the YAKE (Yet Another Keyword Extractor) unsupervised algorithm.

### 💬 3-Tier Intelligent Chat
Ask anything in natural language. The AI searches the paper first, falls back to Wikipedia for general concepts, and handles conversational questions gracefully.

</td>
<td width="50%">

### 🎴 Study Flashcards
Auto-generates interactive flashcards from key concepts in the paper. Cards flip with a smooth 3D animation and can be navigated forward and backward.

### 📊 Analytics Dashboard
Visual insights including **topic distribution pie charts**, **upload trend line charts**, average complexity scores, and total summaries — all built with Recharts.

### ⚖️ Paper Comparison
Select any two uploaded papers and get an AI-generated **similarity score**, methodology differences, results comparison, and a final conclusion.

### 🛡️ Admin Panel
Administrators can view platform-wide stats including total users, role breakdown, papers uploaded, system health, and AI confidence averages.

</td>
</tr>
</table>

### Additional Capabilities

| | Feature | Detail |
|---|---|---|
| 🔐 | **JWT Authentication** | Secure stateless auth with role-based access control |
| 👥 | **3 User Roles** | Student · Researcher · Admin — each with appropriate access |
| 🌙 | **Premium Dark UI** | Full dark theme with glassmorphism, gradients, and smooth animations |
| 📱 | **Responsive Layout** | Works across different screen sizes |
| 🔒 | **Privacy First** | Zero cloud dependency — all processing is local |

---

## 🏗️ Architecture

PaperMind follows a **decoupled microservices architecture** with three independently running services:

```
┌─────────────────────────────────────────────────────────────────┐
│                        PaperMind Stack                          │
├──────────────────┬────────────────────┬─────────────────────────┤
│    Frontend      │      Backend       │       AI Service         │
│   React + Vite   │   Spring Boot 3    │    FastAPI (Python)     │
│   TailwindCSS    │   Java 17          │    Local NLP Models     │
│   Lucide Icons   │   Spring Security  │    sumy · yake · nltk   │
│   Recharts       │   JWT Auth         │    wikipedia-api        │
│   Port 5173      │   Port 8080        │    Port 8000            │
└──────┬───────────┴──────────┬─────────┴────────────┬────────────┘
       │    HTTP / REST       │                      │
       │◄─────────────────────┤    MySQL 8.0         │ NLP Pipeline
       │                      │    Port 3306         │
       └──────────────────────┴──────────────────────┘
```

**Request Flow:**
1. User uploads a PDF through the React frontend
2. Spring Boot backend saves the file and forwards it to the FastAPI AI service
3. FastAPI extracts text, runs summarization, keyword extraction, and complexity scoring
4. Results are persisted in MySQL and returned to the frontend as JSON
5. Chat queries flow: Frontend → Backend → FastAPI → 3-tier retrieval → response

---

## 📸 Screenshots

### 🔐 Login Page
> Secure role-based authentication with a split-screen dark layout. The left panel showcases the platform's core AI features while the right panel provides clean, minimal login controls with Student, Researcher, and Admin role selection.

<img src="docs/screenshots/login.png" alt="PaperMind Login" width="100%"/>

---

### 📝 Register Page
> Account creation with a feature highlight panel on the left showing all platform capabilities. Free forever — no credit card or subscription required.

<img src="docs/screenshots/register.png" alt="PaperMind Register" width="100%"/>

---

### 🖥️ Dashboard
> The main workspace with a dark sidebar for navigation, a paper library, and the AI analysis panel showing summaries, topics, chat interface, and flashcards in a tabbed layout.

<img src="docs/screenshots/dashboard.png" alt="PaperMind Dashboard" width="100%"/>

---

## 🤖 AI Chat — 3-Tier Intelligence Engine

PaperMind's chat system uses a layered retrieval strategy to answer any question:

```
User sends a message
        │
        ▼
┌───────────────────────────────────────────────────────┐
│  Tier 0 — Conversational                              │
│  Handles: "hi", "who are you?", "what can you do?"   │
│  → Instant hardcoded responses                        │
└───────────────────────┬───────────────────────────────┘
                        │ Not conversational?
                        ▼
┌───────────────────────────────────────────────────────┐
│  Tier 1 — Paper Search                                │
│  Intent mapping + stemming + TF-IDF sentence scoring  │
│  → Top 3 most relevant sentences from the PDF         │
└───────────────────────┬───────────────────────────────┘
                        │ Low confidence or general topic?
                        ▼
┌───────────────────────────────────────────────────────┐
│  Tier 2 — Wikipedia Fallback                          │
│  "What is a neural network?" → Wikipedia summary      │
│  → Wikipedia answer + relevant paper excerpt          │
└───────────────────────────────────────────────────────┘
```

**Intent Keywords Supported:**
`findings` · `methodology` · `results` · `conclusion` · `dataset` · `experiment` · `contribution` · `future work` · `limitations` · `abstract` · and 15+ more

---

## 💻 Prerequisites

Before running PaperMind, make sure the following are installed on your system:

| Tool | Minimum Version | Download |
|---|---|---|
| Java JDK | 17 | [Eclipse Temurin](https://adoptium.net/) |
| Apache Maven | 3.8 | [maven.apache.org](https://maven.apache.org/) |
| Node.js + npm | 18 | [nodejs.org](https://nodejs.org/) |
| Python | 3.10 | [python.org](https://www.python.org/) |
| MySQL Server | 8.0 | [mysql.com](https://www.mysql.com/) |

---

## 🛠️ Setup

### 1. Clone the Repository

```bash
git clone https://github.com/malikmahmad/PaperMind.git
cd PaperMind
```

### 2. Database Configuration

Ensure MySQL is running on port `3306`. The backend automatically creates the `research_db` database on first startup.

Open `backend/src/main/resources/application.properties` and update credentials if needed:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/research_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=123456
```

### 3. AI Service Setup

```bash
cd ai-service

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux

# Install all dependencies
pip install -r requirements.txt

# Download required NLTK language models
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

You need **4 terminals** running simultaneously:

```bash
# Terminal 1 — Start MySQL server
mysql -u root -p

# Terminal 2 — Start Spring Boot backend (http://localhost:8080)
cd backend
mvn spring-boot:run

# Terminal 3 — Start Python AI service (http://localhost:8000)
cd ai-service
venv\Scripts\activate
python main.py

# Terminal 4 — Start React frontend (http://localhost:5173)
cd frontend
npm run dev
```

Open your browser and go to: **http://localhost:5173**

> **API Documentation:** The FastAPI AI service exposes interactive Swagger docs at **http://localhost:8000/docs**

---

## 🔐 API Reference

### Authentication

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Create a new user account | No |
| `POST` | `/api/auth/login` | Login and receive JWT token | No |

### Papers

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/papers/upload` | Upload and analyse a PDF | Yes |
| `GET` | `/api/papers` | Get all papers for current user | Yes |
| `POST` | `/api/papers/chat` | Chat with a paper using AI | Yes |
| `GET` | `/api/papers/{id}/flashcards` | Generate flashcards for a paper | Yes |
| `POST` | `/api/papers/compare` | Compare two papers side by side | Yes |

### Analytics & Admin

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/analytics` | Get platform analytics and charts | Yes |
| `GET` | `/api/admin/stats` | Admin-only platform statistics | Admin |

> All protected endpoints require the header: `Authorization: Bearer <token>`

---

## 📦 Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **React 18 + Vite** | UI framework and build tool |
| **TailwindCSS** | Utility-first styling |
| **Lucide React** | Icon library |
| **Recharts** | Analytics charts |
| **Axios** | HTTP client |
| **React Router** | Client-side routing |

### Backend
| Technology | Purpose |
|---|---|
| **Spring Boot 3.2** | REST API framework |
| **Spring Security** | Authentication and authorization |
| **JWT (JJWT)** | Stateless token authentication |
| **Spring Data JPA** | Database ORM |
| **MySQL 8** | Relational database |

### AI Service
| Library | Purpose |
|---|---|
| **FastAPI** | High-performance async API framework |
| **PyPDF2** | PDF text extraction |
| **Sumy (LexRank)** | Extractive summarization |
| **YAKE** | Unsupervised keyword extraction |
| **Textstat** | Readability and complexity scoring |
| **NLTK** | Sentence tokenization |
| **wikipedia-api** | General knowledge fallback for chat |

---

## 🗂️ Project Structure

```
PaperMind/
│
├── ai-service/                         # Python FastAPI AI microservice
│   ├── main.py                         # All NLP endpoints and logic
│   └── requirements.txt                # Python dependencies
│
├── backend/                            # Java Spring Boot REST API
│   └── src/main/java/com/researchplatform/backend/
│       ├── controller/                 # REST endpoint controllers
│       │   ├── AuthController.java
│       │   ├── PaperController.java
│       │   ├── AnalyticsController.java
│       │   └── AdminController.java
│       ├── service/                    # Core business logic
│       │   ├── PaperService.java
│       │   ├── AnalyticsService.java
│       │   └── FileStorageService.java
│       ├── entity/                     # JPA database entities
│       │   ├── User.java
│       │   └── ResearchPaper.java
│       ├── security/                   # JWT authentication
│       │   ├── JwtUtil.java
│       │   ├── JwtFilter.java
│       │   └── SecurityConfig.java
│       └── dto/                        # Request / Response objects
│
├── frontend/                           # React + Vite frontend
│   └── src/
│       ├── pages/
│       │   ├── Login.jsx               # Auth page with role selection
│       │   ├── Register.jsx            # Account creation page
│       │   └── Dashboard.jsx           # Main workspace
│       ├── components/
│       │   ├── PaperUpload.jsx         # Drag & drop PDF uploader
│       │   ├── PaperViewer.jsx         # Analysis tabs (Summary/Chat/Cards)
│       │   ├── ChatPanel.jsx           # 3-tier AI chat interface
│       │   ├── Flashcards.jsx          # Flip card study tool
│       │   ├── AnalyticsDashboard.jsx  # Charts and stats
│       │   ├── ComparePapers.jsx       # Side-by-side comparison
│       │   └── AdminDashboard.jsx      # Admin statistics panel
│       └── services/
│           └── api.js                  # Axios client with JWT interceptor
│
├── docs/
│   └── screenshots/                    # App screenshots for README
│
├── LICENSE                             # MIT License
└── README.md
```

---

## 🔮 Roadmap

- [ ] **Multi-paper chat** — Ask questions across multiple papers simultaneously
- [ ] **Citation extraction** — Automatically parse and format bibliography
- [ ] **Export feature** — Download summaries and flashcards as PDF or DOCX
- [ ] **Paper recommendations** — Suggest related papers based on extracted topics
- [ ] **Local LLM integration** — Connect to Ollama for more powerful chat responses
- [ ] **Batch upload** — Upload and process multiple papers at once
- [ ] **Dark / Light theme toggle** — User preference for UI theme
- [ ] **Search & filter** — Full-text search across all uploaded papers

---

## 👨‍💻 Author

<table>
<tr>
<td align="center">
<b>Muhammad Ahmad</b><br/>
<sub>Full Stack Developer · AI Enthusiast</sub><br/><br/>
Built PaperMind as a fully local, privacy-first AI research platform.<br/>
All NLP processing runs entirely on your machine.<br/>
No cloud. No cost. No compromise on privacy.<br/><br/>

[![GitHub](https://img.shields.io/badge/GitHub-malikmahmad-181717?style=flat-square&logo=github)](https://github.com/malikmahmad)
</td>
</tr>
</table>

---

## 📄 License

This project is licensed under the **MIT License**.
See the [LICENSE](LICENSE) file for full details.

Copyright © 2026 **Muhammad Ahmad**

---

<div align="center">

**PaperMind** — Read smarter. Research faster. Stay private.

<sub>Built with React · Spring Boot · FastAPI · MySQL · Local NLP · No Cloud Required</sub>

<br/>

⭐ If you find this project useful, please consider giving it a star on GitHub!

</div>
