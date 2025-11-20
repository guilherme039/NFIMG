@echo off
echo ========================================
echo  Instalacao Rapida - Backend Python
echo ========================================
echo.

cd backend

echo [1/2] Instalando dependencias Python...
pip install -r requirements.txt

echo.
echo [2/2] Testando API...
python -c "import flask; import requests; print('Dependencias OK!')"

echo.
echo ========================================
echo  Instalacao concluida!
echo ========================================
echo.
echo Agora voce pode:
echo 1. Iniciar o Stable Diffusion WebUI com --api
echo 2. Executar: python gerar_nsfw_api.py
echo.
pause
