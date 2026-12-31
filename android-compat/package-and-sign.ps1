param(
    [string]$Java = 'java',
    [string]$ApkSignerJar = 'analysis/tools/android/apksigner.jar',
    [string]$Zipalign = 'analysis/tools/android/zipalign.exe'
)

$ErrorActionPreference = 'Stop'
$workspace = Split-Path -Parent $PSScriptRoot
Push-Location $workspace
try {
    python android-compat/package_apk.py
    if ($LASTEXITCODE -ne 0) { throw 'APK merge failed' }
    & $Zipalign -f -p 4 android-compat/unsigned.apk android-compat/aligned.apk
    if ($LASTEXITCODE -ne 0) { throw 'APK alignment failed' }
    & $Java -jar $ApkSignerJar sign --ks android-compat/keys/aov-pc.p12 --ks-key-alias aov-pc --ks-pass file:android-compat/keys/store-password.txt --min-sdk-version 23 --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --out AOV_PC_Viet_1.19.1.1_compat1.apk android-compat/aligned.apk
    if ($LASTEXITCODE -ne 0) { throw 'APK signing failed' }
    & $Java -jar $ApkSignerJar verify --min-sdk-version 23 --verbose AOV_PC_Viet_1.19.1.1_compat1.apk
    if ($LASTEXITCODE -ne 0) { throw 'APK signature verification failed' }
    & $Zipalign -c -p 4 AOV_PC_Viet_1.19.1.1_compat1.apk
    if ($LASTEXITCODE -ne 0) { throw 'APK alignment verification failed' }
    Get-FileHash -Algorithm SHA256 -LiteralPath AOV_PC_Viet_1.19.1.1_compat1.apk
} finally {
    Pop-Location
}
