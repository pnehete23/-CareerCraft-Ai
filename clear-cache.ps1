Write-Host "🧹 Clearing Next.js cache and node modules..." -ForegroundColor Green
Write-Host ""

# Stop any running processes
Write-Host "🛑 Stopping any running processes..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force

# Remove .next folder
Write-Host "📁 Removing .next folder..." -ForegroundColor Cyan
if (Test-Path ".next") {
    Remove-Item -Recurse -Force ".next"
    Write-Host "✅ .next folder removed" -ForegroundColor Green
}

# Remove node_modules
Write-Host "📁 Removing node_modules..." -ForegroundColor Cyan
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules"
    Write-Host "✅ node_modules removed" -ForegroundColor Green
}

# Remove package-lock.json
Write-Host "📁 Removing package-lock.json..." -ForegroundColor Cyan
if (Test-Path "package-lock.json") {
    Remove-Item -Force "package-lock.json"
    Write-Host "✅ package-lock.json removed" -ForegroundColor Green
}

# Clear npm cache
Write-Host "📁 Clearing npm cache..." -ForegroundColor Cyan
npm cache clean --force
Write-Host "✅ npm cache cleared" -ForegroundColor Green

# Clear Next.js cache
Write-Host "📁 Clearing Next.js cache..." -ForegroundColor Cyan
npx next clear
Write-Host "✅ Next.js cache cleared" -ForegroundColor Green

Write-Host ""
Write-Host "🔄 Reinstalling dependencies..." -ForegroundColor Yellow
npm install

Write-Host ""
Write-Host "🚀 Starting development server..." -ForegroundColor Green
npm run dev 