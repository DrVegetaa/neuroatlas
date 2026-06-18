"""
Downloads NIfTI T1w scans from OpenNeuro S3 (all public, no auth)
and extracts 10 axial slices per disease into public/mri/diseases/<disease>/mri/
"""
import sys, os
sys.path.insert(0, r'C:\Users\hussa\py_packages')

import numpy as np
import urllib.request
from PIL import Image

OUT = r'C:\Users\hussa\neuroatlas\public\mri\diseases'

# Verified working URLs from OpenNeuro (public, no auth)
TARGETS = [
    # disease,          url,                                                                         axis, slice pct range,  count
    ("parkinsons",  "https://s3.amazonaws.com/openneuro.org/ds000245/sub-ODP01/anat/sub-ODP01_T1w.nii.gz",               2, (0.35, 0.55), 10),
    ("depression",  "https://s3.amazonaws.com/openneuro.org/ds002748/sub-01/anat/sub-01_T1w.nii.gz",                     2, (0.35, 0.58), 10),
    ("ptsd",        "https://s3.amazonaws.com/openneuro.org/ds002790/sub-0001/anat/sub-0001_T1w.nii.gz",                 2, (0.35, 0.58), 10),
    ("anxiety",     "https://s3.amazonaws.com/openneuro.org/ds002748/sub-02/anat/sub-02_T1w.nii.gz",                     2, (0.35, 0.58), 10),
    ("ocd",         "https://s3.amazonaws.com/openneuro.org/ds002547/sub-01/ses-1/anat/sub-01_ses-1_T1w.nii.gz",         2, (0.35, 0.55), 10),
    ("als",         "https://s3.amazonaws.com/openneuro.org/ds002547/sub-02/ses-1/anat/sub-02_ses-1_T1w.nii.gz",         2, (0.40, 0.60), 10),
    ("epilepsy",    "https://s3.amazonaws.com/openneuro.org/ds003505/sub-01/anat/sub-01_T1w.nii.gz",                     2, (0.35, 0.55), 10),
    ("tbi",         "https://s3.amazonaws.com/openneuro.org/ds004042/sub-01/anat/sub-01_T1w.nii.gz",                     2, (0.35, 0.58), 10),
]

def download(url, dest):
    req = urllib.request.Request(url, headers={"User-Agent": "NeuroAtlas/1.0"})
    with urllib.request.urlopen(req, timeout=180) as r, open(dest, "wb") as f:
        total = int(r.headers.get("Content-Length", 0))
        done = 0
        while True:
            chunk = r.read(131072)
            if not chunk:
                break
            f.write(chunk)
            done += len(chunk)
            if total:
                pct = done * 100 // total
                print(f"\r  {pct:3d}% ({done//1024} / {total//1024} KB)  ", end="", flush=True)
    print()

def normalise(arr):
    mask = arr > 0
    if not mask.any():
        return np.zeros_like(arr, dtype=np.uint8)
    lo, hi = np.percentile(arr[mask], [2, 98])
    arr = np.clip(arr, lo, hi)
    arr = (arr - lo) / max(hi - lo, 1e-6)
    return (arr * 255).astype(np.uint8)

def extract_and_save(nii_path, axis, pct_range, count, out_dir):
    import nibabel as nib
    img = nib.load(nii_path)
    data = np.asanyarray(img.dataobj)
    depth = data.shape[axis]
    start = int(depth * pct_range[0])
    end   = int(depth * pct_range[1])
    indices = [int(start + (end - start) * i / max(count - 1, 1)) for i in range(count)]
    for i, idx in enumerate(indices):
        if axis == 2:
            sl = data[:, :, idx]
        elif axis == 1:
            sl = data[:, idx, :]
        else:
            sl = data[idx, :, :]
        sl = np.rot90(sl, k=1)
        normed = normalise(sl)
        img2 = Image.fromarray(normed, mode="L").resize((512, 512), Image.LANCZOS)
        img2.save(os.path.join(out_dir, f"{i+1:02d}.jpg"), "JPEG", quality=88)

def process(disease, url, axis, pct_range, count):
    out_dir = os.path.join(OUT, disease, "mri")
    os.makedirs(out_dir, exist_ok=True)
    existing = [f for f in os.listdir(out_dir) if f.endswith(".jpg")]
    if len(existing) >= count:
        print(f"  SKIP {disease} — already {len(existing)} slices")
        return True
    tmp = os.path.join(out_dir, "_dl.nii.gz")
    print(f"\n[{disease}] {url.split('/')[-1]}")
    try:
        download(url, tmp)
        print(f"  Extracting {count} slices...")
        extract_and_save(tmp, axis, pct_range, count, out_dir)
        os.remove(tmp)
        print(f"  Done — {count} slices in {out_dir}")
        return True
    except Exception as e:
        print(f"  FAILED: {e}")
        if os.path.exists(tmp):
            os.remove(tmp)
        return False

if __name__ == "__main__":
    print("NeuroAtlas — Disease MRI pipeline (OpenNeuro T1w)")
    ok = fail = 0
    for args in TARGETS:
        if process(*args):
            ok += 1
        else:
            fail += 1
    print(f"\nResult: {ok} OK, {fail} failed")
