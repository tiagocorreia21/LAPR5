# Pre-push hook to ensure code builds and tests pass before pushing

Write-Host "🔍 Running pre-push checks..." -ForegroundColor Cyan

# Get the repository root directory
$repoRoot = git rev-parse --show-toplevel
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to get repository root" -ForegroundColor Red
    exit 1
}

# Change to repository root
Set-Location $repoRoot

Write-Host "📦 Building solution..." -ForegroundColor Yellow

# Build the solution
dotnet build LEI-SEM5-PI-2025-26-3DI-05-1.sln --configuration Release --verbosity minimal

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed! Push rejected." -ForegroundColor Red
    Write-Host "Fix the build errors and try again." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Build succeeded!" -ForegroundColor Green
Write-Host "🧪 Running tests..." -ForegroundColor Yellow

# Run .NET tests
dotnet test LEI-SEM5-PI-2025-26-3DI-05-1.sln --configuration Release --verbosity minimal --no-build

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Tests failed! Push rejected." -ForegroundColor Red
    Write-Host "Fix the failing tests and try again." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ All tests passed! Proceeding with push..." -ForegroundColor Green
exit 0

