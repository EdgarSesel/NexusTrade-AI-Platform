# NexusTrade AI | Institutional Analytics Platform

**A Local-First, Hybrid AI Financial Platform integrating Real-Time Market Data, Quantitative Backtesting, and Sentiment Analysis.**

![License](https://img.shields.io/badge/license-MIT-blue)
![Stack](https://img.shields.io/badge/stack-FastAPI_React_Electron-orange)
![AI](https://img.shields.io/badge/AI-Llama3.2_Ollama-purple)
![Docker](https://img.shields.io/badge/deployment-Docker_Compose-green)

---

## 🚀 Project Overview

NexusTrade is a desktop-based financial workstation designed to bridge the gap between **Quantitative Finance** and **Generative AI**. Unlike traditional dashboards, it uses a **Hybrid Architecture** where sensitive strategy data remains local (SQLite), while market intelligence is fetched via public APIs and processed by a local LLM (Llama 3.2).

### 🏆 Key Modules (Mapped to Competencies)

1.  **Algo Lab (Quant Engine):**
    *   *Feature:* Monte Carlo simulations & Historical Backtesting using `yfinance`.
    *   *Tech:* Python (Pandas), Recharts, Moving Average crossover logic.
    *   *Advanced:* Includes an **Auto-Optimizer** using grid search algorithms to find optimal trading parameters.

2.  **Nexus Pulse (Sentiment Engine):**
    *   *Feature:* Real-time news aggregation with NLP scoring.
    *   *Tech:* **VADER** for deterministic scoring + **Llama 3.2** for semantic summarization.
    *   *Output:* "Fear & Greed" Gauge and bullet-point executive summaries.

3.  **Portfolio Manager:**
    *   *Feature:* Full CRUD position management with AI Risk Auditing.
    *   *Tech:* SQLAlchemy (Relational DB), Pydantic Validation, MUI DataGrid.

---

## 🛠 Technical Architecture

This project implements a **Microservices-ready** architecture tailored for desktop deployment.

*   **Frontend:** React 18, Vite, Electron (Process Isolation disabled for local dev), Material UI.
*   **Backend:** Python 3.11, FastAPI, Uvicorn.
*   **Data Layer:** SQLite (Local Persistence), Yahoo Finance API (Live Data).
*   **AI Layer:** Ollama (Local Inference Server) running `llama3.2`.
*   **Infrastructure:** Docker & Docker Compose for containerized backend deployment.

---

## ⚡ Quick Start

### Prerequisites
1.  **Node.js** & **Python 3.10+**
2.  **Docker Desktop** (Optional, for container mode)
3.  **Ollama** (Required for AI features):
    ```bash
    ollama run llama3.2
    ```


### Option A: Developer Mode (Hot Reload)
Run the full stack (Frontend + Backend + Electron) with one command:

    ```bash
    npm install
    npm start


### Option B: Docker Mode (Infrastructure Validation)
Run the backend in a container (Linux) talking to the host AI (Windows/Mac).
Start Backend:
    docker-compose up --build

Start Client (New Terminal):
    cd desktop-app
    npm start


🧠 Design Decisions & Trade-offs
Why Electron + Python?
Chosen to leverage Python's superior data science ecosystem (Pandas, NumPy) while maintaining a reactive, high-performance UI (React).
Why Local AI (Ollama)?
Eliminates API costs and ensures user privacy for proprietary trading strategies.
Networking:
Implemented a Proxy in Vite to handle CORS during dev, and exposed 0.0.0.0 in Docker to bridge the container-host gap.


![alt text](image-1.png)
![alt text](image.png)
![alt text](image-2.png)
![alt text](image-3.png)