param(
    [string]$BaseUrl = "http://localhost:3000"
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")

$projectRoot = Split-Path -Parent $PSScriptRoot

Set-Location -LiteralPath $projectRoot

$startedAt = Get-Date
$timestamp = $startedAt.ToString("yyyyMMdd-HHmmss-fff")

$script:results = @()
$totalStages = 16

$reportDirectory = Join-Path $projectRoot "reports\verification"

New-Item -ItemType Directory -Path $reportDirectory -Force |
    Out-Null

$reportPath = Join-Path $reportDirectory "product-details-$timestamp.json"


# ========================================
# HELPER FUNCTIONS
# ========================================

function Assert-NativeSuccess {

    param([string]$Name)

    if ($LASTEXITCODE -ne 0) {
        throw "$Name failed with exit code $LASTEXITCODE."
    }
}


function Invoke-VerificationStage {

    param(
        [int]$Number,
        [string]$Name,
        [scriptblock]$Command
    )

    $stageStarted = Get-Date

    Write-Host "`n========================================" -ForegroundColor Cyan

    Write-Host "STAGE $Number/$totalStages - $Name" -ForegroundColor Cyan

    Write-Host "========================================"

    try {

        & $Command

        $duration = [Math]::Round(
            ((Get-Date) - $stageStarted).TotalSeconds,
            2
        )

        $script:results += [PSCustomObject]@{
            stage = $Number
            name = $Name
            status = "PASS"
            durationSeconds = $duration
            error = $null
        }

        Write-Host "[PASS] $Name" -ForegroundColor Green

    } catch {

        $duration = [Math]::Round(
            ((Get-Date) - $stageStarted).TotalSeconds,
            2
        )

        $script:results += [PSCustomObject]@{
            stage = $Number
            name = $Name
            status = "FAIL"
            durationSeconds = $duration
            error = $_.Exception.Message
        }

        Write-Host "[FAIL] $Name" -ForegroundColor Red

        Write-Host $_.Exception.Message -ForegroundColor Yellow

        throw
    }
}


# ========================================
# VERIFICATION HEADER
# ========================================

Write-Host "`n========================================"
Write-Host "SHOPSPHERE PRODUCT DETAILS VERIFICATION"
Write-Host "========================================"
Write-Host "Milestone : 5.9.4.13"
Write-Host "Base URL  : $BaseUrl"
Write-Host "Stages    : $totalStages"
Write-Host "========================================"


try {

    # ========================================
    # STAGE 1
    # ========================================

    Invoke-VerificationStage 1 "Required implementation files" {

        $requiredFiles = @(
            "src\app\products\[id]\page.tsx",
            "src\app\products\[id]\loading.tsx",
            "src\app\products\[id]\not-found.tsx",
            "src\app\products\[id]\error.tsx",
            "src\app\api\products\[id]\route.ts",
            "src\app\api\products\route.ts",
            "src\services\productDetailsService.ts",
            "src\services\catalogService.ts",
            "src\services\productService.ts",
            "src\repositories\productRepository.ts",
            "src\validations\productValidation.ts",
            "src\lib\productMetadata.ts",
            "src\lib\apiResponse.ts",
            "tests\productMetadata.test.cjs",
            "tests\catalogValidation.test.cjs",
            "scripts\verify-catalog-api.ps1",
            "scripts\verify-product-details-api.ps1",
            "scripts\verify-product-consistency.ps1"
        )

        foreach ($file in $requiredFiles) {

            if (-not (Test-Path -LiteralPath $file -PathType Leaf)) {
                throw "Required file missing: $file"
            }

            if ((Get-Item -LiteralPath $file).Length -eq 0) {
                throw "Required file empty: $file"
            }

            Write-Host "[PASS] $file" -ForegroundColor Green
        }

        Write-Host "Verified files: $($requiredFiles.Count)/18"
    }


    # ========================================
    # STAGE 2
    # ========================================

    Invoke-VerificationStage 2 "Prisma schema validation" {

        npm run db:validate

        Assert-NativeSuccess "Prisma schema validation"
    }


    # ========================================
    # STAGE 3
    # ========================================

    Invoke-VerificationStage 3 "Prisma migration status" {

        npm run db:status

        Assert-NativeSuccess "Prisma migration status"
    }


    # ========================================
    # STAGE 4
    # ========================================

    Invoke-VerificationStage 4 "Initial database integrity" {

        npm run db:verify

        Assert-NativeSuccess "Initial database integrity"
    }


    # ========================================
    # STAGE 5
    # ========================================

    Invoke-VerificationStage 5 "Database constraints" {

        npm run db:verify-constraints

        Assert-NativeSuccess "Database constraints"
    }


    # ========================================
    # STAGE 6
    # ========================================

    Invoke-VerificationStage 6 "Post-constraint database integrity" {

        npm run db:verify

        Assert-NativeSuccess "Post-constraint database integrity"
    }


    # ========================================
    # STAGE 7
    # ========================================

    Invoke-VerificationStage 7 "Next.js type generation" {

        & ".\node_modules\.bin\next.cmd" typegen

        Assert-NativeSuccess "Next.js type generation"
    }


    # ========================================
    # STAGE 8
    # ========================================

    Invoke-VerificationStage 8 "TypeScript verification" {

        & ".\node_modules\.bin\tsc.cmd" --noEmit

        Assert-NativeSuccess "TypeScript verification"
    }


    # ========================================
    # STAGE 9
    # ========================================

    Invoke-VerificationStage 9 "ESLint verification" {

        & ".\node_modules\.bin\eslint.cmd" src

        Assert-NativeSuccess "ESLint verification"
    }


    # ========================================
    # STAGE 10
    # ========================================

    Invoke-VerificationStage 10 "Runtime regression tests" {

        $testFiles = @(
            Get-ChildItem `
                -Path "tests" `
                -Filter "*.test.cjs" `
                -File |
                Sort-Object Name |
                Select-Object -ExpandProperty FullName
        )

        if ($testFiles.Count -eq 0) {
            throw "No runtime test files found."
        }

        Write-Host "Runtime test files: $($testFiles.Count)"

        node --test @testFiles

        Assert-NativeSuccess "Runtime regression tests"
    }


    # ========================================
    # STAGE 11
    # ========================================

    Invoke-VerificationStage 11 "Compile-time scenarios" {

        & ".\node_modules\.bin\tsc.cmd" `
            --project tsconfig.cart-tests.json `
            --noEmit

        Assert-NativeSuccess "Compile-time scenarios"
    }


    # ========================================
    # STAGE 12
    # ========================================

    Invoke-VerificationStage 12 "Backend health verification" {

        $health = Invoke-RestMethod `
            -Uri "$BaseUrl/api/health" `
            -TimeoutSec 60 `
            -ErrorAction Stop

        if (
            $health.success -ne $true -or
            $health.status -ne "healthy" -or
            $health.database -ne "connected"
        ) {
            throw "Backend or database is unhealthy."
        }

        Write-Host "[PASS] Backend healthy" -ForegroundColor Green

        Write-Host "[PASS] Database connected" -ForegroundColor Green
    }


    # ========================================
    # STAGE 13
    # ========================================

    Invoke-VerificationStage 13 "Catalog API regression" {

        npm run verify:catalog-api -- -BaseUrl $BaseUrl

        Assert-NativeSuccess "Catalog API regression"
    }


    # ========================================
    # STAGE 14
    # ========================================

    Invoke-VerificationStage 14 "Product details API regression" {

        npm run verify:product-details-api -- -BaseUrl $BaseUrl

        Assert-NativeSuccess "Product details API regression"
    }


    # ========================================
    # STAGE 15
    # ========================================

    Invoke-VerificationStage 15 "Product consistency verification" {

        npm run verify:product-consistency -- -BaseUrl $BaseUrl

        Assert-NativeSuccess "Product consistency verification"
    }


    # ========================================
    # STAGE 16
    # ========================================

    Invoke-VerificationStage 16 "Final catalog integrity" {

        $catalog = Invoke-RestMethod `
            -Uri "$BaseUrl/api/products" `
            -TimeoutSec 60 `
            -ErrorAction Stop

        $product = Invoke-RestMethod `
            -Uri "$BaseUrl/api/products/1" `
            -TimeoutSec 60 `
            -ErrorAction Stop

        $items = @($catalog.data.items)

        $totalPrice = (
            $items |
                Measure-Object -Property price -Sum
        ).Sum

        $totalOriginalPrice = (
            $items |
                Measure-Object -Property originalPrice -Sum
        ).Sum

        $expectedDescription = "Explore everyday audio with the SoundWave Wireless Bluetooth Headphones. A convenient choice for enjoying music, entertainment and everyday listening."

        $checks = [ordered]@{

            "Catalog API successful" = (
                $catalog.success -eq $true
            )

            "Product API successful" = (
                $product.success -eq $true
            )

            "Six original products verified" = (
                $items.Count -eq 6
            )

            "Original product name and description" = (
                $product.data.name -ceq "Wireless Bluetooth Headphones" -and
                $product.data.description -ceq $expectedDescription
            )

            "Original product selling price verified" = (
                $product.data.price -eq 2499
            )

            "Catalog selling price total verified" = (
                $totalPrice -eq 11794
            )

            "Catalog original price total verified" = (
                $totalOriginalPrice -eq 20294
            )

            "All products remain in stock" = (
                @(
                    $items |
                        Where-Object {
                            $_.inStock -ne $true
                        }
                ).Count -eq 0
            )
        }

        $failedChecks = @()

        foreach ($check in $checks.GetEnumerator()) {

            if ($check.Value -eq $true) {

                Write-Host "[PASS] $($check.Key)" -ForegroundColor Green

            } else {

                Write-Host "[FAIL] $($check.Key)" -ForegroundColor Red

                $failedChecks += $check.Key
            }
        }

        Write-Host "Catalog selling price total : $totalPrice"

        Write-Host "Catalog original price total: $totalOriginalPrice"

        if ($failedChecks.Count -gt 0) {
            throw ("Final catalog checks failed: " + ($failedChecks -join "; "))
        }

        Write-Host "Final catalog checks: 8/8"
    }

} catch {

    Write-Host "`nVerification pipeline stopped." -ForegroundColor Red
}


# ========================================
# MARK UNEXECUTED STAGES
# ========================================

while ($script:results.Count -lt $totalStages) {

    $script:results += [PSCustomObject]@{
        stage = ($script:results.Count + 1)
        name = "Not executed"
        status = "SKIPPED"
        durationSeconds = 0
        error = $null
    }
}


# ========================================
# CALCULATE FINAL RESULTS
# ========================================

$finishedAt = Get-Date

$duration = [Math]::Round(
    ($finishedAt - $startedAt).TotalSeconds,
    2
)

$passed = @(
    $script:results |
        Where-Object { $_.status -eq "PASS" }
).Count

$failed = @(
    $script:results |
        Where-Object { $_.status -eq "FAIL" }
).Count

$skipped = @(
    $script:results |
        Where-Object { $_.status -eq "SKIPPED" }
).Count

$overallStatus = if (
    $passed -eq $totalStages -and
    $failed -eq 0 -and
    $skipped -eq 0
) {
    "PASS"
} else {
    "FAIL"
}


# ========================================
# GENERATE JSON REPORT
# ========================================

$report = [ordered]@{
    project = "ShopSphere"
    milestone = "5.9.4.13"
    verification = "Product details integration"
    baseUrl = $BaseUrl
    startedAt = $startedAt.ToString("o")
    finishedAt = $finishedAt.ToString("o")
    durationSeconds = $duration
    totalStages = $totalStages
    passedStages = $passed
    failedStages = $failed
    skippedStages = $skipped
    status = $overallStatus
    stages = @($script:results)
}

$report |
    ConvertTo-Json -Depth 10 |
    Set-Content -LiteralPath $reportPath -Encoding UTF8


# ========================================
# DISPLAY FINAL REPORT
# ========================================

$script:results |
    Format-Table stage, name, status, durationSeconds -AutoSize

Write-Host "`n========================================"
Write-Host "PRODUCT DETAILS INTEGRATION REPORT"
Write-Host "========================================"
Write-Host "Total stages   : $totalStages"
Write-Host "Passed stages  : $passed"
Write-Host "Failed stages  : $failed"
Write-Host "Skipped stages : $skipped"
Write-Host "Duration       : $duration seconds"
Write-Host "Overall status : $overallStatus"
Write-Host "========================================"

Write-Host "`nReport saved to:"
Write-Host $reportPath

if ($overallStatus -ne "PASS") {

    Write-Host "PRODUCT DETAILS VERIFICATION FAILED" -ForegroundColor Red

    exit 1
}

Write-Host "ALL PRODUCT DETAILS VERIFICATION STAGES PASSED" -ForegroundColor Green

exit 0
