#requires -Version 7.0
param([switch]$RestartBackend, [switch]$RestartFrontend)
$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$runtime = Join-Path $projectRoot '.runtime'
if (-not (Test-Path -LiteralPath (Join-Path $runtime 'f0-db.json'))) { throw 'Run start-f0-db.ps1 first.' }
$powershellExe = (Get-Process -Id $PID).Path
$backendRunner = Join-Path $PSScriptRoot 'run-f0-backend.ps1'
if ($RestartBackend) {
    $listener = Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
    if ($listener) {
        $process = Get-CimInstance Win32_Process -Filter "ProcessId=$($listener[0].OwningProcess)"
        $launchText = $process.CommandLine
        # Spring Boot uses a temporary classpath file on Windows.
        $argFile = [regex]::Match($launchText, '@(?:"([^"]+)"|([^\s"]+))')
        if ($argFile.Success) {
            $argPath = if ($argFile.Groups[1].Success) { $argFile.Groups[1].Value } else { $argFile.Groups[2].Value }
            $classpath = (Get-Content -LiteralPath $argPath -Raw).Replace('\\', '\')
            $launchText += " $classpath"
        }
        if ($launchText -notmatch [regex]::Escape($projectRoot) -or
            $process.CommandLine -notmatch 'com\.CagoraBackEndApplication') {
            throw 'Port 8080 is not this project backend. Nothing was stopped.'
        }
        Stop-Process -Id $process.ProcessId
        for ($attempt = 0; $attempt -lt 20; $attempt++) {
            if (-not (Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue)) { break }
            Start-Sleep -Milliseconds 250
        }
    }
}
if (-not (Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue)) {
    $backend = Start-Process -FilePath $powershellExe -ArgumentList @('-NoProfile', '-File', "`"$backendRunner`"") -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $runtime 'backend.log') -RedirectStandardError (Join-Path $runtime 'backend-stderr.log')
    $backend.Id | Set-Content -LiteralPath (Join-Path $runtime 'backend.pid')
    Write-Output 'Backend starting on 127.0.0.1:8080; see .runtime/backend.log.'
} else {
    Write-Output 'Port 8080 is already listening; no existing process was replaced.'
}
$frontend = Join-Path $projectRoot 'frontend'
$vite = Join-Path $frontend 'node_modules/vite/bin/vite.js'
if ($RestartFrontend) {
    $frontListener = Get-NetTCPConnection -LocalPort 8081 -State Listen -ErrorAction SilentlyContinue
    if ($frontListener) {
        $frontProcess = Get-CimInstance Win32_Process -Filter "ProcessId=$($frontListener[0].OwningProcess)"
        if ($frontProcess.CommandLine -notmatch [regex]::Escape($vite.Replace('/', '\'))) {
            throw 'Port 8081 is not this project frontend. Nothing was stopped.'
        }
        Stop-Process -Id $frontProcess.ProcessId
        for ($attempt = 0; $attempt -lt 20; $attempt++) {
            if (-not (Get-NetTCPConnection -LocalPort 8081 -State Listen -ErrorAction SilentlyContinue)) { break }
            Start-Sleep -Milliseconds 250
        }
    }
}
if (-not (Get-NetTCPConnection -LocalPort 8081 -State Listen -ErrorAction SilentlyContinue)) {
    $node = (Get-Command node.exe).Source
    $front = Start-Process -FilePath $node -ArgumentList @("`"$vite`"", '--host', '127.0.0.1', '--port', '8081', '--strictPort') -WorkingDirectory $frontend -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $runtime 'frontend.log') -RedirectStandardError (Join-Path $runtime 'frontend-stderr.log')
    $front.Id | Set-Content -LiteralPath (Join-Path $runtime 'frontend.pid')
    Write-Output 'Frontend starting on http://127.0.0.1:8081/login.'
} else {
    Write-Output 'Port 8081 is already listening; no existing process was replaced.'
}
