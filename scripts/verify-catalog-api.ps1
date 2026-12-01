param(
    [string]$BaseUrl = "http://localhost:3000"
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")

$script:Passed = 0
$script:Failed = 0
$script:Total = 0

# ==========================================
# ASSERTION HELPERS
# ==========================================

function Assert-True {
    param(
        [bool]$Condition,
        [string]$Message
    )

    if (-not $Condition) {
        throw $Message
    }
}

function Assert-Equal {
    param(
        $Actual,
        $Expected,
        [string]$Message
    )

    if ($Actual -ne $Expected) {
        throw "$Message Expected: [$Expected], Actual: [$Actual]"
    }
}

# ==========================================
# HTTP RESPONSE HELPER
# ==========================================

function Get-ApiResponse {
    param(
        [string]$Path,
        [int]$ExpectedStatus = 200
    )

    $status = 0
    $content = $null
    $cacheControl = $null

    try {
        $response = Invoke-WebRequest `
            -Uri "$BaseUrl$Path" `
            -Method Get `
            -UseBasicParsing `
            -TimeoutSec 30 `
            -ErrorAction Stop

        $status = [int]$response.StatusCode
        $content = $response.Content
        $cacheControl = $response.Headers["Cache-Control"]
    }
    catch {
        $errorResponse = $_.Exception.Response

        if (-not $errorResponse) {
            throw
        }

        $status = [int]$errorResponse.StatusCode
        $cacheControl = $errorResponse.Headers["Cache-Control"]
        $content = $_.ErrorDetails.Message

        if ([string]::IsNullOrWhiteSpace($content)) {
            $stream = $errorResponse.GetResponseStream()

            if ($stream) {
                $reader = New-Object System.IO.StreamReader($stream)

                try {
                    $content = $reader.ReadToEnd()
                }
                finally {
                    $reader.Dispose()
                }
            }
        }
    }

    Assert-Equal $status $ExpectedStatus "HTTP status mismatch."

    Assert-True `
        ("$cacheControl" -match "no-store") `
        "Expected Cache-Control no-store."

    Assert-True `
        (-not [string]::IsNullOrWhiteSpace($content)) `
        "Response body is empty."

    $body = $content | ConvertFrom-Json

    Assert-True `
        ($body.success -is [bool]) `
        "Response success must be boolean."

    if ($ExpectedStatus -eq 200) {
        Assert-Equal $body.success $true "Expected successful response."
    }
    else {
        Assert-Equal $body.success $false "Expected error response."
    }

    return $body
}

# ==========================================
# TEST EXECUTION HELPER
# ==========================================

function Invoke-ApiTest {
    param(
        [string]$Name,
        [scriptblock]$Action
    )

    $script:Total++

    try {
        & $Action

        $script:Passed++

        Write-Host "[PASS] $Name" `
            -ForegroundColor Green
    }
    catch {
        $script:Failed++

        Write-Host "[FAIL] $Name" `
            -ForegroundColor Red

        Write-Host "       $($_.Exception.Message)" `
            -ForegroundColor Yellow
    }
}

function Assert-ProductIds {
    param(
        [string]$Path,
        [string]$ExpectedIds
    )

    $response = Get-ApiResponse $Path

    $actualIds = (
        $response.data.items |
            ForEach-Object { $_.id }
    ) -join ","

    Assert-Equal `
        $actualIds `
        $ExpectedIds `
        "Product ID order mismatch."
}

function Assert-ValidationError {
    param(
        [string]$Path
    )

    $response = Get-ApiResponse $Path 400

    Assert-Equal `
        $response.error.code `
        "VALIDATION_ERROR" `
        "Incorrect error code."

    Assert-True `
        (@($response.error.details).Count -gt 0) `
        "Expected validation error details."
}

Write-Host "`n=== SHOPSPHERE API INTEGRATION TESTS ===" `
    -ForegroundColor Cyan

Write-Host "Base URL: $BaseUrl`n"

# ==========================================
# HEALTH AND BASIC CATALOG TESTS
# ==========================================

Invoke-ApiTest "01 - Database health" {
    $r = Get-ApiResponse "/api/health"

    Assert-Equal $r.status "healthy" "Health status."
    Assert-Equal $r.database "connected" "Database status."
}

Invoke-ApiTest "02 - Complete catalog" {
    Assert-ProductIds "/api/products" "1,2,3,4,5,6"
}

Invoke-ApiTest "03 - Default pagination" {
    $r = Get-ApiResponse "/api/products"
    $p = $r.data.pagination

    Assert-Equal $p.page 1 "Default page."
    Assert-Equal $p.limit 12 "Default limit."
    Assert-Equal $p.totalResults 6 "Total results."
    Assert-Equal $p.totalPages 1 "Total pages."

    Assert-True ($p.page -isnot [string]) "Page is a string."
    Assert-True ($p.limit -isnot [string]) "Limit is a string."

    Assert-Equal $p.hasNextPage $false "Next page."
    Assert-Equal $p.hasPreviousPage $false "Previous page."
}

Invoke-ApiTest "04 - Product response fields" {
    $r = Get-ApiResponse "/api/products"

    foreach ($p in $r.data.items) {
        foreach ($field in @(
            "id", "name", "slug", "sku", "brand",
            "category", "price", "originalPrice",
            "rating", "reviewCount", "image", "inStock"
        )) {
            Assert-True `
                ($p.PSObject.Properties.Name -contains $field) `
                "Missing product field: $field"
        }

        Assert-True ($p.inStock -is [bool]) "Invalid stock type."
        Assert-True ($p.price -isnot [string]) "Invalid price type."
        Assert-True ($p.price -ge 0) "Negative price."
    }
}

Invoke-ApiTest "05 - Product details" {
    $r = Get-ApiResponse "/api/products/1"

    Assert-Equal $r.data.id 1 "Product ID."

    Assert-True `
        (-not [string]::IsNullOrWhiteSpace($r.data.description)) `
        "Missing description."

    Assert-True `
        (@($r.data.images).Count -gt 0) `
        "Missing images."

    Assert-True `
        (@($r.data.specifications).Count -gt 0) `
        "Missing specifications."
}

Invoke-ApiTest "06 - All six product detail endpoints" {
    foreach ($id in 1..6) {
        $r = Get-ApiResponse "/api/products/$id"

        Assert-Equal $r.data.id $id "Product detail ID."
    }
}

Invoke-ApiTest "07 - Missing product returns 404" {
    $r = Get-ApiResponse "/api/products/2147483647" 404

    Assert-Equal $r.error.code "NOT_FOUND" "Error code."
}

Invoke-ApiTest "08 - Alphabetic product ID rejected" {
    Assert-ValidationError "/api/products/abc"
}

Invoke-ApiTest "09 - Zero product ID rejected" {
    Assert-ValidationError "/api/products/0"
}

Invoke-ApiTest "10 - Category endpoint" {
    $r = Get-ApiResponse "/api/categories"

    Assert-Equal @($r.data).Count 3 "Category count."

    $electronics = $r.data |
        Where-Object { $_.name -eq "Electronics" }

    Assert-Equal $electronics.productCount 3 "Electronics count."
}

Invoke-ApiTest "11 - Brand endpoint" {
    $r = Get-ApiResponse "/api/brands"

    Assert-Equal @($r.data).Count 5 "Brand count."

    $soundWave = $r.data |
        Where-Object { $_.name -eq "SoundWave" }

    Assert-Equal $soundWave.productCount 2 "SoundWave count."
}

# ==========================================
# SEARCH TESTS
# ==========================================

Invoke-ApiTest "12 - Bluetooth keyword search" {
    Assert-ProductIds "/api/products?q=bluetooth" "1,5"
}

Invoke-ApiTest "13 - Case-insensitive search" {
    Assert-ProductIds "/api/products?q=BLUETOOTH" "1,5"
}

Invoke-ApiTest "14 - Multi-keyword search" {
    Assert-ProductIds `
        "/api/products?q=bluetooth%20headphones" `
        "1"
}

Invoke-ApiTest "15 - Empty search results" {
    Assert-ProductIds `
        "/api/products?q=zzzznonexistent999" `
        ""

    $r = Get-ApiResponse "/api/products?q=zzzznonexistent999"

    Assert-Equal $r.data.pagination.totalResults 0 "Total results."
    Assert-Equal $r.data.pagination.totalPages 0 "Total pages."
}

# ==========================================
# FILTER TESTS
# ==========================================

Invoke-ApiTest "16 - Category filter" {
    Assert-ProductIds `
        "/api/products?category=Electronics" `
        "1,2,5"
}

Invoke-ApiTest "17 - Brand filter" {
    Assert-ProductIds `
        "/api/products?brand=SoundWave" `
        "1,5"
}

Invoke-ApiTest "18 - Price range filter" {
    Assert-ProductIds `
        "/api/products?minPrice=1000&maxPrice=2000" `
        "3,4,5"
}

Invoke-ApiTest "19 - Minimum rating filter" {
    Assert-ProductIds "/api/products?rating=4.5" "1,3"
}

Invoke-ApiTest "20 - Stock filter" {
    Assert-ProductIds `
        "/api/products?inStock=true" `
        "1,2,3,4,5,6"
}

Invoke-ApiTest "21 - Combined filters" {
    Assert-ProductIds `
        "/api/products?q=bluetooth&category=Electronics&brand=SoundWave&maxPrice=2000&inStock=true" `
        "5"
}

# ==========================================
# SORTING TESTS
# ==========================================

Invoke-ApiTest "22 - Price ascending" {
    Assert-ProductIds `
        "/api/products?sort=price-low" `
        "6,4,5,3,1,2"
}

Invoke-ApiTest "23 - Price descending" {
    Assert-ProductIds `
        "/api/products?sort=price-high" `
        "2,1,3,5,4,6"
}

Invoke-ApiTest "24 - Rating descending" {
    Assert-ProductIds `
        "/api/products?sort=rating-high" `
        "3,1,4,2,5,6"
}

Invoke-ApiTest "25 - Rating ascending" {
    Assert-ProductIds `
        "/api/products?sort=rating-low" `
        "6,5,2,4,1,3"
}

Invoke-ApiTest "26 - Name ascending" {
    Assert-ProductIds `
        "/api/products?sort=name-asc" `
        "6,4,3,5,2,1"
}

Invoke-ApiTest "27 - Name descending" {
    Assert-ProductIds `
        "/api/products?sort=name-desc" `
        "1,2,5,3,4,6"
}

# ==========================================
# PAGINATION TESTS
# ==========================================

Invoke-ApiTest "28 - Pagination page one" {
    Assert-ProductIds `
        "/api/products?page=1&limit=2" `
        "1,2"
}

Invoke-ApiTest "29 - Pagination page two" {
    Assert-ProductIds `
        "/api/products?page=2&limit=2" `
        "3,4"
}

Invoke-ApiTest "30 - Pagination page three" {
    Assert-ProductIds `
        "/api/products?page=3&limit=2" `
        "5,6"
}

Invoke-ApiTest "31 - Pagination metadata" {
    $r = Get-ApiResponse "/api/products?page=2&limit=2"
    $p = $r.data.pagination

    Assert-Equal $p.page 2 "Page."
    Assert-Equal $p.limit 2 "Limit."
    Assert-Equal $p.totalResults 6 "Total results."
    Assert-Equal $p.totalPages 3 "Total pages."
    Assert-Equal $p.hasNextPage $true "Next page."
    Assert-Equal $p.hasPreviousPage $true "Previous page."
}

Invoke-ApiTest "32 - Out-of-range page" {
    Assert-ProductIds `
        "/api/products?page=4&limit=2" `
        ""

    $r = Get-ApiResponse "/api/products?page=4&limit=2"

    Assert-Equal $r.data.pagination.totalResults 6 "Total results."
    Assert-Equal $r.data.pagination.totalPages 3 "Total pages."
    Assert-Equal $r.data.pagination.hasNextPage $false "Next page."
}

# ==========================================
# INVALID REQUEST TESTS
# ==========================================

Invoke-ApiTest "33 - Invalid page" {
    Assert-ValidationError "/api/products?page=0"
}

Invoke-ApiTest "34 - Invalid limit" {
    Assert-ValidationError "/api/products?limit=101"
}

Invoke-ApiTest "35 - Negative price" {
    Assert-ValidationError "/api/products?minPrice=-1"
}

Invoke-ApiTest "36 - Reversed price range" {
    Assert-ValidationError `
        "/api/products?minPrice=2000&maxPrice=1000"
}

Invoke-ApiTest "37 - Invalid rating" {
    Assert-ValidationError "/api/products?rating=6"
}

Invoke-ApiTest "38 - Invalid sorting option" {
    Assert-ValidationError "/api/products?sort=invalid"
}

Invoke-ApiTest "39 - Invalid stock option" {
    Assert-ValidationError "/api/products?inStock=yes"
}

Invoke-ApiTest "40 - Duplicate parameters" {
    Assert-ValidationError "/api/products?page=1&page=2"
}

Invoke-ApiTest "41 - Unknown parameter" {
    Assert-ValidationError "/api/products?unknown=value"
}

# ==========================================
# SEARCH SAFETY AND SLUG SUPPORT
# ==========================================

Invoke-ApiTest "42 - Literal wildcard search" {
    Assert-ProductIds "/api/products?q=%25" ""
}

Invoke-ApiTest "43 - SQL-like search input" {
    $query = [Uri]::EscapeDataString("' OR 1=1 --")

    Assert-ProductIds "/api/products?q=$query" ""
}

Invoke-ApiTest "44 - Category slug support" {
    Assert-ProductIds `
        "/api/products?category=electronics" `
        "1,2,5"
}

Invoke-ApiTest "45 - Brand slug support" {
    Assert-ProductIds `
        "/api/products?brand=soundwave" `
        "1,5"
}

# ==========================================
# FINAL SUMMARY
# ==========================================

Write-Host "`n=== API INTEGRATION TEST SUMMARY ===" `
    -ForegroundColor Cyan

Write-Host "Total tests : $script:Total"
Write-Host "Passed      : $script:Passed" -ForegroundColor Green
Write-Host "Failed      : $script:Failed" -ForegroundColor Red

if (
    $script:Failed -gt 0 -or
    $script:Total -ne 45
) {
    Write-Host "`nAPI integration verification failed." `
        -ForegroundColor Red

    exit 1
}

Write-Host "`nAll 45 API integration tests passed." `
    -ForegroundColor Green

exit 0
