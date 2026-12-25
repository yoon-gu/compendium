#!/usr/bin/env python3
"""녹음이 끝난 뒤, 모션 그래픽 화면의 나레이션에서 언급 시각을 whisper 로 잡아 <이름>-timing.json 을 쓴다.

    python3 timing.py && sh render.sh && (cd ../.. && python3 build.py agentic-coding-more-draining)

(결정 모델 학습 회차의 timing.py 에서 RULES 만 바꾼 것. 못 찾은 단어가 있으면 그 화면의 전사본을 함께 찍는다.)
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
    "roles": [("일의양", "방식이달라"), ("손코딩에서는", "직접고치고"), ("에이전트코딩에서는", "적어주고"), ("작고예측", "돌아오는결과"), ("맞을지", "빗나갈지"), ("문제하나", "주의는어떨"), ("여러작업",), ("쥐고", "통제예요", "마지막은"), ("넘겨주고", "책임만"), ("관리자",)],
    "chem": [("도파미", "도파민", "먼저"), ("노르에피네프린", "노르에피", "각성"), ("코르티솔", "코르티졸", "스트레스"), ("선을", "잘알려"), ("직접측정", "연구는없")],
    "flow": [("한줄고칩", "한줄", "올려놓고"), ("컴파일합", "컴파일"), ("테스트가통과", "통과"), ("바로바로", "작고예측"), ("주의가좁아", "잦아"), ("가설하나", "조용해"), ("몸에익은", "몸에이근", "원래")],
    "supervise": [("명세를쓰고", "명세"), ("기다려", "기다"), ("검사합니다", "쓰지않은코드"), ("정해요", "받아들일지"), ("처음부터끝까지", "평가"), ("손을떠", "통제하는"), ("책임은그대로", "결과의책임"), ("208편", "이백여덟", "스트레스연구"), ("통제할수없는", "남의평가"), ("책상앞", "실험실과제")],
    "hidden": [("쓰지않고이해", "하나는"), ("한줄씩쌓은", "잇기는"), ("남의머릿속", "되짚"), ("숨돌릴", "다른하나"), ("뻔한코드", "찾아다니"), ("그시간을없", "빈틈없이"), ("늘맞는다고", "깨질때"), ("기계적인", "옮기기")],
    "slot": [("지시를보내면", "무엇이돌아"), ("정답이올", "정답"), ("아깝게빛나간", "아깝게빗나간", "빗나간"), ("망가뜨린", "멀쩡하던"), ("미리알수없", "어느쪽"), ("슬럽머신", "슬롯머신", "닮았다고"), ("또렷하게", "순전한운"), ("도박연구", "보상회로"), ("90%", "구십퍼센트", "90퍼센트"), ("한번만더", "또보냅"), ("바닥낸다", "바닥", "흔한말")],
    "metr": [("미터라는", "비영리", "숙련된"), ("24%", "24퍼센트", "이십사"), ("19%", "19퍼센트", "십구"), ("20%", "20퍼센트", "끝난뒤"), ("느려졌는데",), ("낙관",), ("자판", "수고가"), ("실험하나", "일반화")],
    "switch": [("동시에하지", "두가지를", "2가지를"), ("오갈때마다", "자리를잡"), ("끝내지못한", "따라옵"), ("주의잔여물", "잔여물", "르로이"), ("여럿동시에", "곱절"), ("제일정대로", "알림이"), ("고르지않은", "끼어들기")],
    "arousal": [("둘째물질", "2째물질", "노르에피"), ("뒤집힌", "유자", "U자"), ("적당히깨어", "날카로워"), ("넘어서면", "해쳐"), ("한가지일에", "근처에머"), ("불확실한", "깨진빌드"), ("봉우리를넘어갑", "넘어갑니다"), ("과하게깨어", "들떠있고")],
    "sleep": [("퇴근뒤", "곱씹"), ("내가없어도", "밤늦게"), ("지속주의", "지켜보는힘"), ("복잡한추론", "추론은"), ("여섯시간", "6시간"), ("구멍은", "계속쌓"), ("경계심", "가장필요한"), ("글쓴이의추측", "추측"), ("속설", "포도당"), ("5%", "오퍼센트", "5퍼센트"), ("열량", "스트레스로치")],
    "review": [("코드리뷰는", "마지막원인"), ("크게내려", "만드는값"), ("검증하는값",), ("병목",), ("내가쓰지않", "코드도지시도"), ("승인의책임", "책임은내가"), ("남의일정",), ("경계과제", "경계과재"), ("덜의심", "그럴듯해"), ("파로스", "1255", "1,255"), ("98%", "98퍼센트", "구십팔"), ("91%", "91퍼센트", "구십일"), ("관찰자료", "원인인지")],
    "habits1": [("첫째",), ("작업하나에", "뒤에서도는"), ("둘째", "몰아서봅"), ("완료알림", "묶어서"), ("셋째", "3째", "지시횟수"), ("두세번", "2,3번", "23번", "멈추고"), ("넷째", "네째", "4째", "열린작업"), ("어디까지", "짧게적"), ("저녁에는", "시각을")],
    "habits2": [("다섯째", "5째", "동료리뷰"), ("하루한두번", "한두번", "알림마다"), ("작게유지", "팀에서는"), ("여섯째", "6째", "기계가하는"), ("타입검사", "린터"), ("자동으로지켜", "쓸곳이"), ("일곱째", "7째", "작업범위"), ("제약과", "통과기준"), ("작업이작으면", "끝없이")],
    "caveats": [("첫째",), ("참가자도", "측정도"), ("둘째", "다른상황"), ("도박하는", "피험자", "사무직"), ("비유에", "비유"), ("셋째", "3째", "숫자의무게"), ("무작위실험", "미터의"), ("파로스의", "관찰보고서"), ("넷째", "네째", "4째", "시험을거치"), ("그래도", "말이됩")],
    "summary": [("일의종류", "줄이지않"), ("치는일이", "판단하는일"), ("빨리달", "빨리닳", "치는것보다"), ("감독자리",), ("아깝게빛나간", "아깝게빗나간", "붙들"), ("고르지않은", "끼어들기"), ("모자란자원", "타이핑속도"), ("점검하는목록", "증명된이론"), ("몇개까지", "먼저물어")],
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
