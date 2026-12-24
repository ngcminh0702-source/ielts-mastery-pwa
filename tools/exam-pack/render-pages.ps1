# Xuất trang PDF thành ảnh PNG bằng bộ đọc PDF có sẵn của Windows, không cần cài gì thêm.
# Ví dụ: powershell -File render-pages.ps1 -Pdf sach.pdf -Out trang -Pages "10-28,31-49"
param(
  [Parameter(Mandatory)] [string]$Pdf,
  [Parameter(Mandatory)] [string]$Out,
  [Parameter(Mandatory)] [string]$Pages,
  [int]$Width = 1240
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
[void][Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType = WindowsRuntime]
[void][Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime]
$ext = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 }
$asOp = ($ext | Where-Object { $_.IsGenericMethod -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$asAction = ($ext | Where-Object { -not $_.IsGenericMethod })[0]
function Wait-Operation($Op, $Type) { $t = $asOp.MakeGenericMethod($Type).Invoke($null, @($Op)); $t.Wait(); $t.Result }

New-Item -ItemType Directory -Force $Out | Out-Null
$outDir = (Resolve-Path $Out).Path
$file = Wait-Operation ([Windows.Storage.StorageFile]::GetFileFromPathAsync((Resolve-Path $Pdf).Path)) ([Windows.Storage.StorageFile])
$doc = Wait-Operation ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)) ([Windows.Data.Pdf.PdfDocument])
$count = 0
foreach ($part in $Pages.Split(',')) {
  $ends = $part.Trim().Split('-') | ForEach-Object { [int]$_ }
  foreach ($n in $ends[0]..$ends[-1]) {
    if ($n -lt 1 -or $n -gt $doc.PageCount) { throw "Trang $n nằm ngoài file ($($doc.PageCount) trang)" }
    $page = $doc.GetPage($n - 1)
    $stream = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
    $opt = New-Object Windows.Data.Pdf.PdfPageRenderOptions
    $opt.DestinationWidth = $Width
    $asAction.Invoke($null, @($page.RenderToStreamAsync($stream, $opt))).Wait()
    $in = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream.GetInputStreamAt(0))
    $png = [System.IO.File]::Create((Join-Path $outDir ('{0:d3}.png' -f $n)))
    $in.CopyTo($png); $png.Close(); $page.Dispose(); $count++
  }
}
"Đã xuất $count trang vào $outDir"
