param(
    [ValidateRange(1, 2147483647)]
    [int]$ExpectedRuntimeTests = 354,

    [ValidateRange(1, 2147483647)]
    [int]$ExpectedSearchTests = 199,

    [string]$BaseUrl = "http://localhost:3000"
)

$ErrorActionPreference = "Stop"

# ==========================================
# 1. PROJECT CONFIGURATION
# ==========================================

$projectRoot = Split-Path -Parent $PSScriptRoot

Set-Location -LiteralPath $projectRoot

$BaseUrl = $BaseUrl.TrimEnd("/")

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss-fff"

$reportDirectory = Join-Path `
    (Split-Path -Parent $projectRoot) `
    "reports\search-validation"

New-Item -ItemType Directory `
    -Path $reportDirectory `
    -Force | Out-Null

$reportFile = Join-Path `
    $reportDirectory `
    "regression-verification-$timestamp.json"

$searchLog = Join-Path `
    $reportDirectory `
    "regression-search-tests-$timestamp.txt"

$startedAt = Get-Date

$stages = [System.Collections.Generic.List[object]]::new()

$script:searchSummary = $null
$script:paginationSummary = $null
$script:invalidQuerySummary = $null
$script:catalogSummary = $null

# ==========================================
# 2. COMMAND EXECUTION HELPER
# ==========================================

function Invoke-CheckedCommand {
    param(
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
# 3. ASSERTION HELPER
# ==========================================

function Assert-Condition {
    param(
        [bool]$Condition,

        [string]$Message
    )

    if (-not $Condition) {
        throw $Message
    }
}

# ==========================================
# 4. VERIFICATION STAGE RUNNER
# ==========================================

function Invoke-VerificationStage {
    param(
        [int]$Number,

        [string]$Name,

        [scriptblock]$Action,

        [int[]]$DependsOn = @()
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

    $failedDependencies = @(
        $stages | Where-Object {
            $_.number -in $DependsOn -and
            $_.status -ne "PASSED"
        }
    )

    if ($failedDependencies.Count -gt 0) {
        $status = "SKIPPED"

        $errorMessage = (
            "Required earlier stages did not pass: " +
            ($failedDependencies.number -join ", ")
        )

        Write-Host "[SKIP] $errorMessage" `
            -ForegroundColor Yellow
    }
    else {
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
    }

    $duration = (
        (Get-Date) - $stageStartedAt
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
# 5. VERIFICATION HEADER
# ==========================================

Write-Host ""
Write-Host "SHOPSPHERE COMPLETE SEARCH REGRESSION" `
    -ForegroundColor Cyan

Write-Host "Milestone: 5.9.5.4.11"
Write-Host "Base URL: $BaseUrl"
Write-Host "Expected runtime tests: $ExpectedRuntimeTests"
Write-Host "Expected search tests: $ExpectedSearchTests"

# ==========================================
# STAGE 1: REQUIRED PROJECT FILES
# ==========================================

Invoke-VerificationStage `
    -Number 1 `
    -Name "Required project files and npm scripts" `
    -Action {

        $requiredFiles = @(
            "package.json",
            "package-lock.json",
            "prisma\schema.prisma",
            "prisma.config.ts",
            "scripts\verify-search-quality.ps1",
            "src\validations\productValidation.ts",
            "src\validations\searchQueryNormalization.ts",
            "src\validations\searchQueryConversion.ts",
            "src\validations\searchQueryValidation.ts",
            "src\validations\searchRawQueryValidation.ts",
            "src\validations\searchPagination.ts",
            "tests\searchValidationPipeline.test.cjs",
            "tsconfig.search-tests.json",
            "tsconfig.cart-tests.json"
        )

        foreach ($file in $requiredFiles) {
            Assert-Condition `
                -Condition (
                    Test-Path -LiteralPath $file -PathType Leaf
                ) `
                -Message "Required file missing: $file"

            Write-Host "[FOUND] $file"
        }

        $package = Get-Content `
            -LiteralPath "package.json" `
            -Raw |
            ConvertFrom-Json

        $requiredScripts = @(
            "db:validate",
            "db:status",
            "db:verify",
            "db:verify-constraints",
            "verify:search-quality",
            "verify:catalog-api",
            "verify:product-details-api",
            "verify:product-consistency"
        )

        foreach ($name in $requiredScripts) {
            $property = $package.scripts.PSObject.Properties[
                $name
            ]

            Assert-Condition `
                -Condition (
                    $null -ne $property -and
                    -not [string]::IsNullOrWhiteSpace(
                        [string]$property.Value
                    )
                ) `
                -Message "Required npm script missing: $name"

            Write-Host "[FOUND] npm run $name"
        }

        Get-Command node -ErrorAction Stop | Out-Null
        Get-Command npm.cmd -ErrorAction Stop | Out-Null
    }

# ==========================================
# STAGE 2: PRISMA SCHEMA VALIDATION
# ==========================================

Invoke-VerificationStage `
    -Number 2 `
    -Name "Prisma schema validation" `
    -DependsOn @(1) `
    -Action {

        Invoke-CheckedCommand `
            -Command "npm.cmd" `
            -Arguments @("run", "db:validate")
    }

# ==========================================
# STAGE 3: MIGRATION STATUS
# ==========================================

Invoke-VerificationStage `
    -Number 3 `
    -Name "Database migration status" `
    -DependsOn @(1, 2) `
    -Action {

        Invoke-CheckedCommand `
            -Command "npm.cmd" `
            -Arguments @("run", "db:status")
    }

# ==========================================
# STAGE 4: INITIAL DATABASE INTEGRITY
# ==========================================

Invoke-VerificationStage `
    -Number 4 `
    -Name "Initial database integrity" `
    -DependsOn @(1, 2, 3) `
    -Action {

        Invoke-CheckedCommand `
            -Command "npm.cmd" `
            -Arguments @("run", "db:verify")
    }

# ==========================================
# STAGE 5: DATABASE CONSTRAINTS
# ==========================================

Invoke-VerificationStage `
    -Number 5 `
    -Name "Database constraint verification" `
    -DependsOn @(4) `
    -Action {

        Invoke-CheckedCommand `
            -Command "npm.cmd" `
            -Arguments @(
                "run",
                "db:verify-constraints"
            )
    }

# ==========================================
# STAGE 6: POST-CONSTRAINT INTEGRITY
# ==========================================

Invoke-VerificationStage `
    -Number 6 `
    -Name "Post-constraint database integrity" `
    -DependsOn @(4) `
    -Action {

        Invoke-CheckedCommand `
            -Command "npm.cmd" `
            -Arguments @("run", "db:verify")
    }

# ==========================================
# STAGE 7: SEARCH QUALITY VERIFICATION
# ==========================================

Invoke-VerificationStage `
    -Number 7 `
    -Name "Automated search quality verification" `
    -DependsOn @(1) `
    -Action {

        Invoke-CheckedCommand `
            -Command "npm.cmd" `
            -Arguments @(
                "run",
                "verify:search-quality",
                "--",
                "-ExpectedRuntimeTests",
                [string]$ExpectedRuntimeTests
            )
    }

# ==========================================
# STAGE 8: SEARCH VALIDATION TEST SUITE
# ==========================================

Invoke-VerificationStage `
    -Number 8 `
    -Name "Complete search validation test suite" `
    -DependsOn @(1) `
    -Action {

        $testFiles = @(
            Get-ChildItem -LiteralPath "tests" -File |
            Where-Object {
                $_.Name -like "searchQuery*.test.cjs" -or
                $_.Name -eq "catalogValidation.test.cjs" -or
                $_.Name -eq "searchRawQueryValidation.test.cjs" -or
                $_.Name -eq "searchPagination.test.cjs" -or
                $_.Name -eq "searchValidationPipeline.test.cjs"
            } |
            Sort-Object Name |
            Select-Object -ExpandProperty FullName
        )

        Assert-Condition `
            -Condition ($testFiles.Count -gt 0) `
            -Message "No search validation tests found."

        & node --test --test-reporter=tap @testFiles |
            Tee-Object -FilePath $searchLog

        $exitCode = $LASTEXITCODE

        $output = Get-Content `
            -LiteralPath $searchLog -Raw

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

            Assert-Condition `
                -Condition $match.Success `
                -Message "Missing search test summary: $key"

            $summary[$key] = [int]$match.Groups[1].Value
        }

        $script:searchSummary = [PSCustomObject]$summary

        Assert-Condition `
            -Condition ($exitCode -eq 0) `
            -Message "Search runtime tests failed."

        Assert-Condition `
            -Condition (
                $summary.tests -eq $ExpectedSearchTests -and
                $summary.pass -eq $ExpectedSearchTests -and
                $summary.fail -eq 0 -and
                $summary.cancelled -eq 0 -and
                $summary.skipped -eq 0 -and
                $summary.todo -eq 0
            ) `
            -Message "Search test acceptance requirements failed."

        Write-Host "All $ExpectedSearchTests search tests passed."
    }

# ==========================================
# STAGE 9: API AND DATABASE HEALTH
# ==========================================

Invoke-VerificationStage `
    -Number 9 `
    -Name "API and database health" `
    -Action {

        $response = Invoke-RestMethod `
            -Uri "$BaseUrl/api/health" `
            -TimeoutSec 30

        $response | ConvertTo-Json -Depth 10

        Assert-Condition `
            -Condition ($response.success -eq $true) `
            -Message "Health API did not report success."
    }

# ==========================================
# STAGE 10: CATALOG API
# ==========================================

Invoke-VerificationStage `
    -Number 10 `
    -Name "Catalog API regression" `
    -DependsOn @(1, 9) `
    -Action {

        Invoke-CheckedCommand `
            -Command "npm.cmd" `
            -Arguments @("run", "verify:catalog-api")
    }

# ==========================================
# STAGE 11: PRODUCT DETAILS API
# ==========================================

Invoke-VerificationStage `
    -Number 11 `
    -Name "Product details API regression" `
    -DependsOn @(1, 9) `
    -Action {

        Invoke-CheckedCommand `
            -Command "npm.cmd" `
            -Arguments @(
                "run",
                "verify:product-details-api"
            )
    }

# ==========================================
# STAGE 12: PRODUCT CONSISTENCY
# ==========================================

Invoke-VerificationStage `
    -Number 12 `
    -Name "Product consistency verification" `
    -DependsOn @(1, 9) `
    -Action {

        Invoke-CheckedCommand `
            -Command "npm.cmd" `
            -Arguments @(
                "run",
                "verify:product-consistency"
            )
    }

# ==========================================
# STAGE 13: LIVE PAGINATION
# ==========================================

Invoke-VerificationStage `
    -Number 13 `
    -Name "Live pagination regression" `
    -DependsOn @(9) `
    -Action {

        $cases = @(
            @{
                Query = ""
                Page = 1
                Limit = 12
                Total = 6
                Pages = 1
                IDs = "1,2,3,4,5,6"
                Next = $false
                Previous = $false
            },
            @{
                Query = "?page=1&limit=2"
                Page = 1
                Limit = 2
                Total = 6
                Pages = 3
                IDs = "1,2"
                Next = $true
                Previous = $false
            },
            @{
                Query = "?page=2&limit=2"
                Page = 2
                Limit = 2
                Total = 6
                Pages = 3
                IDs = "3,4"
                Next = $true
                Previous = $true
            },
            @{
                Query = "?page=3&limit=2"
                Page = 3
                Limit = 2
                Total = 6
                Pages = 3
                IDs = "5,6"
                Next = $false
                Previous = $true
            },
            @{
                Query = "?page=4&limit=2"
                Page = 4
                Limit = 2
                Total = 6
                Pages = 3
                IDs = ""
                Next = $false
                Previous = $true
            },
            @{
                Query = "?page=2&limit=4"
                Page = 2
                Limit = 4
                Total = 6
                Pages = 2
                IDs = "5,6"
                Next = $false
                Previous = $true
            },
            @{
                Query = "?page=1&limit=1"
                Page = 1
                Limit = 1
                Total = 6
                Pages = 6
                IDs = "1"
                Next = $true
                Previous = $false
            },
            @{
                Query = "?page=1&limit=100"
                Page = 1
                Limit = 100
                Total = 6
                Pages = 1
                IDs = "1,2,3,4,5,6"
                Next = $false
                Previous = $false
            },
            @{
                Query = "?page=10000&limit=100"
                Page = 10000
                Limit = 100
                Total = 6
                Pages = 1
                IDs = ""
                Next = $false
                Previous = $true
            },
            @{
                Query = "?q=bluetooth&page=1&limit=1"
                Page = 1
                Limit = 1
                Total = 2
                Pages = 2
                IDs = "1"
                Next = $true
                Previous = $false
            },
            @{
                Query = "?q=bluetooth&page=2&limit=1"
                Page = 2
                Limit = 1
                Total = 2
                Pages = 2
                IDs = "5"
                Next = $false
                Previous = $true
            },
            @{
                Query = "?q=zzzznonexistentproductzzzz"
                Page = 1
                Limit = 12
                Total = 0
                Pages = 0
                IDs = ""
                Next = $false
                Previous = $false
            }
        )

        $results = foreach ($case in $cases) {
            $response = Invoke-RestMethod `
                -Uri "$BaseUrl/api/products$($case.Query)" `
                -TimeoutSec 30

            $pagination = $response.data.pagination

            $ids = (
                @($response.data.items) |
                ForEach-Object { $_.id }
            ) -join ","

            $checks = [ordered]@{
                Success = ($response.success -eq $true)
                Page = ($pagination.page -eq $case.Page)
                Limit = ($pagination.limit -eq $case.Limit)
                Total = (
                    $pagination.totalResults -eq $case.Total
                )
                Pages = (
                    $pagination.totalPages -eq $case.Pages
                )
                IDs = ($ids -eq $case.IDs)
                Next = (
                    $pagination.hasNextPage -eq $case.Next
                )
                Previous = (
                    $pagination.hasPreviousPage -eq
                    $case.Previous
                )
            }

            $failedChecks = @(
                $checks.GetEnumerator() |
                Where-Object Value -ne $true
            )

            [PSCustomObject]@{
                query = $case.Query
                passed = ($failedChecks.Count -eq 0)
                passedComparisons = (
                    $checks.Count - $failedChecks.Count
                )
                failedChecks = @(
                    $failedChecks |
                    ForEach-Object { $_.Key }
                )
            }
        }

        $passedCases = @(
            $results | Where-Object passed -eq $true
        ).Count

        $passedComparisons = (
            $results |
            Measure-Object passedComparisons -Sum
        ).Sum

        $script:paginationSummary = [PSCustomObject]@{
            totalCases = $cases.Count
            passedCases = $passedCases
            totalComparisons = ($cases.Count * 8)
            passedComparisons = $passedComparisons
            results = @($results)
        }

        $results | Format-Table -AutoSize

        Assert-Condition `
            -Condition (
                $passedCases -eq 12 -and
                $passedComparisons -eq 96
            ) `
            -Message "Live pagination regression failed."

        Write-Host "All 12 pagination cases passed."
        Write-Host "All 96 pagination comparisons passed."
    }

# ==========================================
# STAGE 14: INVALID QUERY REGRESSION
# ==========================================

Invoke-VerificationStage `
    -Number 14 `
    -Name "Invalid and duplicate query regression" `
    -DependsOn @(9) `
    -Action {

        $cases = @(
            "page=0",
            "page=-1",
            "page=1.5",
            "page=10001",
            "page=01",
            "page=NaN",
            "limit=0",
            "limit=-1",
            "limit=1.5",
            "limit=101",
            "limit=Infinity",
            "page=1&page=2",
            "limit=12&limit=24",
            "page=",
            "limit=",
            "rating=6",
            "rating=-1",
            "minPrice=-1",
            "maxPrice=10000001",
            "minPrice=5000&maxPrice=1000",
            "sort=random",
            "inStock=yes",
            "q=phone&q=laptop",
            "unknownParameter=true",
            "minPrice=10.123"
        )

        $results = foreach ($query in $cases) {
            $status = 0

            try {
                $response = Invoke-WebRequest `
                    -Uri "$BaseUrl/api/products?$query" `
                    -UseBasicParsing `
                    -TimeoutSec 30 `
                    -ErrorAction Stop

                $status = [int]$response.StatusCode
            }
            catch {
                if ($null -eq $_.Exception.Response) {
                    throw
                }

                $status = [int]$_.Exception.Response.StatusCode
            }

            [PSCustomObject]@{
                query = $query
                expectedStatus = 400
                actualStatus = $status
                passed = ($status -eq 400)
            }
        }

        $passedCases = @(
            $results | Where-Object passed -eq $true
        ).Count

        $script:invalidQuerySummary = [PSCustomObject]@{
            totalCases = $cases.Count
            passedCases = $passedCases
            results = @($results)
        }

        $results | Format-Table -AutoSize

        Assert-Condition `
            -Condition ($passedCases -eq 25) `
            -Message "Invalid query regression failed."

        Write-Host "All 25 invalid query cases passed."
    }

# ==========================================
# STAGE 15: FINAL CATALOG INTEGRITY
# ==========================================

Invoke-VerificationStage `
    -Number 15 `
    -Name "Final catalog integrity" `
    -DependsOn @(9) `
    -Action {

        $catalog = Invoke-RestMethod `
            -Uri "$BaseUrl/api/products" `
            -TimeoutSec 30

        $items = @($catalog.data.items)

        $headphones = $items |
            Where-Object id -eq 1

        $sellingTotal = (
            $items | Measure-Object price -Sum
        ).Sum

        $originalTotal = (
            $items | Measure-Object originalPrice -Sum
        ).Sum

        $checks = [ordered]@{
            ApiSuccess = ($catalog.success -eq $true)

            ProductCount = ($items.Count -eq 6)

            HeadphonesExists = ($null -ne $headphones)

            HeadphonesName = (
                $headphones.name -eq
                "Wireless Bluetooth Headphones"
            )

            HeadphonesPrice = (
                $headphones.price -eq 2499
            )

            SellingTotal = ($sellingTotal -eq 11794)

            OriginalTotal = ($originalTotal -eq 20294)

            AllProductsInStock = (
                @($items |
                    Where-Object inStock -ne $true).Count -eq 0
            )
        }

        $failedChecks = @(
            $checks.GetEnumerator() |
            Where-Object Value -ne $true
        )

        $script:catalogSummary = [PSCustomObject]@{
            totalChecks = $checks.Count
            passedChecks = (
                $checks.Count - $failedChecks.Count
            )
            productCount = $items.Count
            sellingTotal = $sellingTotal
            originalTotal = $originalTotal
            checks = [PSCustomObject]$checks
        }

        $checks.GetEnumerator() |
            Format-Table Name, Value

        Assert-Condition `
            -Condition ($failedChecks.Count -eq 0) `
            -Message "Final catalog integrity failed."

        Write-Host "All eight catalog integrity checks passed."
    }

# ==========================================
# STAGE 16: FINAL DATABASE INTEGRITY
# ==========================================

Invoke-VerificationStage `
    -Number 16 `
    -Name "Final database integrity" `
    -DependsOn @(1) `
    -Action {

        Invoke-CheckedCommand `
            -Command "npm.cmd" `
            -Arguments @("run", "db:verify")
    }

# ==========================================
# 6. FINAL REGRESSION STATUS
# ==========================================

$finishedAt = Get-Date

$passedStages = @(
    $stages | Where-Object status -eq "PASSED"
).Count

$failedStages = @(
    $stages | Where-Object status -eq "FAILED"
).Count

$skippedStages = @(
    $stages | Where-Object status -eq "SKIPPED"
).Count

$overallStatus = "FAILED"

if (
    $stages.Count -eq 16 -and
    $passedStages -eq 16 -and
    $failedStages -eq 0 -and
    $skippedStages -eq 0
) {
    $overallStatus = "PASSED"
}

# ==========================================
# 7. GENERATE JSON REPORT
# ==========================================

$report = [PSCustomObject]@{
    project = "ShopSphere"

    milestone = "5.9.5.4.11"

    baseUrl = $BaseUrl

    startedAt = $startedAt.ToString("o")

    finishedAt = $finishedAt.ToString("o")

    durationSeconds = [Math]::Round(
        ($finishedAt - $startedAt).TotalSeconds,
        3
    )

    totalStages = $stages.Count

    passedStages = $passedStages

    failedStages = $failedStages

    skippedStages = $skippedStages

    expectedRuntimeTests = $ExpectedRuntimeTests

    expectedSearchTests = $ExpectedSearchTests

    searchSummary = $script:searchSummary

    paginationSummary = $script:paginationSummary

    invalidQuerySummary = $script:invalidQuerySummary

    catalogSummary = $script:catalogSummary

    status = $overallStatus

    stages = @($stages.ToArray())
}

$report |
    ConvertTo-Json -Depth 15 |
    Set-Content -LiteralPath $reportFile `
        -Encoding UTF8

# ==========================================
# 8. DISPLAY FINAL SUMMARY
# ==========================================

Write-Host ""
Write-Host "==========================================" `
    -ForegroundColor Cyan

Write-Host "COMPLETE REGRESSION SUMMARY" `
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
Write-Host "Passed stages: $passedStages"
Write-Host "Failed stages: $failedStages"
Write-Host "Skipped stages: $skippedStages"
Write-Host "Report: $reportFile"
Write-Host "Search runtime log: $searchLog"

if ($overallStatus -eq "PASSED") {
    Write-Host "COMPLETE SEARCH REGRESSION PASSED" `
        -ForegroundColor Green

    exit 0
}

Write-Host "COMPLETE SEARCH REGRESSION FAILED" `
    -ForegroundColor Red

exit 1