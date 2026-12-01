"""Print the pitch (f0) contour of synthesized words, to diagnose intonation.

usage: python pitch.py   (writes test clips to spike/pitch_*.wav)
"""
import sys, wave, numpy as np
import espeak

def f0_track(path, frame=0.04, hop=0.04):
    with wave.open(path) as w:
        sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float)
    out = []
    n, h = int(sr * frame), int(sr * hop)
    for i in range(0, len(x) - n, h):
        seg = x[i:i + n] - x[i:i + n].mean()
        if np.sqrt((seg ** 2).mean()) < 300:  # silence / unvoiced
            out.append(None); continue
        ac = np.correlate(seg, seg, "full")[n - 1:]
        lo, hi = int(sr / 400), int(sr / 60)  # 60-400 Hz
        lag = lo + int(np.argmax(ac[lo:hi]))
        out.append(round(sr / lag) if ac[lag] > 0.3 * ac[0] else None)
    return out

def show(label, path):
    t = [v for v in f0_track(path) if v]
    print(f"{label:34s} start {t[0]:4d} Hz  peak {max(t):4d}  end {t[-1]:4d}  lowest {min(t):4d}   " + " ".join(str(v) for v in t))

if __name__ == "__main__":
    words = sys.argv[1:] or ["ἀλήθεια", "λόγος", "φύσις", "ἐνέργεια", "ὑποκείμενον"]
    espeak.set_voice("grc")
    for w in words:
        espeak.set_param(1, 130)
        espeak.synth(w, "spike/pitch.wav"); show(w + " (current)", "spike/pitch.wav")
