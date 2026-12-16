# SmartSociety technical report

Edit [report.tex](report.tex) for the narrative, [tables.tex](tables.tex) for the three source tables, and [references.tex](references.tex) for the numbered repository references. The compiled copy is [report.pdf](report.pdf). The report uses the 16 December 2026 working tree, including local project evidence.

## Compile on Windows

Use PowerShell from the repository root. The report uses pdfLaTeX with the LaTeX base files and the Latin Modern, geometry, microtype, xcolor, booktabs, tabularx, caption, fancyhdr and hyperref packages. The verified engine was pdfTeX 1.40.29 in MiKTeX 26.2. Run from a Windows session in which your MiKTeX user setup is accessible. Two passes resolve the table numbers, links and citations. The build needs no app services, credentials, external assets or separate bibliography processor.

~~~powershell
$build = Join-Path ([IO.Path]::GetTempPath()) ("smartsociety-report-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $build | Out-Null
Push-Location output/pdf
try {
    foreach ($pass in 1..2) {
        pdflatex -no-shell-escape -interaction=nonstopmode -halt-on-error -file-line-error "-output-directory=$build" report.tex
        if ($LASTEXITCODE -ne 0) { throw "pdfLaTeX pass $pass failed. See $build/report.log." }
    }
    Copy-Item -LiteralPath (Join-Path $build 'report.pdf') -Destination 'report.pdf'
} finally {
    Pop-Location
}
~~~

Run the review commands with Poppler installed and open every resulting PNG to check page boundaries, tables and references. The compiler writes the log and auxiliary files to the temporary directory printed below.

~~~powershell
pdfinfo output/pdf/report.pdf
pdftoppm -r 144 -png output/pdf/report.pdf (Join-Path $build 'page')
Select-String -Path (Join-Path $build 'report.log') -Pattern '^(Overfull|Underfull|LaTeX Warning:|Package .*Warning:)'
Write-Output $build
~~~

The delivered PDF passed both pdfLaTeX runs. The final log had no box or reference warnings. All three A4 pages were rendered and visually checked, and the three table destinations, 13 citation destinations and 23 repository paths were checked.

## Evidence rerun for this report

Commands run on 16 December 2026 IST from the repository root, with Node.js 24.18.1, npm 12.0.2 and the existing app dependencies. The API tests used a disposable local database. The build and experiment wrote only to temporary paths.

~~~powershell
$env:MONGOMS_SYSTEM_BINARY = (Resolve-Path -LiteralPath 'server/.mongodb-binaries/mongod-x64-win32-7.0.24.exe').Path
$env:MONGOMS_VERSION = '7.0.24'
npm test --prefix server
npm run build --prefix client -- --outDir (Join-Path $build 'client-dist')
$rerun = Join-Path $build 'ml-rerun.json'
python -B experiments/module22-ml/run_experiments.py --output $rerun
(Get-FileHash -LiteralPath $rerun).Hash -eq (Get-FileHash -LiteralPath 'experiments/module22-ml/results.json').Hash
~~~

- API suite exited `0` with `10` passed, `0` failed and `0` skipped. The executable path assumes the already-cached MongoDB 7.0.24 binary is present. [Test source](../../server/test/complaints.test.js)
- Vite 7.3.8 exited `0` and transformed `29` modules. [Client manifest](../../client/package.json)
- The offline runner exited `0` with scikit-learn 1.8.0. The SHA-256 comparison returned `True`, reproducing the recorded JSON byte for byte. [Pinned requirements](../../experiments/module22-ml/requirements.txt) · [Recorded results](../../experiments/module22-ml/results.json)
- Browser, Compose, restore and LLM figures are drawn from the saved runs. [Browser assertions](../../evidence/module23/redesign-browser.txt) · [Module 20](../../evidence/module20-security.md) · [Day 3 restore](../../evidence/day3.md) · [LLM screening](../../evidence/tools-notes.md)
