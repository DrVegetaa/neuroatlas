import sys, os, urllib.request, time, io
sys.path.insert(0, r'C:\Users\hussa\py_packages')
from PIL import Image

OUT = r'C:\Users\hussa\neuroatlas\public\mri\diseases'

TARGETS = [
    ("https://upload.wikimedia.org/wikipedia/commons/3/32/Regional-Brain-Stem-Atrophy-in-Idiopathic-Parkinsons-Disease-Detected-by-Anatomical-MRI-pone.0008247.g001.jpg", "parkinsons", "mri", "03.jpg"),
    ("https://upload.wikimedia.org/wikipedia/commons/2/29/Control_MCI_AD_-_FLAIR.jpg", "alzheimers", "mri", "03.jpg"),
    ("https://upload.wikimedia.org/wikipedia/commons/5/56/Control_MCI_AD_-_T1.jpg", "alzheimers", "mri", "04.jpg"),
]

for url, disease, mod, fname in TARGETS:
    out_path = os.path.join(OUT, disease, mod, fname)
    if os.path.exists(out_path):
        print(f"SKIP {disease}/{fname} — already exists")
        continue
    print(f"\nDownloading {fname} for {disease}...")
    time.sleep(8)
    headers = {"User-Agent": "Mozilla/5.0 (compatible; NeuroAtlas educational project)"}
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            data = r.read()
        img = Image.open(io.BytesIO(data)).convert("RGB")
        if img.width > 1024:
            ratio = 1024 / img.width
            img = img.resize((1024, int(img.height * ratio)), Image.LANCZOS)
        img.save(out_path, "JPEG", quality=90)
        print(f"  OK: {img.size[0]}x{img.size[1]}")
    except Exception as e:
        print(f"  FAILED: {e}")

print("\nDone.")
