param(
    [int]$Port = 1313,
    [int]$CmsPort = 8081
)

# 本地内容管理：同时启动 Decap CMS 本地代理和 Hugo 预览服务。
# 需要 Node.js 20+（用来跑 npx @decap/cli dev）；只用线上后台则不需要这个脚本。

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$hugo = Join-Path $root ".tools\hugo-0.171.2\hugo.exe"

if (-not (Test-Path $hugo)) {
    Write-Error "Hugo not found at $hugo. See README.md for the local toolchain setup."
    exit 1
}

$npx = Get-Command npx.cmd -ErrorAction SilentlyContinue
if (-not $npx) {
    Write-Error "未找到 npx，请先安装 Node.js 20+（https://nodejs.org/），或直接使用线上后台 /admin/。"
    exit 1
}

$env:HUGO_CACHEDIR = Join-Path $root ".hugo_cache"

$proxy = Start-Process -FilePath $npx.Source `
    -ArgumentList "@decap/cli", "dev", "--port", "$CmsPort", "--dir", "`"$root`"" `
    -WorkingDirectory $root `
    -PassThru `
    -WindowStyle Minimized

Start-Sleep -Seconds 5

Write-Host ""
Write-Host "内容管理后台：http://localhost:$Port/admin/" -ForegroundColor Green
Write-Host "（首次打开点「登录」即可进入，不需要 GitHub 授权）"
Write-Host ""

try {
    & $hugo server `
        --bind 127.0.0.1 `
        --port $Port `
        --baseURL "http://localhost:$Port/" `
        --gc `
        --disableFastRender @args
}
finally {
    if ($proxy -and -not $proxy.HasExited) {
        Stop-Process -Id $proxy.Id -Force -ErrorAction SilentlyContinue
    }
}
