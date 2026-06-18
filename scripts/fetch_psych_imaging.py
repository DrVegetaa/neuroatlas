import sys, os, urllib.request, time, io
sys.path.insert(0, r'C:\Users\hussa\py_packages')
from PIL import Image

OUT = r'C:\Users\hussa\neuroatlas\public\mri\diseases'

TARGETS = [
    # Depression: fMRI of emotional brain circuits (CC BY 2.5)
    (
        "https://upload.wikimedia.org/wikipedia/commons/2/2a/FMRI_BOLD_activation_in_an_emotional_Stroop_task.jpg",
        "depression", "mri", "01.jpg"
    ),
    # Anxiety: same fMRI image (amygdala/salience network activation) (CC BY 2.5)
    (
        "https://upload.wikimedia.org/wikipedia/commons/2/2a/FMRI_BOLD_activation_in_an_emotional_Stroop_task.jpg",
        "anxiety", "mri", "01.jpg"
    ),
    # PTSD: MRI scan explicitly including PTSD subjects (CC BY-SA 4.0)
    (
        "https://upload.wikimedia.org/wikipedia/commons/2/23/PLOSfreeuseMRIscanofDID-OSDD-DA-PTSD-2.jpg",
        "ptsd", "mri", "01.jpg"
    ),
    # PTSD: fMRI cerebral blood flow in trauma-related conditions (CC BY-SA 4.0)
    (
        "https://upload.wikimedia.org/wikipedia/commons/6/69/Dissociative_identity_disorder_neuroscience_brain_imaging.png",
        "ptsd", "mri", "02.jpg"
    ),
]

def download(url, out_path):
    headers = {"User-Agent": "Mozilla/5.0 (compatible; NeuroAtlas educational project)"}
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=60) as r:
        data = r.read()
    img = Image.open(io.BytesIO(data)).convert("RGB")
    # Keep original size unless excessively large
    if img.width > 1200:
        ratio = 1200 / img.width
        img = img.resize((1200, int(img.height * ratio)), Image.LANCZOS)
    img.save(out_path, "JPEG", quality=92)
    return img.size

for url, disease, mod, fname in TARGETS:
    out_dir = os.path.join(OUT, disease, mod)
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, fname)
    print(f"\n[{disease}/{fname}] {os.path.basename(url)}")
    time.sleep(6)
    try:
        size = download(url, out_path)
        print(f"  OK: {size[0]}x{size[1]}")
    except Exception as e:
        print(f"  FAILED: {e}")

print("\nDone.")
