#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function renderFullPlaybook(payload) {
  const val = validateInput(payload || {});
  const out = [
    `# Playbook: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `Ready: ${val.ready} (${val.readinessPercent}%)`,
    "",
    "## Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((s, i) => {
    out.push(`${i + 1}. ${s.stepTitle}`);
    s.actions.forEach((a) => out.push(`   - ${a}`));
  });
  out.push("", "## Rules");
  SKILL_SPEC.rules.forEach((r) => out.push(`- ${r}`));
  return out.join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
