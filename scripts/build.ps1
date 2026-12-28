param(
    [string]$BaseURL = "http://localhost:1313/"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$hugo = Join-Path $root ".tools\hugo-0.171.2\hugo.exe"
$sassDir = Join-Path $root ".tools\dart-sass\dart-sass"

if (-not (Test-Path $hugo)) {
    Write-Error "Hugo not found at $hugo. See README.md for the local toolchain setup."
    exit 1
}

$env:Path = "$sassDir;$env:Path"
$env:HUGO_CACHEDIR = Join-Path $root ".hugo_cache"

& $hugo --gc --cleanDestinationDir --baseURL $BaseURL @args
