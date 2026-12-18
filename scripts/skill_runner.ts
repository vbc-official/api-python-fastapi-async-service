import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
