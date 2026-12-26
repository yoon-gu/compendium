#!/usr/bin/env python3
"""녹음이 끝난 뒤, 모션 그래픽 화면의 나레이션에서 언급 시각을 whisper 로 잡아 <이름>-timing.json 을 쓴다.

    python3 timing.py && sh render.sh && (cd ../.. && python3 build.py getting-started-open-models)

(에이전트 코딩 피로 회차의 timing.py 에서 RULES 만 바꾼 것. 못 찾은 단어가 있으면 그 화면의 전사본을 함께 찍는다.)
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
    "layers": [("풀어보라", "그물건을"), ("맨앞에", "하니스가있"), ("맨뒤에",), ("그사이에", "추론"), ("하니스일뿐", "한이스일뿐", "클로드코드나"), ("모델일뿐", "오푸스", "오퍼스"), ("갈아끼울", "따로따로"), ("오픈소스대안", "대안이"), ("두가지입", "2가지입", "처음에정할")],
    "jobs": [("둘러싼", "하니스는모델을"), ("첫째", "루프를"), ("둘째", "2째", "도구를열어"), ("셋째", "3째", "맥락을관리"), ("가중치덩어리", "가정치덩어리", "모델은가"), ("글을받아서", "그게전부"), ("서버는그사이", "그사이에있"), ("요청을받아", "답을돌려"), ("기록하고감시", "이겹에서한다")],
    "swap": [("갈아끼운다는", "어떤모양"), ("같은모양의창구", "호환"), ("두줄만", "2줄만"), ("제가덧붙인", "화면의코드"), ("위쪽은",), ("주소가오픈라우터", "오픈라우터예요", "오픈라우터"), ("아래쪽은",), ("내컴퓨터로바뀌", "바뀌었죠"), ("나머지는똑같", "똑같습니다"), ("설정화면", "열쇠")],
    "weights": [("가중치를공개", "무슨뜻"), ("누구나내려받", "내려받을수있어요"), ("실행할수있는건아닙", "내려받을수있다고해서"), ("수십만달러", "장비가얼마나"), ("개인이살", "개인이삶", "아니죠"), ("두갈래", "2갈래"), ("큰모델은남의",), ("토큰값", "밖으로나가"), ("길고복잡",), ("작은모델은내장비",), ("데이터가나가지않는", "메모리큰"), ("짧고범위", "이쪽이에요")],
    "start": [("네단계", "4단계", "권하는시작"), ("오픈라우터계정", "계정을만듭"), ("중개서비스", "한창구로"), ("추론업체를고르는", "설정을봅"), ("10달러", "십달러", "20달러"), ("하니스를깝", "한이스를깝", "한이스를", "하니스를", "넷"), ("오픈코드로", "오픈코드"), ("옮겨가기쉬", "가장좋아서가"), ("구스라는", "구스", "코딩이아닌일"), ("기울어", "어울리지")],
    "models": [("가장빨리낡", "가장빨린", "이대목이"), ("12월기준", "십이월기준", "2026년"), ("키미케이", "키미K", "키미"), ("이쪽세계의", "이쪽세계", "오푸스라고", "오프스라고", "오퍼스라고", "라고불러요"), ("지엘엠", "GLM", "딥시크"), ("표본이", "자기하나뿐"), ("플래시모델을권", "날마다쓰는"), ("저렴한판", "저렴한", "주려만든", "줄여만든"), ("90%", "90퍼센트", "구십퍼센트"), ("지어낸",), ("아껴두라", "머리가필요")],
    "cost": [("쓴만큼내는", "돈이야기"), ("옳다고", "그말이"), ("고르기나름", "고르긴아름", "이라고답합", "얼마나비쌀"), ("하는일", "값이크게갈린"), ("먼저캐시", "캐시입니다"), ("같은앞부분", "요청마다"), ("캐시적중", "값을깎아"), ("할인이", "후하다"), ("토큰효율", "또하나는"), ("꽤다르", "하니스마다"), ("아껴쓰는법", "정말하고싶은"), ("정액구독이언젠가", "사라지거나")],
    "bench": [("크게믿지",), ("큰그림", "멀리서"), ("조금낮", "중국의최고급"), ("3%", "3퍼센트", "삼퍼센트"), ("그만읽으라", "뚜렷한답"), ("직접견줘", "같은일을시켜")],
    "local": [("기대부터낮추", "전도사"), ("한참못미", "큰모델에한참"), ("오래이어지는",), ("어느선아래", "어디에쓸까"), ("테이블14개", "테이블열네", "쿼리쓰기"), ("명령어하나", "명령화하나", "하나물어보기"), ("커밋여러", "요약하나로"), ("충분했다", "오래전부터"), ("하니스가더중요", "작은모델일수록"), ("좋은하니스에", "평범한모델"), ("엘엠스튜디오", "LM스튜디오", "스튜디오로"), ("호환창구", "그대로연결"), ("64에서128", "육십사에서", "맥메모리", "128기가"), ("양자화한판", "양자와한판", "양자화", "양자와", "메모리가모자라")],
    "rent": [("시간단위로빌리", "길이하나더"), ("개인정보나규정", "개인정보"), ("일괄작업", "한시간쯤", "1시간쯤"), ("꽤비쌉", "값은꽤"), ("몇분만에", "어렵지는"), ("밖에서쓰는방법", "집에좋은"), ("화면을공유",), ("추론서버만띄우", "집컴퓨터에"), ("원격으로조종", "하니스를원격"), ("둘째방식", "2째방식", "가장유연")],
    "leak": [("걱정하는분", "데이터유출"), ("걱정할자리", "추론에이피아이입니다", "추론API입니다"), ("들어오는요청을보고", "들어오는요청"), ("안전장치",), ("기록하기때문", "한일을기록"), ("판단하는일도", "위험해보이는"), ("나쁜건아니", "그자체로"), ("믿을만할까", "그러면오픈라우터"), ("중개인",), ("데이터센터",), ("증거가없",), ("민감한일", "결론은단호")],
    "tools": [("나쁜짓", "걱정이하나더"), ("혼자서는못",), ("코드를담지", "숫자덩어리"), ("파일형식", "가중치만담"), ("예외는드물", "옛형식"), ("실행은하니스", "실행은한이스", "실행은"), ("에이전트사고", "최근뉴스"), ("기본값을확인", "당부가하나"), ("구스의기본", "구스의"), ("오픈코드도", "느슨")],
    "caveats": [("네가지만", "4가지만", "가려읽을"), ("첫째", "측정값이없"), ("숫자가하나도", "얼마나갈리는지"), ("둘째", "2째", "금방낡"), ("고르는방식만", "이름은버리고"), ("셋째", "3째", "입장이뚜렷"), ("추정이섞여",), ("넷째", "네째", "4째", "권한경고"), ("문서를직접", "직접보셔야"), ("덧붙이면", "따로확인하지")],
    "summary": [("세겹으로풀어", "3겹으로풀어", "값어치"), ("돈은어디서", "도는어디서", "어디서나갈"), ("모델과하니스", "모델과한이스", "모델과"), ("데이터는어디서",), ("추론에이피아이입니다", "추론API입니다", "추론"), ("사고는어디서",), ("하니스입니다", "한이스입니다"), ("버리라고하지", "지금쓰는모델"), ("둘러보라", "고개를들고"), ("10달러쯤", "십달러쯤", "10달러"), ("그다음에정해", "옮겨갈지")],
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
