#!/usr/bin/env python3
"""'토큰은 52배, 지출은 8배' 회차 화면용 그림을 SVG 로 그린다(원문 차트 없이 본문 숫자로 새로 그림).  python3 make.py"""
from html import escape
from pathlib import Path

# 야간 틀(build.py 의 어두운 바탕)에 맞춘 색: 밝은 글자, 어두운 상자
INK, TXT, GRAY, LINE, FILL, SOFT = "#8FB0F0", "#ECEAE2", "#B3B8B2", "#5A605C", "#22262A", "#3A3F44"
WARN, BAD = "#E0B45C", "#E58A82"
F = 'font-family="NanumGothic, Nanum Gothic, sans-serif"'
W = 888


def text(x, y, s, size=30, color=TXT, anchor="start", weight="normal"):
    return (f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" text-anchor="{anchor}" font-weight="{weight}" '
            f'{F} xml:space="preserve">{escape(s, quote=False)}</text>')


def rect(x, y, w, h, stroke=LINE, fill=FILL, sw=3, rx=14):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def line(x1, y1, x2, y2, color=LINE, sw=3):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{sw}"/>'


def svg(h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {h}" width="{W}" height="{h}">{"".join(body)}</svg>'


def bars(rows, vmax, title="", unit="", note="", x0=300, gap=96):
    """가로 막대. rows = (이름, 값, 표시 글, 색). 막대 길이는 값/vmax, 최소 6px."""
    b = [text(0, 34, title, 28, GRAY)] if title else []
    top = 70 if title else 10
    for i, (name, v, label, color) in enumerate(rows):
        y = top + i * gap
        w = max(6, (W - x0 - 190) * v / vmax)
        b += [text(0, y + 44, name, 28, TXT, weight="bold"), rect(x0, y + 8, w, 52, color, color, 0, 8),
              text(x0 + w + 16, y + 46, label or f"{v}{unit}", 30, color if color != LINE else GRAY, weight="bold")]
    h = top + len(rows) * gap
    if note:
        b.append(text(0, h + 30, note, 28, INK, weight="bold"))
        h += 50
    return svg(h, b)


def table(head, rows, widths, hi=None):
    """표. hi = 잉크색으로 칠할 열 번호."""
    b, xs = [], [sum(widths[:i]) for i in range(len(widths))]
    for j, s in enumerate(head):
        b.append(text(xs[j] + (0 if j == 0 else widths[j] / 2), 36, s, 28, INK if j == hi else GRAY, "start" if j == 0 else "middle", "bold"))
    for i, row in enumerate(rows):
        y = 62 + i * 104
        b.append(rect(0, y, W, 84, LINE, FILL, 3, 14))
        for j, s in enumerate(row):
            b.append(text(xs[j] + (24 if j == 0 else widths[j] / 2), y + 54, s, 28 if j == 0 else 34,
                          INK if j == hi else TXT, "start" if j == 0 else "middle", "normal" if j == 0 else "bold"))
    return svg(62 + len(rows) * 104, b)


def stack(y, parts, h=70):
    """100% 누적 막대 한 줄. parts = (비율, 색, 글)."""
    b, x = [], 0
    for p, color, label in parts:
        w = W * p / 100
        b.append(rect(x, y, w, h, color, color, 0, 0))
        if label:
            b.append(text(x + w / 2, y + h / 2 + 11, label, 28, TXT if color == SOFT else "#14181A", "middle", "bold"))
        x += w
    return b


figs = {}

# 중개소: 열쇠 하나 → 여러 모델 → 여러 추론 회사
b = [rect(0, 230, 200, 110, LINE), text(100, 278, "개발자", 30, TXT, "middle", "bold"), text(100, 318, "API 키 하나", 24, GRAY, "middle"),
     rect(290, 200, 250, 170, INK, "#243049", 4), text(415, 272, "OpenRouter", 32, INK, "middle", "bold"),
     text(415, 318, "기록이 쌓이는 곳", 24, INK, "middle"), line(200, 285, 290, 285, INK, 4)]
for i, (m, p) in enumerate([("클로즈드 모델", "만든 회사 한 곳"), ("오픈 웨이트 모델", "추론 회사 여러 곳"), ("또 다른 모델", "추론 회사 여러 곳")]):
    y = 20 + i * 190
    b += [rect(630, y, 258, 150, LINE), text(759, y + 62, m, 28, TXT, "middle", "bold"), text(759, y + 108, p, 24, GRAY, "middle"),
          line(540, 285, 630, y + 75, INK, 4)]
figs["router"] = svg(590, b)

figs["agentic"] = table(["10월 평균", "에이전틱 키", "사람 키"],
                        [("한 대화의 턴 수", "112", "6"), ("도구를 쓴 요청", "80%", "1%"),
                         ("요청 사이 간격", "8.5초", "47초"), ("요청 하나의 토큰", "86,200", "3,500")], [360, 290, 238], hi=1)

figs["growth"] = bars([("2025년 12월 첫 주", 5.4, "5.4조", LINE), ("2026년 11월 끝 주", 250, "250조", INK),
                       ("그 전 1년 합계", 127, "127조", LINE)], 250, "한 주에 처리한 토큰",
                      note="9월 말부터 한 주가 그 전 1년 전체보다 많다", x0=330)

figs["share"] = bars([("토큰", 79, "79%", INK), ("지출", 54, "54%", INK), ("생성 건수", 21, "21%", WARN)], 100,
                     "2026년 11월, 에이전틱 키의 몫", note="건수는 다섯에 하나, 토큰은 다섯에 넷", x0=220)

b = [text(0, 34, "요청 하나의 길이 (10월 평균)", 28, GRAY),
     text(0, 100, "에이전트", 30, TXT, weight="bold"), text(W, 100, "86,200 토큰", 30, INK, "end", "bold")]
b += stack(120, [(99, INK, "입력 99%"), (1, WARN, "")])
b += [text(W, 228, "출력 1%", 24, WARN, "end", "bold"),
      text(0, 310, "사람", 30, TXT, weight="bold"), text(W, 310, "약 3,500 토큰", 30, GRAY, "end", "bold"),
      rect(0, 330, W / 24, 70, GRAY, GRAY, 0, 0), text(W / 24 + 16, 376, "24분의 1", 28, GRAY, weight="bold"),
      text(0, 480, "에이전트 출력의 59%는 추론 토큰", 28, INK, weight="bold")]
figs["request"] = svg(500, b)

figs["ratio"] = bars([("캐시에서 읽은 입력", 1, "1", INK), ("새로 읽은 입력", 8, "약 8", WARN), ("모델이 쓴 출력", 28, "약 28", BAD)], 28,
                     "토큰 하나의 값 (캐시 입력 = 1)", x0=330)

figs["cachecalc"] = bars([("캐시 없음", 706840, "706,840", BAD), ("91% 캐시", 163234, "163,234", INK)], 706840,
                         "에이전트 요청 하나의 값 (캐시 입력 토큰 = 1)", note="입력 85,338 · 출력 862 — 원문 숫자로 해 본 셈", x0=220)

b = [text(0, 34, "토큰", 30, TXT, weight="bold"), text(W, 34, "2026년 11월 23일 주", 24, GRAY, "end")]
b += stack(54, [(78, INK, "오픈 웨이트 78%"), (22, SOFT, "22%")])
b += [text(0, 214, "지출", 30, TXT, weight="bold")]
b += stack(234, [(26, INK, "약 1/4"), (74, SOFT, "클로즈드 약 3/4")])
b += [text(0, 370, "1년 전 오픈 웨이트의 토큰 몫은 31%", 28, INK, weight="bold")]
figs["openclosed"] = svg(390, b)

figs["frontier"] = table(["네 곳의 지출 몫", "Anthropic", "OpenAI"],
                         [("6월", "68%", "—"), ("9월 (GPT-6 Astra)", "40%", "39%"), ("10월 (Opus 5.5)", "52%", "—")], [400, 250, 238], hi=1)

figs["split"] = table(["소프트웨어 구현", "토큰", "지출"],
                      [("DeepSeek V4.1 Flash", "33%", "—"), ("Claude Opus 5.5", "3.5%", "27%"), ("100만 토큰 단가", "$0.02", "$0.59")],
                      [400, 250, 238], hi=2)

figs["age"] = bars([("석 달 안 된 모델", 82, "82%", INK), ("한 달 안 된 모델", 43, "43%", INK), ("여섯 달 넘은 모델", 6, "6%", LINE)], 100,
                   "2026년 10월 토큰이 간 곳", note="1년 전: 석 달 안 52%, 여섯 달 넘음 19%", x0=310)

figs["price"] = bars([("1월 첫 주", 0.88, "88센트", LINE), ("7월 중순", 0.57, "57센트", LINE), ("9월 초", 0.28, "28센트", LINE),
                      ("11월 말", 0.14, "14센트", INK)], 0.88, "유료 토큰 100만 개의 평균 가격", note="84% 하락", x0=220)

figs["shapley"] = bars([("프롬프트 캐시", 33, "33", INK), ("오픈 웨이트로 이동", 28, "28", INK), ("입력 위주 구성", 16, "16", INK),
                        ("신모델의 낮은 정가", 3, "3", BAD)], 33, "84% 하락에서 각 요인의 몫 (포인트)", x0=330)

b = []
for i, (h, v, s, c) in enumerate([("유료 토큰", "52배", "1월 첫 주 → 11월 말", INK), ("토큰당 가격", "−84%", "88센트 → 14센트", GRAY),
                                  ("지출", "8.4배", "값이 내렸는데 더 썼다", BAD)]):
    y = i * 176
    b += [rect(0, y, W, 150, c if i != 1 else LINE, FILL, 4 if i != 1 else 3, 16), text(28, y + 66, h, 32, TXT, weight="bold"),
          text(28, y + 114, s, 26, GRAY), text(W - 28, y + 96, v, 64, c, "end", "bold")]
figs["jevons"] = svg(510, b)

figs["spread"] = bars([("가장 싼 곳", 0.0064, "$0.0064", INK), ("토큰 가중 평균", 0.019, "$0.019", INK), ("가장 비싼 곳", 0.107, "$0.107", BAD)], 0.107,
                      "DeepSeek V4.1 Flash 1017, 100만 토큰당 (11월)", note="같은 모델을 50곳이 판다", x0=280)

b = [text(0, 34, "지출 한도가 걸린 키 (10월)", 28, GRAY)]
b += stack(60, [(95, INK, "한도의 80% 아래 — 95%"), (3, SOFT, ""), (2, BAD, "")])
b += [text(W, 170, "한도에 닿음 2%", 26, BAD, "end", "bold"), text(0, 250, "조이는 장치가 아니라 사고 때 끊는 차단기", 28, INK, weight="bold")]
figs["limit"] = svg(270, b)

if __name__ == "__main__":
    out = Path(__file__).parent
    for name, s in figs.items():
        (out / f"{name}.svg").write_text(s, encoding="utf-8")
    print(len(figs), "figures")
