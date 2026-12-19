# Script para rodar o app no Emulador Xiaomi Pad 2
Write-Host "Iniciando Emulador Android: Xiaomi Pad 2..." -ForegroundColor Green
$emulatorPath = "C:\Users\noteb\AppData\Local\Android\Sdk\emulator\emulator.exe"
$adbPath = "C:\Users\noteb\AppData\Local\Android\Sdk\platform-tools\adb.exe"
$apkPath = "$PSScriptRoot\android\app\build\outputs\apk\debug\app-debug.apk"

# Iniciar Emulador
Start-Process -FilePath $emulatorPath -ArgumentList "-avd Xiaomi_Pad_2"

Write-Host "Aguardando inicializacao do dispositivo..." -ForegroundColor Yellow
& $adbPath wait-for-device

Write-Host "Instalando e executando o aplicativo no Xiaomi Pad 2..." -ForegroundColor Green
& $adbPath install -r $apkPath
& $adbPath shell am start -n "br.com.comunicacaoalternativa.offline/br.com.comunicacaoalternativa.offline.MainActivity"

Write-Host "Aplicativo rodando com sucesso no Xiaomi Pad 2!" -ForegroundColor Green
