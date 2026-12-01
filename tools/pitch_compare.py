import espeak, pitch
espeak.set_voice("grc")
VARIANTS = [
    ("current", "{w}", {}),
    ("trailing comma", "{w},", {}),
    ("pitch 65", "{w}", {3: 65}),
    ("comma + pitch 65", "{w},", {3: 65}),
    ("comma + pitch 65 + range 40", "{w},", {3: 65, 4: 40}),
]
for w in ["ἀλήθεια", "λόγος", "φύσις", "ὑποκείμενον"]:
    for label, tmpl, params in VARIANTS:
        espeak.set_param(1, 130); espeak.set_param(3, 50); espeak.set_param(4, 50)
        for k, v in params.items(): espeak.set_param(k, v)
        espeak.synth(tmpl.format(w=w), "spike/pitch.wav")
        pitch.show(f"{w} {label}", "spike/pitch.wav")
    print()
