Write-Host "╔══════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  AgriVision AI — Final Feature Test  ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$pass = 0; $fail = 0

function Test-Feature($name, $test) {
    try {
        $result = & $test
        if ($result) {
            Write-Host "  ✅ PASS  $name" -ForegroundColor Green
            $script:pass++
        } else {
            Write-Host "  ❌ FAIL  $name" -ForegroundColor Red
            $script:fail++
        }
    } catch {
        Write-Host "  ❌ ERROR $name — $_" -ForegroundColor Red
        $script:fail++
    }
}

# ── 1. AUTH: Signup ──────────────────────────────────────────────────────────
Write-Host "── 1. Login / Signup ─────────────────────" -ForegroundColor Yellow
$email = "farmer_$(Get-Random)@test.com"
$signup = ConvertTo-Json @{ name="Test Farmer"; email=$email; password="Test@1234"; phone="9876543210" }
$sr = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/signup" -Method POST -ContentType "application/json" -Body $signup -ErrorAction Stop
Test-Feature "Signup returns JWT token" { $sr.data.token -ne $null -and $sr.data.token.Length -gt 20 }
Test-Feature "Signup returns user email" { $sr.data.user.email -eq $email }

$login = ConvertTo-Json @{ email=$email; password="Test@1234" }
$lr = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method POST -ContentType "application/json" -Body $login -ErrorAction Stop
Test-Feature "Login with correct password" { $lr.data.token -ne $null }

$badLogin = ConvertTo-Json @{ email=$email; password="WrongPassword" }
$blr = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method POST -ContentType "application/json" -Body $badLogin -ErrorAction SilentlyContinue
Test-Feature "Login rejects wrong password" { $blr.error -ne $null -or $LASTEXITCODE -eq 1 }
Write-Host ""

# ── 2. LOCATION DATA ─────────────────────────────────────────────────────────
Write-Host "── 2. India Location Data ────────────────" -ForegroundColor Yellow
$loc = Invoke-RestMethod -Uri "http://localhost:3000/api/location" -ErrorAction Stop
Test-Feature "Location API responds" { $loc.data -ne $null }

# Test our india-locations.ts via a page that uses it (indirect test via market)
$mts = ConvertTo-Json @{ district="Karimnagar"; state="Telangana"; crop="Rice" }
$mr = Invoke-RestMethod -Uri "http://localhost:3000/api/market?district=Karimnagar&state=Telangana&crop=Rice" -ErrorAction Stop
Test-Feature "Market: Telangana/Karimnagar district resolves" { $mr.data -ne $null }
Write-Host ""

# ── 3. PEST DETECTION ────────────────────────────────────────────────────────
Write-Host "── 3. Pest Detection API ─────────────────" -ForegroundColor Yellow
$pd = Invoke-RestMethod -Uri "http://localhost:3000/api/pest-detection" -ErrorAction Stop
Test-Feature "Pest GET returns latest report" { $pd.data.report -ne $null }
Test-Feature "Pest report has pestName" { $pd.data.report.pestName -ne $null -and $pd.data.report.pestName.Length -gt 0 }
Write-Host ""

# ── 4. QUALITY ANALYZER ──────────────────────────────────────────────────────
Write-Host "── 4. Quality Analyzer API ───────────────" -ForegroundColor Yellow
$qa = Invoke-RestMethod -Uri "http://localhost:3000/api/crop-quality" -ErrorAction Stop
Test-Feature "Quality GET returns latest report" { $qa.data.report -ne $null }
Test-Feature "Quality report has grade A-D" { $qa.data.report.grade -in @("A","B","C","D") }
Write-Host ""

# ── 5. MARKET INTELLIGENCE ───────────────────────────────────────────────────
Write-Host "── 5. Market Intelligence (AI) ──────────" -ForegroundColor Yellow

# Test 1: DB data
$m1 = Invoke-RestMethod -Uri "http://localhost:3000/api/market?district=Guntur&state=Andhra+Pradesh" -ErrorAction Stop
Test-Feature "Market: Guntur (DB) returns prices" { $m1.data.prices.Count -gt 0 }

# Test 2: AI fallback - new district not in DB
$m2 = Invoke-RestMethod -Uri "http://localhost:3000/api/market?district=Chittoor&state=Andhra+Pradesh&crop=Tomato" -ErrorAction Stop
Test-Feature "Market: Chittoor+Tomato (AI) returns price" { $m2.data.prices.Count -gt 0 }
Test-Feature "Market: AI source is declared" { $m2.data.source -in @("ai_estimate","database") }

# Test 3: Punjab/Ludhiana
$m3 = Invoke-RestMethod -Uri "http://localhost:3000/api/market?district=Ludhiana&state=Punjab&crop=Wheat" -ErrorAction Stop
Test-Feature "Market: Ludhiana+Wheat (AI) returns price" { $m3.data.prices.Count -gt 0 }
if ($m3.data.prices.Count -gt 0) {
    $wheatPrice = $m3.data.prices[0].marketPrice
    Test-Feature "Market: Wheat price in realistic range (1500-4000/qtl)" { $wheatPrice -ge 1500 -and $wheatPrice -le 4000 }
}

# Test 4: Rajasthan cotton
$m4 = Invoke-RestMethod -Uri "http://localhost:3000/api/market?district=Jodhpur&state=Rajasthan&crop=Cotton" -ErrorAction Stop
Test-Feature "Market: Jodhpur+Cotton (AI) returns price" { $m4.data.prices.Count -gt 0 }
Write-Host ""

# ── 6. WEATHER ───────────────────────────────────────────────────────────────
Write-Host "── 6. Weather (Live) ────────────────────" -ForegroundColor Yellow
$w1 = Invoke-RestMethod -Uri "http://localhost:3000/api/weather?latitude=17.9689&longitude=79.5941" -ErrorAction Stop
Test-Feature "Weather: Warangal returns temperature" { $w1.data.current.temperature -ne $null }
Test-Feature "Weather: Has 7-day forecast" { $w1.data.forecast.Count -ge 7 }

$w2 = Invoke-RestMethod -Uri "http://localhost:3000/api/weather?latitude=12.9716&longitude=77.5946" -ErrorAction Stop
$bangaloreTemp = $w2.data.current.temperature
Test-Feature "Weather: Bengaluru live temperature (0-50°C)" { $bangaloreTemp -ge 0 -and $bangaloreTemp -le 50 }
Write-Host ""

# ── 7. CHAT (Hindi + Telugu) ─────────────────────────────────────────────────
Write-Host "── 7. Chat AI (Multi-language) ──────────" -ForegroundColor Yellow
$chatEn = ConvertTo-Json @{ message="My wheat has yellow rust. What pesticide should I use and in what dosage?"; language="en"; location="Ludhiana, Punjab"; history=@() }
$cr1 = Invoke-RestMethod -Uri "http://localhost:3000/api/chat" -Method POST -ContentType "application/json" -Body $chatEn -ErrorAction Stop
Test-Feature "Chat: English response received" { $cr1.data.answer.answer.Length -gt 50 }
Test-Feature "Chat: Contains dosage info" { $cr1.data.answer.answer -match "\d+\s*(ml|g|gm|gram|mg|kg|%)" }

$chatHi = ConvertTo-Json @{ message="मेरी धान की फसल में गर्दन तोड़ रोग लग गया है, क्या करूं?"; language="hi"; location="Raipur, Chhattisgarh"; history=@() }
$cr2 = Invoke-RestMethod -Uri "http://localhost:3000/api/chat" -Method POST -ContentType "application/json" -Body $chatHi -ErrorAction Stop
Test-Feature "Chat: Hindi response received" { $cr2.data.answer.answer.Length -gt 50 }
Write-Host ""

# ── SUMMARY ──────────────────────────────────────────────────────────────────
Write-Host "╔══════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║        TEST SUMMARY          ║" -ForegroundColor Cyan
Write-Host "╠══════════════════════════════╣" -ForegroundColor Cyan
Write-Host ("║  PASSED : {0,-20}║" -f $pass) -ForegroundColor Green
Write-Host ("║  FAILED : {0,-20}║" -f $fail) -ForegroundColor $(if($fail -eq 0){"Green"}else{"Red"})
Write-Host "╚══════════════════════════════╝" -ForegroundColor Cyan
