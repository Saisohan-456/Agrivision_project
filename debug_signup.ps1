$base = 'http://localhost:3000'
$email = "farmer_$(Get-Random -Max 99999)@agrivision.com"

Write-Host "Email: $email"

# Signup
$suBody = ConvertTo-Json @{name="Test"; email=$email; password="farm5678"}
$su = Invoke-WebRequest "$base/api/auth/signup" -Method POST -Body $suBody -ContentType "application/json" -UseBasicParsing
Write-Host "Signup status: $($su.StatusCode)"
Write-Host "Signup body: $($su.Content)"
