$base = 'http://localhost:3000'
$p = 0; $f = 0
$token = ''

function OK($msg) { Write-Host "  PASS  $msg" -ForegroundColor Green; $script:p++ }
function NG($msg) { Write-Host "  FAIL  $msg" -ForegroundColor Red; $script:f++ }

function Call($url, $method='GET', $body=$null, $ct=$null, $tok=$null) {
    $h = @{}
    if ($tok) { $h['Authorization'] = "Bearer $tok" }
    try {
        if ($body) { return Invoke-RestMethod "$base$url" -Method $method -Body $body -ContentType $ct -Headers $h -UseBasicParsing }
        else { return Invoke-RestMethod "$base$url" -Method $method -Headers $h -UseBasicParsing }
    } catch { return $null }
}

Write-Host "`nAgriVision AI Live Tests`n" -ForegroundColor Cyan

# 1. Signup + Login
Write-Host "1. Auth" -ForegroundColor Yellow
$rand = Get-Random -Max 999999
$email = "farmer_$rand@t.com"
$su = Call "/api/auth/signup" POST "{`"name`":`"Farmer`",`"email`":`"$email`",`"password`":`"pass1234`"}" "application/json"
$token = $null
if ($su) {
    if ($su.token) { $token = $su.token } elseif ($su.data.token) { $token = $su.data.token }
}
if ($token) { OK "Signup returned token" } else { NG "Signup failed" }

$li = Call "/api/auth/login" POST "{`"email`":`"$email`",`"password`":`"pass1234`"}" "application/json"
if ($li) {
    if ($li.token) { $token = $li.token } elseif ($li.data.token) { $token = $li.data.token }
}
if ($token) { OK "Login returned token" } else { NG "Login failed" }

$bad = Call "/api/auth/login" POST "{`"email`":`"$email`",`"password`":`"WRONG`"}" "application/json"
if ($null -eq $bad) { OK "Wrong password rejected" } else { NG "Wrong password should fail" }

# 2. Weather
Write-Host "`n2. Weather" -ForegroundColor Yellow
$w1 = Call "/api/weather?latitude=18.44&longitude=79.13" GET -tok $token
if ($w1.data.current.temperature) { OK "Weather Karimnagar temp=$($w1.data.current.temperature)C" } else { NG "Weather failed" }

$w2 = Call "/api/weather?latitude=31.63&longitude=74.87" GET -tok $token
if ($w2.data.forecast.Count -ge 7) { OK "Weather 7-day forecast returned" } else { NG "Weather forecast missing" }

# 3. Market
Write-Host "`n3. Market Intelligence" -ForegroundColor Yellow
$mkt = @(
    @{d="Guntur"; s="Andhra Pradesh"; c="Chilli"},
    @{d="Ludhiana"; s="Punjab"; c="Wheat"},
    @{d="Nashik"; s="Maharashtra"; c="Onion"},
    @{d="Warangal"; s="Telangana"; c="Chilli"},
    @{d="Coimbatore"; s="Tamil Nadu"; c="Cotton"}
)
foreach ($m in $mkt) {
    $r = Call "/api/market?district=$([uri]::EscapeDataString($m.d))&state=$([uri]::EscapeDataString($m.s))&crop=$([uri]::EscapeDataString($m.c))" GET -tok $token
    if ($r.data.prices.Count -gt 0) {
        $px = $r.data.prices[0]
        OK "$($m.d)+$($m.c): Rs$($px.marketPrice)/qtl [source=$($r.data.source)]"
    } else { NG "$($m.d)+$($m.c) market failed" }
    Start-Sleep -Seconds 4
}

# 4. Pest
Write-Host "`n4. Pest Detection" -ForegroundColor Yellow
Start-Sleep -Seconds 4
$pest = Call "/api/pest-detection" GET -tok $token
if ($pest.data.report) { OK "Pest GET returned report: $($pest.data.report.pestName)" } else { NG "Pest GET failed" }

# 5. Quality
Write-Host "`n5. Crop Quality" -ForegroundColor Yellow
Start-Sleep -Seconds 4
$qual = Call "/api/crop-quality" GET -tok $token
if ($qual.data.report) { OK "Quality GET returned grade=$($qual.data.report.grade)" } else { NG "Quality GET failed" }

# 6. Chat
Write-Host "`n6. Chat AI" -ForegroundColor Yellow
$chat = @(
    @{msg="My paddy has brown leaf spot. How many ml Tricyclazole per liter water?"; lang="en"; loc="Karimnagar Telangana"},
    @{msg="गेहूं में पीला रस्ट रोग के लिए क्या करूं?"; lang="hi"; loc="Ludhiana Punjab"},
    @{msg="వరి పంటలో దోమ వస్తోంది, ఏ మందు వాడాలి?"; lang="te"; loc="Karimnagar Telangana"}
)
foreach ($c in $chat) {
    Start-Sleep -Seconds 4
    $body = "{`"message`":`"$($c.msg)`",`"language`":`"$($c.lang)`",`"location`":`"$($c.loc)`",`"history`":[]}"
    $cr = Call "/api/chat" POST $body "application/json" $token
    if ($cr.data.answer.answer.Length -gt 20) {
        $preview = if ($cr.data.answer.answer.Length -gt 60) { $cr.data.answer.answer.Substring(0,60)+"..." } else { $cr.data.answer.answer }
        OK "Chat [$($c.lang)]: $preview"
    } else { NG "Chat [$($c.lang)] failed" }
}

# 7. Location
Write-Host "`n7. Location" -ForegroundColor Yellow
$loc = Call "/api/location" GET -tok $token
if ($null -ne $loc) { OK "Location API responded" } else { NG "Location API failed" }

# Summary
Write-Host "`nResults: PASS=$p  FAIL=$f" -ForegroundColor $(if($f -eq 0){"Green"}else{"Yellow"})
