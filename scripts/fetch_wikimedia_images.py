"""
Downloads specific Wikimedia Commons images for NeuroAtlas disease imaging.
Run with Blender Python: & "C:\Program Files\Blender Foundation\Blender 5.1\5.1\python\bin\python.exe" scripts\fetch_wikimedia_images.py
"""
import sys, os, urllib.request
sys.path.insert(0, r'C:\Users\hussa\py_packages')

from PIL import Image
import io

OUT = r'C:\Users\hussa\neuroatlas\public\mri\diseases'

TARGETS = [
    # (url, disease, filename)
    # --- Parkinson's: replace generic T1 with SWI swallow-tail sign images ---
    (
        "https://upload.wikimedia.org/wikipedia/commons/b/bb/Queue_d%27hirondelle.png",
        "parkinsons", "mri", "01.jpg",
        "SWI axial · Normal 'swallow-tail' nigrosome-1 sign (comma-shaped bright region lost in PD)"
    ),
    (
        "https://upload.wikimedia.org/wikipedia/commons/d/d9/Swallow_tail.png",
        "parkinsons", "mri", "02.jpg",
        "SWI axial · Nigrosome-1 of substantia nigra — high signal pattern absent in Parkinson's disease"
    ),
    (
        "https://upload.wikimedia.org/wikipedia/commons/3/32/Regional-Brain-Stem-Atrophy-in-Idiopathic-Parkinsons-Disease-Detected-by-Anatomical-MRI-pone.0008247.g001.jpg",
        "parkinsons", "mri", "03.jpg",
        "T1 sagittal/axial · Regional brainstem atrophy in idiopathic Parkinson's disease (red = reduced volume)"
    ),
    # --- Alzheimer's: add 2 more images ---
    (
        "https://upload.wikimedia.org/wikipedia/commons/2/29/Control_MCI_AD_-_FLAIR.jpg",
        "alzheimers", "mri", "03.jpg",
        "FLAIR axial · Progression — healthy control → MCI → Alzheimer's disease (white matter hyperintensities increase)"
    ),
    (
        "https://upload.wikimedia.org/wikipedia/commons/5/56/Control_MCI_AD_-_T1.jpg",
        "alzheimers", "mri", "04.jpg",
        "T1 MPRAGE axial · Grey matter atrophy progression — Control → MCI → Alzheimer's disease"
    ),
]

def download_and_save(url, out_path, label):
    headers = {"User-Agent": "NeuroAtlas/1.0 (educational project)"}
    req = urllib.request.Request(url, headers=headers)
    print(f"  Downloading {os.path.basename(url)} ...")
    with urllib.request.urlopen(req, timeout=60) as r:
        data = r.read()
    # Load with Pillow, convert to RGB JPEG
    img = Image.open(io.BytesIO(data)).convert("RGB")
    # Resize if very large (keep aspect ratio, max 1024px wide)
    if img.width > 1024:
        ratio = 1024 / img.width
        img = img.resize((1024, int(img.height * ratio)), Image.LANCZOS)
    img.save(out_path, "JPEG", quality=90)
    print(f"  Saved: {out_path} ({img.size[0]}x{img.size[1]})")

def cleanup_old_slices(disease, mod, keep_count):
    """Delete old numbered JPEG slices beyond keep_count."""
    d = os.path.join(OUT, disease, mod)
    if not os.path.exists(d):
        return
    removed = 0
    for i in range(keep_count + 1, 50):
        f = os.path.join(d, f"{i:02d}.jpg")
        if os.path.exists(f):
            os.remove(f)
            removed += 1
    if removed:
        print(f"  Cleaned up {removed} old slices from {disease}/{mod}/")

if __name__ == "__main__":
    # First clean up Parkinson's old T1 slices (we're replacing with 3 SWI images)
    print("Cleaning up old Parkinson's T1 slices...")
    cleanup_old_slices("parkinsons", "mri", 3)  # keep only up to 03.jpg

    ok = fail = 0
    for url, disease, mod, filename, caption in TARGETS:
        out_dir = os.path.join(OUT, disease, mod)
        os.makedirs(out_dir, exist_ok=True)
        out_path = os.path.join(out_dir, filename)
        print(f"\n[{disease}/{mod}/{filename}]")
        print(f"  Caption: {caption}")
        try:
            download_and_save(url, out_path, caption)
            ok += 1
        except Exception as e:
            print(f"  FAILED: {e}")
            fail += 1

    print(f"\nResult: {ok} OK, {fail} failed")
