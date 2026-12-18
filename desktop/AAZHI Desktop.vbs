' AAZHI desktop launcher. Commands: launch (default), install, autostart-on,
' autostart-off, stop. Safe to double-click or run via wscript/cscript.
Option Explicit

Dim fso, sh, scriptPath, rootDir, backendDir, iconPath, appUrl
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh  = CreateObject("WScript.Shell")
scriptPath = WScript.ScriptFullName
rootDir    = fso.GetParentFolderName(fso.GetParentFolderName(scriptPath))
backendDir = rootDir & "\backend"
iconPath   = rootDir & "\frontend\icons\aazhi.ico"
appUrl     = "http://localhost:3000/"

Dim arg
arg = "launch"
If WScript.Arguments.Count > 0 Then arg = LCase(Trim(WScript.Arguments(0)))

Function Healthy()
  Dim http, st
  Healthy = False
  On Error Resume Next
  Set http = CreateObject("MSXML2.ServerXMLHTTP.6.0")
  http.setTimeouts 1200, 1200, 1800, 1800
  http.open "GET", "http://127.0.0.1:3000/api/health", False
  http.send
  st = http.status
  If Err.Number = 0 And st = 200 Then Healthy = True
  On Error GoTo 0
End Function

Sub StartServerSilently()
  Dim logDir, logFile, cmd
  logDir = backendDir & "\.data"
  If Not fso.FolderExists(logDir) Then fso.CreateFolder logDir
  logFile = logDir & "\desktop-launcher.log"
  cmd = "cmd /c cd /d """ & backendDir & """ && npm start >> """ & logFile & """ 2>&1"
  sh.Run cmd, 0, False
End Sub

Sub MakeShortcut(folder, name)
  Dim sc, target
  target = folder & "\" & name & ".lnk"
  Set sc = sh.CreateShortcut(target)
  sc.TargetPath       = "wscript.exe"
  sc.Arguments        = """" & scriptPath & """"
  sc.IconLocation     = iconPath & ",0"
  sc.WorkingDirectory = rootDir
  sc.Description      = "AAZHI - Personal AI Assistant"
  sc.Save
End Sub

Sub LaunchApp()
  Dim i, edge, chrome, browser
  If Not Healthy() Then StartServerSilently
  For i = 1 To 90
    If Healthy() Then Exit For
    WScript.Sleep 1000
  Next
  If Not Healthy() Then
    MsgBox "AAZHI could not start." & vbCrLf & "Check: " & backendDir & "\.data\desktop-launcher.log", 16, "AAZHI"
    Exit Sub
  End If

  edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
  If Not fso.FileExists(edge) Then edge = "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
  chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
  If Not fso.FileExists(chrome) Then chrome = "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"

  If fso.FileExists(edge) Then
    sh.Run """" & edge & """ --app=" & appUrl & " --window-size=1320,900", 1, False
  ElseIf fso.FileExists(chrome) Then
    sh.Run """" & chrome & """ --app=" & appUrl & " --window-size=1320,900", 1, False
  Else
    sh.Run appUrl, 1, False
  End If
End Sub

Sub InstallShortcuts()
  Dim startPrograms
  MakeShortcut sh.SpecialFolders("Desktop"), "AAZHI"
  startPrograms = sh.SpecialFolders("StartMenu") & "\Programs"
  If fso.FolderExists(startPrograms) Then MakeShortcut startPrograms, "AAZHI"
  MsgBox "AAZHI shortcuts added to Desktop and Start Menu.", 64, "AAZHI"
End Sub

Sub ToggleAutostart(enable)
  Dim p
  p = sh.SpecialFolders("Startup") & "\AAZHI.lnk"
  If enable Then
    MakeShortcut sh.SpecialFolders("Startup"), "AAZHI"
    MsgBox "AAZHI will now start automatically when you sign in.", 64, "AAZHI"
  Else
    If fso.FileExists(p) Then fso.DeleteFile p, True
    MsgBox "AAZHI auto-start disabled. You can still open it from the Desktop shortcut.", 64, "AAZHI"
  End If
End Sub

Sub StopServer()
  sh.Run "powershell -NoProfile -Command ""Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }""", 0, True
  MsgBox "AAZHI server stopped.", 64, "AAZHI"
End Sub

Select Case arg
  Case "install"         InstallShortcuts
  Case "autostart-on"    ToggleAutostart True
  Case "autostart-off"   ToggleAutostart False
  Case "stop"            StopServer
  Case Else              LaunchApp
End Select
