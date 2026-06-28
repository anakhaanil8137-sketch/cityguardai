# 🛡️ CityGuard AI — Emergency Decision Intelligence Platform

An AI-powered platform for emergency coordinators to analyze incidents, predict risks, and make better decisions in real time.

## 🏗️ Architecture

```
cityguard-ai/
├── backend/          # FastAPI + Claude AI
│   ├── main.py       # All API routes
│   ├── requirements.txt
│   └── .env.example
└── frontend/         # React + Recharts
    ├── src/
    │   ├── App.jsx
    │   ├── components/
    │   │   ├── Sidebar.jsx
    │   │   ├── TopBar.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── IncidentMap.jsx
    │   │   ├── AIChat.jsx
    │   │   ├── IncidentAnalyzer.jsx
    │   │   ├── AnomalyLab.jsx
    │   │   └── ReportGenerator.jsx
    │   ├── hooks/
    │   │   └── useCityStatus.js
    │   └── data/
    │       └── api.js
    └── package.json
```

## 🚀 Quick Start

### 1. Get your Anthropic API key

Sign up at https://console.anthropic.com and copy your API key.

### 2. Backend setup

```bash
cd backend

# Copy env file and add your key
cp .env.example .env
# Edit .env and set: ANTHROPIC_API_KEY=sk-ant-...

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Mac/Linux
# OR: venv\Scripts\activate     # Windows

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000 API docs at: http://localhost:8000/docs

### 3. Frontend setup (new terminal)

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:5173

## ✨ Features


| Module                | Description                                                            |
| --------------------- | ---------------------------------------------------------------------- |
| **Dashboard**         | Live KPIs, incident trend charts, zone risk matrix, live alerts        |
| **Incident Map**      | SVG city map with animated incident markers & zone risk overlay        |
| **AI Assistant**      | Natural language Q&A with full city context (Claude-powered)           |
| **Incident Analyzer** | AI risk scoring, escalation prediction, resource recommendations       |
| **Anomaly Lab**       | AI pattern detection on 6 sensor metric types with chart visualization |
| **Report Generator**  | One-click formal incident report generation via AI                     |

## 🔌 API Endpoints


| Method | Path                    | Description                              |
| ------ | ----------------------- | ---------------------------------------- |
| GET    | `/api/city-status`      | Live city metrics, incidents, zone risks |
| POST   | `/api/chat`             | Natural language AI assistant            |
| POST   | `/api/analyze-incident` | AI incident risk analysis                |
| POST   | `/api/generate-report`  | AI formal report generation              |
| POST   | `/api/detect-anomalies` | AI anomaly detection on sensor data      |

## 🛠️ VS Code Tips

1. Install the **Python** and **ES7+ React** extensions
2. Open the project root in VS Code
3. Use the **Split Terminal** to run backend + frontend side by side
4. Enable **Auto Save** for hot reload to work smoothly
