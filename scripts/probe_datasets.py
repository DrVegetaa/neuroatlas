"""
Finds real subject IDs by downloading participants.tsv from OpenNeuro S3,
then probes specific T1w file paths until one 200-responds.
"""
import sys, io, urllib.request
sys.path.insert(0, r'C:\Users\hussa\py_packages')

S3 = "https://s3.amazonaws.com/openneuro.org"

def fetch_text(url, max_bytes=8192):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "NeuroAtlas/1.0"})
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.read(max_bytes).decode("utf-8", errors="replace")
    except:
        return None

def head_url(url):
    try:
        req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": "NeuroAtlas/1.0"})
        with urllib.request.urlopen(req, timeout=10) as r:
            return r.status, int(r.headers.get("Content-Length", 0))
    except:
        return None, 0

def get_subjects(ds_id):
    """Fetch participants.tsv and return list of subject IDs."""
    url = f"{S3}/{ds_id}/participants.tsv"
    text = fetch_text(url)
    if not text:
        return []
    lines = [l for l in text.strip().split("\n") if l]
    if len(lines) < 2:
        return []
    header = lines[0].split("\t")
    try:
        col = header.index("participant_id")
    except ValueError:
        col = 0
    subs = []
    for line in lines[1:]:
        parts = line.split("\t")
        if parts and col < len(parts):
            s = parts[col].strip()
            if s.startswith("sub-"):
                subs.append(s)
    return subs

def find_t1_path(ds_id, subjects):
    """Try common T1w path patterns until one exists."""
    patterns = [
        "{sub}/anat/{sub}_T1w.nii.gz",
        "{sub}/ses-01/anat/{sub}_ses-01_T1w.nii.gz",
        "{sub}/ses-1/anat/{sub}_ses-1_T1w.nii.gz",
        "{sub}/ses-baseline/anat/{sub}_ses-baseline_T1w.nii.gz",
        "{sub}/ses-retest/anat/{sub}_ses-retest_T1w.nii.gz",
        "{sub}/ses-T1/anat/{sub}_ses-T1_T1w.nii.gz",
    ]
    for sub in subjects[:10]:
        for pat in patterns:
            path = pat.format(sub=sub)
            url = f"{S3}/{ds_id}/{path}"
            status, size = head_url(url)
            if status == 200 and size > 1_000_000:  # > 1MB = real NIfTI
                return url, size
    return None, 0

# Candidate datasets for each disease
candidates = {
    "parkinsons": [
        "ds000245",  # Parkinson's disease
        "ds002945",
        "ds003722",
        "ds002798",
        "ds004301",
    ],
    "depression": [
        "ds002748",
        "ds003397",
        "ds001774",
    ],
    "ptsd": [
        "ds002790",
        "ds003520",
        "ds001827",
    ],
    "anxiety": [
        "ds000221",
        "ds002748",
    ],
    "ocd": [
        "ds000106",
        "ds001907",
        "ds002712",
    ],
    "als": [
        "ds002547",
        "ds004192",
        "ds003576",
    ],
    "epilepsy": [
        "ds000136",
        "ds003844",
        "ds002691",
    ],
    "tbi": [
        "ds002245",
        "ds003506",
        "ds004042",
    ],
}

print("Probing OpenNeuro datasets for valid T1w paths...")
found = {}

for disease, dsets in candidates.items():
    print(f"\n--- {disease} ---")
    for ds_id in dsets:
        subs = get_subjects(ds_id)
        if not subs:
            print(f"  {ds_id}: no participants.tsv")
            continue
        print(f"  {ds_id}: {len(subs)} subjects — probing...")
        url, size = find_t1_path(ds_id, subs)
        if url:
            print(f"  FOUND: {url} ({size//1024//1024} MB)")
            found[disease] = url
            break
        else:
            print(f"  {ds_id}: no accessible T1w")
    if disease not in found:
        print(f"  => NONE found for {disease}")

print("\n\n=== VALID T1w URLS ===")
for d, u in found.items():
    print(f"{d}: {u}")
