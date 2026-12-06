#!/usr/bin/env python3
"""녹음이 끝난 뒤, 모션 그래픽 화면의 나레이션에서 언급 시각을 whisper 로 잡아 <이름>-timing.json 을 쓴다.

    python3 timing.py --voice=진우 && sh render.sh && (cd ../.. && python3 build.py toss-targeting-model-automation --voice=진우)

화면 길이는 build.py 의 scene_audio 계산, 단어 시각은 조각 wav 마다 whisper(small, ko). 표시 규칙은 RULES.
(토스 멀티태스크 회차의 timing.py 를 이 회차의 Remotion 열여섯 편에 맞게 바꾼 것)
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

# 이름 → [(단어 후보…), …] 표시 시각 순서. 못 찾으면 앞 표시 + 2초.
# 후보는 whisper 전사본에서 고른다 — 숫자는 아라비아로, 셀젬마는 셀젯마/셀잔마/셀잼마로, 토큰은 토크로 받아적힌다.
RULES = {
    "vocab-sum": [("어휘", "262,14"), ("새로만든토큰", "새로 만든"), ("예비로", "비워 둔 자리"), ("다합치면", "다 합치면"), ("통째로", "토큰하나")],
    "vocab-why": [("보통토크나이저", "보통 토크나이저"), ("SLC", "같은실제유전자"), ("6조각", "여섯조각"), ("엔셈블", "13조각"), ("정체성이", "흩어지고")],
    "base-kinds": [("실제글자조각", "255,563"), ("제어토크", "3,344"), ("꺽쇄", "꺾쇠", "2,980"), ("바이트폴백", "256개"), ("특수토크", "23개는"), ("글자가아닌칸만", "6,603")],
    "base-special": [("넷뿐입니다", "실제로쓰는"), ("문서시작", "비오에스"), ("차례하나를", "턴토큰"), ("생성을멈추는", "이오에스"), ("싱크토큰", "씽크토큰"), ("대화형모델")],
    "genes-family": [("고르게퍼져",), ("징크핑거", "전사인자"), ("후각수용체",), ("막수송체",), ("1309", "1,309", "셋만"), ("그다음이",), ("기능을아직",)],
    "genes-shape": [("생긴모양도",), ("숫자가섞인",), ("글자만으로",), ("하이픈", "547"), ("가장긴", "23글자", "스물세글자"), ("영어단어와", "160")],
    "pretrain": [("셀투센텐스", "셀투", "계열이쓰는"), ("발현량이", "큰순서로"), ("숫자는버립니다", "순서만남겨"), ("시퀀싱", "같은문장이"), ("사전학습은",)],
    "finetune-target": [("한문장으로",), ("학습목표를바꿨",), ("처치후전체", "백터를맞추", "벡터를맞히"), ("손실의대부분",), ("만들게되지", "만들게두지"), ("거기서벗어난",), ("파인튜닝에쓴",)],
    "finetune-delta": [("실제로얼마나",), ("타호",), ("절대값이", "절댓값이"), ("가장많이내려가는",), ("약관은상관", "약과는상관")],
    "prompt-parts": [("는4조각", "네조각입니다", "프롬프트는네"), ("첫째는지시문",), ("둘째는", "스마일스"), ("셋째는", "상위1,000", "상위천개"), ("넷째는",)],
    "prompt-cost": [("얼마나긴지",), ("토큰2개", "토큰두개"), ("목록2천개", "목록이천개"), ("문맥창",), ("칸을따로내준", "칸을따로")],
    "output-text": [("뱉터를내놓지", "벡터를내놓지", "내놓지않아요"), ("부후만", "부호만"), ("이런식으로요",), ("크기를적는자리",), ("순서가곧크기",)],
    "output-decoder": [("실제숫자는누가",), ("엠엘피", "MLP"), ("파라미터가", "2,699"), ("피처는", "13개입니다"), ("유전자이름이없",), ("1100칸", "1,100", "19,720칸중")],
    "pairing": [("둘다필요합니다",), ("터뜨려",), ("두단계로우회",), ("최적수송", "50차원", "오십차원"), ("무작위짝짓기",)],
    # 레인 배치는 Story.tsx LANE_MARK = [0, 4, 1, 2] 참조 — 나레이션 순서 그대로다.
    "scores": [("48.9",), ("32.7", "평균이동기준선이"), ("30.8", "가장잘한공개모델"), ("하나도없습니다",), ("43%", "요약통계기준선"), ("32개설정을전부",)],
    # 행 배치는 Story.tsx ca 매핑 참조 — 0.453 을 먼저 부른다.
    "breadth": [("셋으로갈랐", "줄이는방법을"), ("0.453", "5%만써도"), ("20배늘려도", "0.489"), ("0.416", "통째로빼면"), ("유전섭동에서",), ("조건단관측", "조건당관측", "가지수를늘리")],
    "screen": [("3개를골라서", "가상스크린을"), ("하나씩끄는",), ("100만개", "넘게나왔"), ("6단계로걸렀", "여섯단계로"), ("상의10개", "상위10개", "5개를골라")],
    "mapping": [("출발전부터", "출발점부터"), ("세포를파괴",), ("두세계를비교",), ("집단평균이동은",), ("세포별",), ("유사벌크는",), ("크게움직인유전자만",)],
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
                        print(f"   (못 찾음) {name} {keys[0]!r}")
                        t = last + 2.0
                    last = round(max(t - 0.3, last + 0.6 if marks else 0.3), 2)
                    marks.append(last)
                assert marks[-1] < dur, (name, marks, dur)
                (HERE / f"{name}-timing.json").write_text(json.dumps({"duration": round(dur, 2), "marks": marks}))
                print(f"{name}: 화면 {dur:.1f}초, 말 {end:.1f}초, 표시 {marks}")


if __name__ == "__main__":
    main()
