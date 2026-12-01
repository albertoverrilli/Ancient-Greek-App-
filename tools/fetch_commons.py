"""Download single-word Ancient Greek recordings from Wikimedia Commons,
convert them to small mono MP3s, and write an attribution manifest.

usage: python fetch_commons.py commons_audio.json ../app/public/audio/human ../app/src/data/humanAudio.json
"""
import json, sys, os, re, subprocess, urllib.request, urllib.error, hashlib, unicodedata, time
UA = "GreekPronunciationApp/0.1 (educational, non-commercial)"
meta_path, out_dir, manifest_path = sys.argv[1:4]
OFFLINE = "--offline" in sys.argv  # only index clips already downloaded
os.makedirs(out_dir, exist_ok=True)
items = json.load(open(meta_path, encoding="utf-8"))
manifest = []
for it in items:
    t = it["title"][5:]
    m = re.match(r"LL-Q35497 \(grc\)-(.+?)-(.+)\.\w+$", t)
    if m:
        speaker, word = m.group(1), m.group(2)
        style = "unspecified"
    else:
        m = re.match(r"Grc-(.+)\.\w+$", t)
        if not m or "," in m.group(1) or " " in m.group(1):
            continue  # multi-word clips and non-word files are skipped
        word, speaker, style = m.group(1), "Erutuon", "reconstructed-attic"
    word = unicodedata.normalize("NFC", word)
    fid = hashlib.sha1(t.encode()).hexdigest()[:10]
    dst = os.path.join(out_dir, f"{fid}.mp3")
    if OFFLINE and not os.path.exists(dst):
        continue
    if not os.path.exists(dst):
        tmp = dst + ".src"
        req = urllib.request.Request(it["url"], headers={"User-Agent": UA})
        for attempt in range(6):
            try:
                open(tmp, "wb").write(urllib.request.urlopen(req).read()); break
            except urllib.error.HTTPError as e:
                if e.code != 429: raise
                wait = int(e.headers.get("Retry-After") or 0) or 15 * (attempt + 1)
                print("  rate limited, waiting", wait, "s", flush=True); time.sleep(wait)
        time.sleep(3)  # be polite to Commons
        # trim leading/trailing silence, normalize loudness, mono 24 kHz 48 kbps
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp, "-af",
            "silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=1:stop_threshold=-45dB:stop_duration=0.3,loudnorm",
            "-ac", "1", "-ar", "24000", "-b:a", "48k", dst], check=True)
        os.remove(tmp)
    manifest.append({"word": word, "file": f"audio/human/{fid}.mp3", "speaker": speaker, "style": style,
                     "license": it["license"], "source": it["page"]})
    print(style.ljust(20), speaker[:28].ljust(30), word)
json.dump(manifest, open(manifest_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(manifest), "clips")
