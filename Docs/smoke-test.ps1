<#
 End-to-end smoke test for the OPD backend. Backend must already be running.
 Usage:  powershell -ExecutionPolicy Bypass -File scripts/smoke-test.ps1 [-BaseUrl http://localhost:8080]
 Uses fake data only. Exit code 0 = all passed, 1 = something failed.
#>
param([string]$BaseUrl = "http://localhost:8080")

$script:pass = 0; $script:fail = 0

function Call($method, $path, $body = $null) {
    $args = @{ Uri = "$BaseUrl$path"; Method = $method; UseBasicParsing = $true; ContentType = "application/json" }
    if ($null -ne $body) { $args.Body = ($body | ConvertTo-Json -Depth 5) }
    try {
        $r = Invoke-WebRequest @args
        $status = [int]$r.StatusCode; $text = $r.Content
    } catch {
        if ($_.Exception.Response) { $status = [int]$_.Exception.Response.StatusCode } else { $status = 0 }
        $text = $_.ErrorDetails.Message
    }
    $json = $null
    if ($text) { try { $json = $text | ConvertFrom-Json } catch { $json = $null } }
    return @{ Status = $status; Json = $json; Text = $text }
}

function Check($name, $ok, $detail = "") {
    if ($ok) { $script:pass++; Write-Host "PASS  $name" -ForegroundColor Green }
    else { $script:fail++; Write-Host "FAIL  $name  $detail" -ForegroundColor Red }
}

Write-Host "Testing $BaseUrl" -ForegroundColor Cyan
$phone = "9" + (Get-Random -Minimum 100000000 -Maximum 999999999)
$name  = "Test Patient " + (Get-Random -Minimum 1000 -Maximum 9999)

# 1 doctors
$r = Call GET "/api/doctors"
Check "GET /api/doctors returns 200 and at least 1 doctor" ($r.Status -eq 200 -and @($r.Json).Count -ge 1) "status=$($r.Status)"
if ($r.Status -ne 200) { Write-Host "Backend not reachable or DB not connected. Stopping." -ForegroundColor Red; exit 1 }
$doctorId = @($r.Json)[0].id

# 2 validation
$r = Call POST "/api/patients" @{ name = "X"; gender = "Male"; age = 30; phone = "123" }
Check "Invalid phone is rejected with 400 and a message" ($r.Status -eq 400 -and $r.Json.message -like "*10 digits*") "status=$($r.Status) body=$($r.Text)"

# 3 register
$r = Call POST "/api/patients" @{ name = $name; gender = "Female"; age = 34; phone = $phone }
Check "Register valid patient returns 201 with id" ($r.Status -eq 201 -and $r.Json.id -gt 0) "status=$($r.Status) body=$($r.Text)"
$patientId = $r.Json.id

# 4 list + search
$r = Call GET "/api/patients"
Check "List patients includes the new patient" ($r.Status -eq 200 -and (@($r.Json) | Where-Object { $_.id -eq $patientId })) ""
$r = Call GET "/api/patients?q=$([uri]::EscapeDataString($name.Substring(0,12)))"
Check "Search by name part finds the patient" ($r.Status -eq 200 -and (@($r.Json) | Where-Object { $_.id -eq $patientId })) ""
$r = Call GET "/api/patients?q=$($phone.Substring(2,6))"
Check "Search by phone part finds the patient" ($r.Status -eq 200 -and (@($r.Json) | Where-Object { $_.id -eq $patientId })) ""

# 5 appointment
$now = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss")
$r = Call POST "/api/appointments" @{ patientId = $patientId; doctorId = $doctorId; appointmentTime = $now }
Check "Book appointment returns 201 with status BOOKED" ($r.Status -eq 201 -and $r.Json.status -eq "BOOKED") "status=$($r.Status) body=$($r.Text)"
$apId = $r.Json.id
$r = Call POST "/api/appointments" @{ patientId = 999999; doctorId = $doctorId; appointmentTime = $now }
Check "Unknown patient gives 404" ($r.Status -eq 404) "status=$($r.Status)"
$r = Call POST "/api/appointments" @{ doctorId = $doctorId }
Check "Missing fields give 400" ($r.Status -eq 400) "status=$($r.Status)"
$r = Call GET "/api/appointments/today"
Check "Today's list contains the appointment" ($r.Status -eq 200 -and (@($r.Json) | Where-Object { $_.id -eq $apId })) ""

# 6 consultation
$r = Call GET "/api/appointments/$apId/consultation"
Check "No consultation yet returns 200 with empty body" ($r.Status -eq 200 -and -not $r.Text) "status=$($r.Status)"
$draft = @{ bloodPressure = "120/80"; temperatureC = 37.1; notes = "" }
$r = Call PUT "/api/appointments/$apId/consultation" $draft
Check "Save draft returns 200" ($r.Status -eq 200 -and $r.Json.completed -eq $false) "status=$($r.Status) body=$($r.Text)"
$r = Call POST "/api/appointments/$apId/consultation/complete" $draft
Check "Complete with empty notes gives 400" ($r.Status -eq 400) "status=$($r.Status)"
$final = @{ bloodPressure = "120/80"; temperatureC = 37.1; notes = "Mild fever. Rest and fluids." }
$r = Call POST "/api/appointments/$apId/consultation/complete" $final
Check "Complete with notes returns 200 and completed=true" ($r.Status -eq 200 -and $r.Json.completed -eq $true -and $r.Json.completedAt) "status=$($r.Status) body=$($r.Text)"
$r = Call PUT "/api/appointments/$apId/consultation" $final
Check "Editing a completed consultation gives 409" ($r.Status -eq 409) "status=$($r.Status)"

# 7 results
$r = Call GET "/api/appointments/today"
$ap = @($r.Json) | Where-Object { $_.id -eq $apId }
Check "Appointment status is now COMPLETED" ($ap -and $ap.status -eq "COMPLETED") ""
$r = Call GET "/api/patients/$patientId/consultations"
Check "Patient history has 1 completed consultation" ($r.Status -eq 200 -and @($r.Json).Count -eq 1 -and $r.Json[0].notes -like "Mild fever*") "status=$($r.Status) body=$($r.Text)"

Write-Host ""
Write-Host "Passed: $script:pass   Failed: $script:fail" -ForegroundColor Cyan
Write-Host "Note: test data (patient '$name') remains in the database."
if ($script:fail -gt 0) { exit 1 } else { exit 0 }