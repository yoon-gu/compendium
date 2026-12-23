#!/usr/bin/env python3
"""녹음이 끝난 뒤, 모션 그래픽 화면의 나레이션에서 언급 시각을 whisper 로 잡아 <이름>-timing.json 을 쓴다.

    python3 timing.py && sh render.sh && (cd ../.. && python3 build.py tsfm-irregular-time-series)

(Gemini Decision 2 회차의 timing.py 에서 RULES 만 바꾼 것. 못 찾은 단어가 있으면 그 화면의 전사본을 함께 찍는다.)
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
    "irregular": [("기온",), ("혈압은", "혈압"), ("서버기록", "서버"), ("뉴스",), ("불규칙시계열", "불규칙")],
    "tsfm": [("미리잔뜩", "온갖분야"), ("지난숫자", "차례로넣으면"), ("제로샷", "제로샤", "제로셧", "따로학습하지"), ("고정된모델", "고정된"), ("숫자의줄", "눈여겨"), ("몇분인지", "사이가"), ("들쭉날쭉한", "어떻게넣어야")],
    "grid": [("관측이네번", "관측이4번", "예를하나"), ("5분눈금", "오분눈금", "13칸"), ("9칸", "아홉칸", "빕니다"), ("직전값",), ("직선",), ("0을넣", "영을넣", "넣기도")],
    "grid-cost": [("첫째", "섞여"), ("둘째", "손해"), ("촘촘",), ("성기게", "성기", "성게"), ("셋째", "예측할양"), ("12칸", "열두칸", "한시간뒤"), ("고정된모델은", "고정된"), ("그래서무엇을", "좌우")],
    "event": [("관측하나", "칸의뜻"), ("관측이네번", "관측이4번", "네개", "4개"), ("지어낸값",), ("숫자를하나더", "칸마다"), ("아까예", "0,5", "45"), ("첫관측",)],
    "decode": [("다음칸",), ("값과간격이함께", "함께나와"), ("20분", "이십분"), ("10시20분", "열시이십분", "10시20"), ("격자방식은",), ("이방식은", "둘다")],
    "compare": [("시계눈금",), ("지어내", "채웁니다"), ("이벤트방식은", "이벤트방식"), ("칸을만들지",), ("시간정보",), ("이표현을", "점과정", "정과정"), ("기본재료", "빌려"), ("모델구조", "구조는")],
    "bench": [("타임아이엠엠", "타임IMM", "TimeIMM", "벤치마크"), ("네트워크",), ("85", "여든다섯", "9계열", "아홉계열"), ("모델은다섯", "모델은5", "크로노스"), ("과제는", "과제"), ("평균절대", "점수는"), ("단위가",)],
    "result-bars": [("같은모델",), ("토토",), ("크로노스",), ("다섯모델이모두", "5모델이모두", "모두내려"), ("계열로봐도", "8계열", "여덟계열"), ("유리한조건", "유리한"), ("그러고도", "졌습니다")],
    "vs-trained": [("네개", "4개", "다음상대"), ("가장좋은모델",), ("학습없이",), ("정답시각을알려", "정답시각"), ("시각오차",)],
    "easytpp": [("이지티피피", "이지TPP", "EasyTPP", "본무대"), ("숫자값이없", "숫자값"), ("쇼핑몰", "7가지", "일곱가지"), ("언제올지", "네곳", "4곳"), ("상대는",), ("무슨종류", "다섯곳", "5곳"), ("숫자를다루는", "숫자로바꿔"), ("논문도",)],
    "where": [("네트워크",), ("중환자",), ("이득이컸", "이득이"), ("주식",), ("차이가거의", "거의없"), ("조금지기", "지기까지"), ("이미관측과", "얻을것이")],
    "baselines": [("첫째", "비교상대"), ("베끼는", "직전값"), ("릿지", "리찌", "리지", "다른하나"), ("따로학습한",), ("방법보다도", "오차가컸"), ("맞수",), ("11에서", "십일에서", "15%"), ("좋은결과",)],
    "caveats": [("둘째",), ("시티에스엠", "CTSM", "따로예측"), ("그런데도",), ("0.5", "영점오", "떼어놓는"), ("지어낸눈금", "값예측의이득"), ("간격정보는다음", "쓸모가"), ("셋째",), ("통계로확인", "가운데두", "두곳", "2곳"), ("값하나를", "불확실성"), ("스스로",)],
    "summary": [("새모델이", "무엇을넣"), ("빈칸을메우던", "차례대로"), ("간격을붙", "값옆에"), ("다섯모델이모두", "5모델", "모두나아"), ("학습도",), ("드문드문", "넣어볼만"), ("코드몇줄", "드는건"), ("겹치는",), ("종류를맞혀", "종류")],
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
