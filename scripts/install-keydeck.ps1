param(
  [string] $SourceRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "..")).Path,
  [string] $TargetRoot = (Join-Path $HOME ".glzr\zebar"),
  [string] $BarPackName = "operator-dark-bar",
  [switch] $Check
)

$ErrorActionPreference = "Stop"

function Resolve-ExistingPath([string] $Path, [string] $Label) {
  if (-not (Test-Path -LiteralPath $Path)) {
    throw "$Label does not exist: $Path"
  }

  return (Resolve-Path -LiteralPath $Path).Path
}

function Assert-UnderRoot([string] $Path, [string] $Root) {
  $resolvedRoot = [System.IO.Path]::GetFullPath($Root).TrimEnd([System.IO.Path]::DirectorySeparatorChar, [System.IO.Path]::AltDirectorySeparatorChar)
  $resolvedPath = [System.IO.Path]::GetFullPath($Path)

  if (-not $resolvedPath.StartsWith($resolvedRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "Refusing to write outside target root: $resolvedPath"
  }
}

function ConvertTo-JavaScriptString([string] $Value) {
  return ($Value -replace "\\", "\\" -replace '"', '\"')
}

function Set-TextUtf8NoBom([string] $Path, [string] $Value) {
  $encoding = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllText($Path, $Value, $encoding)
}

function Set-KeydeckConfig([string] $TargetPackRoot, [string] $SourceRoot) {
  $helperCommandPath = Join-Path $SourceRoot "scripts\run-keydeck-helper.cmd"
  $escapedHelperCommandPath = ConvertTo-JavaScriptString $helperCommandPath
  $content = @"
(function () {
  window.KEYDECK_HELPER_COMMAND = {
    program: "cmd.exe",
    args: ["/c", "$escapedHelperCommandPath"]
  };
}());
"@

  Set-TextUtf8NoBom (Join-Path $TargetPackRoot "keydeck-config.browser.js") $content
}

function Install-KeydeckPack([string] $SourceRoot, [string] $TargetRoot) {
  $targetPackRoot = Join-Path $TargetRoot "operator-dark-keydeck"
  Assert-UnderRoot $targetPackRoot $TargetRoot
  New-Item -ItemType Directory -Force -Path $targetPackRoot | Out-Null

  $copies = @(
    @{ From = Join-Path $SourceRoot "pack\operator-dark-keydeck\zpack.json"; To = Join-Path $targetPackRoot "zpack.json" },
    @{ From = Join-Path $SourceRoot "src\widget\index.html"; To = Join-Path $targetPackRoot "index.html" },
    @{ From = Join-Path $SourceRoot "src\widget\style.css"; To = Join-Path $targetPackRoot "style.css" },
    @{ From = Join-Path $SourceRoot "src\widget\app.browser.js"; To = Join-Path $targetPackRoot "app.browser.js" },
    @{ From = Join-Path $SourceRoot "src\widget\fixture-data.browser.js"; To = Join-Path $targetPackRoot "fixture-data.browser.js" }
  )

  foreach ($copy in $copies) {
    Copy-Item -LiteralPath $copy.From -Destination $copy.To -Force
  }

  Set-KeydeckConfig $targetPackRoot $SourceRoot
}

function Ensure-BarTriggerHtml([string] $HtmlPath) {
  $html = Get-Content -LiteralPath $HtmlPath -Raw
  $changed = $false

  if ($html -notmatch "function openKeydeck\(") {
    $function = @"

      async function openKeydeck() {
        try {
          await zebar.startWidgetPreset('keydeck', 'popup', { packId: 'operator-dark-keydeck' });
        } catch (error) {
          console.error('Unable to open Keydeck', error);
        }
      }
"@

    if ($html.Contains("      function Status(")) {
      $html = $html.Replace("      function Status(", "$function`n      function Status(")
    } else {
      $html = "$html$function"
    }

    $changed = $true
  }

  if ($html -notmatch "className=`"keydeck-trigger`"") {
    $trigger = @"
              <button
                className="keydeck-trigger"
                title="Open Keydeck"
                onClick={openKeydeck}
              >
                KEYS
              </button>
"@

    $html = $html -replace '(<section\s+className="right">)', "`$1`n$trigger"
    $changed = $true
  }

  if ($changed) {
    Set-TextUtf8NoBom $HtmlPath $html
  }
}

function Ensure-BarTriggerCss([string] $CssPath) {
  $css = Get-Content -LiteralPath $CssPath -Raw

  if ($css -match "\.keydeck-trigger") {
    return
  }

  $triggerCss = @"

.keydeck-trigger {
  height: 22px;
  padding: 0 7px;
  color: var(--accent);
  background: var(--accent-soft);
  border: 1px solid #6cc9c740;
  border-radius: 3px;
}

.keydeck-trigger:hover {
  color: var(--fg-bright);
  border-color: var(--accent);
}
"@

  Set-TextUtf8NoBom $CssPath "$css$triggerCss"
}

function Disable-BarAssetCache([string] $ZpackPath) {
  $zpack = Get-Content -LiteralPath $ZpackPath -Raw | ConvertFrom-Json
  foreach ($widget in $zpack.widgets) {
    if ($widget.name -eq "topbar" -and $widget.caching) {
      $widget.caching.defaultDuration = 0
    }
  }

  Set-TextUtf8NoBom $ZpackPath ($zpack | ConvertTo-Json -Depth 20)
}

$SourceRoot = Resolve-ExistingPath $SourceRoot "Source root"
$TargetRoot = [System.IO.Path]::GetFullPath($TargetRoot)
$barRoot = Join-Path $TargetRoot $BarPackName
$barHtml = Join-Path $barRoot "index.html"
$barCss = Join-Path $barRoot "styles.css"
$barZpack = Join-Path $barRoot "zpack.json"

if (-not (Test-Path -LiteralPath $barHtml) -or -not (Test-Path -LiteralPath $barCss) -or -not (Test-Path -LiteralPath $barZpack)) {
  throw "Expected $BarPackName with index.html, styles.css, and zpack.json under $TargetRoot"
}

if ($Check) {
  Write-Output "OK: found $BarPackName and keydeck source inputs."
  exit 0
}

New-Item -ItemType Directory -Force -Path $TargetRoot | Out-Null
Install-KeydeckPack $SourceRoot $TargetRoot
Ensure-BarTriggerHtml $barHtml
Ensure-BarTriggerCss $barCss
Disable-BarAssetCache $barZpack
Write-Output "Installed operator-dark-keydeck and checked $BarPackName trigger."
