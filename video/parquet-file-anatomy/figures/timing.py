#!/usr/bin/env python3
"""녹음이 끝난 뒤, 모션 그래픽 화면의 나레이션에서 언급 시각을 whisper 로 잡아 <이름>-timing.json 을 쓴다.

    python3 timing.py && sh render.sh && (cd ../.. && python3 build.py parquet-file-anatomy)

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
    "rowcol": [("표모양", "파일형식"), ("델타", "아이스버그", "바닥에"), ("행을차례로", "견줘"), ("컬럼을차례로", "칼럼을차례로", "주문번호만"), ("모든줄", "버려야"), ("자리로바로", "바로가요"), ("압축도", "비슷한값")],
    "table": [("32건", "서른두건", "서른두", "아주작"), ("주문번호", "다섯개", "5개"), ("도시와등급", "둘로나뉘", "2로나뉘"), ("여섯개", "6개", "실제로저장"), ("4588", "4,588", "사천오백", "이표를쓴"), ("62%", "62퍼센트", "육십이"), ("워낙작아", "비율이긴"), ("빨리읽는형식", "가려내는")],
    "map": [("4바이트짜리", "네바이트", "맨앞에"), ("앞에16", "앞의16", "앞의열여섯", "행그룹2개", "행그룹두개"), ("뒤에16", "뒤의16", "뒤의열여섯"), ("페이지인덱스",), ("푸터가옵", "푸터는파일의", "목차"), ("마지막8바이트", "마지막여덟"), ("정리하면", "1700", "천칠백")],
    "tail": [("쓰는프로그램은", "훑으면서"), ("몇개인지", "다쓰고나서"), ("맨끝에써", "목차를맨끝"), ("끝부터읽", "읽는쪽은"), ("제일먼저", "마지막8바이트", "마지막여덟"), ("한번에가져", "푸터의길이"), ("계획을세", "건너뛸지"), ("도중에죽", "죽으면"), ("거부",)],
    "nest": [("가장큰단위", "행그룹이에요"), ("128메가", "128MB", "백이십팔"), ("통째로제", "한바이트도"), ("크게자르면",), ("컬럼청크가", "칼럼청크가", "컬럼마다", "칼럼마다"), ("2개만쓰는", "두개만쓰는", "그두청크", "그2청크"), ("페이지로나뉩", "다시페이지"), ("가장작은단위", "통째로풀어"), ("이파일에는", "열두개", "12개")],
    "dict": [("두종류", "2종류", "데이터페이지와"), ("네가지뿐", "4가지뿐", "지역컬럼", "지역칼럼"), ("한번씩만", "1번씩만"), ("번호만적", "몇번째값"), ("두비트", "2비트"), ("그대로적었", "주문번호와금액"), ("어느쪽이작은", "첫페이지를내보"), ("한번더쓰", "잠시뒤")],
    "steps": [("마지막8바이트를읽", "마지막여덟바이트를읽", "같은순서"), ("푸터를읽습", "후터를읽습"), ("컬럼청크만", "칼럼청크만", "필요한"), ("최솟값과최댓값으로", "최소값과최대값으로", "행그룹을거릅"), ("딕셔너리나", "블룸필터로", "한번더걸러"), ("페이지인덱스로", "페이지,인덱스로", "그다음페이지"), ("마지막에야", "마지막에남은", "압축을풉"), ("거친것에서", "고운것"), ("가장쉬운", "전체행수"), ("한바이트도", "1바이트도"), ("16과16", "열여섯과", "더하면")],
    "west": [("웨스트지역", "금액을더하는"), ("컬럼을고릅", "칼럼을고릅", "지역과금액만"), ("네개는열지", "4개는열지"), ("거를차례", "걸을차례", "그다음은행그룹"), ("최솟값이이스트", "최소값이이스트", "두행그룹모두", "2행그룹모두"), ("알파벳",), ("있을수도", "범위안에"), ("622", "육백이십이"), ("통계라고", "한곳에모여", "골고루")],
    "midwest": [("미드웨스트", "표에없는값"), ("사이에있", "알파벳순서로는"), ("이번에도거르지", "거르지못해"), ("딕셔너리를씁", "딕셔너리페이지두개", "딕셔너리페이지2개"), ("94바이트", "94", "구십사"), ("미드웨스트가없", "목록에"), ("있을수없", "해당하는행"), ("하나도열지", "답이나와"), ("크기를줄이려고", "건너뛰기에도")],
    "pindex": [("페이지인덱스가있", "그렇지않습"), ("하나는페이지마다", "페이지마다적어"), ("다른하나는", "페이지의위치"), ("위치는왜", "페이지경계"), ("3월13일", "삼월십삼일", "날짜가"), ("첫행그룹은통계", "통계로빠"), ("여섯개를더", "6개를더", "남은행그룹에서는"), ("520", "오백이십"), ("872", "팔백칠십이", "끄고")],
    "sort": [("섞여있어서", "아무것도거르지"), ("정렬하면어떻게", "쓰기전에"), ("정렬을켜고", "도구에서"), ("이스트에서노스", "East에서North", "그룹의범위"), ("노스에서웨스트", "North에서West", "둘째가", "2째가"), ("통째로빠", "첫행그룹이통째"), ("154", "백오십사", "622바이트에서"), ("행순서만", "파일내용은같"), ("치르는값", "는값도있", "흩어져"), ("188", "백팔십팔"), ("557", "오백오십칠"), ("날카로워진", "무뎌졌")],
    "bloom": [("블룸필터를씁", "이럴때"), ("비트묶음", "값을저장하지"), ("불을켭", "자리8개", "자리여덟"), ("27번을찾을", "같은계산으로"), ("하나라도꺼져", "확실히없"), ("전부켜져",), ("없는것을있다고", "그래서블룸"), ("1%", "1퍼센트", "일퍼센트", "비율은"), ("88바이트", "88", "팔십팔"), ("363", "삼백육십삼"), ("아무컬럼", "아무칼럼", "값의종류", "값어치")],
    "caveats": [("단순하게그린", "그대로옮긴"), ("첫째",), ("실제파일은", "데이터가대부분"), ("둘째", "2째"), ("실제로는바이트", "바이트로잘라"), ("셋째", "3째", "압축률"), ("넷째", "네째", "4째", "오늘말씀"), ("도구가바뀌면", "달라질수"), ("외울필요", "순서와방향")],
    "summary": [("덜읽는다", "정확히는"), ("끝에서시작", "파일의끝"), ("푸터를읽고", "후터를읽고"), ("컬럼을고르고", "칼럼을고르고"), ("행그룹을거르고",), ("페이지를거릅", "거친통계"), ("많지않습", "세가지예요", "3가지예요"), ("무엇으로정렬",), ("얼마나크게",), ("블룸필터를켤", "어느컬럼에", "어느칼럼에"), ("10분만", "십분만", "눌러보시면")],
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
