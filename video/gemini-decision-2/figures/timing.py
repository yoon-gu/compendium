#!/usr/bin/env python3
"""녹음이 끝난 뒤, 모션 그래픽 화면의 나레이션에서 언급 시각을 whisper 로 잡아 <이름>-timing.json 을 쓴다.

    python3 timing.py && sh render.sh && (cd ../.. && python3 build.py gemini-decision-2)

(TabDiff 회차의 timing.py 에서 RULES 만 바꾼 것. 못 찾은 단어가 있으면 그 화면의 전사본을 함께 찍는다.)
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
    "branch": [("스팸함", "스팸"), ("결제팀", "결제"), ("버튼을", "화면을조작"), ("정해진보기", "하나를고"), ("세가지", "3가지", "번거로운"), ("둘째", "다시해석"), ("셋째", "확신하고")],
    "model": [("입력하나", "입력"), ("한번읽고", "한번"), ("확률을숫자", "확률을"), ("출력토큰", "출력"), ("타입세이프", "TypeSafe", "제브", "재브", "재부"), ("두달전", "2달전"), ("지난달",), ("두번째", "2번째")],
    "qtypes": [("예아니요", "예아니오", "하나는"), ("0.99", "확률하나"), ("객관식",), ("보기는", "결제"), ("다더하면", "100%"), ("척도입니다", "척도"), ("겉모습", "낮은수준"), ("한점", "척도위")],
    "score-calc": [("수준마다", "점수가붙"), ("99%", "구십구"), ("1%", "나머지"), ("2.99", "이점구구"), ("헷갈릴", "1점과2점", "일점과이점"), ("0점과3점", "영점과삼점", "3점에반반"), ("구글은", "수준별")],
    "gate": [("무엇을할지", "답은"), ("확신점수", "자동으로"), ("컨피던스", "컴피던스", "confidence", "콘피던스", "확신점수를"), ("기준선",), ("0.7", "넘으면"), ("못넘으면", "사람에게"), ("보정",), ("0.8", "열번중", "10번중")],
    "code-diff": [("위는", "글쓰는모델"), ("깨지면", "오류"), ("확신했는지", "모릅니다"), ("아래는", "결정모델"), ("풀어야할", "글이없"), ("불량품일확률", "불량일확률", "0.9"), ("아니면사람", "사람에게보")],
    "headline": [("아티피셜", "애널리시스", "Artificial"), ("79",), ("13",), ("120", "밀리초"), ("값은앞세대", "10센트", "백만토큰"), ("무료",)],
    "five-uses": [("긴문서", "하나긴"), ("이미지와영상",), ("지식이",), ("어디로보낼지", "라우팅"), ("순위매기기", "순위")],
    "bench": [("79",), ("리퀴드", "76"), ("퍼플렉시티", "디사이더", "70점"), ("타입세이프", "제브", "재브"), ("앞세대",), ("가장크게", "이미지를읽는"), ("둘째로", "61.8"), ("9점", "구점", "차이납니다")],
    "bench-lose": [("좋고나쁨", "85.5"), ("도구선택과목", "도구선택"), ("쇼핑검색", "쇼핑"), ("차이는",), ("다만",)],
    "video-demo": [("영상파일", "코드예시"), ("불이",), ("광고",), ("격렬", "경렬", "얼마나"), ("한번읽고", "세답"), ("피디에프", "PDF", "계약서"), ("97", "아흔일곱", "서명된"), ("빠진것", "3건", "세건")],
    "users": [("유튜브", "YouTube"), ("쇼핑",), ("열가지", "10가지"), ("질문하나", "구매자"), ("통화녹음", "통화"), ("음성을",), ("300억", "삼백억")],
    "pricing": [("한번만",), ("하나더하면", "더하면"), ("2000토큰", "2천토큰", "이천토큰", "문의가있다"), ("30토큰", "쉰개", "50개"), ("3500", "3,500", "삼천오백"), ("1원", "일원"), ("100만번", "백만번", "350"), ("따로물으면", "질문마다따로"), ("제약",)],
    "migration": [("먼저확률", "범위"), ("0.01", "앞세대는"), ("이번세대는", "0에서1"), ("척도질문의", "재는법"), ("똑같이", "50%"), ("모여있", "이웃한"), ("마지막으로", "흔들릴"), ("threshold", "스레시홀드", "쓰레시홀드", "스레쉬", "쓰레쉬", "다시잡")],
    "caveats": [("첫째", "성적표는구글"), ("다른곳에서",), ("둘째", "공동"), ("76", "칠십육", "2등은"), ("셋째", "영상과목"), ("넷째", "경고"), ("유리한",), ("돈이나가는", "두번째검사")],
    "summary": [("글을쓰지않는",), ("글과그림", "그림과소리"), ("예아니요", "예아니오", "객관식"), ("79",), ("0.15", "영점일오"), ("10센트", "백만토큰", "100만토큰"), ("흐름",), ("입력을믿지", "경고")],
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
