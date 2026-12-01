param(
    [ValidateRange(1, 2147483647)]
    [int]$ExpectedRuntimeTests = 354
)

$ErrorActionPreference = "Stop"

# ==========================================
# 1. PROJECT AND REPORT CONFIGURATION
# ==========================================

$projectRoot = Split-Path -Parent $PSScriptRoot

Set-Location -LiteralPath $projectRoot

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss-fff"

$reportDirectory = Join-Path `
    (Split-Path -Parent $projectRoot) `
    "reports\search-validation"

New-Item -ItemType Directory `
    -Path $reportDirectory `
    -Force | Out-Null

$reportFile = Join-Path `
    $reportDirectory `
    "quality-verification-$timestamp.json"

$runtimeLog = Join-Path `
    $reportDirectory `
    "quality-runtime-$timestamp.txt"

$startedAt = Get-Date

$stages = [System.Collections.Generic.List[object]]::new()

$script:runtimeSummary = $null

# ==========================================
# 2. REQUIRED LOCAL TOOLS
# ==========================================

$tsc = Join-Path $projectRoot "node_modules\.bin\tsc.cmd"

$eslint = Join-Path $projectRoot "node_modules\.bin\eslint.cmd"

$next = Join-Path $projectRoot "node_modules\.bin\next.cmd"

# ==========================================
# 3. NATIVE COMMAND VERIFICATION
# ==========================================

function Invoke-CheckedCommand {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Command,

        [string[]]$Arguments = @()
    )

    & $Command @Arguments

    $exitCode = $LASTEXITCODE

    if ($exitCode -ne 0) {
        throw "Command failed: $Command (exit code $exitCode)"
    }
}

# ==========================================
# 4. VERIFICATION STAGE RUNNER
# ==========================================

function Invoke-VerificationStage {
    param(
        [int]$Number,

        [string]$Name,

        [scriptblock]$Action
    )

    Write-Host ""
    Write-Host "==========================================" `
        -ForegroundColor Cyan

    Write-Host "Stage $Number - $Name" `
        -ForegroundColor Cyan

    Write-Host "==========================================" `
        -ForegroundColor Cyan

    $stageStartedAt = Get-Date

    $status = "PASSED"

    $errorMessage = $null

    try {
        & $Action

        Write-Host "[PASS] $Name" `
            -ForegroundColor Green
    }
    catch {
        $status = "FAILED"

        $errorMessage = $_.Exception.Message

        Write-Host "[FAIL] $Name" `
            -ForegroundColor Red

        Write-Host $errorMessage `
            -ForegroundColor Red
    }

    $stageFinishedAt = Get-Date

    $duration = (
        $stageFinishedAt - $stageStartedAt
    ).TotalSeconds

    $stages.Add(
        [PSCustomObject]@{
            number = $Number
            name = $Name
            status = $status
            durationSeconds = [Math]::Round(
                $duration,
                3
            )
            error = $errorMessage
        }
    )
}

# ==========================================
# 5. DISPLAY VERIFICATION HEADER
# ==========================================

Write-Host ""
Write-Host "SHOPSPHERE SEARCH QUALITY VERIFICATION" `
    -ForegroundColor Cyan

Write-Host "Milestone: 5.9.5.4.10"
Write-Host "Project: $projectRoot"
Write-Host "Expected runtime tests: $ExpectedRuntimeTests"

# ==========================================
# STAGE 1: REQUIRED FILES
# ==========================================

Invoke-VerificationStage `
    -Number 1 `
    -Name "Required files and local tools" `
    -Action {

        $requiredFiles = @(
            "package.json",
            "tsconfig.json",
            "tsconfig.search-tests.json",
            "tsconfig.cart-tests.json",
            "src\types\searchIntegration.ts",
            "src\validations\productValidation.ts",
            "src\validations\searchQueryNormalization.ts",
            "src\validations\searchQueryConversion.ts",
            "src\validations\searchQueryValidation.ts",
            "src\validations\searchRawQueryValidation.ts",
            "src\validations\searchPagination.ts",
            "tests\searchValidationPipeline.test.cjs",
            "node_modules\.bin\tsc.cmd",
            "node_modules\.bin\eslint.cmd",
            "node_modules\.bin\next.cmd"
        )

        foreach ($file in $requiredFiles) {
            if (-not (
                Test-Path -LiteralPath $file -PathType Leaf
            )) {
                throw "Required file missing: $file"
            }

            Write-Host "[FOUND] $file"
        }

        Get-Command node -ErrorAction Stop | Out-Null
    }

# ==========================================
# STAGE 2: NEXT.JS TYPE GENERATION
# ==========================================

Invoke-VerificationStage `
    -Number 2 `
    -Name "Next.js type generation" `
    -Action {

        Invoke-CheckedCommand `
            -Command $next `
            -Arguments @("typegen")
    }

# ==========================================
# STAGE 3: TYPESCRIPT VERIFICATION
# ==========================================

Invoke-VerificationStage `
    -Number 3 `
    -Name "Application TypeScript verification" `
    -Action {

        Invoke-CheckedCommand `
            -Command $tsc `
            -Arguments @(
                "--noEmit",
                "--incremental",
                "false"
            )
    }

# ==========================================
# STAGE 4: ESLINT VERIFICATION
# ==========================================

Invoke-VerificationStage `
    -Number 4 `
    -Name "Application ESLint verification" `
    -Action {

        Invoke-CheckedCommand `
            -Command $eslint `
            -Arguments @(
                "src",
                "--max-warnings",
                "0"
            )
    }

# ==========================================
# STAGE 5: SEARCH TYPE CONTRACTS
# ==========================================

Invoke-VerificationStage `
    -Number 5 `
    -Name "Search compile-time contracts" `
    -Action {

        Invoke-CheckedCommand `
            -Command $tsc `
            -Arguments @(
                "--project",
                "tsconfig.search-tests.json",
                "--noEmit",
                "--incremental",
                "false"
            )
    }

# ==========================================
# STAGE 6: CART TYPE CONTRACTS
# ==========================================

Invoke-VerificationStage `
    -Number 6 `
    -Name "Cart compile-time contracts" `
    -Action {

        Invoke-CheckedCommand `
            -Command $tsc `
            -Arguments @(
                "--project",
                "tsconfig.cart-tests.json",
                "--noEmit",
                "--incremental",
                "false"
            )
    }

# ==========================================
# STAGE 7: RUNTIME TEST SYNTAX
# ==========================================

Invoke-VerificationStage `
    -Number 7 `
    -Name "Runtime test syntax verification" `
    -Action {

        $testFiles = @(
            Get-ChildItem -LiteralPath "tests" `
                -Recurse -File |
            Where-Object {
                $_.Extension -in @(
                    ".cjs",
                    ".mjs",
                    ".js"
                )
            }
        )

        if ($testFiles.Count -eq 0) {
            throw "No JavaScript test files found."
        }

        foreach ($file in $testFiles) {
            Invoke-CheckedCommand `
                -Command "node" `
                -Arguments @(
                    "--check",
                    $file.FullName
                )

            Write-Host "[PASS] $($file.Name)"
        }

        Write-Host "Syntax-checked files: $($testFiles.Count)"
    }

# ==========================================
# STAGE 8: COMPLETE RUNTIME REGRESSION
# ==========================================

Invoke-VerificationStage `
    -Number 8 `
    -Name "Complete runtime regression" `
    -Action {

        $testFiles = @(
            Get-ChildItem -LiteralPath "tests" `
                -Filter "*.test.cjs" -File |
            Sort-Object Name |
            Select-Object -ExpandProperty FullName
        )

        if ($testFiles.Count -eq 0) {
            throw "No runtime test files found."
        }

        & node --test --test-reporter=tap @testFiles |
            Tee-Object -FilePath $runtimeLog

        $exitCode = $LASTEXITCODE

        $output = Get-Content `
            -LiteralPath $runtimeLog -Raw

        $summary = [ordered]@{}

        foreach ($key in @(
            "tests",
            "pass",
            "fail",
            "cancelled",
            "skipped",
            "todo"
        )) {
            $pattern = "(?m)^# $key\s+(\d+)\s*$"

            $match = [regex]::Match(
                $output,
                $pattern
            )

            if (-not $match.Success) {
                throw "Missing runtime summary: $key"
            }

            $summary[$key] = [int]$match.Groups[1].Value
        }

        $script:runtimeSummary = [PSCustomObject]$summary

        if ($exitCode -ne 0) {
            throw "Runtime tests failed with exit code $exitCode"
        }

        if ($summary.tests -ne $ExpectedRuntimeTests) {
            throw (
                "Expected $ExpectedRuntimeTests tests, " +
                "found $($summary.tests)."
            )
        }

        if (
            $summary.pass -ne $ExpectedRuntimeTests -or
            $summary.fail -ne 0 -or
            $summary.cancelled -ne 0 -or
            $summary.skipped -ne 0 -or
            $summary.todo -ne 0
        ) {
            throw "Runtime acceptance requirements failed."
        }

        Write-Host "All $ExpectedRuntimeTests runtime tests passed." `
            -ForegroundColor Green
    }

# ==========================================
# 6. CALCULATE FINAL VERIFICATION STATUS
# ==========================================

$finishedAt = Get-Date

$passedStages = @(
    $stages | Where-Object {
        $_.status -eq "PASSED"
    }
).Count

$failedStages = @(
    $stages | Where-Object {
        $_.status -eq "FAILED"
    }
).Count

$overallStatus = "PASSED"

if (
    $failedStages -gt 0 -or
    $passedStages -ne 8
) {
    $overallStatus = "FAILED"
}

# ==========================================
# 7. CREATE STRUCTURED JSON REPORT
# ==========================================

$report = [PSCustomObject]@{
    project = "ShopSphere"

    milestone = "5.9.5.4.10"

    startedAt = $startedAt.ToString("o")

    finishedAt = $finishedAt.ToString("o")

    durationSeconds = [Math]::Round(
        ($finishedAt - $startedAt).TotalSeconds,
        3
    )

    totalStages = $stages.Count

    passedStages = $passedStages

    failedStages = $failedStages

    expectedRuntimeTests = $ExpectedRuntimeTests

    runtimeSummary = $script:runtimeSummary

    status = $overallStatus

    stages = @($stages.ToArray())
}

$report |
    ConvertTo-Json -Depth 10 |
    Set-Content -LiteralPath $reportFile `
        -Encoding UTF8

# ==========================================
# 8. DISPLAY FINAL SUMMARY
# ==========================================

Write-Host ""
Write-Host "==========================================" `
    -ForegroundColor Cyan

Write-Host "FINAL QUALITY VERIFICATION SUMMARY" `
    -ForegroundColor Cyan

Write-Host "==========================================" `
    -ForegroundColor Cyan

$stages |
    Format-Table `
        number,
        name,
        status,
        durationSeconds `
        -AutoSize

Write-Host "Total stages: $($stages.Count)"

Write-Host "Passed stages: $passedStages" `
    -ForegroundColor Green

Write-Host "Failed stages: $failedStages"

Write-Host "Report: $reportFile"

Write-Host "Runtime log: $runtimeLog"

if ($overallStatus -eq "PASSED") {
    Write-Host "QUALITY VERIFICATION PASSED" `
        -ForegroundColor Green

    exit 0
}

Write-Host "QUALITY VERIFICATION FAILED" `
    -ForegroundColor Red

exit 1