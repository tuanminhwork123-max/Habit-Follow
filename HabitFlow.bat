@echo off
rem Mo HabitFlow bang Microsoft Edge o che do cua so ung dung (khong co thanh dia chi)
set "APP=%~dp0index.html"
set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if exist "%EDGE%" (
  start "" "%EDGE%" --app="file:///%APP:\=/%" --window-size=1280,860
) else (
  start "" "%APP%"
)
