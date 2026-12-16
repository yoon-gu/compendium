#!/usr/bin/env python3
"""녹음이 끝난 뒤, 모션 그래픽 화면의 나레이션에서 언급 시각을 whisper 로 잡아 <이름>-timing.json 을 쓴다.

    python3 timing.py && sh render.sh && (cd ../.. && python3 build.py tabdiff-mixed-type-diffusion)

(Context Mode 회차의 timing.py 에서 RULES 만 바꾼 것. 못 찾은 단어가 있으면 그 화면의 전사본을 함께 찍는다.)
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
    "synth-why": [("합성데이터", "합성"), ("통계적", "성질이"), ("한명도", "1명도", "실제사람"), ("쓸모는", "개인정보보호"), ("늘리는", "모자랄"), ("빈칸", "채우는")],
    "table-hard": [("픽셀",), ("토큰", "토크니", "문장은"), ("섞여",), ("소득은", "늘어지고"), ("제각각", "두가지", "2가지")],
    "diffusion": [("마흔둘", "42", "나이40", "나이"), ("마흔셋", "43"), ("쉰하나", "51"), ("알수없는", "원래값"), ("반대를", "반대"), ("순수한", "다배우고")],
    "masking": [("더할수는", "0.3", "영점삼"), ("가려요", "마스크라는", "마스크"), ("전부마스크", "끝에는"), ("맞히는", "맞추는", "마치는", "무엇이있었"), ("마스킹확산", "마스킹")],
    "schedule": [("0에서", "영에서", "시간을"), ("곡선으로", "곡선"), ("노이즈스케줄", "스케줄이라고"), ("숫자열에서는", "잡음의세"), ("남을확률", "알파"), ("똑같이",)],
    "prior": [("두갈래", "2갈래"), ("탭신", "탭씬", "TabSyn", "탭싱"), ("인코더",), ("다른하나", "DDPM", "디디피엠"), ("스텝", "스탭", "step", "이산"), ("똑같이놓", "같은속도")],
    "joint": [("세가지", "3가지", "한일은"), ("함께태", "첫째"), ("시계는",), ("연속",), ("트랜스포머",), ("인코더를",)],
    "per-column": [("다르게", "열마다망가지는"), ("스스로",), ("숫자하나를", "로라고", "부르는값"), ("크면", "늦게까지"), ("작으면", "일찍부터"), ("출발점", "도착점")],
    "sigma-calc": [("가장약한",), ("절반일때", "절반"), ("40", "사십", "직선"), ("10.9", "십점구"), ("2.5", "이점오"), ("16배", "열여섯")],
    "mask-calc": [("케이라고", "K라고", "숫자하나"), ("1빼기", "일빼기", "제곱"), ("절반이남",), ("8중", "여덟중", "일곱"), ("10중", "열중", "셋만"), ("버티고",)],
    "why-helps": [("두가지", "2가지"), ("힘은", "힘을", "학습할때"), ("만들때",), ("먼저돌아", "늦게망가진"), ("순서가",), ("직업이",)],
    "code-diff": [("상수",), ("따로생겨", "하나씩"), ("범주쪽도", "가려질확률"), ("같은손실", "손실로"), ("열수만큼", "더한숫자"), ("15개", "열다섯")],
    "sampler": [("약한데", "약한대", "마스킹확산에는"), ("그대로갑니다", "끝까지"), ("번집니다", "얽혀"), ("물러",), ("다시가려", "다시더하고"), ("되살립니다", "거기서부터"), ("확률적",)],
    "cfg": [("조건으로", "나머지열을"), ("두번", "2번"), ("아무것도",), ("밀어",), ("분류기", "이름은", "유도"), ("오메가",)],
    "metrics": [("7개", "일곱개"), ("8모델", "여덟모델", "비교상대"), ("셰이프는", "쉐이프는", "열하나만"), ("트렌드는", "열두개를", "열2개를"), ("낮을수록",)],
    "results": [("평균입니다", "평균"), ("16.93", "십육점"), ("1.35",), ("1.17",), ("11.95",), ("2.33",), ("1.8",), ("견주면", "13.3"), ("무너졌", "유난히")],
    "mle": [("가짜표로",), ("XG", "엑스지", "부스트"), ("진짜데이터로", "시험을봅니다"), ("6.78",), ("5.76",), ("단서",)],
    "dcr": [("반으로",), ("숨겨",), ("어느쪽에",), ("반반", "50%가"), ("50.1",), ("80%", "80")],
    "ablation": [("하나씩꺼", "하나씩"), ("2.29",), ("2.33", "탭신의"), ("1.93",), ("1.92",), ("1.8",), ("열별", "10별", "따로쟀", "따로잤")],
    "cost": [("94분", "94"), ("85분", "85"), ("15.2",), ("8.8",), ("덜흔들린다", "흔들"), ("2.73",), ("1.47",)],
    "steps": [("오십스텝", "50스텝", "50스탭", "기본인데"), ("이십오", "25스텝", "25스탭", "25"), ("열스텝", "열스탭", "10스텝", "10스탭"), ("12.5", "다섯스텝이면", "5스텝이면", "5스탭이면"), ("34", "삼십사")],
    "caveats": [("첫째",), ("가장잘나온", "본문표"), ("둘째",), ("10만", "십만"), ("셋째",), ("8개", "여덟개")],
    "summary": [("다같지않",), ("망가지는속도도", "같을이유"), ("열마다따로", "그속도를"), ("샘플러를", "실수를고칠"), ("열수만큼", "더한숫자"), ("22.6", "이십이점")],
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
