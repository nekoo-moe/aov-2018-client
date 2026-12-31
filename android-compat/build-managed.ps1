$ErrorActionPreference = 'Stop'
$workspace = Split-Path -Parent $PSScriptRoot
Push-Location $workspace
try {
    $managedSource = Join-Path $workspace 'analysis/apk/assets/bin/Data/Managed'
    $references = Get-ChildItem -LiteralPath $managedSource -Filter '*.dll' | ForEach-Object { '/reference:' + $_.FullName }
    $sdkVersion = (dotnet --version).Trim()
    $compiler = Join-Path (Split-Path -Parent (Get-Command dotnet).Source) "sdk/$sdkVersion/Roslyn/bincore/csc.dll"
    $sources = Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot 'client') -Filter '*.cs' | ForEach-Object { $_.FullName }
    dotnet $compiler /noconfig /nostdlib+ /target:library /langversion:6 /optimize+ /runtimeMetadataVersion:v2.0.50727 /out:android-compat/managed/AovPcClient.dll $references $sources
    if ($LASTEXITCODE -ne 0) { throw 'PC client helper compilation failed' }
    dotnet run --project android-compat/patcher
    if ($LASTEXITCODE -ne 0) { throw 'Game assembly patching failed' }
} finally {
    Pop-Location
}
