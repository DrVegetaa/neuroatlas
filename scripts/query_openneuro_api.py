"""
Gets T1w NIfTI download URLs from OpenNeuro using snapshot tree endpoint.
"""
import sys, json, urllib.request, urllib.parse
sys.path.insert(0, r'C:\Users\hussa\py_packages')

API = "https://openneuro.org/crn/graphql"

def graphql(query, variables=None):
    body = json.dumps({"query": query, "variables": variables or {}}).encode()
    req = urllib.request.Request(
        API, data=body,
        headers={"Content-Type": "application/json", "User-Agent": "NeuroAtlas/1.0"}
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read())

TREE_QUERY = """
query Tree($datasetId: ID!, $tag: String!, $path: String!) {
  snapshot(datasetId: $datasetId, tag: $tag) {
    files(tree: $path) {
      id
      filename
      urls
      size
    }
  }
}
"""

SNAP_QUERY = """
query($id: ID!) {
  dataset(id: $id) {
    snapshots { tag }
    latestSnapshot {
      tag
      files(tree: "") {
        id
        filename
        urls
        size
      }
    }
  }
}
"""

def get_info(dataset_id):
    try:
        r = graphql(SNAP_QUERY, {"id": dataset_id})
        ds = r.get("data", {}).get("dataset")
        if not ds:
            return None, []
        snap = ds.get("latestSnapshot", {})
        tag = snap.get("tag", "")
        files = snap.get("files", []) or []
        return tag, files
    except Exception as e:
        return None, []

# Alternate approach: use the REST endpoint to browse snapshot files
def get_files_rest(dataset_id, tag, path=""):
    # OpenNeuro REST endpoint for browsing
    enc_path = urllib.parse.quote(path)
    url = f"https://openneuro.org/crn/datasets/{dataset_id}/snapshots/{tag}/files/{enc_path}"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "NeuroAtlas/1.0", "Accept": "application/json"})
        with urllib.request.urlopen(req, timeout=20) as r:
            return json.loads(r.read())
    except Exception as e:
        return None

def find_t1_rest(dataset_id, tag):
    """Browse the dataset tree to find T1w files."""
    # List root
    root = get_files_rest(dataset_id, tag)
    if not root:
        return []

    t1_urls = []
    # Look for subject folders
    items = root if isinstance(root, list) else root.get("files", [])
    for item in items[:5]:  # check first 5 items
        name = item.get("filename", "")
        if name.startswith("sub-"):
            # Go into this subject's anat folder
            anat = get_files_rest(dataset_id, tag, f"{name}/anat")
            if anat:
                anat_items = anat if isinstance(anat, list) else anat.get("files", [])
                for f in anat_items:
                    fname = f.get("filename", "")
                    if "T1w.nii" in fname and "echo-" not in fname:
                        urls = f.get("urls", [])
                        if urls:
                            t1_urls.append({"filename": f"{name}/anat/{fname}", "url": urls[0], "size": f.get("size", 0)})
            if t1_urls:
                break
            # Also try with sessions
            sess = get_files_rest(dataset_id, tag, name)
            if sess:
                sess_items = sess if isinstance(sess, list) else sess.get("files", [])
                for ses_item in sess_items[:3]:
                    ses_name = ses_item.get("filename", "")
                    if ses_name.startswith("ses-"):
                        anat2 = get_files_rest(dataset_id, tag, f"{name}/{ses_name}/anat")
                        if anat2:
                            a2 = anat2 if isinstance(anat2, list) else anat2.get("files", [])
                            for f in a2:
                                fname = f.get("filename", "")
                                if "T1w.nii" in fname:
                                    urls = f.get("urls", [])
                                    if urls:
                                        t1_urls.append({"filename": f"{name}/{ses_name}/anat/{fname}", "url": urls[0], "size": f.get("size", 0)})
                        if t1_urls:
                            break
            if t1_urls:
                break
    return t1_urls

datasets = {
    "parkinsons": [("ds003700", None), ("ds002068", None), ("ds004291", None)],
    "depression":  [("ds000171", "00001"), ("ds003421", "1.0.2")],
    "ptsd":        [("ds002790", "2.0.0")],
    "anxiety":     [("ds000221", "1.0.0")],
    "ocd":         [("ds002712", "1.0.1")],
    "als":         [("ds004192", "1.0.7")],
    "epilepsy":    [("ds003844", "1.0.3")],
    "tbi":         [("ds003506", "1.1.0")],
}

print("Querying OpenNeuro for T1w URLs...")
found = {}

for disease, dset_list in datasets.items():
    print(f"\n--- {disease} ---")
    for ds_id, tag in dset_list:
        if tag is None:
            tag, _ = get_info(ds_id)
        if not tag:
            print(f"  {ds_id}: no tag found")
            continue
        print(f"  {ds_id} @ {tag} — browsing files...")
        t1s = find_t1_rest(ds_id, tag)
        for t in t1s[:2]:
            sz_mb = t["size"] / (1024*1024)
            print(f"    {t['filename']} ({sz_mb:.0f} MB) -> {t['url'][:80]}...")
        if t1s:
            found[disease] = t1s[0]
            break
    if disease not in found:
        print(f"  => Not found")

print("\n\n=== CONFIRMED DOWNLOAD URLS ===")
for disease, info in found.items():
    print(f'{disease}: {info["url"]}')
