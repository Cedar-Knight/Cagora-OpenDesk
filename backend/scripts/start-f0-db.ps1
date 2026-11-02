#requires -Version 7.0
param()
$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$runtime = Join-Path $projectRoot '.runtime'
$version = '8.4.11'
$archiveName = "mysql-$version-winx64.zip"
$archivePath = Join-Path $runtime "downloads/$archiveName"
$mysqlBase = Join-Path $runtime "mysql-$version-winx64"
$mysqlExe = Join-Path $mysqlBase 'bin/mysql.exe'
$mysqldExe = Join-Path $mysqlBase 'bin/mysqld.exe'
$dataPath = Join-Path $runtime 'mysql-data'
$credentialsPath = Join-Path $runtime 'f0-db.json'
$clientConfig = Join-Path $runtime 'f0-client.cnf'
function Assert-F0MySQL($connection) {
    $running = Get-CimInstance Win32_Process -Filter "ProcessId=$($connection.OwningProcess)"
    $expectedData = [regex]::Escape($dataPath)
    if ($running.ExecutablePath -ne $mysqldExe -or
        $running.CommandLine -notmatch "--datadir=[`"']?$expectedData(?:[`"']|\s|$)" -or
        $running.CommandLine -notmatch '--bind-address=127\.0\.0\.1(?:\s|$)' -or
        $running.CommandLine -notmatch '--mysqlx=0(?:\s|$)') {
        throw 'Port 3306 is not the expected isolated F0 instance. No database changes were made.'
    }
}
New-Item -ItemType Directory -Path $runtime, (Join-Path $runtime 'downloads') -Force | Out-Null

if (-not (Test-Path -LiteralPath $mysqldExe)) {
    if (-not (Test-Path -LiteralPath $archivePath)) {
        Write-Output "Downloading official MySQL $version ZIP into the project..."
        & curl.exe --silent --show-error --fail --location --retry 2 --max-time 600 --output $archivePath "https://cdn.mysql.com/Downloads/MySQL-8.4/$archiveName"
        if ($LASTEXITCODE -ne 0) { throw 'MySQL download failed.' }
    }
    # Check against the package content hash supplied by the official CDN ETag.
    $expectedMd5 = '2e833921898a9a030ea6bfe81bd811bc'
    if ((Get-FileHash -LiteralPath $archivePath -Algorithm MD5).Hash.ToLower() -ne $expectedMd5) {
        throw 'MySQL package hash mismatch. Do not execute this archive.'
    }
    Write-Output 'Package hash verified; extracting...'
    Expand-Archive -LiteralPath $archivePath -DestinationPath $runtime -Force
}

if (Test-Path -LiteralPath $credentialsPath) {
    $credentials = Get-Content -LiteralPath $credentialsPath -Raw | ConvertFrom-Json
} else {
    $random = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $bytes = New-Object byte[] 24
    $random.GetBytes($bytes)
    $rootPassword = ([BitConverter]::ToString($bytes)).Replace('-', '')
    $random.GetBytes($bytes)
    $appPassword = ([BitConverter]::ToString($bytes)).Replace('-', '')
    $random.Dispose()
    $credentials = [pscustomobject]@{ rootPassword = $rootPassword; appPassword = $appPassword }
    $credentials | ConvertTo-Json | Set-Content -LiteralPath $credentialsPath -Encoding UTF8
}
@"
[client]
user=root
password=$($credentials.rootPassword)
host=127.0.0.1
port=3306
protocol=tcp
"@ | Set-Content -LiteralPath $clientConfig -Encoding UTF8

if (-not (Test-Path -LiteralPath (Join-Path $dataPath 'mysql'))) {
    Write-Output 'Initializing a new project-local database...'
    & $mysqldExe --no-defaults --initialize-insecure "--basedir=$mysqlBase" "--datadir=$dataPath" --console 2>&1 |
        Set-Content -LiteralPath (Join-Path $runtime 'mysql-initialize.log')
    if ($LASTEXITCODE -ne 0) { throw 'MySQL initialization failed; see .runtime/mysql-initialize.log.' }
}

$existing = Get-NetTCPConnection -LocalPort 3306 -State Listen -ErrorAction SilentlyContinue
if ($existing) {
    Assert-F0MySQL $existing[0]
} else {
    $arguments = @('--no-defaults', "--basedir=`"$mysqlBase`"", "--datadir=`"$dataPath`"", '--bind-address=127.0.0.1', '--port=3306', '--mysqlx=0', "--log-error=`"$(Join-Path $runtime 'mysql-server.log')`"")
    $server = Start-Process -FilePath $mysqldExe -ArgumentList $arguments -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $runtime 'mysql-stdout.log') -RedirectStandardError (Join-Path $runtime 'mysql-stderr.log')
    $server.Id | Set-Content -LiteralPath (Join-Path $runtime 'mysql.pid')
}
for ($attempt = 0; $attempt -lt 60; $attempt++) {
    if (Get-NetTCPConnection -LocalPort 3306 -State Listen -ErrorAction SilentlyContinue) { break }
    Start-Sleep -Milliseconds 500
}
if (-not (Get-NetTCPConnection -LocalPort 3306 -State Listen -ErrorAction SilentlyContinue)) {
    throw 'MySQL did not start; see .runtime/mysql-server.log.'
}
Assert-F0MySQL (Get-NetTCPConnection -LocalPort 3306 -State Listen)[0]

$dbArgs = @("--defaults-extra-file=$clientConfig", '--default-character-set=utf8mb4', '--batch', '--skip-column-names')
$null = 'SELECT 1;' | & $mysqlExe @dbArgs 2>&1
if ($LASTEXITCODE -ne 0) {
    $dbArgs = @('--no-defaults', '--host=127.0.0.1', '--port=3306', '--user=root', '--protocol=tcp', '--default-character-set=utf8mb4', '--batch', '--skip-column-names')
    $null = 'SELECT 1;' | & $mysqlExe @dbArgs 2>&1
    if ($LASTEXITCODE -ne 0) { throw 'Cannot authenticate to the project-local database.' }
}
$schema = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'f0-login-schema.sql') -Raw
$setupSql = $schema + "`nCREATE USER IF NOT EXISTS 'cagora_f0'@'localhost' IDENTIFIED BY '$($credentials.appPassword)';`nGRANT SELECT, INSERT, UPDATE, DELETE ON Cagora_F0.* TO 'cagora_f0'@'localhost';`nALTER USER 'root'@'localhost' IDENTIFIED BY '$($credentials.rootPassword)';"
$result = $setupSql | & $mysqlExe @dbArgs 2>&1
if ($LASTEXITCODE -ne 0) { throw 'Database/schema setup failed. No credentials were printed.' }
$env:CAGORA_F0_DB_PASSWORD = $credentials.appPassword
Write-Output 'MySQL is ready on 127.0.0.1:3306; Cagora_F0 and its test account are ready.'
