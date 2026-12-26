@echo off
rem start-dv.cmd - buka Dukun.Viral tanpa variabel lingkungan yang bikin exe jalan sebagai Node.
setlocal
set "ELECTRON_RUN_AS_NODE="
set "ELECTRON_NO_ATTACH_CONSOLE="
set "SCV_SCREENSHOT="
start "" "%~dp0installed\Dukun.Viral.exe"
endlocal
