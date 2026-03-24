@echo off
setlocal enabledelayedexpansion

:: PromptEnhancer Sync & Deploy Script
:: Version 1.0.0

echo [PromptAI] Initializing sync process...

:: 1. First-time Check
if not exist ".sync_init" (
    echo [PromptAI] First-time setup detected.
    
    :: Initialize .env if it doesn't exist
    if not exist ".env" (
        if exist ".env.example" (
            echo [PromptAI] Creating .env from .env.example...
            copy .env.example .env
            echo [IMPORTANT] Please edit the .env file and add your GROQ_API_KEY.
            pause
        ) else (
            echo [ERROR] .env.example not found. Please create a .env file manually.
        )
    )
    
    :: Mark as initialized
    echo %DATE% %TIME% > .sync_init
    echo [PromptAI] Initialization complete.
)

:: 2. Build the app
echo [PromptAI] Building the application...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Build failed. Please fix errors before pushing.
    exit /b %ERRORLEVEL%
)
echo [PromptAI] Build successful.

:: 3. Git Sync
echo [PromptAI] Synchronizing with Git...
git add .

:: Check if there are changes to commit
git diff --cached --quiet
if %ERRORLEVEL% EQU 0 (
    echo [PromptAI] No changes detected. Skipping commit.
) else (
    set /p "commit_msg=Enter commit message (default: Auto-update): "
    if "!commit_msg!"=="" set "commit_msg=Auto-update"
    
    echo [PromptAI] Committing changes...
    git commit -m "!commit_msg!"
)

:: 4. Push to Cloudflare/GitHub
echo [PromptAI] Pushing to remote...
git push origin main

if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Push failed. 
    echo If this was blocked by GitHub Push Protection (secrets detected), 
    echo try running: git commit --amend --no-edit followed by git push
) else (
    echo [SUCCESS] Application updated and pushed successfully!
)

pause
