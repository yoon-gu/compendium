# Compendium — Claude 작업 가이드

이 저장소는 관심 있는 글을 한국어로 번역해 모아 두는 Hugo 블로그입니다.

## 콘텐츠 구조

```
content/
├── notes/      # 짧게 요약·정리한 번역 글
└── papers/     # 논문 등 라인바이라인 한국어 번역 (긴 글)
```

- `notes/`: 블로그/위키/문서 같은 짧은 글의 한국어 요약 (마크다운만)
- `papers/`: 논문 레벨의 긴 번역. arxiv 논문은 아래 워크플로우로 LaTeX→PDF 빌드까지 함께 발행

**요약-논문 양방향 연결 규칙**: `papers/<slug>.md`를 작성하면 `notes/<slug>.md`에도 같은 슬러그로 짧은 요약본(1-2 화면 분량의 핵심 정리)을 함께 만들고, 두 글을 양방향 링크로 잇는다.

- `notes/<slug>.md`: 본문 끝 또는 상단에 "전문은 [한국어 번역본](/compendium/papers/<slug>/)에서" 식의 링크. arxiv 논문이면 한국어/원문 PDF 링크도 함께 노출
- `papers/<slug>.md`: 상단에 "짧은 요약은 [/notes/<slug>/](/compendium/notes/<slug>/)" 링크 한 줄
- 두 파일이 같은 슬러그를 공유해도 Hugo 섹션이 다르므로 URL은 각각 `/notes/<slug>/`와 `/papers/<slug>/`로 구분됨

빌드 산출물:
- `static/papers/<slug>.pdf` — 한국어 번역본 PDF
- `static/papers/<slug>-original.pdf` — arxiv 원문 PDF (arxiv 출처일 때만)

LaTeX 소스:
- `papers-tex/<slug>/` — 한국어 번역된 tex 소스 (chapters/, images/, sty/, bib, Makefile)

## arxiv 논문 번역 워크플로우

사용자가 arxiv 링크(예: `https://arxiv.org/abs/<id>`, `https://arxiv.org/pdf/<id>.pdf`)를 주면 다음 순서로 작업합니다.

### 1. 소스 받기

```bash
# e-print(.tex) 소스 다운로드 후 papers-tex/<slug>/에 추출
mkdir -p /tmp/<slug>-src && cd /tmp/<slug>-src
curl -sL "https://arxiv.org/e-print/<id>v<v>" -o src.tar.gz
tar xzf src.tar.gz
mkdir -p /Users/yoon-gu/repos/compendium/papers-tex/<slug>
cp -R . /Users/yoon-gu/repos/compendium/papers-tex/<slug>/

# 원문 PDF 다운로드
curl -sL "https://arxiv.org/pdf/<id>v<v>.pdf" \
  -o /Users/yoon-gu/repos/compendium/static/papers/<slug>-original.pdf
```

`<slug>`는 kebab-case로 짧게 (예: `pragma-revolut-foundation-model`).

### 2. main.tex에 한글 preamble 주입

`papers-tex/<slug>/main.tex` 적당한 위치(보통 documentclass 직후)에 다음 블록을 추가합니다.

```latex
% --- Korean translation support (xelatex + kotex) ---
\usepackage{kotex}
\usepackage{fontspec}
\setmainfont{NanumMyeongjo}[AutoFakeSlant=0.167]
\setsansfont{NanumGothic}[AutoFakeSlant=0.167]
\setmainhangulfont{NanumMyeongjo}[AutoFakeSlant=0.167]
\setsanshangulfont{NanumGothic}[AutoFakeSlant=0.167]
\setmonohangulfont{NanumGothicCoding}[AutoFakeSlant=0.167]
\setmonofont{NanumGothicCoding}[AutoFakeSlant=0.167]
\linespread{1.4}\selectfont
\renewcommand{\figurename}{그림}
\renewcommand{\tablename}{표}
\setlength{\parindent}{1.2em}
% --- end Korean support ---
```

그리고 `\title{}`, `\author{}` 푸터 등 표지 정보도 한국어로 다듬어 넣습니다 (원어 병기 가능).

폰트 의존성: macOS `~/Library/Fonts/`에 NanumMyeongjo, NanumGothic, NanumGothicCoding 설치 필요. 빌드는 항상 `xelatex`(kotex가 요구).

### 3. 챕터별 번역

`chapters/` 또는 `\input` 으로 들어오는 모든 본문 .tex를 라인바이라인으로 번역. **LaTeX 명령은 그대로 유지** — `\cite`, `\ref`, `\label`, math, environments(`figure`, `table`, `itemize` 등), `\textbf`, `\emph`, 커스텀 매크로(`\inR` 등) 모두 보존. 번역하는 것은 자연어 본문과 캡션/제목 텍스트만.

표·그림 캡션도 한국어로. 표 헤더 셀(예: `Task`, `Metric`)도 한국어로 다듬되, 약어/지표명(ROC-AUC, $F_1$, mAP, LoRA 등)은 영문 유지.

**전문용어 원문 병기 규칙**: 도메인 전문용어를 한국어로 옮길 때, **한 논문 안에서 첫 등장 1회**에 한해 괄호로 원문을 함께 표기한다. (LaTeX 다중 파일 논문이라면 전체 문서를 단위로, 마크다운은 한 파일이 단위.) 독자의 이해도와 영어 자료로의 연결성을 높이기 위함.

**범위(range) 표기**: 마크다운에서 `~`는 취소선(strikethrough) 마커로 해석될 수 있으므로 `1~2`처럼 한국어 범위 표기에 쓰지 않는다. 대신 `1-2`처럼 하이픈을 쓴다. LaTeX에서도 `~`는 비단절 공백이므로 범위에는 `--` (en dash) 또는 `-`를 쓴다.

**리스트 항목에 bold 남용 금지**: 번호/글머리 리스트의 모든 항목 머리에 `**...**:` 형태로 bold를 다는 것은 강조의 의미를 흐린다. 리스트 구조 자체가 시각적 위계를 주므로 항목 머리는 평문(plain text)으로 두고, bold는 *문장 안에서 진짜 강조하고 싶은* 특정 값/용어에만 쓴다. (예: 항목 머리는 평문, 항목 안의 수치 한두 개는 bold 가능 — 단 모두 bold면 의미 없음.)

- 적용 대상: 분야 특화 용어, 모델/방법 이름, 학습 패러다임 (예: `트랜스포머(Transformer)`, `사전학습(pre-training)`, `파인튜닝(fine-tuning)`, `자기지도(self-supervised)`, `다운스트림 과제(downstream task)`, `질의응답(question answering, QA)`)
- 예외: 이미 영문 그대로 쓰는 약어/모델명/지표 (BERT, GPT, LoRA, ROC-AUC 등), 일반어휘에 가까운 단어 (모델, 데이터, 학습 등)
- 같은 파일에서 두 번째부터는 괄호 없이 한국어만
- 약어가 있는 용어는 약어까지 함께 표기 (예: `자연어 추론(natural language inference, NLI)`)
- 한국어 표기가 정착되지 않은 용어는 원문 그대로 두는 것도 OK

이미 `content/papers/<slug>.md`에 손번역된 마크다운이 있다면 용어 일관성을 위해 참고.

### 4. 빌드 + 발행

```bash
cd papers-tex/<slug>
latexmk -xelatex -interaction=nonstopmode -outdir=build main.tex
cp build/main.pdf ../../static/papers/<slug>.pdf
```

또는 PRAGMA 디렉토리에 있는 Makefile을 복사해 사용 (`make publish`).

검증: `qlmanage -t -s 1400 -o /tmp /path/to/pdf` 로 첫 페이지 썸네일 추출 후 Read 도구로 확인.

### 5. 마크다운 포스트 작성

`content/papers/<slug>.md` 생성 (이미 요약본이 있으면 PDF 링크만 추가).

frontmatter 예시:

```yaml
---
title: "한국어 제목"
date: YYYY-MM-DD
draft: false
math: true
source_url: "https://arxiv.org/html/<id>v<v>"
author: "저자 명단 (소속)"
tags: ["AI", "...", "..."]
summary: "1-3문장 요약"
---
```

본문 상단에 출처 인용과 PDF 링크 블록을 둡니다.

```markdown
> **원문:** [영문 제목](arxiv URL) — 저자, 소속, arXiv <id>v<v>
>
> 아래 글은 원문 논문의 순서와 서술을 최대한 따라가며 한국어로 옮긴 것이다.

**PDF 다운로드**

- [한국어 번역본 PDF](/compendium/papers/<slug>.pdf) — 원문 레이아웃을 보존한 한국어판
- [arxiv 원문 PDF](/compendium/papers/<slug>-original.pdf)
```

이어서 본문 라인바이라인 한국어 번역 (마크다운; LaTeX 수식은 `$...$` / `$$...$$`로).

## 비-arxiv 출처

arxiv가 아닌 출처(블로그, transformer-circuits.pub 등)는 보통 LaTeX 소스가 없으므로 **마크다운 번역만** 합니다. PDF 빌드 단계 없음.

## 저자 소개 (notes/papers 공통)

모든 노트와 번역 글의 상단 출처 블록에 **저자 소개를 한 줄 넣는다.** 형식은 `> **저자:** 한국어 이름(원어) — 소속/대표 업적 2-3개, 이 글과의 관계`. 예:

```markdown
> **저자:** 아르민 로나허(Armin Ronacher) — Flask·Jinja·Werkzeug를 만든 개발자. Sentry에서 오래 일했고, 지금은 에이전트 하니스 Pi를 만들고 있다.
```

- 공개된 사실(만든 프로젝트, 소속, 저서, 발표)만 적고 추측은 쓰지 않는다. 확실하지 않으면 원문에 나온 소개만 옮긴다.
- 저자가 여럿인 논문은 교신저자나 1저자 한두 명과 소속 기관을 적는다.
- 이미 올린 글에는 소급하지 않아도 되지만, 그 글을 다시 손볼 때 함께 넣는다.

## 배경 설명 (notes 공통)

글이 특정 도구·개념(예: Codemode, MCP, 특정 프레임워크)을 안다고 전제하고 쓰였으면, 본문 요약에 들어가기 전에 **"OO란 무엇인가" 절을 따로 둔다.** 공식 문서(예: pi.dev/docs)나 1차 자료를 읽고 쓰며, 출처 링크를 절 머리에 적는다. 독자가 그 절만 읽어도 본문을 따라갈 수 있어야 한다. 표 한 개(보통 방식 vs 새 방식)나 짧은 예시 하나를 곁들이면 좋다.

- 코드·프로토콜·API를 다루는 글이면 **짧은 코드 비교 예시**를 넣는다(보통 방식 vs 새 방식, 각 15-20줄). 원문 언어와 달라도 독자에게 익숙한 언어(보통 파이썬)로 옮겨 적고, 그 사실을 한 줄로 밝힌다. 주석으로 "무엇이 컨텍스트에 들어가는지, 왕복이 몇 번인지" 같은 차이를 짚는다.
- 고유명사(도구·회사·사람·언어 이름)는 본문 첫 등장에 `[^id]` 각주를 달고 글 끝에 한 줄씩 푼다. "무엇인지 + 이 글에서의 역할" 두 가지를 적는다.

## 나레이션 영상 (video/)

노트 글을 한 사람이 들려주는 나레이션 영상으로 만들어 유튜브에 올린다.

- 대본: `video/<slug>/script.md` (형식은 `video/build.py` 머리말). 나레이션 문단만 TTS로 읽히고 `>` 줄은 화면 문구.
- 빌드: `cd video && python3 build.py <slug>` → `video/<slug>/out/<slug>.mp4`(세로 1080x1920) + `<slug>-chapters.txt`(유튜브 챕터).
  - 쉼 정책(생각할 시간): 화면 전환 1.2초, 장면 전환 2.0초, 그림 화면 +0.8초, 수식 화면 +1.5초, 애니메이션 화면은 클립 1회 길이 이상(`build.py`의 `GAP_*`·`LOOK_*`, 무음이라 크레딧 0). 대본을 쓸 때 시청자에게 던지는 질문 뒤·핵심 주장 뒤·숫자 비교 직후에만 `‖`(1.2초)를 넣는다. 1분에 두 번 이하, 문단 끝에는 넣지 않는다(화면 전환 쉼과 겹침).
  - 초안 대본을 쓰면 `python3 video/words.py <slug>` → `video/<slug>/words.md`(나레이션 속 영어 단어·약어 | 횟수 | 지금 읽기 | 제안 읽기 | 문맥)를 만들고 '제안 읽기'를 채워 사용자에게 보여 준다. 사용자가 확정한 것만 `pronounce.tsv`로 옮긴다.
  - 발음 교정: `video/pronounce.tsv`(원문<TAB>읽기)에 적은 단어는 TTS로 보낼 때만 바꿔 읽힌다(대본·화면 글자는 그대로). 잘못 읽히는 단어를 발견하면 여기에 추가한다.
  - 자리 지정 읽기: 같은 글자가 뜻에 따라 달리 읽히면 나레이션의 그 자리에만 `{표기|읽기}`를 적는다(예: `{성적|성쩍} 표현`, `{대가|대까}를 치릅니다`). TTS에는 읽기만 가고 `pronounce.tsv`보다 먼저 적용된다. `pronounce.tsv`는 뜻이 하나뿐인 낱말에만 쓴다. 화면(`>`) 줄에는 쓰지 않는다.
    - `words.py`가 `video/homographs.tsv`(낱말<TAB>뜻 = 읽기)의 낱말이 나온 자리를 `words.md` 둘째 표에 문맥과 함께 보여 준다. 문맥을 보고 TTS가 틀리게 읽을 자리에만 붙이고, 잘못 읽힌 낱말을 새로 발견하면 목록에 더한다.
    - 처음 쓰는 읽기는 그 조각만 먼저 녹음해 귀로 확인한다(소리 나는 대로 적은 글자를 TTS가 뜻대로 읽는지는 낱말마다 다르다). 읽기는 맞는데 뜻이 안 들리는 낱말(세지다 등)은 이 표기로 못 고치니 낱말을 바꾼다.
    - 윤문(`humanize`)을 거칠 때 `{표기|읽기}`는 `‖`처럼 그 자리에 그대로 둔다. 점검: `python3 video/test_spoken.py`.
  - 목소리는 `--voice=<이름>`. 나레이션 후보는 진우(기본, 기존 회차)·진한·준규·연우·김건(`build.py`의 `VOICES`). 크레딧 없이 미리 들을 땐 `--voice=유나`(macOS).
  - 타입캐스트 TTS, 글자 1개 = 1크레딧. 문단 조각 단위로 캐시되므로 바뀐 문단만 과금된다. 화면만 바꿀 땐 크레딧 0.
  - 남은 크레딧: `curl -s -H "X-API-KEY: $(cat ~/.config/typecast-key.txt)" https://api.typecast.ai/v1/users/me/subscription`
  - 외부 음성(예: NotebookLM 오디오 오버뷰)에 화면만 입힐 땐 `--audio=work/<파일>` — 화면마다 첫 나레이션 줄을 `@분:초`로 시작해 전환 시각을 준다. 크레딧 0.
- 화면 규칙(유튜브 세로 최적화): 폰트는 제목 나눔명조 ExtraBold + 본문 나눔고딕(OFL). 배경 6종을 화면마다 순환, 오른쪽 위에 `쪽 / 전체쪽`.
  아래 약 20%와 오른쪽 가장자리는 유튜브 UI가 덮으므로 글자를 두지 않는다(장 이름은 위쪽 출처 밑).
- 화면 구성 규칙(대본을 쓸 때 지킨다):
  - 화자가 예시·비유를 들면 그 대목에 다이어그램이나 관련 이미지를 넣는다(`figures/make.py`에 SVG로 직접 그리거나, 퍼블릭 도메인·CC0·CC BY 자료만 쓰고 화면 아래와 설명란에 출처 표기). 논문 PDF의 그림을 오려 넣지 않는다.
  - 생소한 개념·용어가 나오면 그 개념을 그림 한 장으로 풀어 주는 화면을 따로 둔다(예: 루브 골드버그 장치, 토큰 예산, 환각, A/B 테스트).
  - 목표 지표·손실 함수처럼 수식이 있는 것은 `> $$…$$` 로 수식을 정확히 적고, 지표는 예시 값으로 계산해 보이는 그림을 곁들인다(예: MRR = 1위면 1.0, 5위면 0.2).
  - 약어는 머리말 `약어:` 표에 전체 표기를 적어 두면 처음 나오는 화면 아래에 각주(한 줄에 하나)로 자동으로 붙는다. 그림 안의 약어도 잡힌다.
  - 그림 안 글은 상자 밖으로 넘치지 않게 넉넉히(줄 간격 50px, 상자 간격 52px 기준), 사진은 본문과 같은 좌우 여백 안에서 폭을 꽉 채운다.
- 깐깐한 시청자 점검(대본 초안을 쓴 뒤, 윤문 전에): 처음 보는 사람이 화면마다 "왜?"·"그게 뭔데?"를 물을 곳을 찾아 한두 문장씩 보충한다. 특히 아래 다섯 가지.
  - 앞 편·앞 수업 개념을 다시 쓸 때(예: 뇌와 몸, 캐시): 한 줄로 되짚고 쓴다.
  - 처음 나오는 용어·코드 이름·화면 기호(트렁케이트, 종료 코드 127, `you>` 프롬프트 등): 뜻을 그 자리에서 푼다.
  - 단위가 바뀌는 숫자(바이트 → 토큰, 한 번 → 합계): 무엇을 센 숫자인지 밝힌다.
  - "잠시 뒤에 다시 보겠습니다" 같은 약속: 실제로 회수하는지 확인한다. 회수하지 않으면 지운다.
  - 결과만 말하고 이유가 빠진 주장(왜 맨 아래에 붙이나, 왜 손자를 막나): 이유를 한 문장 붙인다. 실습 기록(`lab/runs/`)에서 사실을 확인하고 쓴다.
- 대본을 새로 쓰거나 크게 고치면 `/humanize-korean:humanize`로 윤문 → 화면(`>`) 줄·헤더·줄 구조는 원문과 동일한지 확인 후 반영.
- 업로드: `uv run video/upload.py <mp4> "<제목>" "<설명>"` (OAuth: `video/client_secret.json`, `video/token.json` — 커밋 금지).
  미감사 API 프로젝트라 비공개로 올라가며, 공개 전환은 YouTube Studio에서 사용자가 한다.
  채널은 '듣는편람'. 제목·회차 규칙은 `video/README-naming.md`를 따른다 — 제목은 `핵심 주장, 무슨 글인지 (원저자 또는 기관 — 원문 표기)`,
  주차 회차 ID(`YYYY-Www`)는 제목에 넣지 않고 `episodes.tsv`에만. 올린 뒤 `video/episodes.tsv`에 한 줄 추가.
- 메타데이터: `video/<slug>/youtube.md`(1행 제목, `태그:` 줄, 빈 줄 뒤 설명)를 쓰고 `uv run video/update_meta.py <videoId> <slug>`로 반영
  (`youtube` 권한 토큰 `video/token-manage.json`, 커밋 금지).
  - 조회수를 노린다: 설명 첫 두 줄은 검색어가 들어간 질문형 훅, 이어서 요약·"이런 분께 맞습니다"·챕터(`{챕터}` 자리 자동)·링크·해시태그 3개.
  - 태그는 한국어 검색어 + 영어 원제/저자/주제어 + `듣는편람`, 합계 500자 이내로 꽉 채운다.
  - 링크는 반드시 `원문(영어): <원문 URL>`과 `한국어 번역·정리 노트: https://yoon-gu.github.io/compendium/notes/<slug>/` 둘 다. `함께 보기`는 가장 관련 깊은 회차 **딱 1개**만 넣는다(2026-10-11부터 새 회차에 적용).
  - **AI 사용을 반드시 밝힌다.** 채널 소개 줄 바로 위에 `AI 사용 안내: 원문 정리와 대본 작성에 AI(Claude)를 썼고, 나레이션은 AI 음성(Typecast)입니다.`(외부 음성이면 그 출처로 바꿔 쓴다). `upload.py`·`update_meta.py`는 유튜브의 합성 콘텐츠 표시(`containsSyntheticMedia`)도 켠다.
- 대화편(두 진행자 팟캐스트): 대본 `video/<slug>/podcast.md`(형식은 `video/podcast.py` 머리말). 진행자 목소리는 나레이터와 다른 인물로 — 나레이션 후보 5명은 쓰지 않고 준호·다은·소혜 중에서 고른다(`podcast.py`가 막는다) → `python3 video/podcast.py <slug> --dry`로 예상 크레딧 확인 → `python3 video/podcast.py <slug>` → `out/<slug>-podcast.m4a`. 화면은 `script-podcast.md`(build.py 형식, 화면마다 첫 줄 `@분:초` — `work/podcast-turns.tsv`의 차례 시작 시각)에 나레이션 편 그림·애니메이션을 대화 흐름대로 다시 배치하고 `python3 video/build.py <slug> --script=script-podcast.md --audio=out/<slug>-podcast.m4a` → `out/<slug>-podcast.mp4`(세로). 화자가 셋 이상이면 `podcast.md`에 `배역: 사회=사회자, 실행=마케팅/실행부, …`(부서·역할 이름, `/`는 줄바꿈)를 적고 `python3 video/speakers.py <slug>`로 누가 말하는지 이름표 줄을 얹는다(아래 20% 바로 위, 지금 말하는 사람만 칠함). 그림이 이름표 줄(1400px 근처)까지 내려오지 않게 낮게 그린다. 썸네일·메타데이터·썸네일 업로드는 같은 스크립트에 `--podcast`를 붙이고 메타데이터는 `youtube-podcast.md`, `episodes.tsv` 슬러그는 `<slug>-podcast`.
- 썸네일: `python3 video/thumbnail.py <slug>` → `out/<slug>-thumb.png`(1280x720, 대본 표지 문구) → `uv run video/upload_thumb.py <videoId> <slug>`로 영상에 건다.
- 블로그 연결: 업로드 후 해당 `content/notes/<slug>.md` frontmatter에 `youtube: "<영상 ID>"`를 넣는다.
  `layouts/partials/youtube.html`이 본문 위에 세로 영상을 붙이고, 공유 버튼 문구(`share_icons.html`)에 `영상 URL`이 함께 실린다.

## Hugo 빌드/배포

- 로컬: `hugo server` (시스템에 hugo가 없으면 GitHub Actions가 push 시 자동 빌드)
- 배포: master 브랜치 push 시 `.github/workflows/deploy.yml`이 GitHub Pages에 게시
- 사이트 베이스 URL: `https://yoon-gu.github.io/compendium/` — 마크다운에서 PDF 링크는 `/compendium/papers/...` 로 시작

## 메뉴/섹션 설정

`hugo.toml`:
- `mainSections = ["notes", "papers"]` — 홈에서 두 섹션 모두 노출
- 메뉴: 요약(notes), 논문(papers), 아카이브, 태그, 검색

## 빌드 산출물 .gitignore

`papers-tex/**/*.aux,fls,log,xdv,...` 와 `build/` 는 `.gitignore`에 등록되어 있음. **단, `.bbl`은 제외하지 않는다** — arxiv 소스는 `.bib` 없이 사전 생성된 `.bbl`만 동봉하는 경우가 많아 빌드에 필요. PDF는 `static/papers/`에 커밋.

## 커밋 정책

- **작업 단위가 일단락되면 기본적으로 커밋 + `git push origin master` 까지 진행한다.** 사용자가 별도로 "커밋하지 말고 보여만 달라"고 하지 않는 한 푸시까지 한다 (사용자 사전 승인됨).
- 푸시 전 점검: `git status`로 의도치 않은 파일(`.DS_Store` 등)이 포함되지 않았는지 확인. 민감 정보 가능성 있는 파일은 스테이징 제외.
- 커밋 메시지 스타일: 짧은 한국어 동사구 (예: `수식 렌더링 수정: 인라인 KaTeX span 렌더링 추가`)
- `master`에 직접 푸시. 강제 푸시(`--force`), `git reset --hard`, 훅 우회(`--no-verify`)는 사용자 명시 요청 시에만.

## 환경 메모

- macOS, MacTeX 2021 (`/Library/TeX/texbin/`)
- xelatex + kotex(`/usr/local/texlive/2021/.../cjk-ko/kotex.sty`)
- Nanum 폰트 — `~/Library/Fonts/`
- PDF 썸네일은 poppler(pdftotext) 없이 `qlmanage -t`로 생성 가능
