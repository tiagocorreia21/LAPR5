# Install Git hooks for this repository

Write-Host "🔧 Installing Git hooks..." -ForegroundColor Cyan

# Get the repository root directory
$repoRoot = git rev-parse --show-toplevel
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to get repository root. Are you in a Git repository?" -ForegroundColor Red
    exit 1
}

# Set the Git hooks path to .githooks
git config core.hooksPath .githooks

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Git hooks installed successfully!" -ForegroundColor Green
    Write-Host "📍 Hooks location: .githooks" -ForegroundColor Yellow
    Write-Host "" 
    Write-Host "The following hooks are now active:" -ForegroundColor Cyan
    Write-Host "  • pre-push: Builds and tests the solution before allowing push" -ForegroundColor White
    Write-Host ""
    Write-Host "💡 To bypass hooks in an emergency, use: git push --no-verify" -ForegroundColor Yellow
} else {
    Write-Host "❌ Failed to configure Git hooks" -ForegroundColor Red
    exit 1
}

