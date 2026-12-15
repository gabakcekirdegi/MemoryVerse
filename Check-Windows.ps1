$ErrorActionPreference = "Continue"
$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
$pc = Get-CimInstance Win32_ComputerSystem
$drive = Get-PSDrive -Name C
$lines = @(
"MemoryVerse - local diagnostic (no upload)",
"CPU: $($cpu.Name)",
"Virtualization in firmware: $($cpu.VirtualizationFirmwareEnabled)",
"Hypervisor present: $($pc.HypervisorPresent)",
"Memory GB: $([math]::Round($pc.TotalPhysicalMemory/1GB,1))",
"Free C drive GB: $([math]::Round($drive.Free/1GB,1))"
)
foreach ($g in Get-CimInstance Win32_VideoController) {
 $lines += "GPU: $($g.Name), driver $($g.DriverVersion)"
}
$sdk = $env:ANDROID_HOME
if (!$sdk) { $sdk = "$env:LOCALAPPDATA\Android\Sdk" }
$lines += "Android SDK platform 35 in expected location: $(Test-Path "$sdk\platforms\android-35\android.jar")"
$lines += "Android Studio default installation: $(Test-Path "$env:ProgramFiles\Android\Android Studio\bin\studio64.exe")"
$lines += "PICO command on PATH: $([bool](Get-Command pico -ErrorAction SilentlyContinue))"
$lines += "These checks do not confirm emulator compatibility. Run the emulator to verify."
$lines | Tee-Object -FilePath (Join-Path $PSScriptRoot 'diagnostic.txt')
