param([switch]$IconsOnly)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore
$root=Split-Path -Parent $PSScriptRoot
$iconDir=Join-Path $root 'public\icons'
[IO.Directory]::CreateDirectory($iconDir) | Out-Null

# Reuse the O and its numeral cutout from the wordmark. Its centre is (52, 50)
# and its diameter is 104 units. A white disc keeps the 1 visible on dark tabs.
$logo = [xml](Get-Content -LiteralPath (Join-Path $root 'public\brand\onesit.svg') -Raw)
$mark = $logo.SelectSingleNode('//*[@id="One"]')
$path = $mark.GetAttribute('d') -replace '\s+', ' '
$colour = $mark.ParentNode.GetAttribute('fill')
$geometry = [Windows.Media.Geometry]::Parse($path)
$ink = [Windows.Media.SolidColorBrush]::new([Windows.Media.ColorConverter]::ConvertFromString($colour))
$white = [Windows.Media.Brushes]::White
$favicon = @"
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -4 108 108">
  <circle cx="52" cy="50" r="54" fill="#fff"/>
  <path fill="$colour" fill-rule="evenodd" d="$path"/>
</svg>
"@
[IO.File]::WriteAllText((Join-Path $root 'public\favicon.svg'), "$favicon`n")

function Write-OneSitIcon([string]$Name, [int]$Size, [int]$ViewSize) {
  $drawing = [Windows.Media.DrawingVisual]::new()
  $context = $drawing.RenderOpen()
  $scale = $Size / $ViewSize
  $context.PushTransform([Windows.Media.MatrixTransform]::new(
    $scale, 0, 0, $scale, ($Size / 2 - 52 * $scale), ($Size / 2 - 50 * $scale)
  ))
  if ($Name -eq 'favicon-32') {
    $context.DrawEllipse($white, $null, [Windows.Point]::new(52, 50), 54, 54)
  } else {
    $context.DrawRectangle($white, $null, [Windows.Rect]::new(
      (52 - $ViewSize / 2), (50 - $ViewSize / 2), $ViewSize, $ViewSize
    ))
  }
  $context.DrawGeometry($ink, $null, $geometry)
  $context.Pop()
  $context.Close()
  $bitmap = [Windows.Media.Imaging.RenderTargetBitmap]::new($Size, $Size, 96, 96, [Windows.Media.PixelFormats]::Pbgra32)
  $bitmap.Render($drawing)
  $encoder = [Windows.Media.Imaging.PngBitmapEncoder]::new()
  $encoder.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($bitmap))
  $file = [IO.File]::Create((Join-Path $iconDir "$Name.png"))
  try { $encoder.Save($file) } finally { $file.Dispose() }
}
Write-OneSitIcon 'favicon-32' 32 108
Write-OneSitIcon 'apple-touch-icon' 180 128
Write-OneSitIcon 'icon-192' 192 128
Write-OneSitIcon 'icon-512' 512 128
# Keep the whole circle within the central 80% on maskable launchers.
Write-OneSitIcon 'icon-maskable' 512 136
if ($IconsOnly) { return }

Add-Type -AssemblyName System.Drawing
$red=[Drawing.ColorTranslator]::FromHtml('#C72535')
$bitmap=[Drawing.Bitmap]::new(1200,630)
$g=[Drawing.Graphics]::FromImage($bitmap)
$g.TextRenderingHint=[Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g.Clear([Drawing.ColorTranslator]::FromHtml('#F7F7F8'))
$black=[Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#242327'))
$redBrush=[Drawing.SolidBrush]::new($red)
$font=[Drawing.Font]::new('Arial',112,[Drawing.FontStyle]::Bold,[Drawing.GraphicsUnit]::Pixel)
$g.DrawString('One',$font,$black,78,120)
$g.DrawString('SIT',$font,$redBrush,288,120)
$body=[Drawing.Font]::new('Arial',36,[Drawing.FontStyle]::Regular,[Drawing.GraphicsUnit]::Pixel)
$g.DrawString('Your campus. One place.',$body,$black,85,290)
$small=[Drawing.Font]::new('Arial',23,[Drawing.FontStyle]::Regular,[Drawing.GraphicsUnit]::Pixel)
$g.DrawString('Services, academic dates and student events.',$small,$black,85,350)
$g.DrawString('Not affiliated with SIT.',$small,$black,85,535)
$g.FillRectangle($redBrush,85,450,1030,4)
$bitmap.Save((Join-Path $root 'public\og.png'),[Drawing.Imaging.ImageFormat]::Png)
$g.Dispose();$bitmap.Dispose()
'Created install icons and social preview.'
