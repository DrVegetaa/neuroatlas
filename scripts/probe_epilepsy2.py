import sys, urllib.request
sys.path.insert(0, r'C:\Users\hussa\py_packages')
S3 = "https://s3.amazonaws.com/openneuro.org"

def ft(url):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "NeuroAtlas/1.0"})
        with urllib.request.urlopen(req, timeout=12) as r:
            return r.read(4096).decode("utf-8", "replace")
    except:
        return None

def hu(url):
    try:
        req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": "NeuroAtlas/1.0"})
        with urllib.request.urlopen(req, timeout=8) as r:
            return r.status, int(r.headers.get("Content-Length", 0))
    except:
        return None, 0

for ds in ["ds003768","ds004036","ds001776","ds003814","ds003505","ds003400","ds003798","ds003685","ds004082","ds004199"]:
    txt = ft(f"{S3}/{ds}/participants.tsv")
    if not txt:
        continue
    lines = [l for l in txt.strip().split("\n") if l]
    if len(lines) < 2:
        continue
    hdr = lines[0].split("\t")
    col = hdr.index("participant_id") if "participant_id" in hdr else 0
    subs = [l.split("\t")[col].strip() for l in lines[1:] if l.split("\t")]
    subs = [s for s in subs if s.startswith("sub-")]
    if not subs:
        continue
    print(f"{ds}: {len(subs)} subjects")
    for sub in subs[:5]:
        for pat in ["{s}/anat/{s}_T1w.nii.gz", "{s}/ses-01/anat/{s}_ses-01_T1w.nii.gz", "{s}/ses-1/anat/{s}_ses-1_T1w.nii.gz"]:
            u = f"{S3}/{ds}/{pat.format(s=sub)}"
            st, sz = hu(u)
            if st == 200 and sz > 500000:
                print(f"  FOUND epilepsy: {u} ({sz//1024//1024} MB)")
                sys.exit(0)
print("epilepsy: none found in these datasets")
