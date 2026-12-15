"""Regenerate Greek character voiceovers in assets/voice/ using ElevenLabs TTS.

Usage (PowerShell):
    $env:ELEVENLABS_API_KEY = "sk_..."
    python scripts/generate_voices.py
"""

import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "assets" / "voice" / "manifest.json"
MODEL_ID = os.environ.get("ELEVENLABS_MODEL_ID", "eleven_v3")
OUTPUT_FORMAT = "mp3_44100_128"
REQUEST_DELAY_SEC = float(os.environ.get("ELEVENLABS_DELAY_SEC", "1.5"))

# Distinct ElevenLabs voice per character
VOICE_MAP = {
    "nikos": "TX3LPaxmHKxFdv7VOQHJ",    # Liam - Energetic, young
    "rexy": "FGY2WhTYpPnrIDTdsKH5",     # Laura - Enthusiast, quirky
    "pirate": "N2lVS1w4EtoT3dr4eOWO",   # Callum - Husky trickster
    "lookout": "SOYHLrjzK2X1ezoPC6cr",  # Harry - Fierce warrior
    "tricera": "nPczCjzI2devNBz1zQrb",  # Brian - Deep, comforting
    "stego": "pqHfZKP75CvOlQylNhV4",    # Bill - Wise, warm
    "chef": "JBFqnCBsd6RMkjVDRZzb",     # George - Warm storyteller
    "robot": "Xb7hH8MSUJpSbSDYk0k2",    # Alice - Clear, crisp
}

# Normalize ALL-CAPS unaccented Greek words so TTS never spells them letter-by-letter
CAPS_REPLACEMENTS = {
    "ΓΑΝΤΖΟΣ": "γάντζος",
    "ΓΙΑ": "για",
    "ΓΙΟΥΠΙΙΙ": "Γιούπι",
    "ΓΚΛΟΥΠ": "Γκλουπ",
    "ΔΙΑΣΤΗΜΙΚΗ": "διαστημική",
    "ΔΥΝΑΜΗ": "δύναμη",
    "ΔΥΟ": "δύο",
    "ΕΚΤΟΞΕΥΣΗ": "εκτόξευση",
    "ΕΝΑ": "ένα",
    "ΖΖΖΤ": "Ζζτ",
    "ΚΛΙΚ": "Κλικ",
    "ΚΟΚΚΙΝΟ": "κόκκινο",
    "ΚΟΥΜΠΙ": "κουμπί",
    "ΛΕΙΖΕΡ": "λέιζερ",
    "ΜΙΑΜ": "Μιαμ",
    "ΜΠΙΠ": "Μπιπ",
    "ΜΠΟΠ": "Μποπ",
    "ΜΠΟΥΑΧΑΧΑ": "Μπουα χα χα",
    "ΜΠΟΥΡΠ": "Μπουρπ",
    "ΜΠΡΑΒΟ": "Μπράβο",
    "ΝΑΙ": "Ναι",
    "ΟΥΑΟΥ": "Ουάου",
    "ΠΑΜΕ": "Πάμε",
    "ΠΑΡΤΙ": "πάρτι",
    "ΠΙΤΣΑ": "πίτσα",
    "ΣΛΟΥΡΠ": "Σλουρπ",
    "ΣΟΥΠΕΡ": "Σούπερ",
    "ΣΩΣΤΟ": "Σωστό",
    "ΤΡΙΑ": "Τρία",
    "ΦΟΒΕΡΟ": "Φοβερό",
    "ΦΥΣΙΚΑ": "Φυσικά",
    "ΧΑΧΑΧΑ": "Χα χα χα",
    "ΧΑΧΑΧΑΧΑ": "Χα χα χα χα",
    "ΧΙΚ": "Χικ",
    "ΧΟΥΠ": "Χουπ",
    "ΧΡΥΣΗ": "Χρυσή",
    "ΩΩΩ": "Ωωω",
}


def normalize_greek_for_tts(text: str) -> str:
    # Handle specific symbolic patterns cleanly
    out = text.replace("ΣΟΥΠΕΡ ΔΥΝΑΜΗ + ΓΑΝΤΖΟΣ + ΛΕΙΖΕΡ!", "Σούπερ δύναμη, γάντζος και λέιζερ!")
    out = out.replace(" — ", ", ")
    out = out.replace(" / ", " ή ")
    out = out.replace("πόρτα/κατάστρωμα", "πόρτα ή το κατάστρωμα")
    out = out.replace("!!", "!")

    # Replace any remaining ALL-CAPS Greek words from dictionary
    def repl(match):
        word = match.group(0)
        return CAPS_REPLACEMENTS.get(word, word.capitalize())

    out = re.sub(r"[Α-ΩΆΈΉΊΌΎΏ]{2,}", repl, out)
    return out


def synthesize(api_key: str, voice_id: str, text: str) -> bytes:
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format={OUTPUT_FORMAT}"
    payload = {
        "text": text,
        "model_id": MODEL_ID,
    }
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")

    for attempt in range(5):
        req = urllib.request.Request(
            url,
            data=data,
            headers={
                "xi-api-key": api_key,
                "Content-Type": "application/json",
                "Accept": "audio/mpeg",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                return resp.read()
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="replace")
            if e.code in (429, 500, 502, 503, 504) and attempt < 4:
                time.sleep(1.5 * (attempt + 1))
                continue
            raise RuntimeError(f"HTTP {e.code}: {err_body[:300]}") from e
    raise RuntimeError("Exceeded retries")


def get_already_updated_files() -> set:
    try:
        out = subprocess.check_output(
            ["git", "-C", str(ROOT), "diff", "--name-only", "assets/voice"],
            text=True,
        )
        return {line.strip().replace("\\", "/") for line in out.splitlines() if line.strip()}
    except Exception:
        return set()


def main() -> int:
    api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if not api_key:
        print("ERROR: Set ELEVENLABS_API_KEY environment variable first.", file=sys.stderr)
        return 1

    with open(MANIFEST_PATH, encoding="utf-8") as f:
        manifest = json.load(f)

    skip_updated = os.environ.get("SKIP_UPDATED", "1") == "1"
    already_updated = get_already_updated_files() if skip_updated else set()

    jobs = []
    for key, rel_path in manifest.items():
        speaker, raw_text = key.split("|", 1)
        # Skip accidental non-Greek debug keys
        if all(ord(c) < 128 for c in raw_text):
            continue
        norm_rel = rel_path.replace("\\", "/")
        if norm_rel in already_updated:
            continue
        voice_id = VOICE_MAP.get(speaker, VOICE_MAP["nikos"])
        tts_text = normalize_greek_for_tts(raw_text)
        out_path = ROOT / rel_path
        jobs.append((speaker, tts_text, voice_id, out_path))

    total_chars = sum(len(j[1]) for j in jobs)
    print(
        f"Generating {len(jobs)} remaining voice files ({total_chars} chars) "
        f"using {MODEL_ID} with {REQUEST_DELAY_SEC}s delay (skipped {len(already_updated)} already updated)..."
    )

    done = 0
    errors = []

    for idx, (speaker, tts_text, voice_id, out_path) in enumerate(jobs, start=1):
        try:
            audio = synthesize(api_key, voice_id, tts_text)
            out_path.parent.mkdir(parents=True, exist_ok=True)
            out_path.write_bytes(audio)
            done += 1
            if done % 10 == 0 or done == len(jobs):
                print(f"[{done}/{len(jobs)}] last={out_path.name} ({len(audio)} bytes)", flush=True)
        except Exception as exc:
            msg = str(exc)
            errors.append((out_path.name, msg))
            print(f"ERROR {out_path.name}: {msg}", file=sys.stderr, flush=True)
            if "detected_unusual_activity" in msg or "quota_exceeded" in msg:
                print("Stopping early due to account-level ElevenLabs block/quota.", file=sys.stderr, flush=True)
                break
        if idx < len(jobs) and REQUEST_DELAY_SEC > 0:
            time.sleep(REQUEST_DELAY_SEC)

    print(f"Finished: {done}/{len(jobs)} succeeded, {len(errors)} failed.")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
