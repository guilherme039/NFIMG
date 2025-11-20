@echo off
echo ========================================
echo  Iniciando Sistema NSFW Anime Generator
echo ========================================
echo.

REM Verifica se o Stable Diffusion WebUI está instalado
if not exist "..\stable-diffusion-webui\webui-user.bat" (
    echo [ERRO] Stable Diffusion WebUI nao encontrado!
    echo.
    echo Por favor, instale o WebUI primeiro:
    echo 1. git clone https://github.com/AUTOMATIC1111/stable-diffusion-webui.git
    echo 2. Execute webui-user.bat uma vez para instalar
    echo 3. Edite webui-user.bat e adicione: set COMMANDLINE_ARGS=--api --listen
    echo.
    pause
    exit /b 1
)

echo [1/3] Iniciando Stable Diffusion WebUI...
start "SD WebUI" cmd /k "cd ..\stable-diffusion-webui && webui-user.bat"
echo Aguardando WebUI iniciar (30 segundos)...
timeout /t 30 /nobreak >nul

echo.
echo [2/3] Iniciando API Python...
start "Python API" cmd /k "cd backend && python gerar_nsfw_api.py"
echo Aguardando API iniciar (5 segundos)...
timeout /t 5 /nobreak >nul

echo.
echo [3/3] Iniciando Frontend React...
start "React Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo  Sistema iniciado com sucesso!
echo ========================================
echo.
echo  - Stable Diffusion WebUI: http://127.0.0.1:7860
echo  - API Python: http://localhost:5000
echo  - Frontend React: http://localhost:5173
echo.
echo Pressione qualquer tecla para fechar este terminal...
pause >nul
