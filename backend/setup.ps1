# Set the environment variables Spring Boot reads in this PowerShell session.
$dbName = Read-Host "Database name [exportnest_db]"
if ([string]::IsNullOrWhiteSpace($dbName)) { $dbName = "exportnest_db" }
$dbUser = Read-Host "Database user [root]"
if ([string]::IsNullOrWhiteSpace($dbUser)) { $dbUser = "root" }
$secure = Read-Host "Database password" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $dbPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) }
finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }

$env:DB_URL = "jdbc:mysql://localhost:3306/$($dbName)?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USER = $dbUser
$env:DB_PASSWORD = $dbPassword
$env:TRADEX_ADMIN_EMAIL = Read-Host "Initial admin email [admin@tradex.com]"
if ([string]::IsNullOrWhiteSpace($env:TRADEX_ADMIN_EMAIL)) { $env:TRADEX_ADMIN_EMAIL = "admin@tradex.com" }
$adminSecure = Read-Host "Initial admin password" -AsSecureString
$adminBstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($adminSecure)
try { $env:TRADEX_ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($adminBstr) }
finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($adminBstr) }

Write-Host "Spring Boot environment configured for this PowerShell session." -ForegroundColor Green
Write-Host "Run: mvn spring-boot:run"
