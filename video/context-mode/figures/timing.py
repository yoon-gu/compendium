#!/usr/bin/env python3
"""녹음이 끝난 뒤, 모션 그래픽 화면의 나레이션에서 언급 시각을 whisper 로 잡아 <이름>-timing.json 을 쓴다.

    python3 timing.py && sh render.sh && (cd ../.. && python3 build.py context-mode)

(OpenRouter 회차의 timing.py 에서 RULES 만 바꾼 것. 못 찾은 단어가 있으면 그 화면의 전사본을 함께 찍는다.)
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
    "window-fill": [("정해져있습니다", "정해져"), ("파일을읽고", "코딩에이전트"), ("웹페이지를",), ("도구호출", "돌려준결과"), ("봐야하니까", "다음말을")],
    "codemode-recap": [("깃허브이슈", "100개를"), ("왕복하고", "100번넘게", "볼때마다"), ("쌓여", "고스란히"), ("스크립트를", "한번보내"), ("거치지", "중간결과")],
    "photos-compare": [("5,000건", "5000건", "메타데이터"), ("100만바이트", "백만바이트", "응답전체"), ("26만", "토큰으로치면"), ("393", "코드모드로하면"), ("99.96", "절감입니다")],
    "two-gaps": [("구멍이둘", "둘남습니다"), ("마음먹어야",), ("45", "통째로읽고", "킬로바이트"), ("하나더", "버립니다"), ("사라집니다",)],
    "hook-intercept": [("훅입니다", "끼어드는"), ("차단목록",), ("웹가조우기", "웹가져오기", "다음이웹"), ("더블유겟", "컬과", "wget"), ("빌드명령", "네트워크호출"), ("덤프", "16,384", "통파일")],
    "hook-reply": [("길을잃습니다", "막기만하면"), ("적어줍니다", "거부"), ("막지않아요", "줄범위"), ("하니스", "파이라는", "Pi라는"), ("11종", "열한종", "얹힙니다")],
    "index-chunks": [("포스트툴유즈", "먼저실행"), ("4,096", "4096", "넘으면"), ("조각하나", "가장잘맞는"), ("쪼갭니다", "아무데서나"), ("단어용", "테이블두개"), ("부분문자열", "함수이름")],
    "rrf": [("두단계",), ("BM25", "비엠25", "비엠이십오", "VM25"), ("흔한지", "몇번나왔는지"), ("더할수없어요", "체계가"), ("RRF", "알알에프", "역수를")],
    "rrf-calc": [("60더하기", "일나누기", "1나누기"), ("0.0164", "61"), ("0.0161", "10위"), ("독식", "관례로"), ("올라옵니다", "등수만")],
    "compaction": [("잊어요", "압축합니다"), ("2,048", "2048", "상태블록"), ("포인터", "몇번줄"), ("리줌으로", "압축뒤에"), ("서치로", "키워드로")],
    "nine-tools": [("9개입니다", "아홉개", "9개"), ("익스큐트가", "샌드박스에서"), ("배치는", "한번에해요"), ("인덱스가", "서치가"), ("리줌이", "넘깁니다"), ("살림살이", "나머지넷")],
    "savings-bars": [("중앙값입니다", "11월1일"), ("36", "서른여섯"), ("99.4", "헤드라인"), ("99.5", "19행", "열아홉"), ("99.8", "훅우회")],
    "real-tasks": [("4가지", "네가지", "먼저링트", "먼저린트"), ("577", "바이옴"), ("268", "깃로그"), ("429", "비테스트"), ("439", "265")],
    "long-session": [("각본세션",), ("40개", "마흔개", "압축한번"), ("442", "44만"), ("2,019", "2019", "되돌린블록"), ("505", "11만토큰"), ("밀리초", "7.5")],
    "sandbox-myth": [("리드미", "README"), ("내계정으로",), ("환경변수",), ("머문다는", "갇힌다는"), ("권한승인", "켜두어야")],
    "plugin-gateway": [("물건이둘", "헷갈리기"), ("내컴퓨터에서",), ("무료고", "영구"), ("게이트웨이는", "호스팅서버"), ("모든요청", "회상")],
    "summary": [("코드를보내라", "정리합니다"), ("강제합니다", "훅으로"), ("디스크의", "디스크에", "버린원본"), ("협조하기를", "기다리지")],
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
