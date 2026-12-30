# 生成 Maven 仓库浏览页（GitHub Pages 用）。放仓库根目录跑：./generate-maven-pages.ps1
# v2：整行可点 + 手机不溢出 + 代码块复制按钮 + 自动深色模式
$root = Join-Path $PSScriptRoot 'maven'
$repoUrl = 'https://smallmoss233.github.io/maven'

function Rel($p) { $p.Substring($root.Length).TrimStart('\') -replace '\\','/' }
function Esc([string]$s) { $s.Replace('&','&amp;').Replace('<','&lt;').Replace('>','&gt;').Replace('"','&quot;') }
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

# 代码块统一壳：复制按钮 + pre。文案英文，页面本身是英文的。
function New-Snip([string]$code) {
    $o = [System.Text.StringBuilder]::new()
    [void]$o.AppendLine('<div class="snip"><button type="button" class="copy">Copy</button><pre>' + (Esc $code) + '</pre></div>')
    return $o.ToString()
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
            # <wbr>：断行优先落在 . 和 : 之后，别把坐标切得七零八落
            $coord = (Esc ($m.G + ':' + $m.A)).Replace('.','.<wbr>').Replace(':',':<wbr>')
            [void]$sb.AppendLine('<tr><td><a href="' + $d + '/"><code>' + $coord + '</code></a></td><td><a href="' + $d + '/' + $m.V + '/">' + (Esc $m.V) + '</a></td></tr>')
        }
        [void]$sb.AppendLine('</table>')
        $g = $null; $a = $null; $v = $null
    }

    if ($g) {
        $coordFull = (Esc ($g + ':' + $a + ':' + $v)).Replace('.','.<wbr>').Replace(':',':<wbr>')
        [void]$sb.AppendLine('<p class="dim">Coordinate: <code>' + $coordFull + '</code></p>')
    }
    $dep = if ($g) { $g + ':' + $a + ':' + $v } else { $null }

    [void]$sb.AppendLine('<h3>Gradle (Groovy)</h3>' + (New-Snip (SnippetGradle $dep)))
    [void]$sb.AppendLine('<h3>Gradle (Kotlin DSL)</h3>' + (New-Snip (SnippetKotlin $dep)))
    [void]$sb.AppendLine('<h3>Maven (pom.xml)</h3>' + (New-Snip (SnippetMaven $g $a $v)))
    [void]$sb.AppendLine('</div>')
    return $sb.ToString()
}

function New-Page($dir) {
    $rel = Rel $dir
    $parts = @(); if ($rel) { $parts = $rel -split '/' }
    $rootHref = if ($parts.Length -gt 0) { ('../' * $parts.Length) } else { './' }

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

    # 变量化配色 + 自动深色；溢出治理全在这一段：
    # code/td 都允许任意断行（长坐标 io.github.xxx:yyy 手机上不再把 Latest 列顶出去）
    $css = ':root{--bg:#f6f8fa;--fg:#1f2328;--card:#ffffff;--bd:#d0d7de;--dim:#57606a;--link:#0969da;--code:#eff1f3;--pre:#f6f8fa;--hov:#eaeef2;--ok:#1a7f37}' +
        '@media (prefers-color-scheme:dark){:root{--bg:#0d1117;--fg:#e6edf3;--card:#161b22;--bd:#30363d;--dim:#8b949e;--link:#58a6ff;--code:#21262d;--pre:#0d1117;--hov:#1f2630;--ok:#3fb950}}' +
        'body{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;background:var(--bg);color:var(--fg);margin:0;padding:2rem 1rem}' +
        '.wrap{max-width:960px;margin:0 auto}' +
        '.card{background:var(--card);border:1px solid var(--bd);border-radius:10px;padding:1.2rem 1.6rem;margin-bottom:1.5rem;box-shadow:0 1px 2px rgba(0,0,0,.05)}' +
        'h2{margin:.2em 0 .7em;font-size:1.1rem;overflow-wrap:anywhere}' +
        'h3{margin:1.1em 0 .4em;font-size:.95rem;color:var(--dim)}' +
        'table{border-collapse:collapse;width:100%}' +
        'td,th{padding:6px 10px;text-align:left;border-bottom:1px solid var(--bd);overflow-wrap:anywhere}' +
        'th{color:var(--dim)}td:last-child,th:last-child{text-align:right;white-space:nowrap}' +
        'a{color:var(--link);text-decoration:none}a:hover{text-decoration:underline}' +
        'tr[data-href]{cursor:pointer}tr[data-href]:hover td{background:var(--hov)}' +
        'td:first-child a{display:block;padding:6px 10px;margin:-6px 0 -6px -10px}' +
        'code{background:var(--code);padding:1px 5px;border-radius:4px;overflow-wrap:anywhere}' +
        '.dim{color:var(--dim)}' +
        '.snip{position:relative;margin:.4rem 0 .2rem}' +
        '.snip pre{background:var(--pre);border:1px solid var(--bd);border-radius:8px;padding:.8rem .9rem;overflow:auto;font-size:.85rem;line-height:1.5;margin:0}' +
        '.copy{position:absolute;top:.5rem;right:.5rem;font:inherit;font-size:.72rem;background:var(--card);color:var(--dim);border:1px solid var(--bd);border-radius:6px;padding:2px 8px;cursor:pointer;opacity:.65}' +
        '.copy:hover{opacity:1;color:var(--link)}.copy.ok{opacity:1;color:var(--ok);border-color:var(--ok)}' +
        '@media (max-width:640px){body{padding:1rem .6rem}.card{padding:1rem .9rem;border-radius:8px}.snip pre{font-size:.78rem}}'

    # 整行可点（点击行内任意处跳转，链接本身的左键/中键/Ctrl 行为不受影响）
    $js = 'var rows=document.querySelectorAll(''tr[data-href]'');' +
        'for(var i=0;i<rows.length;i++){rows[i].addEventListener(''click'',function(e){' +
        'if(e.target.closest(''a''))return;location.href=this.getAttribute(''data-href'')})}' +
        'var snips=document.querySelectorAll(''.snip'');' +
        'for(var i=0;i<snips.length;i++){(function(w){var b=w.querySelector(''button.copy''),p=w.querySelector(''pre'');' +
        'b.addEventListener(''click'',function(){' +
        'if(!navigator.clipboard){b.textContent=''Clipboard unavailable'';return}' +
        'navigator.clipboard.writeText(p.textContent).then(function(){' +
        'b.textContent=''Copied!'';b.classList.add(''ok'');' +
        'setTimeout(function(){b.textContent=''Copy'';b.classList.remove(''ok'')},1200)},function(){' +
        'b.textContent=''Copy failed'';setTimeout(function(){b.textContent=''Copy''},1500)})})})(snips[i])}'

    $sb = [System.Text.StringBuilder]::new()
    [void]$sb.AppendLine('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark">')
    [void]$sb.AppendLine('<title>Index of /' + (Esc $rel) + '</title>')
    [void]$sb.AppendLine('<style>' + $css + '</style></head><body><div class="wrap">')
    [void]$sb.AppendLine('<div class="card"><h2>' + $crumbs + '</h2><table>')
    if ($rel) { [void]$sb.AppendLine('<tr data-href="../"><td><a href="../">../</a></td><td class="dim"></td></tr>') }
    foreach ($e in $entries) {
        $name = if ($e.PSIsContainer) { $e.Name + '/' } else { $e.Name }
        [void]$sb.AppendLine('<tr data-href="' + (Esc $name) + '"><td><a href="' + (Esc $name) + '">' + (Esc $name) + '</a></td><td class="dim">' + (FmtSize $e) + '</td></tr>')
    }
    [void]$sb.AppendLine('</table></div>')
    [void]$sb.AppendLine((New-UsageHtml $dir $rel))
    [void]$sb.AppendLine('</div><script>' + $js + '</script></body></html>')
    Set-Content -Path (Join-Path $dir 'index.html') -Value $sb.ToString() -Encoding UTF8
}

New-Page $root
Get-ChildItem $root -Directory -Recurse | ForEach-Object { New-Page $_.FullName }