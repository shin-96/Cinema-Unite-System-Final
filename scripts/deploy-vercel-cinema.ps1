param([switch]$SkipBuild, [string]$VercelCliPath = '')
$ErrorActionPreference = 'Stop'
$workspaceDeploy = Split-Path -Parent $PSScriptRoot
$frontendDeploy = Join-Path $workspaceDeploy 'source-code\galaxy-cinema-hub-main'
$projectDeploy = Join-Path $frontendDeploy '.vercel\project.json'
if (!(Test-Path -LiteralPath $projectDeploy)) { throw 'Link the frontend to your Vercel project first: run `npx vercel link` inside source-code\galaxy-cinema-hub-main' }
if (!$SkipBuild) {
    Push-Location $frontendDeploy
    try { & npm.cmd run build; if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed' } }
    finally { Pop-Location }
}
$distDeploy = Join-Path $frontendDeploy 'dist'
if (!(Test-Path -LiteralPath (Join-Path $distDeploy 'index.html'))) { throw 'Build frontend before deploying' }
# Deploy only the compiled static artifact using Vercel Build Output API.
$artifactDeploy = Join-Path ([IO.Path]::GetTempPath()) ('cinema-vercel-' + [Guid]::NewGuid().ToString('N'))
$outputDeploy = Join-Path $artifactDeploy '.vercel\output'
$staticDeploy = Join-Path $outputDeploy 'static'
New-Item -ItemType Directory -Path $staticDeploy -Force | Out-Null
Copy-Item -LiteralPath $projectDeploy -Destination (Join-Path $artifactDeploy '.vercel\project.json')
Get-ChildItem -LiteralPath $distDeploy | Copy-Item -Destination $staticDeploy -Recurse
$configDeploy = '{"version":3,"routes":[{"handle":"filesystem"},{"src":"/.*","dest":"/index.html"}]}'
[IO.File]::WriteAllText((Join-Path $outputDeploy 'config.json'), $configDeploy, [Text.UTF8Encoding]::new($false))
Write-Output ('Deploying compiled frontend from ' + $artifactDeploy)
Push-Location $artifactDeploy
try {
    if ($VercelCliPath) { & node.exe $VercelCliPath deploy --prebuilt --prod --yes }
    else { & npx.cmd --yes vercel@64.0.2 deploy --prebuilt --prod --yes }
    if ($LASTEXITCODE -ne 0) { throw 'Vercel deployment failed; see CLI output' }
} finally { Pop-Location }
