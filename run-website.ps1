$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendPath = Join-Path $projectRoot "backend"
$bundledNode = "C:\Users\LENOVO\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"

Set-Location $backendPath
$env:PORT = "5050"
Start-Process "http://localhost:5050/app"

if (Get-Command node -ErrorAction SilentlyContinue) {
  node server-lite.js
} elseif (Test-Path $bundledNode) {
  & $bundledNode server-lite.js
} else {
  Write-Host "Node.js not found. Install Node.js from https://nodejs.org and run this script again."
}
