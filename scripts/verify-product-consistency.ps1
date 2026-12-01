param(
    [string]$BaseUrl = "http://localhost:3000"
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")

$fields = @(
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
    "inStock"
)

$passed = 0
$failed = 0
$comparisons = 0

Write-Host "`n========================================"
Write-Host "SHOPSPHERE PRODUCT CONSISTENCY TESTS"
Write-Host "========================================"
Write-Host "Base URL: $BaseUrl"
Write-Host "========================================"

# Retrieve the complete seeded product catalog

$catalog = Invoke-RestMethod `
    -Uri "$BaseUrl/api/products" `
    -TimeoutSec 60 `
    -ErrorAction Stop

if ($catalog.success -ne $true) {
    throw "Catalog API request failed."
}

$items = @($catalog.data.items)

if ($items.Count -ne 6) {
    throw "Expected six products, received $($items.Count)."
}

$actualIds = @(
    $items |
        ForEach-Object { [int]$_.id } |
        Sort-Object
)

if (($actualIds -join ",") -cne "1,2,3,4,5,6") {
    throw "Catalog product IDs do not match the original seed."
}

Write-Host "[PASS] All six catalog products retrieved" -ForegroundColor Green

# Verify each product individually

foreach ($item in $items) {

    $id = $item.id

    Write-Host "`n----------------------------------------"
    Write-Host "VERIFYING PRODUCT $id - $($item.name)" -ForegroundColor Cyan
    Write-Host "----------------------------------------"

    try {

        $response = Invoke-RestMethod `
            -Uri "$BaseUrl/api/products/$id" `
            -TimeoutSec 60 `
            -ErrorAction Stop

        if ($response.success -ne $true) {
            throw "Product details API request failed."
        }

        $detail = $response.data

        if ($null -eq $detail) {
            throw "Product details data missing."
        }

        $issues = @()

        # Compare all 12 shared fields

        foreach ($field in $fields) {

            $catalogProperty = $item.PSObject.Properties[$field]

            $detailProperty = $detail.PSObject.Properties[$field]

            if (
                $null -eq $catalogProperty -or
                $null -eq $detailProperty
            ) {
                $issues += "Missing field: $field"
                continue
            }

            $catalogValue = ConvertTo-Json `
                -InputObject $catalogProperty.Value `
                -Compress `
                -Depth 10

            $detailValue = ConvertTo-Json `
                -InputObject $detailProperty.Value `
                -Compress `
                -Depth 10

            if ($catalogValue -cne $detailValue) {

                $issues += "Field mismatch: $field"

                Write-Host "  [FAIL] $field" -ForegroundColor Red

            } else {

                $comparisons++

                Write-Host "  [PASS] $field" -ForegroundColor Green
            }
        }

        # Verify product description

        if (
            [string]::IsNullOrWhiteSpace(
                [string]$detail.description
            )
        ) {
            $issues += "Product description missing."
        }

        # Verify product highlights

        if (
            $detail.highlights -isnot [System.Array] -or
            @($detail.highlights).Count -eq 0
        ) {

            $issues += "Invalid product highlights."

        } else {

            foreach ($highlight in $detail.highlights) {

                if (
                    $highlight -isnot [string] -or
                    [string]::IsNullOrWhiteSpace($highlight)
                ) {
                    $issues += "Invalid highlight value."
                }
            }
        }

        # Verify product image gallery

        if (
            $detail.images -isnot [System.Array] -or
            @($detail.images).Count -eq 0
        ) {

            $issues += "Invalid product image gallery."

        } else {

            if ($detail.images[0].src -cne $detail.image) {
                $issues += "Main product image mismatch."
            }

            foreach ($image in $detail.images) {

                if (
                    [string]::IsNullOrWhiteSpace(
                        [string]$image.src
                    ) -or
                    [string]::IsNullOrWhiteSpace(
                        [string]$image.alt
                    )
                ) {
                    $issues += "Invalid product image information."
                }
            }
        }

        # Verify product specifications

        if (
            $detail.specifications -isnot [System.Array] -or
            @($detail.specifications).Count -eq 0
        ) {

            $issues += "Invalid product specifications."

        } else {

            foreach ($spec in $detail.specifications) {

                if (
                    [string]::IsNullOrWhiteSpace(
                        [string]$spec.label
                    ) -or
                    [string]::IsNullOrWhiteSpace(
                        [string]$spec.value
                    )
                ) {
                    $issues += "Invalid specification entry."
                }
            }

            $expectedSpecs = [ordered]@{
                "Brand" = [string]$detail.brand
                "Category" = [string]$detail.category
                "Product ID" = [string]$detail.id
            }

            foreach ($entry in $expectedSpecs.GetEnumerator()) {

                $matchingSpecs = @(
                    $detail.specifications |
                        Where-Object {
                            $_.label -ceq $entry.Key
                        }
                )

                if (
                    $matchingSpecs.Count -ne 1 -or
                    $matchingSpecs[0].value -cne $entry.Value
                ) {
                    $issues += "Specification mismatch: $($entry.Key)"
                }
            }
        }

        # Evaluate final product result

        if ($issues.Count -gt 0) {
            throw ($issues -join "; ")
        }

        $passed++

        Write-Host "[PASS] Product details structure verified" -ForegroundColor Green

        Write-Host "[PASS] Product $id consistency verified" -ForegroundColor Green

    } catch {

        $failed++

        Write-Host "[FAIL] Product $id" -ForegroundColor Red

        Write-Host $_.Exception.Message -ForegroundColor Yellow
    }
}

# Generate final console report

Write-Host "`n========================================"
Write-Host "PRODUCT CONSISTENCY TEST REPORT"
Write-Host "========================================"
Write-Host "Total products     : 6"
Write-Host "Passed products    : $passed"
Write-Host "Failed products    : $failed"
Write-Host "Field comparisons  : 72"
Write-Host "Passed comparisons : $comparisons"
Write-Host "========================================"

if (
    $passed -ne 6 -or
    $failed -ne 0 -or
    $comparisons -ne 72
) {

    Write-Host "PRODUCT CONSISTENCY TESTS FAILED" -ForegroundColor Red

    exit 1
}

Write-Host "ALL PRODUCT CONSISTENCY TESTS PASSED" -ForegroundColor Green

exit 0
