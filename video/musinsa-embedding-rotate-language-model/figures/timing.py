#!/usr/bin/env python3
"""녹음이 끝난 뒤, 모션 그래픽 화면의 나레이션에서 언급 시각을 whisper 로 잡아 <이름>-timing.json 을 쓴다.

    python3 timing.py && sh render.sh && (cd ../.. && python3 build.py musinsa-embedding-rotate-language-model)

(오픈 웨이트 입문 회차의 timing.py 에서 RULES 만 바꾼 것. 못 찾은 단어가 있으면 그 화면의 전사본을 함께 찍는다.)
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
    "shared": [("임베딩은어떤", "숫자여러"), ("예전무신사", "결정마다"), ("추천모델",), ("푸시모델", "푸쉬모델", "포시모델", "모델은클릭"), ("쿠폰모델",), ("모델수만큼", "다시배운"), ("한번만하자", "1번만하자", "이일을"), ("푸시도", "포시도", "나눠씁", "나눴습"), ("공간이좋아지면", "함께좋아")],
    "graph": [("카테고리가", "브랜드"), ("좋아요", "잇는선"), ("유저가상품을", "묶음"), ("그래프라고", "그래프"), ("점의종류", "12가지", "열두"), ("선의종류", "23가지"), ("선은약", "1억"), ("좌표하나는", "128개"), ("약점이하나", "약점"), ("행동이없는대상", "자리가없")],
    "transe": [("무엇으로나타", "관계를무엇", "정할것이", "정해야"), ("원래쓰던", "더하기로"), ("유저좌표에", "화살표를더하면"), ("가벼워서", "억단위"), ("약점은", "방향이없는"), ("함께구매", "함께구메"), ("셔츠에화살표", "셔츠의화살표", "셔츠에", "더해바지"), ("바지에같은", "바지의같은", "다시셔츠"), ("제자리로", "길이가0", "길이가영")],
    "rotate": [("고른모델이", "로테이트", "돌리기로"), ("관계마다", "각도가있"), ("함께구매를다시", "다시보죠", "다시보조"), ("셔츠를", "샤츠를", "바지가되고"), ("바지를", "다시셔츠"), ("관계하나로", "양쪽이"), ("클릭처럼", "방향이있는관계"), ("상품을반대로", "반대로돌리면"), ("길이는그대로", "돌려도길이")],
    "offline": [("트랜스이", "트렌스이", "컴플렉스", "세모델", "3모델"), ("같은데이터로", "같은문제"), ("가장좋은구성", "로테이트쪽"), ("하나는추천", "상위10개", "상위열개"), ("10개중", "열개중", "0.3"), ("27%", "27퍼센트", "이십칠"), ("다른하나는", "순서까지"), ("42%", "42퍼센트", "사십이"), ("클릭방향으로", "클릭방향", "회전이정말"), ("한쪽방향만", "한쪽")],
    "norm": [("관계정보는", "방향에만"), ("흔히쓰는", "내적"), ("자주등장", "인기상품일수록"), ("방향은덜", "더높은점수"), ("길이를모두", "1로맞추", "일로맞추")],
    "push": [("에이비테스트", "AB테스트", "A/B테스트", "무작위로"), ("개인화푸시", "개인화푸쉬", "절반씩"), ("클릭률이새임베딩", "클릭율이새임베딩", "새임베딩쪽에서", "15.1"), ("우연이라고", "우연"), ("기준점수도", "17%", "17퍼센트"), ("보낸수를", "같게맞추면"), ("과거클릭률", "과거클릭율", "다섯무리", "5무리"), ("거의반응하지", "평소푸시", "가장많이오른")],
    "gap": [("약점은그대로", "앞에서본약점", "행동이없는"), ("대표가검색어", "검색어는유저가"), ("충분히쌓인", "검색이충분히"), ("학습에들지", "들지못한", "3분의1"), ("노출은화면", "한번보인", "1번보인"), ("그가운데상당수", "처음등장한"), ("패션은", "새브랜드"), ("기다려서는", "따라잡지"), ("글자의뜻", "들여오기로"), ("길게보면", "엘엘엠", "LLM")],
    "plans": [("글자를좌표로", "언어모델이해"), ("그좌표는", "그좌표가", "다른공간"), ("첫번째방법은", "1번째방법은", "양쪽을다"), ("이미배운", "건드리지"), ("언어모델이낸", "변환층", "변한층"), ("교재는", "교제는", "클릭한상품의"), ("비용이적게", "적게듭"), ("두번째방법은", "2번째방법은", "그래프의점으로"), ("언어모델까지", "함께학습해"), ("비용은몇배", "표현력")],
    "banner": [("맨위에뜨는", "검색결과맨위"), ("기존방식은", "검색어사전을"), ("사전에있으면", "검색어가사전에"), ("사전에없으면", "후보가없어서"), ("글쓴이들은", "사전검색어", "자연어검색어라고"), ("실험기간에", "60%", "60퍼센트"), ("처음에본캐릭터", "캐릭터이름이바로"), ("새방식은", "따지지않아")],
    "flip": [("과거기록으로", "내보내기전에"), ("과거노출기록", "점수를매기고"), ("높은쪽", "40%", "40퍼센트"), ("남긴노출", "실제클릭률", "실제클릭율"), ("이방법으로는", "22%", "22퍼센트"), ("15%", "15퍼센트", "십오퍼센트"), ("재는법을바꾸자", "거꾸로"), ("검색어마다후보", "검색어마다", "다시줄"), ("앞의방법은", "서로다른검색어"), ("뒤의방법은", "한검색어안"), ("여기서정하지", "실제실험으로넘")],
    "online": [("실제실험은", "3주", "삼주"), ("두방법", "2방법", "무리는", "무작위로"), ("범위", "배너를고른노출", "40%"), ("클릭률은순서", "클릭율은순서", "순서를잘"), ("세방식이모두", "3방식이모두", "사전검색어부터"), ("여기서", "기존과같았"), ("9.1", "구점일"), ("인기배너보다", "자연어검색어에서는"), ("13%", "13퍼센트", "십삼"), ("22%", "22퍼센트", "이십이"), ("캐릭터나", "스포츠구단", "구단이름")],
    "choice": [("골랐습니다", "두번째방법을골", "2번째방법을골"), ("학습비용이", "몇배"), ("거래액", "늘어날"), ("뜻밖에도", "무거운쪽", "운영"), ("검색어좌표와", "서로다른작업"), ("시점이어긋나면", "어긋나면"), ("실험중에", "실제로이문제"), ("함께학습하니", "어긋날일이")],
    "caveats": [("한계를스스로", "네가지만", "4가지만"), ("첫째", "1째", "숫자가모두"), ("얼마에서", "나오지않"), ("둘째", "2째", "22%"), ("더공정하게", "9.1", "사전검색어의"), ("셋째", "3째", "푸시실험은"), ("15.1", "두효과", "2효과", "섞여"), ("넷째", "네째", "4째", "배너실험은"), ("고정된모델", "성적이아니"), ("덧붙이면", "어떤언어모델")],
    "summary": [("행동만으로", "쌓인것만"), ("관계를더하기", "더하기에서", "돌리기로"), ("언어모델을함께", "처음보는낱말"), ("숫자보다", "판단의순서"), ("여럿이", "함께쓰는것부터"), ("과거기록으로한", "재는법에따라"), ("이기기쉬운", "공정한비교"), ("비용을따질", "운영하다깨지는"), ("다음글에서", "팀은다음")],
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
