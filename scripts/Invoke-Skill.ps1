<#
.SYNOPSIS
PowerShell runner for standalone skill repository api-python-fastapi-async-service.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/api-python-fastapi-async-service'
)

$ErrorActionPreference = 'Stop'
$SkillId = '038'
$SkillSlug = 'api-python-fastapi-async-service'
$RepoUrl = 'https://github.com/vbc-official/api-python-fastapi-async-service.git'

$RequiredInputs = @(
    @{ Field = 'Python & FastAPI Versions'; Detail = 'Python 3.11+ with FastAPI, Pydantic v2, and Uvicorn/Gunicorn.' },
    @{ Field = 'Database & Clients'; Detail = 'Async SQLAlchemy 2.0 + asyncpg, Redis-py asyncio, and shared httpx.AsyncClient.' },
    @{ Field = 'Concurrency Profile'; Detail = 'I/O-bound vs CPU-bound endpoints (ML inference, numpy/pandas processing).' },
    @{ Field = 'Deployment Model'; Detail = 'Containerized Uvicorn workers behind a reverse proxy or Kubernetes.' }
)
$Checklist = @(
    'FastAPI app using @asynccontextmanager lifespan for all shared pools.',
    'Pydantic v2 request/response schemas and BaseSettings config.',
    'Async SQLAlchemy 2.0 session dependency with explicit eager-loading patterns.',
    'pytest-asyncio test suite exercising endpoints through ASGITransport.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Async Python Microservices with FastAPI, Pydantic, and Lifespan'
            Category = 'Backend & API Architecture'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
