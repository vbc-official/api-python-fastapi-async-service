#!/usr/bin/env python3
"""Python runner and input validator for api-python-fastapi-async-service."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "038",
  "slug": "api-python-fastapi-async-service",
  "title": "Async Python Microservices with FastAPI, Pydantic, and Lifespan",
  "description": "Builds high-concurrency Python microservices using FastAPI, Pydantic v2, async SQLAlchemy/httpx, lifespan resource management, and strict event-loop hygiene.",
  "category": "Backend & API Architecture",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Python & FastAPI Versions",
      "detail": "Python 3.11+ with FastAPI, Pydantic v2, and Uvicorn/Gunicorn."
    },
    {
      "field": "Database & Clients",
      "detail": "Async SQLAlchemy 2.0 + asyncpg, Redis-py asyncio, and shared httpx.AsyncClient."
    },
    {
      "field": "Concurrency Profile",
      "detail": "I/O-bound vs CPU-bound endpoints (ML inference, numpy/pandas processing)."
    },
    {
      "field": "Deployment Model",
      "detail": "Containerized Uvicorn workers behind a reverse proxy or Kubernetes."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Configure Lifespan and Shared Clients",
      "actions": [
        "Create an async lifespan(app: FastAPI) context manager storing shared DB sessionmakers, Redis, and httpx.AsyncClient on app.state.",
        "Configure explicit connection pool sizes (pool_size, max_overflow, pool_pre_ping=True) and HTTP client timeouts."
      ]
    },
    {
      "stepTitle": "Define Pydantic v2 Schemas & Settings",
      "actions": [
        "Separate Request, Response (with ConfigDict(from_attributes=True)), and internal Domain models.",
        "Load environment variables via pydantic-settings BaseSettings with @lru_cache dependency injection."
      ]
    },
    {
      "stepTitle": "Enforce Async vs Sync Route Hygiene",
      "actions": [
        "Use async def ONLY when all I/O inside the route and its dependencies is genuinely non-blocking async.",
        "Use standard def (or run_in_threadpool) for synchronous libraries (like boto3, psycopg2, or CPU-bound work) so the event loop stays responsive."
      ]
    },
    {
      "stepTitle": "Structure Dependencies and Transaction Scope",
      "actions": [
        "Provide get_db_session() as an async generator dependency yielding an AsyncSession with explicit commit/rollback handling.",
        "Avoid N+1 lazy-loading errors in async SQLAlchemy by using selectinload/joinedload and expire_on_commit=False."
      ]
    },
    {
      "stepTitle": "Test with AsyncClient and Lifespan",
      "actions": [
        "Use httpx.AsyncClient(transport=ASGITransport(app=app)) with LifespanManager in pytest-asyncio.",
        "Override dependencies via app.dependency_overrides for isolated unit and integration tests."
      ]
    }
  ],
  "rules": [
    "Zero blocking calls (time.sleep, requests.get, sync SQL) inside async def handlers.",
    "Always set expire_on_commit=False on async_sessionmaker to prevent implicit synchronous IO on attribute access after commit.",
    "Replace deprecated @app.on_event('startup'/'shutdown') with lifespan."
  ],
  "pitfalls": [
    "Calling requests.get() or sync SQLAlchemy inside async def, freezing the entire Uvicorn worker for all concurrent users.",
    "Creating a new httpx.AsyncClient() per request instead of reusing a lifespan-managed client, exhausting ephemeral ports.",
    "Triggering SQLAlchemy MissingGreenlet errors by accessing lazy-loaded relationships outside an active async query."
  ],
  "checklist": [
    "FastAPI app using @asynccontextmanager lifespan for all shared pools.",
    "Pydantic v2 request/response schemas and BaseSettings config.",
    "Async SQLAlchemy 2.0 session dependency with explicit eager-loading patterns.",
    "pytest-asyncio test suite exercising endpoints through ASGITransport."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
