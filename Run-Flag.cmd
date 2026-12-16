@echo off
setlocal
set "FLAG_PAGE=%~dp0index.html"
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $browser=$null; foreach($name in @('Google\Chrome\Application\chrome.exe','Microsoft\Edge\Application\msedge.exe')){ foreach($root in @($env:ProgramFiles,${env:ProgramFiles(x86)},$env:LOCALAPPDATA)){ if(!$root){continue}; $candidate=Join-Path $root $name; if(Test-Path -LiteralPath $candidate){$browser=$candidate; break} }; if($browser){break} }; if(!$browser){throw 'Chrome or Edge is required.'}; $url=([uri]$env:FLAG_PAGE).AbsoluteUri; $profile=Join-Path $env:LOCALAPPDATA 'KurdistanFlag\PlayerProfile'; & $browser ('--user-data-dir='+$profile) '--no-first-run' '--no-default-browser-check' '--autoplay-policy=no-user-gesture-required' ('--app='+$url)"
if errorlevel 1 pause
endlocal
