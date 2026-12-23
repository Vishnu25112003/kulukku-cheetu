# Voice Setup Decision (Phase 08, Q15)

**Decided by the build (Dev4 asked for phases to continue without approval gates). Dev4 can overrule.**

## Chosen setup: browser voice now, recorded files as an upgrade
1. If `app/public/audio/voice/<lang>/<lineId>.mp3` exists, it plays through Web Audio and the mouth follows its real loudness (Option B). Works offline once cached by the PWA (Phase 11).
2. Otherwise the browser's own voice (Web Speech API, Option A) speaks it, but only if the phone has a voice for that language. The mouth uses a generic talking loop because browser voice audio can't be measured.
3. Otherwise only the text bubble shows. The bubble is always shown.

Typed answers can only use step 2, because their text isn't known in advance.

Why: it is free, needs no server (so no offline conflict from Option C), and covers typed answers. Recorded files can be added line by line later without code changes.

Voice is muted when "Sound effects" is off (there is no separate voice toggle in the confirmed design).

## Test results
Only this development machine could be tested; real phones still need checking.

| Device / Browser | en | ta | hi | te | ml | kn |
|------------------|----|----|----|----|----|----|
| Windows 11, Edge (headless) | en-US voice found | none | none | none | none | none |
| Android phones, iPhones | **not tested** | | | | | |

On a device with no voice for a language the app falls back to the text bubble. Tamil, Hindi, Telugu, Malayalam and Kannada voices are common on Android (Google TTS) and iOS, but this must be confirmed on real devices before launch.

## Line IDs for recorded files
`landing.line1`, `landing.line2`, `landing.line3`, `result.answer`, `result.final`, `reactions.spin`, `reactions.drop`, `reactions.reveal`, `reactions.again` (file name = id + `.mp3`).
