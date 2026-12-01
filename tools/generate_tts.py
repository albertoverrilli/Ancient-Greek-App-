"""Synthesize Erasmian reference audio for every text with espeak-ng's grc voice.

usage: python generate_tts.py texts.json ../app/public/audio/tts ../app/src/data/ttsAudio.json
"""
import json, sys, os, hashlib, subprocess, tempfile, unicodedata
import espeak

texts_path, out_dir, manifest_path = sys.argv[1:4]
os.makedirs(out_dir, exist_ok=True)
# Bump VOICE_VERSION whenever the settings below change: it is part of every
# file name, so browsers and the offline cache never serve stale audio.
VOICE_VERSION = "v2"
espeak.set_voice("grc")
espeak.set_param(1, 130)  # rate, words per minute: a little slower than default for learners
espeak.set_param(3, 65)   # base pitch (default 50): keeps the voice out of its gravelly bottom range
manifest = {}
tmp = os.path.join(tempfile.gettempdir(), "grc_tts.wav")
for text in json.load(open(texts_path, encoding="utf-8")):
    text = unicodedata.normalize("NFC", text)
    fid = hashlib.sha1(f"{VOICE_VERSION}:{text}".encode("utf-8")).hexdigest()[:12]
    dst = os.path.join(out_dir, f"{fid}.mp3")
    if not os.path.exists(dst):
        # Erasmian keeps iota subscript silent; espeak would voice it, so strip it
        spoken = unicodedata.normalize("NFC", unicodedata.normalize("NFD", text).replace("ͅ", ""))
        # A lone word is read as a whole sentence, so espeak ends it with a
        # statement fall that sinks to ~77 Hz. A trailing comma gives level
        # "list" intonation instead (lowest point ~99 Hz, stress still audible).
        espeak.synth(spoken + ",", tmp)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp, "-af",
                        "silenceremove=start_periods=1:start_threshold=-50dB,apad=pad_dur=0.15",
                        "-ac", "1", "-ar", "22050", "-b:a", "40k", dst], check=True)
    manifest[text] = f"audio/tts/{fid}.mp3"
json.dump(manifest, open(manifest_path, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
# remove clips from older voice versions
keep = {os.path.basename(f) for f in manifest.values()}
for f in os.listdir(out_dir):
    if f.endswith(".mp3") and f not in keep:
        os.remove(os.path.join(out_dir, f))
print(len(manifest), "clips")
