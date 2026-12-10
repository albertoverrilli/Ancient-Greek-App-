# Φωνή: Ancient Greek pronunciation for readers of philosophy

A Duolingo-style app for learning to **pronounce** (Erasmian) the Greek you meet in
Heidegger and ancient philosophy, with on-device speech feedback.

- **Learn**: alphabet → diphthongs → breathings/accents → prefixes and endings.
- **Practice**: spaced review of 357 philosophical terms (146 used by Heidegger, plus
  the Greek of Nietzsche, Arendt, Gadamer, Foucault, Derrida and Agamben),
  with meaning quizzes (translation / Heidegger's rendering / definition),
  "how is this pronounced?" questions and read-aloud scoring.
- **Words**: searchable glossary (Greek, English or transliteration such as
  `aletheia`), 30 famous fragments/phrases, 43 names.

It is a web app (PWA) that installs on Android from Chrome, and the same code is
wrapped as a native Android app with Capacitor (`app/android`).

## Run it

```powershell
cd app
npm install
npm run dev        # http://localhost:5173
npm test           # converter + scoring unit tests
npm run build      # static site in app/dist (deploy anywhere, works in a sub-folder)
```

Microphone access needs a secure context: `localhost` on the same machine, or
HTTPS when hosted. To try it on a phone, deploy `app/dist` to any static HTTPS
host (GitHub Pages, Netlify, Cloudflare Pages), open it in Chrome and choose
**Install app**.

### Android app (Capacitor)

The same web app is wrapped as a native Android app in `app/android`
(package `app.phone.greek`). Its files, audio clips and the speech engine ship
inside the APK; only the speech model (downloaded once) and account sync use
the network.

To build it without Android Studio you need a JDK 21 and the Android SDK. This
machine has them in `C:\Users\alber\Android` (`jdk-21`, `Sdk`). Then:

```powershell
powershell -ExecutionPolicy Bypass -File app\scripts\build-android.ps1
```

On Linux, with the JDK and SDK in `~/Android` (`jdk-21`, `Sdk`):

```bash
bash app/scripts/build-android.sh
```

Either script builds the web app, syncs it into `app/android`, runs Gradle, and copies
the APK to `android-build/Phoni-<version>.apk`. It is debug-signed: fine for
installing on your own phone (allow "install unknown apps"), but the Play
Store needs a release build signed with your own key. Updates install over the
old version as long as they are built on the same machine (same debug key).
Since 1.5 (2026-12-10) the APK is built on Linux with a new debug key, so 1.4
and earlier must be uninstalled before installing 1.5.

**Publishing a new APK.** Phones download it from
https://www.albertoverrilli.com/phoni.apk, a redirect on the website to
`downloads/Phoni-<version>.apk`. To ship an update: bump `versionCode` and
`versionName` in `app/android/app/build.gradle`, build, copy the APK into the
website repo's `downloads/`, point the `/phoni.apk` redirect in its
`vercel.json` at the new file, then commit and push the website.

Or open it in Android Studio: `npm run android:open`, then Run.

Icons and splash screens are drawn by `tools/make_icons.py`.

## How the pieces fit

| Piece | File | Notes |
|---|---|---|
| Greek → Erasmian IPA | `app/src/lib/erasmian.ts` | Rule-based: diphthongs, breathings, iota subscript, γ-nasal, syllables, stress from the accent. Each sound also lists accepted Erasmian variants (ζ = dz/zd/z, χ = x/kʰ …). |
| Reference audio | `tools/generate_tts.py` → `app/public/audio/tts/` | eSpeak NG's Ancient Greek voice, which already follows Erasmian-style rules. Iota subscript is stripped so it stays silent. |
| Human recordings | `tools/fetch_commons.py` → `app/public/audio/human/` | All open-licensed single-word Ancient Greek clips on Wikimedia Commons / Lingua Libre (CC BY-SA / CC0), with credits in the app. Few exist, and none are labelled Erasmian, so each one shows its style. |
| Speech scoring | `app/src/lib/scoring.ts`, `asr.worker.ts` | wav2vec2 XLSR-53 phoneme recognizer (ONNX, q4, ~241 MB, downloaded once, runs on-device via transformers.js). Scored by **forced alignment + Goodness of Pronunciation**, not by free transcription. |
| Calibration | `app/scripts/calibrate.ts` | Scores every human clip against its own word and all others. On all 39 Commons clips: correct word ranked 1st in 32/39 (2nd in the rest), AUC 0.983. |
| Content | `app/src/data/lessons.ts`, `vocab.ts` | Add words here; then re-run the audio generation below. |
| Progress | `app/src/lib/progress.ts` | localStorage; Leitner-box spaced repetition. |
| Accounts | `app/src/lib/account.ts`, `app/server/account-api.mjs` | Optional username + password. Progress stays in localStorage and is also saved to the account 1.5 s after each change; on start-up the two copies are merged (best lesson scores, most-practised cards). |

### Accounts (server)

The API is one dependency-free file, `app/server/account-api.mjs`, deployed as a
Vercel function on the website at `/api/phone-greek` (copy it to
`api/phone-greek.mjs` there). Passwords are hashed with scrypt; sessions are
random tokens that last 90 days from last use. It stores everything in an
Upstash Redis database connected to that Vercel project (Storage → Upstash for
Redis), which supplies `KV_REST_API_URL` and `KV_REST_API_TOKEN`.

For local development, run `npm run account-server` alongside `npm run dev`:
the dev build talks to that in-memory stand-in on port 8787, never to the live
site. Set `VITE_ACCOUNT_API` to point a build somewhere else.

### After editing words or lessons

```powershell
cd app
npx tsx scripts/export-texts.ts
cd ..\tools
..\.venv-tools\Scripts\python generate_tts.py texts.json ..\app\public\audio\tts ..\app\src\data\ttsAudio.json
```

(`.venv-tools` holds the Python helpers: `python -m venv .venv-tools` then
`.venv-tools\Scripts\pip install espeakng-loader pillow`.)

## Known limits

- Automatic scoring is a practice aid. It catches wrong consonants and vowel
  qualities well, is weaker on vowel length (ε/η, ο/ω), and ignores pitch accent.
- The calibration set is small and all reconstructed-Attic. Recalibrate
  (`npm run calibrate`) as more recordings arrive, ideally your own Erasmian
  recordings checked by ear.
- eSpeak's voice is robotic; human clips cover only 38 words (39 clips).
