@echo off
chcp 65001 >nul
title 智营云 · 开发服务器
cd /d "%~dp0"

echo ==========================================
echo   智营云 · 企业数据运营管理平台
echo ==========================================
echo.

if not exist "package.json" (
    echo [错误] 未找到 package.json，请确认该文件与项目根目录在同一位置。
    echo.
    pause
    exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
    echo [错误] 未检测到 Node.js，请先安装 Node.js 18 或更高版本。
    echo 下载地址 https://nodejs.org/
    echo.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [提示] 首次运行，正在安装项目依赖，请稍候...
    echo.
    call npm install
    if errorlevel 1 (
        echo.
        echo [错误] 依赖安装失败，请检查网络后重新运行本文件。
        echo.
        pause
        exit /b 1
    )
)

echo [提示] 正在启动开发服务器，启动后浏览器会自动打开。
echo   Demo login: admin / 123456
echo [提示] 停止服务请按 Ctrl + C。
echo.

call npm run dev -- --open
if errorlevel 1 (
    echo.
    echo [错误] 启动失败，请查看上方日志。
    echo.
    pause
)
