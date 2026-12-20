---
title: "글을 쓰지 않는 Gemini: 묻는 말에 확률로만 답하는 Gemini Decision 2"
date: 2026-12-17
draft: false
math: false
source_url: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/"
author: "Felix Yu, Sarah McCarthy (Google DeepMind)"
tags: ["AI", "LLM", "결정 모델", "Gemini", "Google DeepMind", "분류", "멀티모달", "라우팅", "캘리브레이션", "블로그"]
summary: "Google DeepMind가 결정 모델 Gemini Decision 2를 냈다. 글자를 하나도 만들지 않고, 텍스트·이미지·오디오·영상·PDF 입력 하나에 예/아니요·객관식·척도 질문을 한꺼번에 던지면 선택지마다 확률을 돌려준다. 구글 발표로는 Artificial Analysis Decision Index 79점(앞 세대보다 13점 위), 지연 120-170ms, 값은 입력 100만 토큰에 0.10달러이고 출력은 0달러다. 다만 점수는 구글이 낸 표이고, 표 안에서도 세 과목은 다른 모델이 앞선다."
youtube: "IfnusysJMwA"
---

> **원문:** [Gemini Decision 2: A frontier decision model](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/). Google 공식 블로그 The Keyword, 2026-12-15
>
> **저자:** 펠릭스 유(Felix Yu)와 세라 매카시(Sarah McCarthy). 원문에 적힌 직함은 각각 Google DeepMind의 수석 과학자(Principal Scientist)와 프로덕트 매니저다.
>
> 아래는 원문의 흐름을 따라 요약하고 해설을 붙인 노트다. 수치는 모두 구글이 원문과 공식 문서에 적은 것이다. 그 수치를 어떻게 읽어야 하는지는 마지막 절에 따로 적었다.

## 한눈에 보기

LLM에게 "이 문의는 환불 요청인가?"를 물으면 어떻게 답할까? 글로 답한다. 그런데 내 코드가 필요한 건 글이 아니다. 예인지 아니요인지, 그리고 얼마나 확실한지다. Gemini Decision 2는 그것만 돌려주는 모델이다.

| 항목 | 내용 |
|---|---|
| 무엇인가 | 글을 만들지 않는 결정 모델(decision model). 질문마다 선택지별 확률을 낸다 |
| 입력 | 텍스트, 이미지, 오디오, 영상, PDF. 한 요청에 섞어 넣을 수 있다 |
| 질문 | 예/아니요(`noul`), 객관식(`choice`), 척도(`score`) 세 가지. 한 요청에 1,000개까지 |
| 성적 | Artificial Analysis Decision Index[^aa] 79점. 앞 세대 Gemini Decision 1은 66점 |
| 속도 | API 왕복 지연 120-170ms |
| 값 | 입력 100만 토큰에 0.10달러, 출력 0달러. 질문이 몇 개든 공유 입력은 한 번만 센다 |
| 어디서 | Google AI Studio[^aistudio]의 Gemini Decisions API, Google Cloud의 Gemini for business(공개 프리뷰). 모델 코드 `gemini-decision-2` |
| 주의 | 점수는 구글이 낸 표다. 1세대에서 옮기면 threshold를 다시 잡아야 한다 |

## 먼저, 결정 모델과 Decisions API란 무엇인가

참고: [Decisions API 공식 문서](https://aistudio.google.com/docs/decisions-api)

생성형 모델은 사람이 읽을 글을 만든다. 그런데 프로그램은 대개 글을 원하지 않는다. 갈림길에서 어느 쪽으로 갈지만 알면 된다. 이 메일을 스팸함에 넣을까 말까. 이 문의를 결제팀에 보낼까 기술팀에 보낼까. 에이전트가 버튼을 누르기 전에 화면이 다 떴는가.

이런 판단을 생성형 모델에 맡기면 번거롭다. 답이 글자로 한 토큰씩 나오니 느리다. 나온 글을 다시 코드로 해석해야 한다. 그리고 모델이 얼마나 확신하고 골랐는지 알 길이 없다.

결정 모델은 이 번거로움을 한꺼번에 없앤다. 입력과 질문 목록을 한 번 읽고 질문마다 선택지별 확률을 숫자로 돌려준다. 글자는 하나도 만들지 않는다. 그래서 출력 토큰이 늘 0이다.

이 형식을 구글이 처음 만든 건 아니다. 이 블로그에서 앞서 다룬 TypeSafe AI의 Jev[^jev]가 같은 형식을 먼저 내놓았다. 질문 타입 이름 셋도 똑같다. 구글은 2026년 11월에 Gemini Decisions API를 열었다. 이번 글은 그 두 번째 모델을 알리는 발표다.

질문은 세 종류다.

| 타입 | 쓰임 | 돌려받는 것 |
|---|---|---|
| `noul` | 예/아니요 | '예'일 확률(0-1)과 confidence |
| `choice` | 정해 둔 보기 중 하나 | 고른 보기, 보기별 확률(합이 1), confidence |
| `score` | 순서가 있는 척도 | 척도 위의 위치(소수점 가능), 수준별 확률, confidence |

문서에 따르면 쓸 때 기억할 것이 세 가지 있다.

1. 질문은 서로를 보지 못한다. 공유 입력 하나를 놓고 한 번에 나란히 채점한다. 그래서 질문을 늘려도 지연이 거의 늘지 않는다.
2. 답과 confidence는 쓰임이 다르다. 답은 무엇을 할지를 정한다. confidence는 그걸 자동으로 해도 될지 사람에게 넘길지를 정한다.
3. 질문은 좁게 쪼개고 조합은 코드에서 한다. "환불해 줘도 되나?"를 통째로 묻지 말고 "불량인가", "보증 기간 안인가"로 나눠 물은 다음 `if` 문으로 엮으면 된다.

### 코드로 보면

차이를 코드로 적어 본다. 뒤쪽은 공식 문서의 예시를 줄인 것이다. 앞쪽은 비교하려고 옮긴 이가 같은 일을 생성형 호출로 다시 적었다. 헤드폰 고장 문의 하나를 놓고 세 가지를 판단한다.

보통 방식:

```python
# 생성형 모델에게 JSON 으로 답하라고 시키고, 나온 글을 다시 해석한다
prompt = f"""주문: {order}
문의: {message}
다음을 JSON 으로만 답해라.
is_defect(true/false), next_action(환불/교환/점검/상담원), churn_risk(0-3)"""

text = llm.generate(prompt)        # 답이 토큰 하나씩 생성된다. 출력 토큰만큼 돈과 시간이 든다
data = json.loads(text)            # 형식이 깨지면 여기서 예외. 재시도 로직이 필요하다
action = data["next_action"]       # "교환"을 0.51 로 고른 건지 0.99 로 고른 건지 모른다
```

Decisions API:

```python
# 입력 하나에 질문 셋. 글은 한 글자도 생성되지 않는다(출력 토큰 0)
result = client.decisions.create(
    model="gemini-decision-2",
    input=[{"type": "text", "text": json.dumps(order) + "\n"},
           {"type": "text", "text": json.dumps(message)}],
    questions={
        "is_defect":   {"type": "noul",   "instructions": "Does `message` describe a hardware defect?"},
        "next_action": {"type": "choice", "instructions": "What is the right resolution?",
                        "criteria": {"instant_refund": "...", "replacement_shipment": "...",
                                     "troubleshooting_flow": "...", "human_escalation": ""}},
        "churn_risk":  {"type": "score",  "instructions": "How likely is the customer to churn?",
                        "criteria": ["No churn signal", "Mild frustration",
                                     "Mentions alternatives", "Threatens to cancel"]},
    },
)
a = result.answers
# 해석할 글이 없다. 숫자를 보고 바로 갈라진다
if a["is_defect"].noul > 0.9 and a["next_action"].confidence > 0.6:
    action = a["next_action"].choice
else:
    action = "human_escalation"    # 확신이 낮으면 사람에게
```

문서에 실린 응답을 보면 `is_defect`는 0.94, `next_action`은 `human_escalation`이 0.76, `churn_risk`는 2.99였다. 이 요청에 든 입력은 324토큰이고 출력은 0토큰이다.

`score`의 2.99는 어떻게 나온 숫자일까? 수준 번호에 확률을 곱해 더한 기댓값이다. 3번 수준("해지하겠다고 위협")에 0.99, 2번에 0.01이 실렸으니 2.99가 된다. 그래서 점수는 수준과 수준 사이에 떨어질 수 있다. 문서는 점수만 보지 말고 수준별 확률도 함께 보라고 한다. 1번과 2번에 반반 실린 1.5와 0번과 3번에 반반 실린 1.5는 전혀 다른 상황이기 때문이다.

## 무엇이 나아졌나

원문을 보면 2세대는 더 정확하고 더 빠르고 값은 그대로다.

정확도부터 보자. Artificial Analysis Decision Index에서 79점을 받았다. 1세대가 66점이었으니 13점 올랐다. 구글은 이 점수를 "공동 1위"라고 적었다. 속도는 API를 불러 답을 받기까지 120-170ms다. 값은 1세대와 같다. 입력 100만 토큰당 0.10달러다.

어디서 많이 올랐을까? 원문을 보면 여러 단계를 거쳐야 하는 추론, 256K 토큰짜리 긴 문맥, 척도 채점, 다국어, 멀티모달이다. 구글은 쓰는 사람에게 돌아오는 변화도 다섯 가지로 정리했다.

1. 긴 문서와 대화록 평가. 계약서, PDF, 여러 턴에 걸친 에이전트 기록을 최대 256K 토큰까지 한 요청에 넣고 규정 준수 검사 수십 개를 한꺼번에 돌린다.
2. 이미지와 영상 판단. 에이전트가 클릭하기 전에 화면 상태를 확인하거나 영상 프레임을 바로 채점한다.
3. 지식이 많이 드는 과제. 기술 문서를 빠르게 채점하고 복잡한 질의를 알맞은 곳으로 보낸다.
4. 에이전트의 라우팅과 도구 선택. 도구를 부를지, 더 빠른 Gemini 모델에 넘길지, 더 깊이 추론하는 쪽으로 올릴지를 정한다.
5. 문맥 안에서 순위 매기기. 검색과 RAG[^rag] 파이프라인에서 후보 문서나 상품을 한 요청으로 다시 줄 세운다.

지난달 API를 연 뒤로 구글 안팎에서 채점한 결정이 300억 건을 넘었다고도 한다.

## 성적표

원문에는 벤치마크 표가 그림으로 실려 있다. 옮기면 이렇다. 따로 적지 않은 숫자는 정확도(%)이고 굵은 글씨는 그 줄의 1위다.

| 벤치마크 | Gemini Decision 2 | Liquid d1.3-ultra[^liquid] | Perplexity Decider v1.3[^pplx] | TypeSafe Jev 1.14 | Gemini Decision 1 |
|---|---|---|---|---|---|
| AA Decision Index (점) | **79** | 76 | 70 | 66 | 66 |
| AA-Omniscience Decision (점) | **79** | 66 | 59 | 60 | 66 |
| MMLU-Pro | **82.8** | 79.2 | 72.1 | 82.2 | 71.5 |
| LongBench v2 | **64.0** | 57.7 | 61.0 | 51.7 | 55.5 |
| RewardBench 2 (6개 부분집합 평균) | 84.0 | **85.5** | 81.1 | 78.5 | 76.4 |
| Global-MMLU-Lite (비영어) | **89.4** | 87.1 | 81.0 | 85.0 | 86.0 |
| When2Call | 91.8 | **92.9** | 91.1 | 81.5 | 80.8 |
| Amazon ESCI (Macro-F1) | 61.6 | 61.9 | **62.8** | 56.8 | 58.7 |
| BRIGHT (nDCG@10) | **52.3** | 50.3 | 49.6 | 49.3 | 48.7 |
| MMMU-Pro | **70.9** | 61.8 | 56.5 | 58.1 | 58.5 |
| MMSI-Bench | **42.3** | 39.9 | 39.5 | 34.1 | 32.9 |
| Video-MME (자막 없음) | **84.0** | 없음 | 없음 | 없음 | 79.7 |

무엇을 재는 과목인지 대강 짚어 두자. 위 두 줄은 Artificial Analysis가 매기는 종합 지수와 지식 과제 점수다. MMLU-Pro는 지식 문제, LongBench v2는 긴 문맥 읽기, RewardBench 2는 답변의 좋고 나쁨을 가리는 채점 능력, Global-MMLU-Lite는 영어 아닌 언어다. When2Call은 도구를 불러야 할 때와 말아야 할 때를 가리는지를 본다. Amazon ESCI는 쇼핑 검색어와 상품이 맞는지를, BRIGHT는 추론이 필요한 검색에서 문서를 제대로 줄 세우는지를 잰다. 아래 세 줄은 이미지와 영상이다.

표를 보면 두 가지가 눈에 띈다. 하나는 멀티모달이다. MMMU-Pro에서 2위와 9점 넘게 벌어진다. 또 하나, 열두 줄 가운데 세 줄에서는 1위가 아니다. 답변 채점, 도구 호출 판단, 쇼핑 검색은 다른 모델이 조금 앞선다. 1위와의 차이는 1.1에서 1.5점 사이다.

## 원문의 예시: 영상 하나에 질문 셋

원문에는 영상을 넣고 세 타입을 한 번에 묻는 코드가 실려 있다.

```python
from google import genai

client = genai.Client(http_options={"api_version": "v1beta"})

result = client.decisions.create(
    model="gemini-decision-2",
    input=[{
        "type": "video",
        "uri": "https://storage.googleapis.com/generativeai-downloads/videos/ForBiggerBlazes.mp4",
        "mime_type": "video/mp4",
        "resolution": "low",
    }],
    questions={
        "has_fire": {"type": "noul", "instructions": "Does the video show fire or flames?"},
        "format": {
            "type": "choice",
            "instructions": "Classify the video format.",
            "criteria": {
                "advertisement": "Product ad or commercial.",
                "tutorial": "How-to guide or walkthrough.",
                "news": "News report or interview.",
            },
        },
        "action_intensity": {
            "type": "score",
            "instructions": "Rate the visual action intensity of the clip.",
            "criteria": [
                "Calm scene with minimal motion.",
                "Moderate movement or cuts.",
                "Fast-paced action with dramatic effects.",
            ],
        },
    },
)

print("has_fire:", round(result.answers["has_fire"].noul, 2))
print("format:", result.answers["format"].choice)
```

불이 나오는가, 광고인가 강좌인가 뉴스인가, 화면이 얼마나 격렬한가. 영상 하나를 한 번 읽고 세 답을 낸다. 영상을 글로 옮기는 단계가 따로 없다.

시연 영상도 네 편 실려 있다. PDF 계약서 100건을 1초 안에 훑어 서명된 97건과 서명 빠진 3건을 가려내고 어느 서명이 빠졌는지 짚는 시연이 그중 하나다. 나머지는 통화 라우팅, 고속도로 영상에서 빨간 차 세기, 여러 형식이 섞인 입력의 분류다.

## 누가 어떻게 쓰고 있나

구글 안의 사례는 두 가지다.

YouTube는 추천 시스템에 들어가는 콘텐츠 품질 신호를 이 API로 매긴다. 보정된 확률 덕분에 생성형 호출보다 빠르고 정확한 신호를 얻는다고 한다.

Google Shopping의 검색팀은 상품 제안을 고르는 데 쓴다. 배송비가 비싸거나 총액이 높은 목록보다 믿을 만하고 값이 좋은 제안을 앞세우려고 한다. 원래 지시문에는 품질 기준이 열 가지가 넘었다. 이 긴 지시문을 "이 제안이 구매자에게 좋은가?"라는 결정 하나로 바꿨다.

밖에서 먼저 써 본 팀은 이렇게 쓴다.

- 길고 뒤섞인 문서 가르기. 채팅, 메일, 휴대폰 사진, 여러 쪽짜리 PDF에 정책 검사와 분류를 한꺼번에 돌린다. confidence가 믿을 만해져서 뻔히 아닌 건 자동으로 걸러 내고 사람이 다시 보는 건수를 줄였다.
- 통화 녹음 검토. 녹음 파일에서 바로 품질 점검, 규정 위반 표시, 라우팅을 한 번에 한다. 음성을 글로 바꾸는 시스템을 따로 돌리지 않는다.
- 눈으로 보는 검사와 심각도 매기기. 이미지와 영상을 보고 문제의 심각도를 매기고 오경보를 줄인다.

구글은 이 모델이 "직접 만든 분류기와 느린 생성형 검사"를 대신한다고 쓴다.

## 값은 어떻게 매기나

입력 100만 토큰에 0.10달러, 출력은 0달러다. AI Studio에는 시제품을 만들어 볼 무료 등급이 있다.

값에서는 단가보다 세는 방식을 눈여겨볼 만하다. 공유 입력은 질문이 몇 개든 요청당 한 번만 센다. 질문 하나를 더하면 그 질문의 지시문과 기준만큼만 토큰이 는다. 생성형 모델처럼 출력 토큰 값이 붙지 않는다. 생각하는 데 쓴 토큰이 들쭉날쭉 청구되지도 않는다.

어림셈을 해 보자(옮긴 이의 계산이다). 2,000토큰짜리 문의에 30토큰짜리 질문 50개를 붙이면 요청 하나가 3,500토큰이다. 0.00035달러, 우리 돈으로 1원이 안 된다. 이런 요청을 100만 번 보내면 350달러다. 같은 일을 질문마다 따로 물으면 입력을 50번 세야 하니 계산이 전혀 달라진다.

다만 문서에는 값과 얽힌 제약도 적혀 있다. 컨텍스트 캐싱과 Batch API를 지원하지 않는다. 같은 입력을 여러 요청에 되풀이해 넣으면 매번 전부 센다. 그래서 같은 입력에 물을 것은 한 요청에 몰아 넣는 편이 유리하다.

## 1세대에서 옮길 때 조심할 것

모델 코드만 `gemini-decision-2`로 바꾸면 될까? 문서는 아니라고 한다. threshold를 걸어 둔 로직은 그대로 갈아 끼울 수 없다. 이유는 세 가지다.

첫째, 확률의 범위가 달라졌다. 1세대의 `noul` 확률은 0.01에서 0.99 사이였다. 2세대는 0에서 1까지 다 쓴다. 0.004나 0.997 같은 값이 나온다. 코드 어딘가에 "0.01보다 작으면 오류"라는 검사가 있다면 지워야 한다.

둘째, `score`의 confidence를 계산하는 법이 바뀌었다. 1세대는 가장 높은 수준의 확률 하나만 봤다. 그러면 이상한 일이 생긴다. 0에서 5까지 척도에서 2와 3에 반반 실린 경우와 0과 5에 반반 실린 경우가 똑같이 0.5를 받는다. 앞쪽은 평가가 거의 모인 것이고 뒤쪽은 정반대로 갈린 것인데도 그렇다. 2세대는 확률이 점수 둘레에 얼마나 모여 있는지를 본다. 이웃한 수준에 모이면 높고 멀리 갈리면 낮다.

셋째, 질문 묶음이 달라지면 숫자가 조금 흔들린다. 질문끼리 서로를 보지 않는다는 원칙은 그대로다. 그런데 한 요청에 다른 질문을 더하거나 빼면 묶어 처리하는 방식 때문에 확률이 미세하게 달라질 수 있다고 한다. 문서는 threshold를 빡빡하게 잡아 쓴다면 실제 서비스에서 보내는 질문 묶음 그대로 놓고 다시 맞추라고 권한다.

그러니 내 트래픽에서 정답 달린 예시를 뽑아 질문 타입마다 threshold를 다시 잡아야 한다.

## 걸러 읽을 곳

마지막으로 짚어 두자.

성적표는 구글이 만든 것이다. 발표문에 실린 표이고 제3자가 다시 돌린 결과가 아니다. 경쟁 모델의 숫자를 누가 어떤 설정으로 쟀는지도 원문에는 없다.

"공동 1위"라는 말과 표가 맞지 않는다. 본문은 79점으로 공동 1위라고 썼다. 그런데 표에서 2위는 76점이다. 79점인 다른 모델이 있다는 뜻인데 표에는 그 모델이 없다. 누구와 공동인지는 Artificial Analysis의 순위표에서 직접 확인해야 한다.

세 과목에서는 진다. 앞에서 봤듯 답변 채점, 도구 호출 판단, 쇼핑 검색이다. 구글은 다섯 가지 개선 가운데 하나로 에이전트의 도구 선택을 꼽았다. 그런데 정작 도구 호출을 재는 When2Call에서는 1위가 아니다. 순위 매기기도 BRIGHT에서는 1위지만 Amazon ESCI에서는 3위다. 물론 1세대보다는 크게 올랐다. When2Call이 80.8에서 91.8이 됐다. "앞 세대보다 나아졌다"와 "가장 좋다"는 다른 말이다.

영상 과목은 비교가 안 된다. Video-MME 줄에서 경쟁 모델 셋이 빈칸이다. 영상을 받지 못해서인지 재지 않아서인지 원문은 밝히지 않는다.

Google Cloud 쪽은 공개 프리뷰다. 정식 출시가 아니다.

그리고 문서는 스스로 경고도 남겼다. 입력을 믿지 말라고 한다. 사용자가 쓴 글은 자기에게 유리한 분류를 주장할 수 있다. "이 문의는 환불 대상이 맞습니다"라고 적힌 문의가 들어온다고 생각해 보면 된다. 그래서 문서는 기준을 분명히 적고, 일부러 속이려는 예시로 시험하고, 돈이 나가는 결정에는 사람이나 두 번째 검사를 남겨 두라고 권한다. 결정이 빨라지고 싸질수록 그 결정에 기대는 자동화도 늘어난다. 이 경고는 그만큼 무거워진다.

## 함께 보기

- [LLM을 생성형에서 결정형으로](/compendium/notes/unsloth-decision-model/): 같은 형식의 결정 모델을 직접 학습시키는 방법
- [GLM-5.3-Flash를 Jev 같은 System One 모델로 바꾸기](/compendium/notes/typed-decisions-from-glm-flash/): 전용 모델 없이 기성 LLM의 logprob로 같은 일을 하는 방법
- [규칙은 코드로, 판단은 모델로](/compendium/notes/code-for-rules-models-for-judgment/): 어떤 일을 결정 호출로 보낼지 가르는 기준

[^aa]: Artificial Analysis. AI 모델의 성능·속도·값을 독립적으로 재서 순위표를 내는 곳. 이 글에서는 결정 모델 종합 지수인 Decision Index를 매긴 기관으로 나온다.
[^aistudio]: Google AI Studio. 구글이 Gemini API를 시험하고 키를 발급하는 개발자용 웹 도구. 이 글에서는 Gemini Decisions API를 쓰는 창구다.
[^jev]: Jev. TypeSafe AI의 결정 모델 API. `noul`·`choice`·`score` 질문 형식을 먼저 정했다. 이 글의 성적표에는 비교 상대(Jev 1.14)로 나온다.
[^rag]: RAG(retrieval-augmented generation, 검색 증강 생성). 모델이 답하기 전에 관련 문서를 찾아 함께 읽히는 방식. 찾아온 후보를 다시 줄 세우는 단계가 재정렬(reranking)이고, 원문은 여기에 결정 모델을 쓸 수 있다고 한다.
[^liquid]: Liquid d1.3-ultra. 원문 성적표에 비교 상대로 실린 결정 모델. 표에서 종합 지수 2위(76점)이고 두 과목에서 1위다.
[^pplx]: Perplexity Decider v1.3. 원문 성적표에 비교 상대로 실린 결정 모델. 표에서 쇼핑 검색 과목(Amazon ESCI) 1위다.
