#!/usr/bin/env python3
"""video/<슬러그>/script.md 를 읽어 타입캐스트 나레이션 + 세로(1080x1920) 텍스트 화면 mp4 를 굽는다.

    python3 build.py managers-path-in-the-age-of-ai              # 진우 목소리로 <슬러그>/out/<슬러그>.mp4
    python3 build.py <슬러그> --voice=준호                         # 다른 목소리(이름 또는 tc_ 아이디). 목소리마다 캐시가 따로다
    python3 build.py <슬러그> --voice=준규 --emotion=smart        # Smart Emotion: 앞뒤 문맥으로 감정을 모델이 정한다
    python3 build.py <슬러그> --voice=유나                         # macOS 내장 Yuna(say) — 타입캐스트 크레딧 0
    python3 build.py <슬러그> --slides-only                       # 화면 PNG 만 굽는다(크레딧 안 씀)
    python3 build.py <슬러그> --wide                              # 가로(1920x1080)판 → out/<슬러그>-가로.mp4. 녹음은 같은 캐시를 쓴다(크레딧 0)
    python3 build.py <슬러그> --script=script-podcast.md --audio=out/<슬러그>-podcast.m4a --wide   # 다른 대본 → out/<슬러그>-podcast-가로.mp4
    python3 build.py <슬러그> --audio=work/overview.m4a           # 녹음 대신 외부 음성(예: NotebookLM 오디오 오버뷰)을 입힌다.
                                                                  # 이때 각 화면의 첫 나레이션 줄은 `@분:초 …` 로 시작해 그 화면의 시작 시각을 준다(크레딧 안 씀)

흐름은 toys/world-flags/build 의 퀴즈 빌더와 같다: 문단 단위로 타입캐스트 wav(내용으로 캐시) → 장면 wav 로 이어 붙이고 →
화면 HTML 을 Chrome 으로 PDF → pdftoppm PNG → ffmpeg concat(화면 길이 = 그 화면에 딸린 나레이션 길이).

script.md 형식
- 첫 장면 앞: `출처: …`(모든 화면 위에 작게), `잉크: #rrggbb`(밑줄 색), `약어: LLM=Large Language Model; MRR=…`(화면 글에 처음 나오는 약어의 전체 표기를 화면 아래에 단다).
- `## 번호 | 장 이름 | 메모` 로 장면 시작. 장 이름이 화면 아래에 작게 들어간다.
- 장면 안에서 `>` 줄 묶음 하나 + 뒤따르는 나레이션 문단(한 줄 = 한 문단)이 화면 하나. `>` 줄이 다시 나오면 새 화면.
  `>` 첫 줄이 큰 문장(명조), 나머지는 보조 줄(고딕). 「 로 시작하면 인용, — 로 시작하면 말한 사람. `**…**` 는 잉크색 밑줄.
  `> ![](figures/x.svg)` 는 그림(슬러그 폴더 기준 경로, 가로 888px 안에 맞춤), `> $$…$$` 는 KaTeX 수식 한 줄.
  `> ![](figures/x.mp4)` 나 `> ![](work/x.webm#t=28,40)` 는 소리 없는 영상 클립(애니메이션 포함, 큰 문장 바로 다음 줄, 가로 888px, 화면 길이만큼 반복).
- 나레이션 속 `‖` 는 생각할 쉼(GAP_THINK). 그 자리에서 조각을 잘라 보내고 무음을 넣는다(TTS에는 안 간다).
- 나레이션 문단을 고치면 그 문단만 다시 생성된다(300자 넘는 문단은 문장 경계로 잘라 보내므로, 조각 경계에서 나누면 재생성 없음).
"""

from __future__ import annotations

import hashlib
import html
import json
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path

SLUG = next((a for a in sys.argv[1:] if not a.startswith("--")), None)
assert SLUG, "사용법: python3 build.py <슬러그> [--voice=이름] [--slides-only]"
HERE = Path(__file__).resolve().parent / SLUG
WIDE = "--wide" in sys.argv                                   # 가로(1920x1080)판: 왼쪽 글, 오른쪽 그림의 두 단
SCRIPT_NAME = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--script=")), "script.md")
KIND = "" if SCRIPT_NAME == "script.md" else "-" + Path(SCRIPT_NAME).stem.removeprefix("script-")   # script-podcast.md → -podcast
SCRIPT, WORK, OUT = HERE / SCRIPT_NAME, HERE / "work", HERE / "out" / f"{SLUG}{KIND}{'-가로' if WIDE else ''}.mp4"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TTS_URL = "https://api.typecast.ai/v1/text-to-speech"
KEY_PATH = Path.home() / ".config/typecast-key.txt"
VOICES = {"진우": "tc_632293f759d649937b97f323", "준호": "tc_632a7588e7c78a412f5a36cd",
          "다은": "tc_692799c46508f6b9468c54c7", "소혜": "tc_642f9d147ce3f79717423466", "유나": "Yuna",
          # 나레이션 후보(2026-10-11 사용자 지정): 진우(기본)와 아래 넷. 김건 = Typecast "Gunn Kim"
          "진한": "tc_673ecaa071c8f61f01459243", "준규": "tc_6436dbbb602bde66c6b39504",
          "연우": "tc_5eb55cf1f0b0a700071f89c7", "김건": "tc_61c2f7741330d213c238cba6",
          # 토의(여러 진행자)용 2026-10-16: 사회·기획·모델·실행·플랫폼 배역
          "예진": "tc_67c90ad544cf859417f2fc3a", "도윤": "tc_6a3350f8e5a50a4abe948fa8", "민정": "tc_6699eb0f10b8e361d6a9aba1", "현준": "tc_6a6194d59eea84806aea652c"}
MAC_VOICES = {"Yuna"}               # macOS `say` 목소리(타입캐스트 대신, 크레딧 0)
VOICE = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--voice=")), "진우")
VOICE_ID = VOICES.get(VOICE, VOICE)
MODEL = "ssfm-v30"
# 감정: --emotion=smart 면 앞뒤 조각을 문맥으로 주고 모델이 감정을 정한다(Smart Emotion). 아니면 프리셋(normal, happy, …)
EMOTION = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--emotion=")), "normal")
CONTEXT: dict[str, tuple[str, str]] = {}   # 조각 → (앞 조각, 뒤 조각). build() 가 채운다
MAX_CHARS = 300                     # 한 요청에 보내는 글자 수 상한(문장 경계로 자른다)
# 쉼 정책(초). 무음은 TTS가 아니라 여기서 넣으므로 바꿔도 크레딧 0, 녹음 캐시도 그대로다.
GAP_CHUNK, GAP_PARA = 0.25, 0.6      # 300자 조각 사이 / 한 화면 안 문단 사이
GAP_FRAME, GAP_SCENE = 1.2, 2.0      # 화면이 넘어갈 때 / 장면(장)이 바뀔 때
LOOK_FIG, LOOK_MATH = 0.8, 1.5       # 그림·수식이 있는 화면은 나레이션 뒤에 볼 시간을 더 준다
PAD_TO_CLIP = True                   # 클립이 나레이션보다 길면 화면을 클립 길이까지 늘린다(timing.py 는 끈다 — 클립을 나레이션에 맞춰 다시 만드니까)
GAP_THINK = 1.2                      # 나레이션 속 `‖` 자리: 생각할 쉼(질문 뒤, 핵심 주장 뒤, 숫자 비교 뒤. 1분에 두 번 이하)
W, H = (1920, 1080) if WIDE else (1080, 1920)


# ---------- 대본 ----------
def parse(text: str) -> tuple[dict, list[dict]]:
    """(머리말 {출처, 잉크}, 장면 목록). 장면 = {n, label, frames: [{slide: [...], narration: [...]}]}."""
    meta, scenes = {"출처": "", "잉크": "#1C2E6B", "약어": ""}, []
    for raw in text.splitlines():
        line = raw.strip()
        m = re.match(r"^## (\d+) \| (.+?) \| (.+)$", line)
        if m:
            scenes.append({"n": int(m[1]), "label": m[2], "frames": []})
            continue
        if not scenes:
            key, _, val = line.partition(":")
            if key in meta and val.strip():
                meta[key] = val.strip()
            continue
        if not line or line.startswith("<!--"):
            continue
        frames = scenes[-1]["frames"]
        if line.startswith(">"):
            if not frames or frames[-1]["narration"]:
                frames.append({"slide": [], "narration": []})
            frames[-1]["slide"].append(line[1:].strip())
        else:
            assert frames, f"장면 {scenes[-1]['n']}: 화면 글(>) 없이 나레이션이 시작된다"
            frames[-1]["narration"].append(line)
    assert scenes and [s["n"] for s in scenes] == list(range(1, len(scenes) + 1)), "장면 번호가 1부터 차례여야 한다"
    for s in scenes:
        assert s["frames"] and all(f["narration"] for f in s["frames"]), f"장면 {s['n']}: 나레이션 없는 화면이 있다"
    return meta, scenes


def chunks(paragraph: str) -> list[str]:
    """문단을 문장 경계에서 MAX_CHARS 이하 조각으로 묶는다."""
    out, cur = [], ""
    for sent in re.split(r"(?<=[.?!])\s+", paragraph):
        assert len(sent) <= MAX_CHARS, f"한 문장이 너무 길다({len(sent)}자): {sent[:40]}…"
        if cur and len(cur) + 1 + len(sent) > MAX_CHARS:
            out.append(cur); cur = sent
        else:
            cur = f"{cur} {sent}".strip()
    return out + [cur]


# ---------- 음성 ----------
PRONOUNCE = [ln.split("\t") for ln in (Path(__file__).parent / "pronounce.tsv").read_text(encoding="utf-8").splitlines()
             if ln.strip() and not ln.startswith("#")]


MARK = re.compile(r"\{([^{}|]+)\|([^{}|]+)\}")   # {표기|읽기}: 그 자리만 읽기를 지정한다(뜻에 따라 소리가 갈리는 낱말)


def spoken(text: str) -> str:
    """TTS가 읽을 글자로 바꾼다. {표기|읽기} 는 읽기만 남기고(pronounce.tsv 보다 먼저), 나머지 글에 pronounce.tsv 를 적용한다."""
    parts = MARK.split(text)                      # [글, 표기, 읽기, 글, …]
    for i in range(0, len(parts), 3):
        for src, say in PRONOUNCE:
            parts[i] = re.sub(rf"(?<![A-Za-z]){re.escape(src)}(?![A-Za-z])", say, parts[i], flags=re.I)
    return "".join(p for i, p in enumerate(parts) if i % 3 != 1)


def tts(text: str) -> Path:
    raw, text = text, spoken(text)
    cache = WORK / f"voice-{VOICE}"
    cache.mkdir(parents=True, exist_ok=True)
    dest = cache / (hashlib.sha1(f"{VOICE_ID}|{EMOTION}|{MODEL}|{text}".encode()).hexdigest()[:12] + ".wav")
    if dest.exists():
        return dest
    if VOICE_ID in MAC_VOICES:   # macOS 내장 목소리: 크레딧 0
        subprocess.run(["say", "-v", VOICE_ID, "--file-format=WAVE", "--data-format=LEI16@24000", "-o", str(dest), text], check=True)
        return dest
    if EMOTION == "smart":
        # ponytail: 캐시 키에 문맥은 넣지 않는다 — 이웃 문단을 고쳐도 이 조각은 다시 사지 않는다
        prev, nxt = CONTEXT.get(raw, ("", ""))
        prompt = {"emotion_type": "smart", "previous_text": spoken(prev)[-2000:], "next_text": spoken(nxt)[:2000]}
    else:
        prompt = {"emotion_type": "preset", "emotion_preset": EMOTION}
    body = json.dumps({"voice_id": VOICE_ID, "text": text, "model": MODEL, "prompt": prompt}).encode()
    for attempt in range(5):
        req = urllib.request.Request(TTS_URL, data=body, headers={
            "X-API-KEY": KEY_PATH.read_text().strip(), "Content-Type": "application/json"})
        try:
            dest.write_bytes(urllib.request.urlopen(req, timeout=180).read())
            print(f"  타입캐스트 생성 {len(text)}자: {text[:30]}…")
            return dest
        except urllib.error.HTTPError as err:
            detail = err.read().decode(errors="replace")[:300]
            if err.code not in (429, 500, 502, 503) or attempt == 4:
                raise RuntimeError(f"타입캐스트 호출 실패({err.code}): {detail} — {text[:40]}…") from err
            time.sleep(5 * (attempt + 1))
    raise AssertionError("unreachable")


def clip_seconds(frame: dict) -> float:
    """화면에 얹을 클립(애니메이션) 1회 길이. 없으면 0."""
    for ln in frame["slide"][1:]:
        m = re.match(r"!\[.*?\]\((.+?\.(?:webm|mp4|mov))(?:#t=([\d.]+),([\d.]+))?\)$", ln)
        if m:
            if m[3]:
                return float(m[3]) - float(m[2])
            return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(HERE / m[1])],
                                        check=True, capture_output=True, text=True).stdout)
    return 0.0


# 코드 실습 화면(터미널·코드 클립, 코드·출력 그림)은 천천히: 8% 느리게, 문장 사이 쉼 +0.45초, 쉼표 자리 쉼 +0.15초(2026-10-28 요청).
# 녹음을 다시 하지 않고 캐시 wav 를 가공해 <해시>-slow.wav 로 둔다(크레딧 0). timing.py 도 같은 함수를 써서 시각이 맞는다.
SLOW_FIGS = re.compile(r"figures/((term|code)-[^)]*\.mp4|(session-json|request-response|l4-project|l4-test-fail|reminder-json)\.svg)")
SLOW_TEMPO, SLOW_SENT, SLOW_COMMA = 0.92, 0.45, 0.15


def is_slow(frame: dict) -> bool:
    return WIDE and any(SLOW_FIGS.search(ln) for ln in frame["slide"])


def voice(text: str, slow: bool = False) -> Path:
    """나레이션 조각 wav. slow 면 쉼을 늘리고 템포를 낮춘 사본."""
    src = tts(text)
    if not slow:
        return src
    dest = src.with_name(src.stem + "-slow.wav")
    if dest.exists() and dest.stat().st_mtime >= src.stat().st_mtime:
        return dest
    import numpy as np
    with wave.open(str(src)) as f:
        sr, ch, sw = f.getframerate(), f.getnchannels(), f.getsampwidth()
        a = np.frombuffer(f.readframes(f.getnframes()), dtype="<i2").reshape(-1, ch)
    assert sw == 2, "16비트 wav 만 처리한다"
    win = int(sr * 0.02)
    env = np.array([np.abs(a[i:i + win]).max() for i in range(0, len(a) - win, win)])
    quiet = env < 600
    pieces, last, i = [], 0, 0
    while i < len(quiet):
        if not quiet[i]:
            i += 1; continue
        j = i
        while j < len(quiet) and quiet[j]:
            j += 1
        dur = (j - i) * 0.02
        if i > 0 and j < len(quiet) and dur >= 0.09:          # 앞뒤 무음은 그대로, 안쪽 쉼만 늘린다
            mid = (i + j) // 2 * win
            pieces += [a[last:mid], np.zeros((int(sr * (SLOW_SENT if dur >= 0.3 else SLOW_COMMA)), ch), dtype="<i2")]
            last = mid
        i = j
    pieces.append(a[last:])
    tmp = dest.with_suffix(".tmp.wav")
    with wave.open(str(tmp), "wb") as out:
        out.setnchannels(ch); out.setsampwidth(2); out.setframerate(sr)
        out.writeframes(np.concatenate(pieces).astype("<i2").tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-filter:a", f"atempo={SLOW_TEMPO}", "-ar", str(sr), "-ac", str(ch),
                    "-sample_fmt", "s16", str(dest)], check=True)
    tmp.unlink()
    return dest


def scene_audio(scene: dict) -> tuple[Path, list[float]]:
    """장면의 문단 wav 들을 쉼 정책(GAP_*, LOOK_*)대로 이어 붙인 wav 와 화면별 길이(초)."""
    dest = WORK / f"voice-{VOICE}" / f"scene-{scene['n']:02d}.wav"
    frames = scene["frames"]
    params, data, seconds = None, [], []

    def silence(sec: float) -> int:
        n = int(sec * params.framerate)
        data.append(b"\x00" * n * params.nchannels * params.sampwidth)
        return n

    for fi, frame in enumerate(frames):
        samples = 0
        for p, para in enumerate(frame["narration"]):
            parts = [x.strip() for x in para.split("‖") if x.strip()]
            for k, part in enumerate(parts):
                cs = chunks(part)
                for c, text in enumerate(cs):
                    with wave.open(str(voice(text, is_slow(frame)))) as f:
                        if params is None:
                            params = f.getparams()
                        assert (f.getnchannels(), f.getsampwidth(), f.getframerate()) == params[:3], f"wav 형식이 다르다: {text[:20]}"
                        data.append(f.readframes(f.getnframes()))
                        samples += f.getnframes()
                    if c < len(cs) - 1:
                        samples += silence(GAP_CHUNK)
                if k < len(parts) - 1 or para.rstrip().endswith("‖"):
                    samples += silence(GAP_THINK)
            if p < len(frame["narration"]) - 1:
                samples += silence(GAP_PARA)
        look = (LOOK_MATH if any(ln.startswith("$$") for ln in frame["slide"]) else 0) or \
               (LOOK_FIG if any(ln.startswith("![") for ln in frame["slide"]) else 0)
        samples += silence((GAP_SCENE if fi == len(frames) - 1 else GAP_FRAME) + look)
        short = (clip_seconds(frame) - samples / params.framerate) if PAD_TO_CLIP else 0   # 애니메이션은 적어도 한 번은 끝까지 보이게(시각 측정 땐 클립이 아직 없을 수 있다)
        if short > 0:
            samples += silence(short)
        seconds.append(samples / params.framerate)
    with wave.open(str(dest), "wb") as out:
        out.setnchannels(params.nchannels); out.setsampwidth(params.sampwidth); out.setframerate(params.framerate)
        out.writeframes(b"".join(data))
    assert all(s > 2 for s in seconds), f"장면 {scene['n']} 에 너무 짧은 화면이 있다: {seconds}"
    return dest, seconds


def join_audio(scene_wavs: list[Path]) -> Path:
    dest = WORK / f"voice-{VOICE}" / "track.wav"
    with wave.open(str(scene_wavs[0])) as f:
        params = f.getparams()
    with wave.open(str(dest), "wb") as out:
        out.setnchannels(params.nchannels); out.setsampwidth(params.sampwidth); out.setframerate(params.framerate)
        for p in scene_wavs:
            with wave.open(str(p)) as f:
                out.writeframes(f.readframes(f.getnframes()))
    return dest


# ---------- 화면 ----------
# 밤에 펼친 노트: 어두운 바탕에 고운바탕 한 문장, 강조는 색 글자가 아니라 잉크색 밑줄 하나. 카드·점·라벨 없음.
# 바탕이 어두우므로 script.md 의 `잉크:` 는 밝은 쪽에서 고른다(기본 #7FBD9E). 어두운 잉크는 밑줄이 안 보인다.
PAPER, TXT, SUB, DIM = "#181B1A", "#ECEAE2", "#B3B8B2", "#8A918B"   # 야간 틀: 바탕·본문·보조·흐린 글자


def css(ink: str) -> str:
    return f"""
@page {{ size: {W}px {H}px; margin: 0; }}
/* 고운바탕은 가족 이름("Gowun Batang")으로 부르면 Chrome 이 굵기 700 에 Regular 를 물어 온다.
   local() 로 얼굴을 직접 지정해야 Bold 가 잡힌다 — 글꼴은 ~/Library/Fonts 에 깔려 있어야 한다. */
@font-face {{ font-family: "Gowun"; font-weight: 400; src: local("Gowun Batang"), local("GowunBatang-Regular"); }}
@font-face {{ font-family: "Gowun"; font-weight: 700; src: local("Gowun Batang Bold"), local("GowunBatang-Bold"); }}
* {{ box-sizing: border-box; margin: 0; }}
body {{ background: {PAPER}; color: {TXT}; font-family: "NanumGothic", "Nanum Gothic", sans-serif; }}
.f {{ width: {W}px; height: {H}px; padding: 150px 96px 140px; position: relative; break-after: page; background: {PAPER};
     word-break: keep-all; overflow-wrap: break-word; overflow: hidden; }}   /* 가로로 넘치면 Chrome 이 문서 전체를 축소 인쇄하므로 잘라낸다 */
.f:last-child {{ break-after: auto; }}
.src {{ font-size: 30px; line-height: 1.5; color: {DIM}; max-width: 760px; }}
.cover .src {{ visibility: hidden; }}
.main {{ margin-top: 300px; display: flex; flex-direction: column; gap: 56px; }}
h1 {{ font-family: "Gowun", serif; font-weight: 700;
     font-size: 84px; line-height: 1.38; letter-spacing: -0.01em; }}
.long h1 {{ font-size: 70px; }}
.cover h1 {{ font-size: 100px; line-height: 1.3; }}
.u {{ text-decoration: underline; text-decoration-color: {ink}; text-decoration-thickness: 12px; text-underline-offset: 16px;
     text-decoration-skip-ink: none; }}
.sup {{ font-size: 42px; line-height: 1.55; color: {SUB}; }}
.q {{ font-family: "Gowun", serif; font-weight: 700; font-size: 60px; line-height: 1.5; }}
.by {{ font-size: 36px; line-height: 1.5; color: {DIM}; margin-top: -24px; }}
/* 유튜브 세로 재생은 아래 ~20%를 제목·채널·진행바가, 오른쪽 가장자리를 버튼이 덮는다. 장 이름은 위쪽 출처 밑에 둔다 */
.sec {{ position: absolute; left: 96px; top: 205px; font-size: 30px; color: {DIM}; }}
.abbr {{ position: absolute; left: 96px; right: 96px; bottom: 450px; font-size: 34px; line-height: 1.4; color: {SUB}; }}   /* 약어 하나에 한 줄 */   /* 유튜브 UI 위, 본문 아래 */
.abbr b {{ color: {TXT}; font-weight: 800; }}
.clip {{ width: 888px; height: 500px; background: #D9D9D4; }}   /* 16:9 영상 자리, 본문 폭. 회색은 with_clips 가 찾는 표식이라 모서리를 둥글리지 않는다 */
.fig {{ margin: 8px 0 0; }}
.fig img {{ display: block; max-width: 888px; max-height: 700px; }}
.photo img {{ width: 888px; max-height: 700px; object-fit: cover; }}   /* 사진은 본문 폭(888px)을 꽉 채운다. .fig img 뒤에 둘 것 */
.math {{ font-size: 40px; line-height: 1.6; margin-top: 8px; }}
.math .katex-display {{ margin: 0; text-align: left; }}
""" + ("""
.f { padding: 140px 96px 100px; }
.main { margin-top: 36px; flex-direction: row; gap: 64px; align-items: flex-start; }
.col1 { width: 760px; display: flex; flex-direction: column; gap: 40px; }
.col1.solo { width: 1300px; }
.col2 { width: 904px; display: flex; flex-direction: column; gap: 32px; }
h1 { font-size: 72px; } .long h1 { font-size: 60px; } .cover h1 { font-size: 84px; }
.sup { font-size: 36px; } .q { font-size: 48px; } .by { font-size: 32px; }
.fig img { max-width: 904px; max-height: 720px; }
.photo img { width: 904px; max-height: 720px; }
.clip { width: 904px; height: 508px; }
.math { font-size: 36px; }
.abbr { bottom: 70px; }
.sec { top: 195px; }
/* 실습 화면(터미널·코드 클립)은 오른쪽 단을 넓힌다: 500 + 64 + 1164 = 1728 */
.big .col1 { width: 500px; gap: 26px; }
.big .col2 { width: 1164px; }
.big .clip { width: 1164px; height: 654px; }
.big h1 { font-size: 56px; } .big.long h1 { font-size: 48px; }
.big .sup { font-size: 29px; line-height: 1.45; }
.src { max-width: 1400px; }
""" if WIDE else "") + f"""
.pg {{ position: absolute; right: 96px; top: 150px; font-size: 30px; line-height: 1.5; color: {DIM}; font-variant-numeric: tabular-nums; }}
/* 배경 6종을 화면마다 돌려 쓴다. 전부 어두운 변주다 — 밝은 판을 섞으면 그 판에 올릴 그림을 따로 그려야 한다 */
.b1 {{ background: #1C1E1B; }}
.b2 {{ background: color-mix(in srgb, {ink} 10%, {PAPER}); }}
.b3 {{ background: #14181A; }}
.b4 {{ background: linear-gradient(180deg, color-mix(in srgb, {ink} 22%, {PAPER}) 0 300px, {PAPER} 300px); }}
.b5 {{ background: #1A1D20; }}
"""


def inline(s: str) -> str:
    """`**…**` 는 잉크색 밑줄, ` / ` 는 줄바꿈(표지 제목처럼 한 글자가 다음 줄로 떨어지는 것을 막을 때)."""
    return re.sub(r"\*\*(.+?)\*\*", r'<span class=u>\1</span>', html.escape(s, quote=False)).replace(" / ", "<br>")


def abbr_note(frame: dict, meta: dict, seen: set) -> str:
    """이 화면 글에 처음 나오는 약어들의 전체 표기 한 줄(예: LLM = Large Language Model)."""
    table = {k.strip(): v.strip() for k, v in (kv.split("=", 1) for kv in meta["약어"].split(";") if "=" in kv)}
    text = " ".join(frame["slide"])
    for ln in frame["slide"]:   # 그림(SVG) 안의 글자도 본다
        if ln.startswith("![") and ln.endswith(".svg)"):
            text += " " + re.sub(r"<[^>]+>", " ", (HERE / ln[ln.index("](") + 2:-1]).read_text(encoding="utf-8"))
    hits = [k for k in table if re.search(rf"(?<![A-Za-z]){re.escape(k)}(?![A-Za-z])", text) and k not in seen]
    seen.update(hits)
    return "<div class=abbr>" + "".join(f"<div><b>{html.escape(k)}</b> {html.escape(table[k])}</div>" for k in hits) + "</div>" if hits else ""


def frame_html(frame: dict, scene: dict, meta: dict, cover: bool, page: int = 1, pages: int = 1, seen: set | None = None) -> str:
    head, *rest = frame["slide"]
    parts = []
    for ln in rest:
        if ln.startswith("![") and ln.endswith(")") and re.search(r"\.(webm|mp4|mov)(#|\))", ln):
            src = HERE / re.search(r"\]\((.+?)(?:#|\))", ln)[1]   # 영상 자리. 높이는 클립 비율을 따른다(16:9 아닌 세로형 클립도)
            cw, ch = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                                     "-of", "csv=p=0", str(src)], check=True, capture_output=True, text=True).stdout.split(",")
            parts.append(f'<div class=clip style="height:auto;aspect-ratio:{cw.strip()}/{ch.strip()}"></div>')
        elif ln.startswith("![") and ln.endswith(")"):
            path = ln[ln.index("](") + 2:-1]
            src = (HERE / path).resolve().as_uri()
            cls = "fig" if path.endswith(".svg") else "fig photo"   # 사진은 화면 양끝까지 꽉 채운다
            parts.append(f'<figure class="{cls}"><img src="{src}"></figure>')
        elif ln.startswith("$$") and ln.endswith("$$"):
            parts.append(f"<p class=math>{html.escape(ln, quote=False)}</p>")
        elif ln.startswith("「"):
            parts.append(f"<p class=q>{inline(ln)}</p>")
        elif ln.startswith("—"):
            parts.append(f"<p class=by>{inline(ln[1:].strip())}</p>")
        else:
            parts.append(f"<p class=sup>{inline(ln)}</p>")
    bg = (page - 1) % 6
    if any(p.startswith("<div class=clip") for p in parts) and bg not in (0, 4):
        bg = 0 if page % 2 else 4   # 클립 바탕과 다른 배경에는 클립을 얹지 않는다(틴트·띠 위에 평바탕 상자가 뜨면 사각형이 보인다)
    cls = f"f b{bg}" + (" cover" if cover else "") + (" long" if len(re.sub(r"\*", "", head)) > 44 else "")
    if WIDE and any(re.search(r"figures/(term|code)-[^)]*\.mp4", ln) for ln in rest):
        cls += " big"                                       # 실습 화면은 클립을 크게
    if WIDE:   # 그림·클립·수식은 오른쪽 단, 글은 왼쪽 단
        visual = [x for x in parts if x.startswith(("<div class=clip", "<figure", "<p class=math"))]
        words = [x for x in parts if x not in visual]
        main = (f'<div class=main><div class="col1{"" if visual else " solo"}"><h1>{inline(head)}</h1>{"".join(words)}</div>'
                f'<div class=col2>{"".join(visual)}</div></div>')
    else:
        main = f'<div class=main><h1>{inline(head)}</h1>{"".join(parts)}</div>'
    return (f'<section class="{cls}"><div class=src>{inline(meta["출처"])}</div>'
            f'{main}'
            f'<div class=sec>{inline(scene["label"])}</div><div class=pg>{page} / {pages}</div>'
            f'{abbr_note(frame, meta, seen) if seen is not None else ""}</section>')


def render_slides(meta: dict, scenes: list[dict]) -> list[Path]:
    work = WORK / f"slides{KIND}{'-wide' if WIDE else ''}"
    work.mkdir(parents=True, exist_ok=True)
    page, pdf = work / "slides.html", work / "slides.pdf"
    flat = [(fr, s) for s in scenes for fr in s["frames"]]
    seen: set = set()
    sections = [frame_html(fr, s, meta, i == 0, i + 1, len(flat), seen) for i, (fr, s) in enumerate(flat)]
    katex = ('<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">'
             '<script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>'
             '<script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"></script>'
             '<script>document.addEventListener("DOMContentLoaded",()=>renderMathInElement(document.body,'
             '{delimiters:[{left:"$$",right:"$$",display:true}],throwOnError:false}))</script>')
    page.write_text(f'<!doctype html><meta charset="utf-8">{katex}<style>{css(meta["잉크"])}</style>{"".join(sections)}', encoding="utf-8")
    for old in work.glob("s-*.png"):
        old.unlink()
    subprocess.run([CHROME, "--headless", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=8000",
                    f"--print-to-pdf={pdf}", page.as_uri()], check=True, capture_output=True)
    # CSS px -> PDF pt 는 0.75배라 96dpi 로 되돌리면 정확히 1080x1920 이 된다
    subprocess.run(["pdftoppm", "-png", "-r", "96", str(pdf), str(work / "s")], check=True)
    shots = sorted(work.glob("s-*.png"))
    assert len(shots) == len(sections), f"화면 수가 맞지 않는다: {len(shots)} != {len(sections)}"
    return shots


# ---------- 조립 ----------
def encode(shots: list[Path], seconds: list[float], track: Path) -> Path:
    listing = shots[0].parent / "list.txt"
    lines = []
    for shot, sec in zip(shots, seconds):
        lines += [f"file '{shot.name}'", f"duration {sec:.3f}"]
    lines.append(f"file '{shots[-1].name}'")   # 마지막 프레임 길이를 살리려면 한 번 더 적어야 한다
    listing.write_text("\n".join(lines) + "\n", encoding="utf-8")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error",
                    "-f", "concat", "-safe", "0", "-i", str(listing), "-i", str(track),
                    "-vf", "fps=25,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                    "-c:a", "aac", "-b:a", "160k", "-t", f"{sum(seconds):.3f}",
                    "-movflags", "+faststart", str(OUT)], check=True)
    return OUT


def build() -> tuple[Path, list[float]]:
    meta, scenes = parse(SCRIPT.read_text(encoding="utf-8"))
    shots = render_slides(meta, scenes)
    if "--slides-only" in sys.argv:
        print(f"화면 {len(shots)}장: {shots[0].parent}")
        sys.exit(0)
    audio = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--audio=")), None)
    if audio:
        return build_on_audio(scenes, shots, HERE / audio), None
    seq = [c for s in scenes for f in s["frames"] for para in f["narration"]
           for part in para.split("‖") if part.strip() for c in chunks(part.strip())]
    CONTEXT.update({c: (seq[i - 1] if i else "", seq[i + 1] if i + 1 < len(seq) else "") for i, c in enumerate(seq)})
    wavs, seconds, chapters = [], [], []
    for s in scenes:
        wav, secs = scene_audio(s)
        t = int(sum(seconds))
        if not chapters or not chapters[-1].endswith(" " + s["label"]):   # 같은 장이 이어지면 한 챕터
            chapters.append(f"{t // 60}:{t % 60:02d} {s['label']}")
        wavs.append(wav); seconds += secs
        print(f"장면 {s['n']:2d} {sum(secs):6.1f}초  화면 {len(secs)}개 {[round(x) for x in secs]}  {s['label']}")
    assert len(seconds) == len(shots)
    # 유튜브 설명란에 붙이면 챕터가 된다(0:00 시작, 3개 이상, 각 10초 이상)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.with_name(f"{SLUG}{KIND}-chapters.txt").write_text("\n".join(chapters) + "\n", encoding="utf-8")
    starts = [sum(seconds[:i]) for i in range(len(seconds))]
    return with_clips(encode(shots, seconds, join_audio(wavs)), scenes, shots, starts, seconds), seconds


def build_on_audio(scenes: list[dict], shots: list[Path], track: Path) -> Path:
    """화면마다 적힌 `@분:초` 시작 시각으로 길이를 정하고 외부 음성을 그대로 입힌다."""
    total = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(track)],
                                 check=True, capture_output=True, text=True).stdout)
    starts, chapters = [], []
    for s in scenes:
        for i, f in enumerate(s["frames"]):
            m = re.match(r"@(\d+):(\d\d)\b", f["narration"][0])
            assert m, f"장면 {s['n']} 화면 {i + 1}: 첫 나레이션 줄이 @분:초 로 시작해야 한다"
            t = int(m[1]) * 60 + int(m[2])
            assert not starts or t > starts[-1], f"장면 {s['n']}: 시작 시각 {m[0]} 이 앞 화면보다 늦지 않다"
            if i == 0 and (not chapters or not chapters[-1].endswith(" " + s["label"])):
                chapters.append(f"{t // 60}:{t % 60:02d} {s['label']}")
            starts.append(t)
    assert starts[0] == 0 and starts[-1] < total, f"첫 화면은 @0:00, 마지막 화면은 음성 길이({total:.0f}초) 안이어야 한다"
    seconds = [b - a for a, b in zip(starts, starts[1:] + [total])]
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.with_name(f"{SLUG}{KIND}-chapters.txt").write_text("\n".join(chapters) + "\n", encoding="utf-8")
    return with_clips(encode(shots, seconds, track), scenes, shots, starts, seconds)


def with_clips(out: Path, scenes: list[dict], shots: list[Path], starts: list[float], seconds: list[float]) -> Path:
    """화면 줄의 `![](x.mp4#t=a,b)` 클립(애니메이션 등)을 그 화면이 떠 있는 동안 얹는다. 녹음·외부 음성 공통.
    위치는 구운 화면 PNG에서 회색 자리(.clip, #D9D9D4)를 찾아 정한다 — 제목·출처 줄 수를 셈하지 않아도 된다."""
    import numpy as np
    from PIL import Image
    clips = []
    for (f, _), shot, t0, dur in zip([(f, s) for s in scenes for f in s["frames"]], shots, starts, seconds):
        for ln in f["slide"][1:]:
            m = re.match(r"!\[.*?\]\((.+?\.(?:webm|mp4|mov))(?:#t=([\d.]+),([\d.]+))?\)$", ln)
            if m:
                ys, xs = np.nonzero((np.asarray(Image.open(shot).convert("RGB")) == (0xD9, 0xD9, 0xD4)).all(axis=2))
                assert len(xs) > 100_000, f"{shot.name}: 클립 자리(회색 상자)를 찾지 못했다"
                x0, y0, x1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1
                clips.append((HERE / m[1], float(m[2] or 0), float(m[3] or 0), t0, dur, (x0, y0, x1 - x0)))
    return overlay_clips(out, clips) if clips else out


def overlay_clips(video: Path, clips: list[tuple]) -> Path:
    """(파일, 시작초, 끝초, 화면 시작, 화면 길이, y) 마다 소리 없는 클립을 본문 폭(888px)으로 화면 위에 얹는다. 짧으면 반복."""
    inputs, chain, prev = ["-i", str(video)], [], "0:v"
    for i, (src, a, b, t0, dur, (x, y, w)) in enumerate(clips, 1):
        seg = WORK / f"clip-{i}.mp4"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{a}", "-to", f"{b}" if b else f"{a + dur}", "-i", str(src),
                        "-an", "-vf", f"scale={w}:-2", "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p", str(seg)], check=True)
        inputs += ["-stream_loop", "-1", "-i", str(seg)]
        chain.append(f"[{i}:v]setpts=PTS+{t0}/TB[c{i}];[{prev}][c{i}]overlay={x}:{y}:enable='between(t,{t0},{t0 + dur})'[v{i}]"); prev = f"v{i}"
    tmp = video.with_suffix(".clips.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(chain), "-map", f"[{prev}]", "-map", "0:a",
                    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-c:a", "copy", "-movflags", "+faststart", "-shortest", str(tmp)], check=True)
    tmp.replace(video)
    return video


def demo() -> None:
    out, seconds = build()
    out.with_name(out.stem + "-nosfx.mp4").unlink(missing_ok=True)   # 새 영상이 나왔으니 sfx.py 가 옛 원본을 다시 쓰지 않게
    if seconds is None:   # --audio 모드: 길이 검증은 encode 의 -t 가 보장한다
        print(f"{out.name} · 외부 음성 · {out.stat().st_size / 1e6:.0f}MB"); return
    info = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration",
                           "-of", "default=nw=1:nk=1", str(out)], check=True, capture_output=True, text=True).stdout.split()
    width, height, total = int(info[1]), int(info[2]), float(info[-1])
    assert (width, height) == (W, H), f"해상도가 다르다: {width}x{height}"
    assert "audio" in info, "소리가 들어가지 않았다"
    assert abs(total - sum(seconds)) < 1, f"길이가 어긋난다: {total:.1f} vs {sum(seconds):.1f}"
    chars = sum(len(p) for s in parse(SCRIPT.read_text(encoding="utf-8"))[1] for f in s["frames"] for p in f["narration"])
    print(f"{out.name} · {width}x{height} · {total / 60:.1f}분 · 화면 {len(seconds)}개 · {out.stat().st_size / 1e6:.0f}MB · 대본 {chars:,}자 · 목소리 {VOICE}")


if __name__ == "__main__":
    demo()
