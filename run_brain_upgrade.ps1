# run_brain_upgrade.ps1
# NeuroAtlas — Brain Model Upgrade Runner
# =========================================
# Uses Blender 5.1's bundled Python (no separate Python install required).
# Run from the neuroatlas project root:
#   powershell -ExecutionPolicy Bypass -File run_brain_upgrade.ps1

$BLENDER_PYTHON = "C:\Program Files\Blender Foundation\Blender 5.1\5.1\python\bin\python.exe"
$BLENDER_EXE    = "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe"
$PROJECT_ROOT   = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  NeuroAtlas Brain Model Upgrade" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# ── Step 0: Backup current brain.glb ─────────────────────────────────────────
Write-Host "[Step 0] Backing up current brain.glb..." -ForegroundColor Yellow
$backup = Join-Path $PROJECT_ROOT "public\models\brain_v1_backup.glb"
$current = Join-Path $PROJECT_ROOT "public\models\brain.glb"
if (Test-Path $current) {
    Copy-Item $current $backup -Force
    Write-Host "  ✓ Backed up to brain_v1_backup.glb" -ForegroundColor Green
} else {
    Write-Host "  WARNING: No existing brain.glb found to backup" -ForegroundColor Red
}

# ── Step 1: Install Python packages into Blender's Python ────────────────────
Write-Host ""
Write-Host "[Step 1] Installing neuroimaging packages into Blender's Python..." -ForegroundColor Yellow
Write-Host "  (This may take 2-3 minutes on first run)" -ForegroundColor Gray

& $BLENDER_PYTHON -m ensurepip --upgrade 2>$null
& $BLENDER_PYTHON -m pip install --quiet nilearn nibabel trimesh numpy scipy scikit-image

if ($LASTEXITCODE -ne 0) {
    Write-Host "  WARNING: Some packages may have failed to install. Continuing anyway..." -ForegroundColor Red
} else {
    Write-Host "  ✓ Packages installed successfully" -ForegroundColor Green
}

# ── Step 2: Run brain extractor ───────────────────────────────────────────────
Write-Host ""
Write-Host "[Step 2] Extracting brain region meshes..." -ForegroundColor Yellow
Write-Host "  (Downloads ~70MB of atlas data on first run, auto-cached after)" -ForegroundColor Gray
Write-Host ""

Set-Location $PROJECT_ROOT
& $BLENDER_PYTHON brain_extractor.py

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "  ERROR: Extraction failed. See output above for details." -ForegroundColor Red
    Write-Host "  Common fix: check internet connection (atlas data needs to download)" -ForegroundColor Yellow
    exit 1
}

$objCount = (Get-ChildItem "brain_meshes\*.obj" -ErrorAction SilentlyContinue | Measure-Object).Count
Write-Host ""
Write-Host "  ✓ Extracted $objCount region OBJ files into brain_meshes/" -ForegroundColor Green

# ── Step 3: Run Blender assembler ─────────────────────────────────────────────
Write-Host ""
Write-Host "[Step 3] Running Blender assembler (import → decimate → material → export GLB)..." -ForegroundColor Yellow
Write-Host "  (Blender runs headless — no window will appear)" -ForegroundColor Gray
Write-Host ""

& $BLENDER_EXE --background --python (Join-Path $PROJECT_ROOT "blender_brain_assembler.py") 2>&1 | Where-Object { $_ -match "\[Blender|✓|ERROR|WARN|COMPLETE" }

$newGlb = Join-Path $PROJECT_ROOT "brain_meshes\brain_new.glb"
if (Test-Path $newGlb) {
    $sizeMB = [math]::Round((Get-Item $newGlb).Length / 1MB, 1)
    Write-Host ""
    Write-Host "  ✓ GLB exported: brain_new.glb ($sizeMB MB)" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "  ERROR: brain_new.glb was not created. Check Blender output above." -ForegroundColor Red
    exit 1
}

# ── Step 4: Deploy the new model ──────────────────────────────────────────────
Write-Host ""
Write-Host "[Step 4] Deploying brain_new.glb to public/models/brain.glb..." -ForegroundColor Yellow

Copy-Item $newGlb (Join-Path $PROJECT_ROOT "public\models\brain.glb") -Force
Write-Host "  ✓ brain.glb replaced" -ForegroundColor Green

# ── Step 5: Build check ───────────────────────────────────────────────────────
Write-Host ""
Write-Host "[Step 5] Running TypeScript build check..." -ForegroundColor Yellow
Set-Location $PROJECT_ROOT
$buildOutput = npm run build 2>&1
$buildOk = $LASTEXITCODE -eq 0
if ($buildOk) {
    Write-Host "  ✓ Build passed — zero TypeScript errors" -ForegroundColor Green
} else {
    Write-Host "  WARNING: Build errors detected. The GLB swap may still work visually." -ForegroundColor Red
    Write-Host "  Run 'npm run build' manually to see details." -ForegroundColor Yellow
}

# ── Done ──────────────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  UPGRADE COMPLETE" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Next: npm run dev  →  open http://localhost:5173" -ForegroundColor White
Write-Host "  Check browser console for: [NeuroAtlas] X selectable, Y filler meshes" -ForegroundColor White
Write-Host ""
Write-Host "  To ROLLBACK if anything looks wrong:" -ForegroundColor White
Write-Host "    Copy-Item public\models\brain_v1_backup.glb public\models\brain.glb -Force" -ForegroundColor Gray
Write-Host ""
