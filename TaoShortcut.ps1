# Tao shortcut HabitFlow ra Desktop (chay lai bat cu luc nao neu lo xoa shortcut)
$app  = Split-Path -Parent $MyInvocation.MyCommand.Path
$desk = [Environment]::GetFolderPath('Desktop')
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe" }
$url  = 'file:///' + ((Join-Path $app 'index.html') -replace '\\', '/')

$ws = New-Object -ComObject WScript.Shell
$sc = $ws.CreateShortcut((Join-Path $desk 'HabitFlow.lnk'))
if (Test-Path $edge) {
  $sc.TargetPath = $edge
  $sc.Arguments  = "--app=`"$url`" --window-size=1280,860"
} else {
  $sc.TargetPath = Join-Path $app 'index.html'
}
$sc.WorkingDirectory = $app
$sc.IconLocation     = (Join-Path $app 'habitflow.ico') + ',0'
$sc.Description      = 'HabitFlow - Theo doi thoi quen & Thoi khoa bieu (offline)'
$sc.Save()
Write-Output "Da tao shortcut: $(Join-Path $desk 'HabitFlow.lnk')"
