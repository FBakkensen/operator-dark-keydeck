@echo off
set "PATH=%LOCALAPPDATA%\Volta\bin;%ProgramFiles%\Volta;%PATH%"
node "%~dp0..\src\helper\cli.js" %*
