#!/usr/bin/env python3
"""녹음이 끝난 뒤, 모션 그래픽 화면의 나레이션에서 언급 시각을 whisper 로 잡아 <이름>-timing.json 을 쓴다.

    python3 timing.py && sh render.sh && (cd ../.. && python3 build.py openrouter-state-of-ai-2026)

(CellGemma 회차의 timing.py 에서 RULES 만 바꾼 것. 못 찾은 단어가 있으면 그 화면의 전사본을 함께 찍는다.)
"""
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.parent.name
sys.argv = ["build.py", SLUG] + [a for a in sys.argv[1:] if a.startswith(("--voice=", "--script="))]
import importlib.util  # noqa: E402
spec = importlib.util.spec_from_file_location("build", HERE.parent.parent / "build.py")
b = importlib.util.module_from_spec(spec); spec.loader.exec_module(b)

# 이름 → [(단어 후보…), …] 표시 시각 순서(Remotion 컴포지션의 useMarks 순서와 같다). 못 찾으면 앞 표시 + 2초.
# 후보는 whisper 전사본에서 고른다 — 숫자는 아라비아로 받아적힌다.
RULES = {
    "router": [("중개소",), ("키하나", "개발자는"), ("이름만",), ("여러회사",), ("기록돼", "기록입니다")],
    "agentic": [("가장중요한", "에이전틱키"), ("112번", "112"), ("80%", "80퍼센트"), ("8.5초",), ("분류입니다", "붙인분류")],
    "growth": [("5.4조",), ("250조",), ("전체보다", "1년전체"), ("25배", "3130조", "3,130조"), ("8주", "여덟주", "마지막")],
    "share": [("2월첫주", "2월첫"), ("19%", "19퍼센트"), ("79%",), ("21%",), ("5건중", "5건", "건수는")],
    "request": [("8만6천", "86,000", "8만6,000", "86000"), ("3천5백", "3,500", "3500"), ("24배", "스물네배"), ("99%",), ("59%",)],
    "ratio": [("값을이렇게", "3종류", "세종류"), ("1이라고", "일이라고", "캐시에서읽은"), ("8쯤", "여덟쯤", "새로읽은"), ("28쯤", "28", "출력토큰은"), ("8분의1", "8분의", "1/8")],
    "cachecalc": [("에이전트요청하나", "8만6천", "86,000"), ("70만7천", "707,000", "70만7,000", "70만"), ("91%",), ("16만3천", "163,000", "16만"), ("4.3배",)],
    "openclosed": [("31%",), ("78%",), ("4분의3", "3/4", "사분의삼"), ("6배", "여섯배"), ("새로늘어난", "싼토큰")],
    "frontier": [("4곳의", "네곳의", "지출만"), ("68%",), ("40대39", "40대", "39로"), ("절반아래", "오퍼스5.5", "오포스5.5"), ("52%",), ("19%",)],
    "split": [("37가지", "서른일곱"), ("29가지", "스물아홉"), ("18가지", "열여덟"), ("33%",), ("3.5%",), ("30배", "서른배")],
    "age": [("82%",), ("52%",), ("43%",), ("19%에서", "19%"), ("18%",)],
    "price": [("88센트", "88"), ("14센트", "14"), ("84%",), ("60센트", "60"), ("두번크게", "두번", "2번")],
    "shapley": [("요인별로", "섀플리", "세플리", "샤플리"), ("33포인트", "33"), ("28포인트", "28"), ("16포인트", "16"), ("3포인트뿐", "3포인트", "효과는"), ("쓰는쪽이", "쓰는방식")],
    "jevons": [("제번스", "제본스", "재번스", "역설이라는"), ("52배",), ("84%",), ("8.4배",), ("역설그대로", "한해전체")],
    "spread": [("50곳", "쉰곳", "여러회사가"), ("17배", "열일곱배"), ("평균",), ("싼곳이", "처리했다는")],
    "limit": [("지출한도",), ("95%",), ("2%였", "한도까지쓴"), ("차단기",), ("22%",), ("9%였", "1년전에는")],
}


def words_of(wav: Path):
    out = Path(tempfile.mkdtemp())
    subprocess.run(["/opt/homebrew/bin/whisper", str(wav), "--model", "small", "--language", "ko", "--word_timestamps", "True",
                    "--output_format", "json", "--output_dir", str(out), "--verbose", "False"], check=True, capture_output=True)
    d = json.loads(next(out.glob("*.json")).read_text())
    return [(w["word"].strip(), w["start"]) for seg in d["segments"] for w in seg.get("words", [])]


def frame_words(frame):
    """build.py 와 같은 순서로 조각내어 화면 시작 기준 단어 시각을 모은다."""
    t, words = 0.0, []
    for p, para in enumerate(frame["narration"]):
        parts = [x.strip() for x in para.split("‖") if x.strip()]
        for k, part in enumerate(parts):
            cs = b.chunks(part)
            for c, text in enumerate(cs):
                wav = b.voice(text, b.is_slow(frame))
                words += [(w, t + s) for w, s in words_of(wav)]
                with wave.open(str(wav)) as f:
                    t += f.getnframes() / f.getframerate()
                if c < len(cs) - 1:
                    t += b.GAP_CHUNK
            if k < len(parts) - 1 or para.rstrip().endswith("‖"):
                t += b.GAP_THINK
        if p < len(frame["narration"]) - 1:
            t += b.GAP_PARA
    return words, t


def first(words, keys, after):
    """after 이후, 단어 후보 중 하나가 처음 들리는 시각(띄어쓰기 무시)."""
    flat, starts = "", []
    for w, s in words:
        starts += [s] * len(w.replace(" ", "")); flat += w.replace(" ", "")
    for k in keys:
        i = flat.find(k.replace(" ", ""))
        while i >= 0 and starts[i] < after:
            i = flat.find(k.replace(" ", ""), i + 1)
        if i >= 0:
            return starts[i]
    return None


def main():
    meta, scenes = b.parse(b.SCRIPT.read_text(encoding="utf-8"))
    b.PAD_TO_CLIP = False
    for s in scenes:
        _, secs = b.scene_audio(s)
        for frame, dur in zip(s["frames"], secs):
            for name, rules in RULES.items():
                if not any(ln.strip().endswith(f"](figures/{name}.mp4)") for ln in frame["slide"]):
                    continue
                words, end = frame_words(frame)
                marks, last = [], 0.0
                for keys in rules:
                    t = first(words, keys, last)
                    if t is None:
                        print(f"   (못 찾음) {name} {keys[0]!r} — 전사: {''.join(w for w, _ in words)}")
                        t = last + 2.0
                    last = round(max(t - 0.3, last + 0.6 if marks else 0.3), 2)
                    marks.append(last)
                assert marks[-1] < dur, (name, marks, dur)
                (HERE / f"{name}-timing.json").write_text(json.dumps({"duration": round(dur, 2), "marks": marks}))
                print(f"{name}: 화면 {dur:.1f}초, 말 {end:.1f}초, 표시 {marks}")


if __name__ == "__main__":
    main()
