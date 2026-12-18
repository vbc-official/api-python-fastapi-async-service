#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="038"
SKILL_SLUG="api-python-fastapi-async-service"
REPO_URL="https://github.com/vbc-official/api-python-fastapi-async-service.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Python & FastAPI Versions" "Python 3.11+ with FastAPI, Pydantic v2, and Uvicorn/Gunicorn."
  printf '  - %s: %s\n' "Database & Clients" "Async SQLAlchemy 2.0 + asyncpg, Redis-py asyncio, and shared httpx.AsyncClient."
  printf '  - %s: %s\n' "Concurrency Profile" "I/O-bound vs CPU-bound endpoints (ML inference, numpy/pandas processing)."
  printf '  - %s: %s\n' "Deployment Model" "Containerized Uvicorn workers behind a reverse proxy or Kubernetes."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] FastAPI app using @asynccontextmanager lifespan for all shared pools."
  printf '%s\n' "2. [ ] Pydantic v2 request/response schemas and BaseSettings config."
  printf '%s\n' "3. [ ] Async SQLAlchemy 2.0 session dependency with explicit eager-loading patterns."
  printf '%s\n' "4. [ ] pytest-asyncio test suite exercising endpoints through ASGITransport."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
