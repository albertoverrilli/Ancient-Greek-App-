"""Fetch license/author metadata for Ancient Greek audio on Wikimedia Commons."""
import json, sys, urllib.request, urllib.parse, re, html
UA = "GreekPronunciationApp/0.1 (educational, non-commercial)"
API = "https://commons.wikimedia.org/w/api.php"
def get(params):
    q = urllib.parse.urlencode({**params, "format": "json"})
    req = urllib.request.Request(f"{API}?{q}", headers={"User-Agent": UA})
    return json.load(urllib.request.urlopen(req))
files = []
for cat in ["Lingua_Libre_pronunciation-grc", "Ancient_Greek_pronunciation"]:
    d = get({"action": "query", "list": "categorymembers", "cmtitle": f"Category:{cat}", "cmlimit": 500, "cmtype": "file"})
    files += [m["title"] for m in d["query"]["categorymembers"] if re.search(r"\.(ogg|oga|wav|mp3|flac)$", m["title"], re.I)]
files = sorted(set(files))
out = []
for i in range(0, len(files), 40):
    d = get({"action": "query", "titles": "|".join(files[i:i+40]), "prop": "imageinfo", "iiprop": "url|extmetadata|size|mime"})
    for p in d["query"]["pages"].values():
        ii = p["imageinfo"][0]; md = ii["extmetadata"]
        strip = lambda k: html.unescape(re.sub("<[^>]+>", "", md.get(k, {}).get("value", ""))).strip()
        out.append({"title": p["title"], "url": ii["url"], "page": ii["descriptionurl"], "license": strip("LicenseShortName"),
                    "artist": strip("Artist"), "desc": strip("ImageDescription")[:300], "size": ii["size"]})
json.dump(out, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for o in out: print(o["title"][5:60].ljust(55), o["license"].ljust(14), o["artist"][:25].ljust(26), o["desc"][:110].replace("\n"," "))
