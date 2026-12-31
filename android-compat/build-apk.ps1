#requires -Version 7.0
param(
    [string]$Java = 'java',
    [string]$ApktoolJar = 'analysis/tools/android/apktool.jar',
    [string]$ApkSignerJar = 'analysis/tools/android/apksigner.jar',
    [string]$Zipalign = 'analysis/tools/android/zipalign.exe'
)

$ErrorActionPreference = 'Stop'
$workspace = Split-Path -Parent $PSScriptRoot
Push-Location $workspace
try {
    $offlineApk = Join-Path $workspace 'AOV_Offline_Local_1.19.1.1.apk'
    $vpsApk = Join-Path $workspace 'AOV_Private_VPS_Standalone_1.19.1.1.apk'
    foreach ($inputPath in @($offlineApk, $vpsApk, $ApktoolJar, $ApkSignerJar, $Zipalign)) {
        if (!(Test-Path -LiteralPath $inputPath -PathType Leaf)) { throw "Missing build input $inputPath" }
    }

    $baselineDirectory = Join-Path $workspace 'analysis/apk/assets/bin/Data/Managed'
    $managedDirectory = Join-Path $PSScriptRoot 'managed'
    New-Item -ItemType Directory -Path $baselineDirectory, $managedDirectory -Force | Out-Null
    $vpsArchive = [System.IO.Compression.ZipFile]::OpenRead($vpsApk)
    try {
        foreach ($entry in $vpsArchive.Entries) {
            if ($entry.FullName.StartsWith('assets/bin/Data/Managed/') -and $entry.Name.EndsWith('.dll')) {
                $destination = Join-Path $baselineDirectory $entry.Name
                [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $destination, $true)
            }
        }
    } finally {
        $vpsArchive.Dispose()
    }

    $decodedDirectory = Join-Path $PSScriptRoot 'decoded'
    if (!(Test-Path -LiteralPath (Join-Path $decodedDirectory 'apktool.yml'))) {
        & $Java -jar $ApktoolJar decode --no-src --no-assets $offlineApk --output $decodedDirectory
        if ($LASTEXITCODE -ne 0) { throw 'Android resource decoding failed' }
    }
    $sourcesDirectory = Join-Path $PSScriptRoot 'sources-only'
    $launcherSource = Join-Path $sourcesDirectory 'smali/com/garena/game/kgtw/SGameActivity.smali'
    if (!(Test-Path -LiteralPath $launcherSource)) {
        & $Java -jar $ApktoolJar decode --no-res --no-assets --no-debug-info $offlineApk --output $sourcesDirectory
        if ($LASTEXITCODE -ne 0) { throw 'Android launcher decoding failed' }
    }

    node android-compat/prepare.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Android launcher patching failed' }
    & $Java -jar $ApktoolJar build $decodedDirectory --output android-compat/shell.apk
    if ($LASTEXITCODE -ne 0) { throw 'Android shell build failed' }
    & (Join-Path $PSScriptRoot 'build-managed.ps1')

    $keyDirectory = Join-Path $PSScriptRoot 'keys'
    $keyStore = Join-Path $keyDirectory 'aov-pc.p12'
    $passwordPath = Join-Path $keyDirectory 'store-password.txt'
    if (!(Test-Path -LiteralPath $keyStore)) {
        New-Item -ItemType Directory -Path $keyDirectory -Force | Out-Null
        $passwordBytes = [byte[]]::new(32)
        [System.Security.Cryptography.RandomNumberGenerator]::Fill($passwordBytes)
        [Convert]::ToBase64String($passwordBytes) | Set-Content -LiteralPath $passwordPath -Encoding ascii
        $javaPath = (Get-Command $Java -ErrorAction Stop).Source
        $keytoolName = if ($IsWindows) { 'keytool.exe' } else { 'keytool' }
        $keytool = Join-Path (Split-Path -Parent $javaPath) $keytoolName
        & $keytool -genkeypair -alias aov-pc -keyalg RSA -keysize 3072 -validity 3650 -storetype PKCS12 -keystore $keyStore -storepass:file $passwordPath -dname 'CN=AOV PC Local,O=Local Development,C=VN'
        if ($LASTEXITCODE -ne 0) { throw 'Local signing key generation failed' }
    }
    if (!(Test-Path -LiteralPath $passwordPath)) { throw 'Signing key password file is missing' }
    & (Join-Path $PSScriptRoot 'package-and-sign.ps1') -Java $Java -ApkSignerJar $ApkSignerJar -Zipalign $Zipalign
} finally {
    Pop-Location
}
