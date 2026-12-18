---
name: api-python-fastapi-async-service
description: >-
  Use when: Building async Python REST APIs, ML inference gateways, or data-orchestration services with automatic OpenAPI docs. Builds high-concurrency Python microservices using FastAPI, Pydantic v2, async SQLAlchemy/httpx, lifespan resource management, and strict event-loop hygiene. Produces: FastAPI app using @asynccontextmanager lifespan for all shared pools. | Kích hoạt khi cần: Microservices Python Bất đồng bộ với FastAPI, Pydantic và Lifespan - Xây dựng microservices Python đồng thời cao bằng FastAPI, Pydantic v2, SQLAlchemy/httpx bất đồng bộ, quản lý tài nguyên lifespan và giữ sạch event-loop..
---

# Async Python Microservices with FastAPI, Pydantic, and Lifespan (Microservices Python Bất đồng bộ với FastAPI, Pydantic và Lifespan)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Backend & API Architecture | **Repository:** `vbc-official/api-python-fastapi-async-service`
> **VI Summary:** Xây dựng microservices Python đồng thời cao bằng FastAPI, Pydantic v2, SQLAlchemy/httpx bất đồng bộ, quản lý tài nguyên lifespan và giữ sạch event-loop.

## 1. When to Use / Khi nào kích hoạt
- Building async Python REST APIs, ML inference gateways, or data-orchestration services with automatic OpenAPI docs.
- Migrating legacy sync Flask/Django views or FastAPI apps using deprecated @app.on_event hooks.
- Diagnosing event-loop blocking or connection-pool exhaustion in async Python services.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Never block the asyncio event loop: use async I/O drivers (asyncpg, httpx, aiobotocore) in async def routes, or use def routes so FastAPI runs them in the AnyIO threadpool.
- Lifespan context manager: initialize and cleanly close DB engines, httpx.AsyncClient, and Redis pools inside @asynccontextmanager lifespan.
- Pydantic v2 at the edges: enforce strict input/output models and BaseSettings configuration validation.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Python & FastAPI Versions** | Python 3.11+ with FastAPI, Pydantic v2, and Uvicorn/Gunicorn. |
| **Database & Clients** | Async SQLAlchemy 2.0 + asyncpg, Redis-py asyncio, and shared httpx.AsyncClient. |
| **Concurrency Profile** | I/O-bound vs CPU-bound endpoints (ML inference, numpy/pandas processing). |
| **Deployment Model** | Containerized Uvicorn workers behind a reverse proxy or Kubernetes. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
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

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Zero blocking calls (time.sleep, requests.get, sync SQL) inside async def handlers.
- Always set expire_on_commit=False on async_sessionmaker to prevent implicit synchronous IO on attribute access after commit.
- Replace deprecated @app.on_event('startup'/'shutdown') with lifespan.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Calling requests.get() or sync SQLAlchemy inside async def, freezing the entire Uvicorn worker for all concurrent users.
- [!] Creating a new httpx.AsyncClient() per request instead of reusing a lifespan-managed client, exhausting ephemeral ports.
- [!] Triggering SQLAlchemy MissingGreenlet errors by accessing lazy-loaded relationships outside an active async query.

### Verification Checklist
- [ ] FastAPI app using @asynccontextmanager lifespan for all shared pools.
- [ ] Pydantic v2 request/response schemas and BaseSettings config.
- [ ] Async SQLAlchemy 2.0 session dependency with explicit eager-loading patterns.
- [ ] pytest-asyncio test suite exercising endpoints through ASGITransport.
