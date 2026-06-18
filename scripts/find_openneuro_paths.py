"""
Queries OpenNeuro S3 to find correct file paths for each dataset.
OpenNeuro S3 bucket listing: GET https://s3.amazonaws.com/openneuro.org?list-type=2&prefix={dataset}/&delimiter=/
"""
import sys, urllib.request, xml.etree.ElementTree as ET
sys.path.insert(0, r'C:\Users\hussa\py_packages')

S3 = "https://s3.amazonaws.com/openneuro.org"
NS = "http://s3.amazonaws.com/doc/2006-03-01/"

def list_s3(prefix, max_keys=50):
    url = f"{S3}?list-type=2&prefix={prefix}&delimiter=/&max-keys={max_keys}"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "NeuroAtlas/1.0"})
        with urllib.request.urlopen(req, timeout=20) as r:
            xml = r.read()
        root = ET.fromstring(xml)
        prefixes = [c.find(f"{{{NS[:-1]}}}Prefix").text for c in root.findall(f"{{{NS[:-1]}}}CommonPrefixes")]
        files = [c.find(f"{{{NS[:-1]}}}Key").text for c in root.findall(f"{{{NS[:-1]}}}Contents")]
        return prefixes, files
    except Exception as e:
        print(f"  Error listing {prefix}: {e}")
        return [], []

def find_t1(dataset_id, max_subs=3):
    """Find T1w NIfTI files for first few subjects of a dataset."""
    print(f"\n=== {dataset_id} ===")
    subs_p, _ = list_s3(f"{dataset_id}/")
    if not subs_p:
        print("  No subjects found")
        return []
    results = []
    for sub_prefix in subs_p[:max_subs]:
        sub = sub_prefix.rstrip('/').split('/')[-1]
        if not sub.startswith('sub-'):
            continue
        # Try direct anat
        _, anat_files = list_s3(f"{sub_prefix}anat/")
        t1s = [f for f in anat_files if 'T1w.nii' in f and not '_echo-' in f]
        if t1s:
            print(f"  {t1s[0]}")
            results.extend(t1s[:1])
            break
        # Try with sessions
        sess_p, _ = list_s3(sub_prefix)
        for ses_prefix in sess_p[:2]:
            _, ses_files = list_s3(f"{ses_prefix}anat/")
            t1s = [f for f in ses_files if 'T1w.nii' in f]
            if t1s:
                print(f"  {t1s[0]}")
                results.extend(t1s[:1])
                break
        if results:
            break
    if not results:
        print("  No T1w found in first subjects")
    return results

datasets = {
    "parkinsons":   ["ds003700", "ds002068", "ds002543"],
    "depression":   ["ds000171", "ds003421", "ds003653"],
    "ptsd":         ["ds001008", "ds002790", "ds004078"],
    "anxiety":      ["ds000221", "ds003799"],
    "ocd":          ["ds000106", "ds002712"],
    "als":          ["ds004192", "ds002778"],
    "epilepsy":     ["ds003844", "ds004215", "ds000136"],
    "tbi":          ["ds003506", "ds004042"],
}

found = {}
for disease, dsets in datasets.items():
    print(f"\n{'='*50}\nDisease: {disease}")
    for ds in dsets:
        r = find_t1(ds, max_subs=5)
        if r:
            found[disease] = (ds, r[0])
            break
    if disease not in found:
        print(f"  => Nothing found for {disease}")

print("\n\n=== RESULTS ===")
for disease, (ds, path) in found.items():
    print(f'{disease}: https://s3.amazonaws.com/openneuro.org/{path}')
