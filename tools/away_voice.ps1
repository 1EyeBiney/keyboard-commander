# away_voice.ps1 - renders the Away Missions' test voices with the free Windows
# voices. Nothing is sent anywhere and nothing costs credits.
#   node tools/away_clips.js out.json
#   powershell -File tools/away_voice.ps1 out.json <wav folder>
#   python tools/away_encode.py <wav folder> audio/mg_away
param([string]$List, [string]$Out)
$ErrorActionPreference = "Stop"
[Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime] | Out-Null
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$task = $asTask.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])

# voice: Windows voice, pitch (1 is normal, 0 to 2), speed
$cast = @{
    van = @("Mark", 0.55, 0.9); loud = @("Zira", 1.5, 1.05); fine = @("Mark", 1.0, 1.1); fine_slow = @("Mark", 0.95, 0.75)
    jerry = @("Mark", 1.45, 1.1); junie = @("Zira", 0.95, 1.05); captain = @("David", 0.6, 0.95); amelia = @("Zira", 1.7, 1.0); vger = @("Zira", 0.4, 0.9)
    johnny = @("David", 1.15, 1.25); holdee = @("Zira", 1.0, 0.9);
    sale = @("David", 1.35, 1.15); caller = @("Zira", 1.25, 0.75); check = @("David", 1.0, 1.0)
    babble1 = @("David", 1.3, 1.0); babble2 = @("Zira", 1.0, 1.0); babble3 = @("Mark", 0.9, 1.0); babble4 = @("Zira", 0.7, 1.1)
}
$all = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices
New-Item -ItemType Directory -Force $Out | Out-Null
$clips = Get-Content $List -Raw -Encoding UTF8 | ConvertFrom-Json
$s = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$n = 0
foreach ($p in $clips.PSObject.Properties) {
    $c = $cast[$p.Value.voice]
    $s.Voice = $all | Where-Object { $_.DisplayName -eq "Microsoft $($c[0])" } | Select-Object -First 1
    $s.Options.AudioPitch = $c[1]; $s.Options.SpeakingRate = $c[2]
    $t = $task.Invoke($null, @($s.SynthesizeTextToStreamAsync($p.Value.text))); $t.Wait()
    $in = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($t.Result.GetInputStreamAt(0))
    $f = [System.IO.File]::Create((Join-Path $Out "$($p.Name).wav")); $in.CopyTo($f); $f.Close(); $in.Dispose(); $t.Result.Dispose()
    $n++
}
"$n clips"
