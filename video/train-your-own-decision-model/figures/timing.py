#!/usr/bin/env python3
"""녹음이 끝난 뒤, 모션 그래픽 화면의 나레이션에서 언급 시각을 whisper 로 잡아 <이름>-timing.json 을 쓴다.

    python3 timing.py && sh render.sh && (cd ../.. && python3 build.py train-your-own-decision-model)

(불규칙 시계열 회차의 timing.py 에서 RULES 만 바꾼 것. 못 찾은 단어가 있으면 그 화면의 전사본을 함께 찍는다.)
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
    "recap": [("글로답", "물으면"), ("짐이", "프로그램이면"), ("결과가무엇", "맞을확률"), ("입력하나", "그것만"), ("한글자도",), ("질문은세가지", "질문은3가지", "세가지", "3가지"), ("TypeSafe", "타입세이프", "형식을처음"), ("지난회차", "제미나이")],
    "trend": [("오픈라우터라는", "오픈라우터", "오픈라우"), ("13주", "십삼주"), ("21%", "21퍼센트", "이십일"), ("석달", "세달", "다섯건", "5건"), ("분류기가", "분류기"), ("스팸",)],
    "small": [("넓은분야", "크게만드는"), ("한자리", "같은종류"), ("게시글", "검수", "보안"), ("가장빠르고", "가장정확"), ("린든원", "린든", "이름은"), ("하루학습", "하루")],
    "two-answers": [("우버를만들", "개를위한"), ("에이", "A", "보기는세개", "보기는3개"), ("비,만든다", "비만든다", "B,만든다", "B만든다", "운전하지않는"), ("C만들지", "씨만들지", "만들지않는다"), ("젠마에게", "젬마에게", "물으면"), ("170", "171", "토크니", "들었어요"), ("린든원은", "숫자만"), ("출력토크", "출력토큰", "연계", "0개", "영개")],
    "phases": [("두단계", "2단계"), ("첫단계", "읽기입니다"), ("한꺼번에", "나란히"), ("파악한", "프리필"), ("둘째단계", "쓰기입니다"), ("둘째를넣어", "하나씩"), ("디코드", "디코더"), ("건너뜁", "통째로"), ("쓰이지않", "하나나오긴")],
    "renorm": [("모든토큰", "점수를매"), ("26만", "이십육만"), ("그럴듯한",), ("보기세개의확률", "보기3개의확률", "필요한건"), ("대문자",), ("없는척", "말고는"), ("다시나눠", "다시나누"), ("11.5", "십일점오", "그결과"), ("몸에배", "학습을더")],
    "confidence": [("확신점수", "숫자가하나더"), ("흩어져있는지", "맞춰보니"), ("다몰리면", "몰리면"), ("똑같이",), ("이번에는",), ("무엇을할지", "답은무엇"), ("밝힌정의", "제가맞춰본")],
    "lineage": [("젠마를직접", "젬마를직접", "고치지않"), ("노라인", "펠라", "공개모델이"), ("제브보다", "손대기전"), ("학습을더", "공개된데이터"), ("150만", "백오십만"), ("101시간", "백한시간", "학습장비"), ("조금나아진", "소폭")],
    "bench": [("직접잰", "성적표를"), ("71.3", "칠십일점삼", "종합지수"), ("60.5", "육십점오"), ("47.3", "사십칠점삼", "루나"), ("믿을만한지", "믿을만"), ("0.03", "영점영삼"), ("0.067", "영점영육칠"), ("53", "오십삼", "속도도"), ("165", "백육십오"), ("2센트", "이센트", "값은"), ("5분의1", "오분의일", "10센트")],
    "head": [("본론", "두루쓰는"), ("얼려둡니다", "얼려"), ("건드리지",), ("작은층", "덧붙"), ("이헤드만", "학습은이"), ("원래답을", "그대로봅"), ("얼마나고칠", "고칠지"), ("최종답", "더한값")],
    "data": [("300억", "삼백억", "바꿀수있는"), ("몇백개", "몇100개", "예시몇"), ("통째로", "외워"), ("과적합", "과정합"), ("헤드는작", "배울숫자"), ("500개", "오백개", "정답이달린"), ("수천개", "수1000개", "훨씬좋"), ("학습설비", "설비")],
    "grad-steps": [("틈을", "그레디입니다", "그래드입니다", "도구가"), ("데이터만준비", "쓰는사람은"), ("입력과", "입력"), ("질문과",), ("정답입니다", "정답"), ("데이터를올", "올립니다"), ("학습을겁", "학습을"), ("배포합니다", "배포"), ("부릅니다", "부릅"), ("공식문서", "예제는"), ("15%", "십오퍼센트", "15퍼센트"), ("비용상한", "1달러", "일달러")],
    "caveats": [("첫째", "하루학습"), ("출발점인", "노라인"), ("가볍게",), ("둘째",), ("시험세개", "시험3개", "연습문제"), ("영어가아닌",), ("셋째",), ("같은기계",), ("8500", "8,500", "팔천오백", "뒤집")],
    "caveats2": [("네째", "넷째", "가장중요"), ("숫자가없", "그숫자"), ("놀랄만큼", "말뿐"), ("500개라는", "오백개라는", "어림값"), ("1주일", "일주일"), ("5.린든", "다섯째", "린든원의한계"), ("글만", "그림이나"), ("영어로만",), ("예쪽으로", "버릇")],
    "summary": [("읽기단계만", "정리합니다"), ("얼려두고", "작은헤드"), ("500개이상", "오백개이상", "수천개가"), ("타입세이프",), ("빌려쓰는",), ("고쳐쓰라", "내데이터로"), ("분류기는",), ("출발점",), ("정말되는지", "500개로", "오백개로")],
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
