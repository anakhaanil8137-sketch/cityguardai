import json
import os
import statistics
import uuid
from datetime import datetime, timezone
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv


load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash")
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"

app = FastAPI(title="CityGuard AI API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    history: list[ChatMessage] = Field(default_factory=list)
    context: dict[str, Any] | None = None


class IncidentRequest(BaseModel):
    incident_type: str = "General Incident"
    location: str = "Unknown"
    severity: str = "medium"
    description: str


class ReportRequest(BaseModel):
    incident_id: str
    incident_type: str
    zone: str
    severity: str
    start_time: str
    description: str
    actions_taken: list[str] = Field(default_factory=list)
    resources_deployed: list[str] = Field(default_factory=list)
    outcome: str = ""


class AnomalyRequest(BaseModel):
    zone: str
    metric_type: str
    values: list[float]
    timestamps: list[str]


async def ask_gemini(prompt: str, system: str = "") -> str | None:
    if not GEMINI_API_KEY:
        return None

    body = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.35, "maxOutputTokens": 900},
    }
    if system:
        body["systemInstruction"] = {"parts": [{"text": system}]}

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(GEMINI_URL, params={"key": GEMINI_API_KEY}, json=body)
        response.raise_for_status()
        data = response.json()
        parts = data["candidates"][0]["content"]["parts"]
        return "".join(part.get("text", "") for part in parts).strip()
    except (httpx.HTTPError, KeyError, IndexError) as exc:
        raise HTTPException(status_code=502, detail=f"Gemini request failed: {exc}") from exc


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def fallback_city_status() -> dict[str, Any]:
    zones = [
        {"name": "Downtown", "status": "high", "incidents": 3, "response_units": 8},
        {"name": "Residential North", "status": "medium", "incidents": 2, "response_units": 5},
        {"name": "Industrial West", "status": "critical", "incidents": 5, "response_units": 11},
        {"name": "Medical District", "status": "low", "incidents": 1, "response_units": 6},
        {"name": "Port Area", "status": "medium", "incidents": 2, "response_units": 4},
        {"name": "Suburban East", "status": "low", "incidents": 0, "response_units": 3},
    ]
    return {
        "city": "Metro City",
        "updated_at": now_iso(),
        "overall_status": "elevated",
        "active_incidents": sum(zone["incidents"] for zone in zones),
        "critical_incidents": sum(1 for zone in zones if zone["status"] == "critical"),
        "available_units": 37,
        "zones": zones,
        "alerts": [
            "Industrial West chemical alarm under verification",
            "Downtown traffic gridlock affecting emergency routing",
            "Medical District operating normally",
        ],
    }


def report_fallback(payload: ReportRequest) -> str:
    actions = ", ".join(payload.actions_taken) or "Initial assessment completed"
    resources = ", ".join(payload.resources_deployed) or "Standard response resources"
    outcome = payload.outcome or "Situation remains under active monitoring."
    return (
        f"Incident {payload.incident_id} was logged as a {payload.severity} "
        f"{payload.incident_type} in {payload.zone} beginning at {payload.start_time}.\n\n"
        f"Summary: {payload.description}\n\n"
        f"Actions taken: {actions}.\n"
        f"Resources deployed: {resources}.\n"
        f"Outcome/current status: {outcome}\n\n"
        "Recommendation: Continue command-center monitoring, keep field units updated "
        "every 15 minutes, and document all status changes until the incident is closed."
    )


def anomaly_fallback(payload: AnomalyRequest) -> dict[str, Any]:
    if not payload.values:
        raise HTTPException(status_code=400, detail="values cannot be empty")
    mean = statistics.fmean(payload.values)
    spread = statistics.pstdev(payload.values) or 1
    latest = payload.values[-1]
    z_score = abs(latest - mean) / spread
    score = max(0, min(100, round(z_score * 28)))
    anomaly = score >= 55 or latest > mean + (2 * spread)
    alert = "critical" if score >= 85 else "high" if score >= 70 else "medium" if anomaly else "low"
    trend = "rising" if payload.values[-1] > payload.values[0] else "falling"
    return {
        "anomaly_detected": anomaly,
        "anomaly_score": score,
        "trend": trend,
        "alert_level": alert,
        "pattern": "late-series spike" if anomaly else "within expected range",
        "explanation": (
            f"{payload.metric_type} in {payload.zone} is {trend}. "
            f"The latest reading is {latest:.1f}, compared with a baseline near {mean:.1f}."
        ),
        "recommended_action": (
            "Dispatch an operator to validate sensors and prepare response units."
            if anomaly
            else "Continue normal monitoring cadence."
        ),
    }


@app.get("/api/city-status")
async def city_status() -> dict[str, Any]:
    return fallback_city_status()


@app.post("/api/chat")
async def chat(payload: ChatRequest) -> dict[str, Any]:
    history = "\n".join(f"{item.role}: {item.content}" for item in payload.history[-6:])
    prompt = (
        "You are assisting an emergency operations dashboard.\n"
        f"City context JSON: {json.dumps(payload.context or {}, default=str)}\n"
        f"Recent chat:\n{history}\n"
        f"User: {payload.message}\n"
        "Answer concisely with operationally useful next steps."
    )
    answer = await ask_gemini(prompt, "You are CityGuard AI, a calm emergency operations assistant.")
    if not answer:
        answer = (
            "Gemini is not configured yet. Based on the current dashboard, prioritize "
            "critical incidents, confirm resource availability, and refresh city status "
            "before dispatch decisions."
        )
    return {"reply": answer, "provider": "gemini" if GEMINI_API_KEY else "local-fallback"}


@app.post("/api/analyze-incident")
async def analyze_incident(payload: IncidentRequest) -> dict[str, Any]:
    prompt = (
        "Analyze this emergency incident and return practical response guidance.\n"
        f"Type: {payload.incident_type}\nLocation: {payload.location}\n"
        f"Severity: {payload.severity}\nDescription: {payload.description}"
    )
    analysis = await ask_gemini(prompt, "Return concise emergency response analysis.")
    if not analysis:
        analysis = (
            f"Treat this as a {payload.severity} priority {payload.incident_type}. "
            "Secure the area, validate reports, assign nearest available units, and "
            "escalate if public safety risk increases."
        )
    return {"analysis": analysis, "created_at": now_iso()}


@app.post("/api/generate-report")
async def generate_report(payload: ReportRequest) -> dict[str, Any]:
    prompt = (
        "Draft a formal emergency management incident report from this JSON. "
        "Use clear headings and official tone.\n"
        f"{payload.model_dump_json(indent=2)}"
    )
    report = await ask_gemini(prompt, "You write concise official incident reports.")
    return {
        "report_id": f"RPT-{uuid.uuid4().hex[:8].upper()}",
        "generated_at": now_iso(),
        "report": report or report_fallback(payload),
    }


@app.post("/api/detect-anomalies")
async def detect_anomalies(payload: AnomalyRequest) -> dict[str, Any]:
    return anomaly_fallback(payload)
