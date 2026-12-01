param(
    [string]$BaseUrl = "http://localhost:3000"
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")

Add-Type -AssemblyName System.Net.Http

$handler = New-Object System.Net.Http.HttpClientHandler
$handler.AllowAutoRedirect = $false

$client = [System.Net.Http.HttpClient]::new($handler)
$client.Timeout = [TimeSpan]::FromSeconds(60)

$routes = @(
    @{ Path = "/"; Status = @(200) },
    @{ Path = "/products/1"; Status = @(200) },
    @{ Path = "/products/2"; Status = @(200) },
    @{ Path = "/products/3"; Status = @(200) },
    @{ Path = "/products/4"; Status = @(200) },
    @{ Path = "/products/5"; Status = @(200) },
    @{ Path = "/products/6"; Status = @(200) },
    @{ Path = "/search"; Status = @(200) },
    @{ Path = "/search?q=bluetooth"; Status = @(200) },
    @{ Path = "/cart"; Status = @(200) },
    @{ Path = "/products/999999"; Status = @(200, 404) }
)

$results = @()

Write-Host ""
Write-Host "========================================"
Write-Host "SHOPSPHERE PRODUCTION PAGE SMOKE TESTS"
Write-Host "========================================"

try {

    foreach ($route in $routes) {

        $response = $null
        $status = 0
        $passed = $false
        $message = ""
        $timer = [System.Diagnostics.Stopwatch]::StartNew()

        try {

            $url = "$BaseUrl$($route.Path)"

            $response = $client.GetAsync($url).GetAwaiter().GetResult()

            $status = [int]$response.StatusCode

            $html = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()

            $contentType = [string]$response.Content.Headers.ContentType

            if ($route.Status -notcontains $status) {
                throw "Unexpected HTTP status: $status"
            }

            if ($contentType -notmatch "text/html") {
                throw "Expected an HTML response."
            }

            if ([string]::IsNullOrWhiteSpace($html)) {
                throw "HTML response is empty."
            }

            $passed = $true
            $message = "Passed"

            Write-Host "[PASS] $($route.Path) - HTTP $status" -ForegroundColor Green

        } catch {

            $message = $_.Exception.Message

            Write-Host "[FAIL] $($route.Path)" -ForegroundColor Red

            Write-Host "       $message" -ForegroundColor Yellow

        } finally {

            $timer.Stop()

            if ($null -ne $response) {
                $response.Dispose()
            }
        }

        $results += [PSCustomObject]@{
            Route = $route.Path
            Status = $status
            Passed = $passed
            DurationMs = $timer.ElapsedMilliseconds
            Message = $message
        }
    }

} finally {

    $client.Dispose()
}

$results | Format-Table -AutoSize

$passedCount = @(
    $results | Where-Object { $_.Passed }
).Count

$failedCount = $routes.Count - $passedCount

Write-Host ""
Write-Host "========================================"
Write-Host "PRODUCTION PAGE SMOKE TEST REPORT"
Write-Host "========================================"
Write-Host "Total pages  : $($routes.Count)"
Write-Host "Passed pages : $passedCount"
Write-Host "Failed pages : $failedCount"
Write-Host "========================================"

if ($failedCount -ne 0) {
    Write-Host "PRODUCTION PAGE TESTS FAILED" -ForegroundColor Red
    exit 1
}

Write-Host "ALL 11 PRODUCTION PAGE TESTS PASSED" -ForegroundColor Green

exit 0
