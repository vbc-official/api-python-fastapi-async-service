# Async Python Microservices with FastAPI, Pydantic, and Lifespan (Microservices Python Bất đồng bộ với FastAPI, Pydantic và Lifespan)

> **Category / Danh mục:** Backend & API Architecture | **Repository:** `vbc-official/api-python-fastapi-async-service` | **License:** MIT

- **EN:** Builds high-concurrency Python microservices using FastAPI, Pydantic v2, async SQLAlchemy/httpx, lifespan resource management, and strict event-loop hygiene.
- **VI:** **Microservices Python Bất đồng bộ với FastAPI, Pydantic và Lifespan** - Xây dựng microservices Python đồng thời cao bằng FastAPI, Pydantic v2, SQLAlchemy/httpx bất đồng bộ, quản lý tài nguyên lifespan và giữ sạch event-loop.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Async Python Microservices with FastAPI, Pydantic, and Lifespan** (**Microservices Python Bất đồng bộ với FastAPI, Pydantic và Lifespan**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Building async Python REST APIs, ML inference gateways, or data-orchestration services with automatic OpenAPI docs.
- Migrating legacy sync Flask/Django views or FastAPI apps using deprecated @app.on_event hooks.
- Diagnosing event-loop blocking or connection-pool exhaustion in async Python services.

**Sample Prompts (EN / VI):**
- *"Use `api-python-fastapi-async-service` to execute Async Python Microservices with FastAPI, Pydantic, and Lifespan for my current project."*
- *"Áp dụng skill `api-python-fastapi-async-service` (Microservices Python Bất đồng bộ với FastAPI, Pydantic và Lifespan) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Async Python Microservices with FastAPI, Pydantic, and Lifespan."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Never block the asyncio event loop: use async I/O drivers (asyncpg, httpx, aiobotocore) in async def routes, or use def routes so FastAPI runs them in the AnyIO threadpool.
- Lifespan context manager: initialize and cleanly close DB engines, httpx.AsyncClient, and Redis pools inside @asynccontextmanager lifespan.
- Pydantic v2 at the edges: enforce strict input/output models and BaseSettings configuration validation.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Python & FastAPI Versions** | Python 3.11+ with FastAPI, Pydantic v2, and Uvicorn/Gunicorn. |
| **Database & Clients** | Async SQLAlchemy 2.0 + asyncpg, Redis-py asyncio, and shared httpx.AsyncClient. |
| **Concurrency Profile** | I/O-bound vs CPU-bound endpoints (ML inference, numpy/pandas processing). |
| **Deployment Model** | Containerized Uvicorn workers behind a reverse proxy or Kubernetes. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Python & FastAPI Versions": "<Python 3.11+ with FastAPI, Pydantic v2, and Uvic>",
  "Database & Clients": "<Async SQLAlchemy 2.0 + asyncpg, Redis-py asyncio>",
  "Concurrency Profile": "<I/O-bound vs CPU-bound endpoints (ML inference, >",
  "Deployment Model": "<Containerized Uvicorn workers behind a reverse p>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Configure Lifespan and Shared Clients
  - Create an async lifespan(app: FastAPI) context manager storing shared DB sessionmakers, Redis, and httpx.AsyncClient on app.state.
  - Configure explicit connection pool sizes (pool_size, max_overflow, pool_pre_ping=True) and HTTP client timeouts.

### Step 2: Define Pydantic v2 Schemas & Settings
  - Separate Request, Response (with ConfigDict(from_attributes=True)), and internal Domain models.
  - Load environment variables via pydantic-settings BaseSettings with @lru_cache dependency injection.

### Step 3: Enforce Async vs Sync Route Hygiene
  - Use async def ONLY when all I/O inside the route and its dependencies is genuinely non-blocking async.
  - Use standard def (or run_in_threadpool) for synchronous libraries (like boto3, psycopg2, or CPU-bound work) so the event loop stays responsive.

### Step 4: Structure Dependencies and Transaction Scope
  - Provide get_db_session() as an async generator dependency yielding an AsyncSession with explicit commit/rollback handling.
  - Avoid N+1 lazy-loading errors in async SQLAlchemy by using selectinload/joinedload and expire_on_commit=False.

### Step 5: Test with AsyncClient and Lifespan
  - Use httpx.AsyncClient(transport=ASGITransport(app=app)) with LifespanManager in pytest-asyncio.
  - Override dependencies via app.dependency_overrides for isolated unit and integration tests.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Zero blocking calls (time.sleep, requests.get, sync SQL) inside async def handlers.
- Always set expire_on_commit=False on async_sessionmaker to prevent implicit synchronous IO on attribute access after commit.
- Replace deprecated @app.on_event('startup'/'shutdown') with lifespan.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Calling requests.get() or sync SQLAlchemy inside async def, freezing the entire Uvicorn worker for all concurrent users.
- [!] Creating a new httpx.AsyncClient() per request instead of reusing a lifespan-managed client, exhausting ephemeral ports.
- [!] Triggering SQLAlchemy MissingGreenlet errors by accessing lazy-loaded relationships outside an active async query.

### Verification Checklist
- [ ] FastAPI app using @asynccontextmanager lifespan for all shared pools.
- [ ] Pydantic v2 request/response schemas and BaseSettings config.
- [ ] Async SQLAlchemy 2.0 session dependency with explicit eager-loading patterns.
- [ ] pytest-asyncio test suite exercising endpoints through ASGITransport.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/api-python-fastapi-async-service.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\api-python-fastapi-async-service` (Windows) or `~/.gemini/config/plugins/api-python-fastapi-async-service` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/api-python-fastapi-async-service/` into `.agents/skills/api-python-fastapi-async-service` or `.claude/skills/api-python-fastapi-async-service`.

### Repository Layout / Cấu trúc tệp
```text
api-python-fastapi-async-service/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/api-python-fastapi-async-service/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
