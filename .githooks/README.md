# Git Hooks Setup

This directory contains Git hooks that enforce code quality by running builds and tests before allowing pushes.

## For Developers - First Time Setup

After cloning this repository, **you must run this command once** to enable the hooks:

### Windows (PowerShell)
```powershell
.\.githooks\install-hooks.ps1
```

### Windows (Command Prompt) or Linux/Mac
```bash
git config core.hooksPath .githooks
```

## What These Hooks Do

### `pre-push` Hook
Automatically runs before every `git push` and:
1. 🔨 Builds the entire solution in Release mode
2. 🧪 Runs all tests
3. ❌ **Blocks the push** if build fails or tests fail
4. ✅ Allows the push only if everything passes


## Troubleshooting

### Hooks not running?
Make sure you ran the installation command above. Verify with:
```bash
git config core.hooksPath
```
Should output: `.githooks`

### Permission issues on Linux/Mac?
Make the hook executable:
```bash
chmod +x .githooks/pre-push
```

## Files in This Directory

- `pre-push` - Shell script hook (cross-platform)
- `pre-push.ps1` - PowerShell implementation with better output
- `install-hooks.ps1` - Installation script for easy setup
- `README.md` - This file

