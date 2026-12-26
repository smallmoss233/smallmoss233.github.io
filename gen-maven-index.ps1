$root = Join-Path $PSScriptRoot 'maven'
$repoUrl = 'https://smallmoss233.github.io/maven'

function Rel($p) { $p.Substring($root.Length).TrimStart('\') -replace '\\','/' }
function Esc([string]$s) { $s.Replace('&','&amp;').Replace('<','&lt;').Replace('>','&gt;') }
function FmtSize($f) {
    if ($f.PSIsContainer) { return '-' }
    if ($f.Length -lt 1024) { return "$($f.Length) B" }
    return ('{0:N1} KiB' -f ($f.Length / 1KB))
}

function ReadMeta($metaFile) {
    $raw = Get-Content $metaFile -Raw
    $g = ([regex]::Match($raw,'<groupId>(.*?)</groupId>')).Groups[1].Value
    $a = ([regex]::Match($raw,'<artifactId>(.*?)</artifactId>')).Groups[1].Value
    $v = ([regex]::Match($raw,'<latest>(.*?)</latest>')).Groups[1].Value
    if (-not $v) {
        $m = [regex]::Matches($raw,'<version>(.*?)</version>')
        if ($m.Count -gt 0) { $v = $m[$m.Count-1].Groups[1].Value }
    }
    return @{ G = $g; A = $a; V = $v }
}

function SnippetGradle($dep) {
    $s = 'repositories {' + "`n" + '    maven { url = "' + $repoUrl + '" }' + "`n" + '}'
    if ($dep) { $s += "`n`n" + 'dependencies {' + "`n" + '    implementation "' + $dep + '"' + "`n" + '}' }
    return $s
}
function SnippetKotlin($dep) {
    $s = 'repositories {' + "`n" + '    maven("' + $repoUrl + '")' + "`n" + '}'
    if ($dep) { $s += "`n`n" + 'dependencies {' + "`n" + '    implementation("' + $dep + '")' + "`n" + '}' }
    return $s
}
function SnippetMaven($g, $a, $v) {
    $s = '<repositories>' + "`n" + '    <repository>' + "`n" + '        <id>smallmoss233-maven</id>' + "`n" + '        <url>' + $repoUrl + '</url>' + "`n" + '    </repository>' + "`n" + '</repositories>'
    if ($g) {
        $s += "`n`n" + '<dependencies>' + "`n" + '    <dependency>' + "`n" + '        <groupId>' + $g + '</groupId>' + "`n" + '        <artifactId>' + $a + '</artifactId>' + "`n" + '        <version>' + $v + '</version>' + "`n" + '    </dependency>' + "`n" + '</dependencies>'
    }
    return $s
}

function New-UsageHtml($dir, $rel) {
    $sb = [System.Text.StringBuilder]::new()
    [void]$sb.AppendLine('<div class="card">')
    [void]$sb.AppendLine('<h2>Using this repository</h2>')

    $g = $null; $a = $null; $v = $null
    $meta  = Join-Path $dir 'maven-metadata.xml'
    $pmeta = Join-Path (Split-Path $dir -Parent) 'maven-metadata.xml'
    if (Test-Path $meta) {
        $m = ReadMeta $meta; $g = $m.G; $a = $m.A; $v = $m.V
    } elseif (Test-Path $pmeta) {
        $m = ReadMeta $pmeta; $g = $m.G; $a = $m.A; $v = Split-Path $dir -Leaf
    }

    if ($rel -eq '') {
        [void]$sb.AppendLine('<p class="dim">Artifacts published here:</p>')
        [void]$sb.AppendLine('<table class="artifacts"><tr><th>Coordinate</th><th>Latest</th></tr>')
        Get-ChildItem $root -Recurse -Filter 'maven-metadata.xml' | ForEach-Object {
            $m = ReadMeta $_.FullName
            $d = Rel $_.DirectoryName
            [void]$sb.AppendLine('<tr><td><a href="' + $d + '/"><code>' + (Esc ($m.G + ':' + $m.A)) + '</code></a></td><td><a href="' + $d + '/' + $m.V + '/">' + (Esc $m.V) + '</a></td></tr>')
        }
        [void]$sb.AppendLine('</table>')
        $g = $null; $a = $null; $v = $null
    }

    if ($g) { [void]$sb.AppendLine('<p class="dim">Coordinate: <code>' + (Esc ($g + ':' + $a + ':' + $v)) + '</code></p>') }
    $dep = if ($g) { $g + ':' + $a + ':' + $v } else { $null }

    [void]$sb.AppendLine('<h3>Gradle (Groovy)</h3><pre>' + (Esc (SnippetGradle $dep)) + '</pre>')
    [void]$sb.AppendLine('<h3>Gradle (Kotlin DSL)</h3><pre>' + (Esc (SnippetKotlin $dep)) + '</pre>')
    [void]$sb.AppendLine('<h3>Maven (pom.xml)</h3><pre>' + (Esc (SnippetMaven $g $a $v)) + '</pre>')
    [void]$sb.AppendLine('</div>')
    return $sb.ToString()
}

function New-Page($dir) {
    $rel = Rel $dir
    $parts = @(); if ($rel) { $parts = $rel -split '/' }
    $rootHref = ('../' * $parts.Length)

    $crumbs = 'Index of <a href="' + $rootHref + '">/</a>'
    for ($j = 0; $j -lt $parts.Length; $j++) {
        $seg = $parts[$j]
        if ($j -lt $parts.Length - 1) {
            $ups = $parts.Length - 1 - $j
            $crumbs += '<a href="' + ('../' * $ups) + '">' + (Esc $seg) + '</a>/'
        } else {
            $crumbs += (Esc $seg)
        }
    }

    $entries = Get-ChildItem $dir | Where-Object { $_.Name -ne 'index.html' } |
        Sort-Object @{e={$_.PSIsContainer};Descending=$true}, Name

    $css = 'body{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;background:#f6f8fa;color:#1f2328;margin:0;padding:2rem 1rem}.wrap{max-width:960px;margin:0 auto}.card{background:#fff;border:1px solid #d0d7de;border-radius:10px;padding:1.2rem 1.6rem;margin-bottom:1.5rem;box-shadow:0 1px 2px rgba(0,0,0,.05)}h2{margin:.2em 0 .7em;font-size:1.1rem}h3{margin:1.1em 0 .4em;font-size:.95rem;color:#57606a}table{border-collapse:collapse;width:100%}td,th{padding:4px 10px;text-align:left;border-bottom:1px solid #eaeef2}th{color:#57606a}a{color:#0969da;text-decoration:none}a:hover{text-decoration:underline}pre{background:#f6f8fa;border:1px solid #d0d7de;border-radius:8px;padding:.7rem .9rem;overflow:auto;font-size:.85rem;line-height:1.5}code{background:#eff1f3;padding:1px 5px;border-radius:4px}.dim{color:#57606a}'

    $sb = [System.Text.StringBuilder]::new()
    [void]$sb.AppendLine('<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">')
    [void]$sb.AppendLine('<title>Index of /' + (Esc $rel) + '</title>')
    [void]$sb.AppendLine('<style>' + $css + '</style></head><body><div class="wrap">')
    [void]$sb.AppendLine('<div class="card"><h2>' + $crumbs + '</h2><table>')
    if ($rel) { [void]$sb.AppendLine('<tr><td><a href="../">../</a></td><td class="dim"></td></tr>') }
    foreach ($e in $entries) {
        $name = if ($e.PSIsContainer) { $e.Name + '/' } else { $e.Name }
        [void]$sb.AppendLine('<tr><td><a href="' + (Esc $name) + '">' + (Esc $name) + '</a></td><td class="dim">' + (FmtSize $e) + '</td></tr>')
    }
    [void]$sb.AppendLine('</table></div>')
    [void]$sb.AppendLine((New-UsageHtml $dir $rel))
    [void]$sb.AppendLine('</div></body></html>')
    Set-Content -Path (Join-Path $dir 'index.html') -Value $sb.ToString() -Encoding UTF8
}

New-Page $root
Get-ChildItem $root -Directory -Recurse | ForEach-Object { New-Page $_.FullName }