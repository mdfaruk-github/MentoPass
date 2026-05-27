$php83 = "C:\Users\USER\AppData\Local\Microsoft\WinGet\Packages\PHP.PHP.8.3_Microsoft.Winget.Source_8wekyb3d8bbwe\php.exe"
Set-Location "d:\AI-DLC\MentoPass\mentopass-backend"
& $php83 -S 127.0.0.1:8000 -t public server.php
