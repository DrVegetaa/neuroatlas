import sys, urllib.request
sys.path.insert(0, r'C:\Users\hussa\py_packages')
S3 = "https://s3.amazonaws.com/openneuro.org"

def fetch_text(url, max_bytes=8192):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "NeuroAtlas/1.0"})
        with urllib.request.urlopen(req, timeout=15) as r:
            return r.read(max_bytes).decode("utf-8", errors="replace")
    except: return None

def head_url(url):
    try:
        req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": "NeuroAtlas/1.0"})
        with urllib.request.urlopen(req, timeout=10) as r:
            return r.status, int(r.headers.get("Content-Length", 0))
    except: return None, 0

def get_subjects(ds_id):
    text = fetch_text(f"{S3}/{ds_id}/participants.tsv")
    if not text: return []
    lines = [l for l in text.strip().split("\n") if l]
    if len(lines) < 2: return []
    header = lines[0].split("\t")
    col = header.index("participant_id") if "participant_id" in header else 0
    return [l.split("\t")[col].strip() for l in lines[1:] if l.split("\t")[col].strip().startswith("sub-")]

def probe(ds_id, subs):
    patterns = [
        "{sub}/anat/{sub}_T1w.nii.gz",
        "{sub}/ses-01/anat/{sub}_ses-01_T1w.nii.gz",
        "{sub}/ses-1/anat/{sub}_ses-1_T1w.nii.gz",
        "{sub}/ses-preop/anat/{sub}_ses-preop_T1w.nii.gz",
    ]
    for sub in subs[:8]:
        for pat in patterns:
            url = f"{S3}/{ds_id}/{pat.format(sub=sub)}"
            st, sz = head_url(url)
            if st == 200 and sz > 500_000:
                return url
    return None

# More candidate IDs for OCD and epilepsy
ocd_candidates = ["ds002076","ds002547","ds002748","ds003548","ds002790","ds003548","ds003641"]
epi_candidates = ["ds004126","ds004274","ds003029","ds001249","ds003645","ds002392"]

for label, cands in [("OCD", ocd_candidates), ("Epilepsy", epi_candidates)]:
    print(f"\n=== {label} ===")
    for ds_id in cands:
        subs = get_subjects(ds_id)
        if not subs:
            print(f"  {ds_id}: no participants.tsv")
            continue
        print(f"  {ds_id}: {len(subs)} subs — probing...")
        url = probe(ds_id, subs)
        if url:
            print(f"  FOUND: {url}")
            break
        else:
            print(f"  {ds_id}: no T1w accessible")
