$ErrorActionPreference = 'Stop'
$Host.UI.RawUI.WindowTitle = 'Capoeira Songs - Launcher'
function Check-Server {
    try {
        $response = Invoke-WebRequest -Uri 'http://127.0.0.1:5173/' -UseBasicParsing -TimeoutSec 2
        return ($response.StatusCode -eq 200 -and $response.Content -match '<title>Capoeira Songs')
    } catch { return $false }
}
try {
    Set-Location -LiteralPath $env:CAPOEIRA_ROOT
    Write-Host '[1/5] Checking Git and Node.js...'
    $git = (Get-Command git.exe -ErrorAction Stop).Source
    $node = (Get-Command node.exe -ErrorAction Stop).Source
    $version = & $node --version
    if ($LASTEXITCODE -ne 0 -or $version -notmatch '^v(\d+)' -or [int]$Matches[1] -lt 20) { throw 'Node.js 20 or newer is required.' }
    $branch = & $git branch --show-current
    if ($LASTEXITCODE -ne 0 -or $branch -ne 'main') { throw 'The repository must be on branch main.' }
    Write-Host '[2/5] Updating main...'
    & $git pull --ff-only origin main
    if ($LASTEXITCODE -ne 0) { throw 'Git pull failed. Local changes were not forcibly overwritten.' }
    Write-Host 'Preparing local song catalogue automatically...'
    & $node scripts/build-local.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Local catalogue generation failed. Existing songs and browser data were not overwritten.' }
    Write-Host '[3/5] Locating Chrome...'
    $chrome = $null
    $cmd = Get-Command chrome.exe -ErrorAction SilentlyContinue
    if ($cmd) { $chrome = $cmd.Source }
    if (-not $chrome) {
        foreach ($key in @('HKCU:\Software\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe','HKLM:\Software\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe','HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe')) {
            if (Test-Path -LiteralPath $key) {
                $candidate = (Get-Item -LiteralPath $key).GetValue('')
                if ($candidate -and (Test-Path -LiteralPath $candidate)) { $chrome = $candidate; break }
            }
        }
    }
    if (-not $chrome) {
        foreach ($base in @($env:ProgramFiles,${env:ProgramFiles(x86)},$env:LOCALAPPDATA)) {
            if ($base) {
                $candidate = Join-Path $base 'Google\Chrome\Application\chrome.exe'
                if (Test-Path -LiteralPath $candidate) { $chrome = $candidate; break }
            }
        }
    }
    if (-not $chrome) { throw 'Google Chrome was not found. Install Chrome and retry.' }
    Write-Host '[4/5] Starting local server...'
    if (-not (Check-Server)) {
        $env:PORT = '5173'
        $server = Start-Process -FilePath $node -ArgumentList 'server.mjs' -WorkingDirectory (Get-Location).Path -WindowStyle Hidden -PassThru
        $ready = $false
        for ($i = 0; $i -lt 40; $i++) {
            Start-Sleep -Milliseconds 500
            if (Check-Server) { $ready = $true; break }
            if ($server.HasExited) { throw 'The server stopped unexpectedly. Run node server.mjs in this folder to see the error.' }
        }
        if (-not $ready) { throw 'The server did not respond on port 5173.' }
    } else { Write-Host 'Server already running.' }
    Write-Host '[5/5] Opening Chrome...'
    Start-Process -FilePath $chrome -ArgumentList '--new-window','http://localhost:5173/'
    Write-Host 'Capoeira Songs is ready.' -ForegroundColor Green
    exit 0
} catch {
    Write-Host ''
    Write-Host ('ERROR: ' + $_.Exception.Message) -ForegroundColor Red
    Write-Host 'Git: https://git-scm.com/ | Node.js: https://nodejs.org/'
    exit 1
}
