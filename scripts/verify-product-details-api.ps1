param(
    [string]$BaseUrl = "http://localhost:3000"
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")

$script:passed = 0
$script:failed = 0
$script:total = 0

function Assert-Condition {
    param(
        [bool]$Condition,
        [string]$Message
    )

    if (-not $Condition) {
        throw $Message
    }
}

function Get-ApiResponse {
    param([string]$Path)

    try {
        $response = Invoke-WebRequest `
            -Uri "$BaseUrl$Path" `
            -UseBasicParsing `
            -TimeoutSec 60 `
            -ErrorAction Stop

        return [PSCustomObject]@{
            status = [int]$response.StatusCode
            body = ($response.Content | ConvertFrom-Json)
        }
    }
    catch {
        $errorResponse = $_.Exception.Response

        if ($null -eq $errorResponse) {
            throw
        }

        $status = [int]$errorResponse.StatusCode

        $bodyText = $_.ErrorDetails.Message

        if ([string]::IsNullOrWhiteSpace($bodyText)) {
            $stream = $errorResponse.GetResponseStream()
            $reader = New-Object System.IO.StreamReader($stream)

            try {
                $bodyText = $reader.ReadToEnd()
            }
            finally {
                $reader.Dispose()
            }
        }

        return [PSCustomObject]@{
            status = $status
            body = ($bodyText | ConvertFrom-Json)
        }
    }
}

function Invoke-Test {
    param(
        [string]$Name,
        [scriptblock]$Action
    )

    $script:total++

    try {
        & $Action

        $script:passed++

        Write-Host "[PASS] $Name" -ForegroundColor Green
    }
    catch {
        $script:failed++

        Write-Host "[FAIL] $Name" -ForegroundColor Red

        Write-Host "       $($_.Exception.Message)" `
            -ForegroundColor Yellow
    }
}

Write-Host "`n========================================"
Write-Host "SHOPSPHERE PRODUCT DETAILS API TESTS"
Write-Host "========================================"
Write-Host "Base URL: $BaseUrl"
Write-Host "========================================`n"

# Tests 1-6: Valid products

foreach ($id in @(1, 2, 3, 4, 5, 6)) {

    Invoke-Test "Valid product ID $id" {

        $response = Get-ApiResponse "/api/products/$id"

        Assert-Condition ($response.status -eq 200) `
            "Expected HTTP 200."

        Assert-Condition ($response.body.success -eq $true) `
            "Expected success=true."

        Assert-Condition ($response.body.data.id -eq $id) `
            "Product ID mismatch."

        Assert-Condition (
            -not [string]::IsNullOrWhiteSpace(
                [string]$response.body.data.name
            )
        ) "Product name missing."

        Assert-Condition (
            $null -ne $response.body.data.price -and
            $response.body.data.price -ge 0
        ) "Invalid product price."
    }
}

# Tests 7-14: Invalid product IDs

$invalidIds = @(
    "abc",
    "0",
    "-1",
    "1.5",
    "2147483648",
    "01",
    "1e2",
    "1abc"
)

foreach ($id in $invalidIds) {

    Invoke-Test "Invalid product ID $id" {

        $response = Get-ApiResponse "/api/products/$id"

        Assert-Condition ($response.status -eq 400) `
            "Expected HTTP 400, received $($response.status)."

        Assert-Condition ($response.body.success -eq $false) `
            "Expected success=false."

        Assert-Condition (
            $response.body.error.code -ceq "VALIDATION_ERROR"
        ) "Expected VALIDATION_ERROR."

        Assert-Condition (
            -not [string]::IsNullOrWhiteSpace(
                [string]$response.body.error.message
            )
        ) "Validation error message missing."
    }
}

# Tests 15-16: Missing products

foreach ($id in @("999999", "2147483647")) {

    Invoke-Test "Missing product ID $id" {

        $response = Get-ApiResponse "/api/products/$id"

        Assert-Condition ($response.status -eq 404) `
            "Expected HTTP 404, received $($response.status)."

        Assert-Condition ($response.body.success -eq $false) `
            "Expected success=false."

        Assert-Condition (
            $response.body.error.code -ceq "NOT_FOUND"
        ) "Expected NOT_FOUND."

        Assert-Condition (
            -not [string]::IsNullOrWhiteSpace(
                [string]$response.body.error.message
            )
        ) "Not-found error message missing."
    }
}

# Test 17: Original seeded product

Invoke-Test "Original product information" {

    $response = Get-ApiResponse "/api/products/1"

    $product = $response.body.data

    $expectedDescription = "Explore everyday audio with the SoundWave Wireless Bluetooth Headphones. A convenient choice for enjoying music, entertainment and everyday listening."

    Assert-Condition ($response.status -eq 200) `
        "Expected HTTP 200."

    Assert-Condition ($response.body.success -eq $true) `
        "Expected success=true."

    Assert-Condition ($product.id -eq 1) `
        "Product ID mismatch."

    Assert-Condition (
        $product.name -ceq "Wireless Bluetooth Headphones"
    ) "Original product name mismatch."

    Assert-Condition ($product.price -eq 2499) `
        "Original selling price mismatch."

    Assert-Condition ($product.originalPrice -eq 3999) `
        "Original compare price mismatch."

    Assert-Condition ($product.brand -ceq "SoundWave") `
        "Product brand mismatch."

    Assert-Condition ($product.category -ceq "Electronics") `
        "Product category mismatch."

    Assert-Condition ($product.inStock -eq $true) `
        "Product is not in stock."

    Assert-Condition (
        $product.description -ceq $expectedDescription
    ) "Original product description mismatch."
}

# Test 18: Detailed product structure

Invoke-Test "Detailed product response structure" {

    $response = Get-ApiResponse "/api/products/1"

    Assert-Condition ($response.status -eq 200) `
        "Expected HTTP 200."

    Assert-Condition ($response.body.success -eq $true) `
        "Expected success=true."

    $product = $response.body.data

    $requiredFields = @(
        "id",
        "name",
        "slug",
        "sku",
        "brand",
        "category",
        "price",
        "originalPrice",
        "rating",
        "reviewCount",
        "image",
        "inStock",
        "description",
        "highlights",
        "images",
        "specifications"
    )

    foreach ($field in $requiredFields) {

        Assert-Condition (
            $null -ne $product.PSObject.Properties[$field]
        ) "Required field missing: $field"
    }

    Assert-Condition (
        $product.highlights -is [System.Array] -and
        $product.highlights.Count -gt 0
    ) "Invalid highlights."

    Assert-Condition (
        $product.images -is [System.Array] -and
        $product.images.Count -gt 0
    ) "Invalid images."

    Assert-Condition (
        $product.specifications -is [System.Array] -and
        $product.specifications.Count -gt 0
    ) "Invalid specifications."

    Assert-Condition (
        $product.images[0].src -ceq $product.image
    ) "Main image mismatch."
}

Write-Host "`n========================================"
Write-Host "PRODUCT DETAILS API TEST REPORT"
Write-Host "========================================"
Write-Host "Total tests  : $script:total"
Write-Host "Passed tests : $script:passed"
Write-Host "Failed tests : $script:failed"
Write-Host "========================================"

if (
    $script:total -ne 18 -or
    $script:passed -ne 18 -or
    $script:failed -ne 0
) {
    Write-Host "PRODUCT DETAILS API TESTS FAILED" `
        -ForegroundColor Red

    exit 1
}

Write-Host "ALL 18 PRODUCT DETAILS API TESTS PASSED" `
    -ForegroundColor Green

exit 0
