# ExportNest — create .env (Windows PowerShell)
Write-Host ""
Write-Host "ExportNest database setup" -ForegroundColor Cyan
Write-Host "Use the same password as MySQL Workbench.`n"

$hostName = Read-Host "DB host [localhost]"
if ([string]::IsNullOrWhiteSpace($hostName)) { $hostName = "localhost" }

$port = Read-Host "DB port [3306]"
if ([string]::IsNullOrWhiteSpace($port)) { $port = "3306" }

$user = Read-Host "DB user [root]"
if ([string]::IsNullOrWhiteSpace($user)) { $user = "root" }

$secure = Read-Host "DB password" -AsSecureString
$password = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
)

$dbName = Read-Host "DB name [exportnest_db]"
if ([string]::IsNullOrWhiteSpace($dbName)) { $dbName = "exportnest_db" }

$envContent = @"
PORT=8080
NODE_ENV=development

DB_HOST=$hostName
DB_PORT=$port
DB_USER=$user
DB_PASSWORD=$password
DB_NAME=$dbName

CORS_ORIGINS=http://localhost:5500,http://127.0.0.1:5500
"@

Set-Content -Path (Join-Path $PSScriptRoot ".env") -Value $envContent -Encoding UTF8
Write-Host "`nCreated backend/.env" -ForegroundColor Green
Write-Host "Run: npm run dev`n"
