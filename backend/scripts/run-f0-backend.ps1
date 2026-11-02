#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$credentials = Get-Content -LiteralPath (Join-Path $projectRoot '.runtime/f0-db.json') -Raw | ConvertFrom-Json
$env:CAGORA_F0_DB_PASSWORD = $credentials.appPassword
$bundledMaven = 'D:/IntelliJ IDEA 2025.2/plugins/maven/lib/maven3/bin/mvn.cmd'
$maven = if (Test-Path -LiteralPath $bundledMaven) { $bundledMaven } else { Join-Path $projectRoot 'backend/mvnw.cmd' }
Set-Location -LiteralPath (Join-Path $projectRoot 'backend')
& $maven -B '-DskipTests' '-Dspring-boot.run.profiles=f0' spring-boot:run
exit $LASTEXITCODE
