$ErrorActionPreference = "SilentlyContinue"
$base = 'http://localhost:3000'

# Use a unique email to avoid 409
$email = "testuser_$(Get-Random -Max 99999)@agrivision.com"

Write-Host "Testing with email: $email"
Write-Host ""

# 1. Signup
$signupBody = ConvertTo-Json @{name="Test Farmer"; email=$email; password="farm5678"}
$su = Invoke-WebRequest "$base/api/auth/signup" -Method POST -Body $signupBody -ContentType "application/json" -UseBasicParsing
Write-Host "SIGNUP: $($su.StatusCode)"
$suData = $su.Content | ConvertFrom-Json
$token = $suData.data.token
Write-Host "Token (first 30): $($token.Substring(0,30))"
Write-Host ""

# 2. Login
$loginBody = ConvertTo-Json @{email=$email; password="farm5678"}
$li = Invoke-WebRequest "$base/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json" -UseBasicParsing
Write-Host "LOGIN: $($li.StatusCode)"
Write-Host ""

if (-not $token) { Write-Host "No token, aborting"; exit 1 }
$headers = @{Authorization="Bearer $token"}

# 3. Weather
$w = Invoke-WebRequest "$base/api/weather?latitude=18.44&longitude=79.13" -Headers $headers -UseBasicParsing
Write-Host "WEATHER: $($w.StatusCode)"
$wData = $w.Content | ConvertFrom-Json
Write-Host "  Temp: $($wData.data.current.temperature) C, Condition: $($wData.data.current.condition)"
Write-Host "  Forecast days: $($wData.data.forecast.Count)"
Write-Host ""

# 4. Market AI (Ludhiana + Wheat)
$mkt = Invoke-WebRequest "$base/api/market?district=Ludhiana&state=Punjab&crop=Wheat" -Headers $headers -UseBasicParsing
Write-Host "MARKET (Ludhiana+Wheat): $($mkt.StatusCode)"
$mData = $mkt.Content | ConvertFrom-Json
Write-Host "  Source: $($mData.data.source)"
if ($mData.data.prices.Count -gt 0) {
    $px = $mData.data.prices[0]
    Write-Host "  Price: Rs $($px.marketPrice)/qtl, MSP: Rs $($px.msp)/qtl, Trend: $($px.trend)"
    Write-Host "  Mandi: $($px.mandi)"
}
Write-Host ""

# 5. Market AI (Nashik + Onion)
$mkt2 = Invoke-WebRequest "$base/api/market?district=Nashik&state=Maharashtra&crop=Onion" -Headers $headers -UseBasicParsing
Write-Host "MARKET (Nashik+Onion): $($mkt2.StatusCode)"
$m2Data = $mkt2.Content | ConvertFrom-Json
Write-Host "  Source: $($m2Data.data.source)"
if ($m2Data.data.prices.Count -gt 0) {
    $px2 = $m2Data.data.prices[0]
    Write-Host "  Price: Rs $($px2.marketPrice)/qtl, Trend: $($px2.trend)"
}
Write-Host ""

# 6. Chat (English)
$chatBody = ConvertTo-Json @{message="My paddy has brown leaf spot, how many ml of Tricyclazole per liter?"; language="en"; location="Karimnagar Telangana"; history=@()}
$chat = Invoke-WebRequest "$base/api/chat" -Method POST -Body $chatBody -ContentType "application/json" -Headers $headers -UseBasicParsing
Write-Host "CHAT (English): $($chat.StatusCode)"
$chatData = $chat.Content | ConvertFrom-Json
$ans = $chatData.data.answer.answer
if ($ans.Length -gt 150) { $ans = $ans.Substring(0,150) + "..." }
Write-Host "  Answer: $ans"
Write-Host ""

# 7. Chat (Hindi)
$chatHiBody = ConvertTo-Json @{message="मेरे गेहूं में पीला रस्ट रोग है, क्या करें?"; language="hi"; location="Ludhiana Punjab"; history=@()}
$chatHi = Invoke-WebRequest "$base/api/chat" -Method POST -Body $chatHiBody -ContentType "application/json" -Headers $headers -UseBasicParsing
Write-Host "CHAT (Hindi): $($chatHi.StatusCode)"
$chatHiData = $chatHi.Content | ConvertFrom-Json
$hians = $chatHiData.data.answer.answer
if ($hians.Length -gt 100) { $hians = $hians.Substring(0,100) + "..." }
Write-Host "  Answer: $hians"
Write-Host ""

# 8. Pest GET
$pest = Invoke-WebRequest "$base/api/pest-detection" -Headers $headers -UseBasicParsing
Write-Host "PEST DETECTION GET: $($pest.StatusCode)"
$pestData = $pest.Content | ConvertFrom-Json
Write-Host "  Pest: $($pestData.data.report.pestName)"
Write-Host ""

# 9. Quality GET
$qual = Invoke-WebRequest "$base/api/crop-quality" -Headers $headers -UseBasicParsing
Write-Host "CROP QUALITY GET: $($qual.StatusCode)"
$qualData = $qual.Content | ConvertFrom-Json
Write-Host "  Grade: $($qualData.data.report.grade), Score: $($qualData.data.report.qualityScore)%"
Write-Host ""

Write-Host "ALL TESTS COMPLETE" -ForegroundColor Green
