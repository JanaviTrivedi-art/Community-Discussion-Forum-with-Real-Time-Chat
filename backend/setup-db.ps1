$ErrorActionPreference = 'Stop'

$pgBin = "C:\Program Files\PostgreSQL\16\bin\psql.exe"
if (-not (Test-Path $pgBin)) {
  Write-Error "psql.exe not found at $pgBin"
}

$pgUser = Read-Host "PostgreSQL username (press Enter for 'postgres')"
if ([string]::IsNullOrWhiteSpace($pgUser)) {
  $pgUser = "postgres"
}

$securePwd = Read-Host "Enter PostgreSQL password for '$pgUser' (input hidden)" -AsSecureString
$bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePwd)
$plainPwd = ""

try {
  $plainPwd = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
  $env:PGPASSWORD = $plainPwd

  $prevErr = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $exists = & $pgBin -w -h localhost -p 5432 -U $pgUser -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname = 'janavi_community_forum';" 2>$null
  $exitCode = $LASTEXITCODE
  $ErrorActionPreference = $prevErr

  if ($exitCode -ne 0) {
    throw "PostgreSQL rejected authentication for user '$pgUser'. Verify the PostgreSQL username/password and try again."
  }

  if (($exists | Out-String).Trim() -ne "1") {
    $ErrorActionPreference = 'Continue'
    & $pgBin -w -h localhost -p 5432 -U $pgUser -d postgres -c "CREATE DATABASE janavi_community_forum;" | Out-Null
    $createExit = $LASTEXITCODE
    $ErrorActionPreference = $prevErr
    if ($createExit -ne 0) {
      throw "Connected, but failed to create database 'janavi_community_forum'."
    }
    Write-Host "Created database 'janavi_community_forum'."
  } else {
    Write-Host "Database 'janavi_community_forum' already exists (kept intact)."
  }

  $encodedUser = [System.Uri]::EscapeDataString($pgUser)
  $encodedPwd = [System.Uri]::EscapeDataString($plainPwd)
  $newDbUrl = "DATABASE_URL=`"postgresql://$encodedUser`:$encodedPwd@localhost:5432/janavi_community_forum?schema=public`""

  $envPath = Join-Path $PSScriptRoot ".env"
  $lines = Get-Content $envPath
  $updated = $false
  $outLines = foreach ($line in $lines) {
    if ($line -match '^DATABASE_URL=') {
      $updated = $true
      $newDbUrl
    } else {
      $line
    }
  }
  if (-not $updated) {
    $outLines = @($newDbUrl) + $outLines
  }

  $utf8 = New-Object System.Text.UTF8Encoding $false
  [System.IO.File]::WriteAllLines($envPath, $outLines, $utf8)
  Write-Host "Updated backend/.env DATABASE_URL safely (credentials not displayed)."
} finally {
  $env:PGPASSWORD = $null
  $plainPwd = $null
  if ($bstr -ne [IntPtr]::Zero) {
    [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
  }
}