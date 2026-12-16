#requires -Version 7.0
[CmdletBinding()]
param(
    [ValidatePattern('^[a-z0-9][a-z0-9_-]*$')]
    [string]$ProjectName = 'smartsociety-local',
    [string]$SecretsDirectory = "$env:LOCALAPPDATA/SmartSociety/$ProjectName",
    [ValidateRange(1, 65535)]
    [int]$Port = 5080
)

$ErrorActionPreference = 'Stop'

function New-RandomSecret {
    [Convert]::ToHexString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32)).ToLowerInvariant()
}

function New-SecretFile([string]$Path, [string]$Content) {
    if (Test-Path -LiteralPath $Path -PathType Leaf) { return }
    $file = [System.IO.File]::Open($Path, [System.IO.FileMode]::CreateNew)
    try {
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($Content)
        $file.Write($bytes, 0, $bytes.Length)
    } finally {
        $file.Dispose()
    }
}

function Invoke-Compose([string[]]$ComposeArgs) {
    & docker compose -p $ProjectName @ComposeArgs
    if ($LASTEXITCODE -ne 0) { throw 'Docker Compose command failed.' }
}

$env:SMARTSOCIETY_SECRETS_DIR = [System.IO.Path]::GetFullPath($SecretsDirectory)
$env:SMARTSOCIETY_PORT = [string]$Port
[System.IO.Directory]::CreateDirectory($env:SMARTSOCIETY_SECRETS_DIR) | Out-Null
$adminFile = Join-Path $env:SMARTSOCIETY_SECRETS_DIR 'mongo-admin-password'
$appFile = Join-Path $env:SMARTSOCIETY_SECRETS_DIR 'mongo-app-password'
$demoFile = Join-Path $env:SMARTSOCIETY_SECRETS_DIR 'demo-accounts.json'
New-SecretFile $adminFile (New-RandomSecret)
New-SecretFile $appFile (New-RandomSecret)
New-SecretFile (Join-Path $env:SMARTSOCIETY_SECRETS_DIR 'jwt-secret') (New-RandomSecret)
New-SecretFile $demoFile (@{
    'resident-101' = New-RandomSecret
    'resident-203' = New-RandomSecret
    'caretaker-1' = New-RandomSecret
} | ConvertTo-Json -Compress)

$passwords = @{
    admin = (Get-Content -Raw -LiteralPath $adminFile).Trim()
    app = (Get-Content -Raw -LiteralPath $appFile).Trim()
}
if ($passwords.admin -notmatch '^[a-f0-9]{64}$' -or $passwords.app -notmatch '^[a-f0-9]{64}$') {
    throw 'MongoDB credential files must contain the generated 64-character hex passwords.'
}

Push-Location (Join-Path $PSScriptRoot '..')
try {
    Invoke-Compose -ComposeArgs @('config', '--quiet')
    Invoke-Compose -ComposeArgs @('build', 'app')
    Invoke-Compose -ComposeArgs @('stop', 'app')
    Invoke-Compose -ComposeArgs @('up', '--detach', '--wait', '--wait-timeout', '120', 'mongo')

    $bootstrap = Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot 'bootstrap-mongo.js')
    $inputScript = 'const passwords = ' + ($passwords | ConvertTo-Json -Compress) + ";`n" + $bootstrap
    $inputScript | & docker compose -p $ProjectName exec -T mongo mongosh --quiet --nodb --file /dev/stdin
    if ($LASTEXITCODE -ne 0) { throw 'MongoDB authorization setup failed.' }

    Get-Content -Raw -LiteralPath $demoFile | & docker compose -p $ProjectName run --rm --no-deps -T app node src/provision-demo.js
    if ($LASTEXITCODE -ne 0) { throw 'Synthetic account setup failed.' }

    Invoke-Compose -ComposeArgs @('up', '--detach', '--wait', '--wait-timeout', '120', 'app')
    Write-Host "SmartSociety is ready at http://127.0.0.1:$Port/"
    Write-Host "Synthetic login credential file: $demoFile"
} finally {
    Pop-Location
}
