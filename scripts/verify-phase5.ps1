
$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot

Push-Location $projectRoot

$script:passed = 0
$script:failed = 0

# ==========================================
# VERIFY THAT PROJECT SERVERS ARE STOPPED
# ==========================================

function Test-ProjectProcesses {

    $runningProcesses = @(
        Get-CimInstance Win32_Process `
            -Filter "Name = 'node.exe'" |
        Where-Object {
            $_.CommandLine -and
            $_.CommandLine -like "*$projectRoot*"
        }
    )

    if ($runningProcesses.Count -gt 0) {

        $runningProcesses |
            Select-Object ProcessId, CommandLine |
            Format-List

        throw "Stop ShopSphere Node.js processes before verification."
    }

    Write-Host "[PASS] No matching project Node.js processes found" `
        -ForegroundColor Green
}

# ==========================================
# REUSABLE VERIFICATION FUNCTION
# ==========================================

function Invoke-Verification {

    param(
        [string]$Name,
        [scriptblock]$Action
    )

    Write-Host "`n=== $Name ===" `
        -ForegroundColor Cyan

    try {

        $global:LASTEXITCODE = 0

        & $Action

        if ($LASTEXITCODE -ne 0) {
            throw "Command failed with exit code $LASTEXITCODE"
        }

        $script:passed++

        Write-Host "[PASS] $Name" `
            -ForegroundColor Green
    }
    catch {

        $script:failed++

        Write-Host "[FAIL] $Name" `
            -ForegroundColor Red

        Write-Host $_.Exception.Message `
            -ForegroundColor Red

        throw
    }
}

# ==========================================
# MAIN VERIFICATION
# ==========================================

try {

    Write-Host "`n======================================"
    Write-Host " SHOPSPHERE PHASE 5 VERIFICATION"
    Write-Host "======================================"

    Test-ProjectProcesses

    Invoke-Verification "Prisma schema validation" {
        npm.cmd run db:validate
    }

    Invoke-Verification "Database migration status" {
        npm.cmd run db:status
    }

    Invoke-Verification "Prisma Client generation" {
        npm.cmd run db:generate
    }

    Invoke-Verification "Initial database verification" {
        npm.cmd run db:verify
    }

    Invoke-Verification "Database constraint verification" {
        npm.cmd run db:verify-constraints
    }

    Invoke-Verification "Post-constraint database verification" {
        npm.cmd run db:verify
    }

    Invoke-Verification "Next.js route type generation" {
        & ".\node_modules\.bin\next.cmd" typegen
    }

    Invoke-Verification "Full TypeScript verification" {
        & ".\node_modules\.bin\tsc.cmd" --noEmit
    }

    Invoke-Verification "ESLint verification" {
        & ".\node_modules\.bin\eslint.cmd" `
            src prisma prisma.config.ts
    }

    Invoke-Verification "145 runtime regression tests" {
        node --test `
            tests/cartReducer.test.cjs `
            tests/productUtils.test.cjs `
            tests/cartStorage.test.cjs `
            tests/productDetails.test.cjs `
            tests/productSearch.test.cjs `
            tests/searchParams.test.cjs `
            tests/recommendations.test.cjs
    }

    Invoke-Verification "27 compile-time scenarios" {
        & ".\node_modules\.bin\tsc.cmd" `
            --project tsconfig.cart-tests.json
    }

    Write-Host "`n======================================"
    Write-Host " FINAL VERIFICATION SUMMARY"
    Write-Host "======================================"

    Write-Host "Total stages : 11"

    Write-Host "Passed       : $passed" `
        -ForegroundColor Green

    Write-Host "Failed       : $failed" `
        -ForegroundColor Red

    Write-Host "`nAll verification stages passed." `
        -ForegroundColor Green

    exit 0
}
catch {

    Write-Host "`nVerification stopped." `
        -ForegroundColor Red

    Write-Host $_.Exception.Message `
        -ForegroundColor Red

    Write-Host "Passed : $passed"
    Write-Host "Failed : $failed"

    exit 1
}
finally {
    Pop-Location
}
