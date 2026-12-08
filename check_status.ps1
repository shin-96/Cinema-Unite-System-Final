# Galaxy Cinema - System Status Check
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "  GALAXY CINEMA - SYSTEM STATUS CHECK" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# Check Frontend
Write-Host "1. Checking Frontend (Port 8080)..." -ForegroundColor Yellow
try {
    $frontend = Invoke-WebRequest -Uri "http://localhost:8080" -UseBasicParsing -TimeoutSec 5
    if ($frontend.StatusCode -eq 200) {
        Write-Host "   OK Frontend is RUNNING" -ForegroundColor Green
        Write-Host "   URL: http://localhost:8080" -ForegroundColor Gray
    }
} catch {
    Write-Host "   X Frontend is NOT running" -ForegroundColor Red
    Write-Host "   Start: cd source-code\galaxy-cinema-hub-main; npm run dev" -ForegroundColor Gray
}
Write-Host ""

# Check Backend
Write-Host "2. Checking Backend API (Port 8000)..." -ForegroundColor Yellow
try {
    $backend = Invoke-RestMethod -Uri "http://localhost:8000/api/health" -TimeoutSec 5
    if ($backend.success) {
        Write-Host "   OK Backend API is RUNNING" -ForegroundColor Green
        Write-Host "   URL: http://localhost:8000" -ForegroundColor Gray
    }
} catch {
    Write-Host "   X Backend is NOT running" -ForegroundColor Red
    Write-Host "   Start: cd backend; php -S localhost:8000 index.php" -ForegroundColor Gray
}
Write-Host ""

# Check Database
Write-Host "3. Checking Database Connection..." -ForegroundColor Yellow
try {
    $movies = Invoke-RestMethod -Uri "http://localhost:8000/api/movies" -TimeoutSec 5
    if ($movies.success) {
        Write-Host "   OK Database is CONNECTED" -ForegroundColor Green
        Write-Host "   Found movies in database" -ForegroundColor Gray
    }
} catch {
    Write-Host "   X Database connection failed" -ForegroundColor Red
    Write-Host "   Make sure MySQL is running in XAMPP" -ForegroundColor Gray
}
Write-Host ""

# Summary
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "Quick Access URLs:" -ForegroundColor Cyan
Write-Host "  Frontend: http://localhost:8080" -ForegroundColor White
Write-Host "  Backend:  http://localhost:8000/api/health" -ForegroundColor White
Write-Host "======================================" -ForegroundColor Cyan
