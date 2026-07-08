# Windows: convert .pptx to .pdf via the installed PowerPoint COM object.
# Usage:   .\to_pdf.ps1 -In "deck.pptx" -Out "deck.pdf"
#
# Notes:
#  - PowerPoint 2016+ only (ppSaveAsPDF = 32 enum value).
#  - Before re-exporting, run:
#       Get-Process POWERPNT -ErrorAction SilentlyContinue | Stop-Process -Force
#    to release any held file handles from a prior run.
#  - On macOS/Linux use LibreOffice instead:
#       soffice --headless --convert-to pdf deck.pptx

param([Parameter(Mandatory=$true)][string]$In,
      [Parameter(Mandatory=$true)][string]$Out)

$pp = New-Object -ComObject PowerPoint.Application
try {
    $pres = $pp.Presentations.Open((Resolve-Path $In).Path, $true, $false, $false)
    $pres.SaveAs($Out, 32)   # 32 = ppSaveAsPDF
    $pres.Close()
} finally {
    $pp.Quit()
    [System.Runtime.Interopservices.Marshal]::ReleaseComObject($pp) | Out-Null
}
Write-Output "wrote $Out"
