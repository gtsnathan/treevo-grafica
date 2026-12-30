@echo off
rem Sentinela - instala o RustDesk e prepara este PC para ligar e acessar a distancia.
net session >nul 2>&1
if errorlevel 1 (
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
set "SENTINELA_BAT=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:SENTINELA_BAT); Invoke-Expression ($t.Substring($t.LastIndexOf('#PS1#')+5))"
pause
exit /b
#PS1#
$ErrorActionPreference = 'Stop'
try {
  $exe = Join-Path $env:ProgramFiles 'RustDesk\rustdesk.exe'

  Write-Host '1/4 Instalando o RustDesk...' -ForegroundColor Cyan
  if (-not (Test-Path $exe)) {
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) { throw 'O winget nao existe neste Windows. Instale o RustDesk por rustdesk.com e rode este arquivo de novo.' }
    & winget install -e --id RustDesk.RustDesk --silent --accept-source-agreements --accept-package-agreements
    for ($i = 0; $i -lt 60 -and -not (Test-Path $exe); $i++) { Start-Sleep -Seconds 2 }
    if (-not (Test-Path $exe)) { throw 'O RustDesk nao foi instalado. Instale por rustdesk.com e rode este arquivo de novo.' }
    Start-Sleep -Seconds 5
  }
  if (-not (Get-Service RustDesk -ErrorAction SilentlyContinue)) {
    Start-Process -FilePath $exe -ArgumentList '--install-service'
    for ($i = 0; $i -lt 15 -and -not (Get-Service RustDesk -ErrorAction SilentlyContinue); $i++) { Start-Sleep -Seconds 2 }
  }
  Set-Service RustDesk -StartupType Automatic
  Start-Service RustDesk
  Start-Sleep -Seconds 5

  Write-Host '2/4 Senha de acesso (minimo 10 caracteres, sem espacos nem aspas)' -ForegroundColor Cyan
  do {
    $a = [Net.NetworkCredential]::new('', (Read-Host 'Crie a senha' -AsSecureString)).Password
    $b = [Net.NetworkCredential]::new('', (Read-Host 'Repita a senha' -AsSecureString)).Password
    $ok = ($a -ceq $b) -and ($a -match '^[^\s"]{10,}$')
    if (-not $ok) { Write-Host 'Senha diferente ou curta. Tente de novo.' -ForegroundColor Yellow }
  } until ($ok)
  $r = (& $exe --password $a | Out-String).Trim()
  $a = $b = $null
  if ($r -notmatch 'Done') { Write-Host "Senha nao confirmada ($r). Defina em RustDesk > Configuracoes > Seguranca." -ForegroundColor Yellow }
  & $exe --option direct-server Y | Out-String | Out-Null

  Write-Host '3/4 Ativando Wake-on-LAN...' -ForegroundColor Cyan
  $net = Get-NetAdapter -Physical | Where-Object { $_.MediaType -eq '802.3' } | Sort-Object { $_.Status -ne 'Up' } | Select-Object -First 1
  $mac = ''; $ip = ''
  if ($net) {
    try { Set-NetAdapterPowerManagement -Name $net.Name -WakeOnMagicPacket Enabled } catch { Write-Host 'A placa nao aceitou o ajuste automatico; confira no Gerenciador de Dispositivos.' -ForegroundColor Yellow }
    & powercfg /deviceenablewake $net.InterfaceDescription
    $mac = $net.MacAddress -replace '-', ':'
    $ip = (Get-NetIPAddress -InterfaceIndex $net.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue | Select-Object -First 1).IPAddress
    if ($net.Status -ne 'Up') { Write-Host 'A placa Ethernet esta sem cabo. Ligar o PC a distancia exige o cabo de rede.' -ForegroundColor Yellow }
  } else { Write-Host 'Nenhuma placa Ethernet encontrada.' -ForegroundColor Yellow }
  Set-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Power' -Name HiberbootEnabled -Value 0 -Type DWord

  Write-Host '4/4 Dados deste PC' -ForegroundColor Cyan
  $id = (& $exe --get-id | Out-String).Trim()
  $info = @("ID do RustDesk: $id", '', 'Para o ESP32:', "#define SENTINELA_PC_MAC `"$mac`"", "#define SENTINELA_PC_IP  `"$ip`"")
  $file = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Sentinela-PC.txt'
  $info | Set-Content -Path $file -Encoding UTF8
  $info | ForEach-Object { Write-Host $_ -ForegroundColor Green }
  Write-Host "Salvo em $file (sem a senha)."
  Write-Host 'Falta ativar Wake on LAN na BIOS.' -ForegroundColor Yellow
} catch {
  Write-Host "ERRO: $($_.Exception.Message)" -ForegroundColor Red
}
