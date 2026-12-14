# Start both Rythu Mitra backend (port 8000) and frontend (port 5173) on localhost
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting Rythu Mitra Backend on http://localhost:8000 ..." -ForegroundColor Green
$backend = Start-Process -FilePath "$root\backend\.venv\Scripts\python.exe" `
  -ArgumentList "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000" `
  -WorkingDirectory "$root\backend" -PassThru

Write-Host "Starting Rythu Mitra Frontend on http://localhost:5173 ..." -ForegroundColor Green
$frontend = Start-Process -FilePath "cmd.exe" `
  -ArgumentList "/c", "npm run dev" `
  -WorkingDirectory "$root\frontend" -PassThru

Write-Host ""
Write-Host "Rythu Mitra Platform deployed on localhost:" -ForegroundColor Cyan
Write-Host "  Frontend (Vite Dev):  http://localhost:5173/"
Write-Host "  Production App & API: http://localhost:8000/"
Write-Host "  API Docs (Swagger):   http://localhost:8000/docs"
Write-Host ""
Write-Host "Press Enter to stop both servers..."
Read-Host | Out-Null

Stop-Process -Id $backend.Id, $frontend.Id -ErrorAction SilentlyContinue
