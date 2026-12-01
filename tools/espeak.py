"""Thin ctypes wrapper around the bundled espeak-ng DLL (from espeakng-loader).

Used offline at build time to (a) inspect espeak's phonemes and (b) synthesize
reference audio for words that have no human recording.
"""
import ctypes, wave, os
import espeakng_loader as loader

_lib = ctypes.cdll.LoadLibrary(loader.get_library_path())
AUDIO_OUTPUT_SYNCHRONOUS = 2
espeakCHARS_UTF8 = 1
espeakPHONEMES = 0x100
_SYNTH_CB = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(ctypes.c_short), ctypes.c_int, ctypes.c_void_p)

_lib.espeak_Initialize.restype = ctypes.c_int
_rate = _lib.espeak_Initialize(AUDIO_OUTPUT_SYNCHRONOUS, 0, loader.get_data_path().encode(), 0)
_lib.espeak_TextToPhonemes.restype = ctypes.c_char_p
_lib.espeak_TextToPhonemes.argtypes = [ctypes.POINTER(ctypes.c_char_p), ctypes.c_int, ctypes.c_int]
_buf = []

@_SYNTH_CB
def _cb(wav, n, events):
    if n > 0:
        _buf.append(ctypes.string_at(wav, n * 2))
    return 0

_lib.espeak_SetSynthCallback(_cb)

def set_voice(name: str):
    if _lib.espeak_SetVoiceByName(name.encode()) != 0:
        raise RuntimeError(f"voice {name!r} not found")

def set_param(param: int, value: int):
    _lib.espeak_SetParameter(param, value, 0)

def phonemes(text: str, ipa=True) -> str:
    p = ctypes.c_char_p(text.encode("utf-8"))
    out = []
    mode = 0x02 if ipa else 0
    while p.value:
        r = _lib.espeak_TextToPhonemes(ctypes.byref(p), espeakCHARS_UTF8, mode)
        if r: out.append(r.decode("utf-8"))
    return " ".join(out)

def synth(text: str, path: str, phoneme_input=False):
    _buf.clear()
    data = text.encode("utf-8")
    flags = espeakCHARS_UTF8 | (espeakPHONEMES if phoneme_input else 0)
    _lib.espeak_Synth(data, len(data) + 1, 0, 0, 0, flags, None, None)
    _lib.espeak_Synchronize()
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(_rate)
        w.writeframes(b"".join(_buf))
    return path
