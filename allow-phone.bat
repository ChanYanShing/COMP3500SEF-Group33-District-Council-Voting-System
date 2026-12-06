@echo off
net session >nul 2>&1
if %errorlevel% neq 0 (
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
netsh advfirewall firewall delete rule name="District Council Voting" >nul 2>&1
netsh advfirewall firewall add rule name="District Council Voting" dir=in action=allow protocol=TCP localport=8080 profile=any
echo.
echo Port 8080 is now open. Keep npm start running, then scan the QR code again.
echo 已允許手機連接連接埠 8080。請保持 npm start 運行，然後重新掃描二維碼。
echo.
pause
