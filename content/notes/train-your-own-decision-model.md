---
title: "결정 모델은 직접 학습하는 편이 낫다: 채팅 모델에서 확률을 꺼내는 원리와 헤드만 학습하는 법"
date: 2026-12-25
draft: false
math: true
youtube: "uKyJYUhx0IY"
source_url: "https://gradiated.com/library/train-your-own-decision-model/"
author: "Charley Carriero (Gradiated)"
tags: ["AI", "LLM", "결정 모델", "파인튜닝", "분류", "캘리브레이션", "Gemma", "오픈 웨이트", "Gradiated", "블로그"]
summary: "Gradiated가 오픈 웨이트 결정 모델 linden-1과 학습 도구 grad를 알리는 글이다. 되풀이되는 판단에는 큰 범용 LLM보다 작고 잘 학습된 결정 모델이 맞다고 주장한다. 채팅 모델은 읽기 단계만 돌리고 첫 토큰 확률에서 보기 글자만 남기면 결정 모델이 된다. 내 일에 맞추려면 기반 모델은 고정하고 작은 헤드만 학습하면 되고, 정답 달린 사례는 500개 이상, 되도록 수천 개를 권한다. 다만 성능 비교는 자사 측정이고 헤드 학습의 효과를 보여 주는 수치는 글에 없다."
---

> **원문:** [You probably want to train your own decision model.](https://gradiated.com/library/train-your-own-decision-model/) Gradiated Library, 2026-12-21
>
> **저자:** 찰리 캐리에로(Charley Carriero). Gradiated[^gradiated]의 테크니컬 스태프다. 회사 소개 글을 보면 데이터 과학자로 일을 시작했고 여러 스타트업에서 소프트웨어 엔지니어로 일했다.
>
> 아래는 원문의 흐름을 따라 요약하고 해설을 붙인 노트다. 원문은 자사 모델 linden-1과 학습 도구 grad를 알리는 글이다. 본문에 없는 수치는 글이 링크한 모델 카드와 학습 문서에서 가져왔고 그때마다 출처를 적었다. 어떻게 걸러 읽을지는 끝에 따로 적었다.

## 한눈에 보기

스팸인지 아닌지 가리는 일을 하루에 백만 번 한다고 하자. 그 일에 무엇이든 아는 큰 모델이 필요할까? 이 글의 답은 "아니다"이다. 작고 잘 학습된 결정 모델이면 된다. 그리고 그런 모델은 생각보다 쉽게 직접 만들 수 있다고 한다.

| 항목 | 내용 |
|---|---|
| 주장 | 되풀이되는 판단에는 작고 잘 학습된 결정 모델(decision model)이 가장 빠르고 정확하다 |
| 원리 | 채팅 모델의 읽기 단계만 돌린다. 첫 토큰 확률에서 보기 글자(A, B, C)만 남기고 합이 1이 되게 다시 나눈다 |
| 출발점 | linden-1. Gemma 4 31B[^gemma] 계열의 오픈 웨이트(open-weight) 결정 모델, Apache-2.0 |
| 방법 | 기반 모델은 고정하고 뒤에 붙인 작은 헤드만 학습한다 |
| 데이터 | 정답 달린 결정 사례 500개 이상, 되도록 수천 개 |
| 도구 | grad. MIT 라이선스의 오픈소스 후속 학습(post-training) 도구. 나온 지 겨우 일주일 |
| 주의 | 성능 비교는 Gradiated가 직접 잰 것이다. 헤드 학습의 효과를 보여 주는 수치는 글에 없다 |

## 먼저, 결정 모델이란 무엇인가

참고: [Gradiated 학습 문서 Decision models](https://www.gradiated.com/docs/training/recipes/decision-model/), [SystemOne SDK 문서](https://www.gradiated.com/docs/systemone-sdk/)

언어 모델은 글을 만들라고 지은 기계다. 읽는 쪽이 사람이면 글이 좋은 답이다. 그런데 읽는 쪽이 프로그램이면 어떨까? 프로그램은 결과가 무엇인지, 그 결과가 맞을 확률이 얼마인지만 알면 된다. 이야기는 필요 없다.

결정 모델은 그것만 돌려주게 고친 언어 모델이다. 입력(state)과 질문 목록을 한 번 읽고 질문마다 보기별 확률을 낸다. 글자는 하나도 만들지 않는다. 형식은 TypeSafe AI의 Jev[^jev]가 정한 것을 그대로 쓴다. 질문은 세 가지다.

| 타입 | 쓰임 | 돌려받는 것 |
|---|---|---|
| `choice` | 정해 둔 보기 중 하나 | 고른 보기, 보기별 확률, confidence |
| `noul` | 예/아니요 | '예'일 확률(0-1). 기준선은 쓰는 쪽이 정한다 |
| `score` | 순서가 있는 척도 | 척도 위의 점수. 세 수준이면 0에서 2 사이, 소수점 가능 |

이 블로그에서는 [Gemini Decision 2 노트](/compendium/notes/gemini-decision-2/)에서 같은 형식을 자세히 다뤘다. 여기서는 코드 하나만 견줘 본다. 뒤쪽은 Gradiated 문서의 예시를 줄인 것이다. 앞쪽은 견주려고 옮긴 이가 같은 일을 생성형 호출로 적었다. 고객 문의를 어느 부서로 보낼지 정한다.

보통 방식:

```python
# 생성형 모델에게 보기 중 하나만 쓰라고 시키고, 나온 글자를 다시 해석한다
prompt = f"""문의: {ticket}
billing, technical, other 중 하나로만 답해라."""

text = llm.generate(prompt)          # 답이 토큰 하나씩 생성된다. 설명이 덧붙어 나오기도 한다
dept = text.strip().lower()          # "Billing." 이나 "결제 문의입니다" 가 오면 여기서 어긋난다
if dept not in ("billing", "technical", "other"):
    dept = "other"                   # 얼마나 확신하고 골랐는지는 끝내 모른다
```

결정 모델:

```python
# 입력 하나에 질문 하나. 글은 한 글자도 생성되지 않는다(출력 토큰 0)
from typesafe_sdk import Choice, TypeSafeClient

with TypeSafeClient(base_url="https://api.gradiated.com",
                    api_key=os.environ["GRADIATED_API_KEY"],
                    model="gradiated/linden-1") as client:
    response = client.system_one(
        state={"ticket": ticket},
        questions={"category": Choice(
            instructions="Choose the department for this ticket.",
            criteria={"billing": "Charges or payments",
                      "technical": "Something is broken",
                      "other": "Anything else"})},
    )

answer = response.choices["category"]
print(answer.choice)                 # 해석할 글이 없다. 보기 이름이 그대로 온다
print(answer.probabilities)          # 보기마다 확률이 온다. 낮으면 사람에게 넘기면 된다
```

Jev용 SDK를 주소만 바꿔 그대로 쓴다. 형식이 호환되기 때문이다.

## 결정 모델은 새 범주가 아니다

글 첫머리에 숫자가 두 개 나온다. OpenRouter[^openrouter]에 결정 모델이 처음 올라온 것은 13주 전이고 그 모델이 Jev였다. 그런데 지금은 OpenRouter 전체 요청의 21%가 결정 모델로 간다고 한다.

이걸 새로운 모델 범주로 볼 수도 있다. 저자는 다르게 본다. 전통 머신러닝 분류기가 한 번 더 진화한 것으로 보는 편이 훨씬 단순하다고 한다. 분류기도 가능한 결과의 목록과 결과마다 확률을 돌려주기 때문이다.

그러면 결정 모델은 얼마나 커야 할까? 저자가 보기에는 아주 클 필요가 없다. 넓은 분야를 두루 잘하려면 모델이 커야 한다. 결정 모델은 대개 일의 종류가 바뀌지 않는 작업 흐름에 박혀 쓰인다. 콘텐츠 검수나 보안 검사처럼 같은 판단을 대량으로 되풀이하는 일이다. 저자는 이런 일에서 작고 잘 학습된 모델이 가장 빠르고 가장 정확하다고 쓴다.

그럼 그런 작은 모델은 어떻게 얻는가? Gradiated도 그게 궁금했다고 한다. 그래서 실험 삼아 linden-1을 학습했다. 기존 결정 모델을 얼마나 빨리, 쉽게, 싸게 넘어설 수 있는지 보려는 실험이었다. 저자는 생각보다 훨씬 쉬웠고 하루 학습으로 Jev를 앞섰다고 적는다. 이 말을 어떻게 읽어야 하는지는 끝에서 다시 본다.

## 채팅 모델은 어떻게 결정 모델이 되는가

어떤 채팅 모델로도 결정 모델을 만들 수 있다. 다만 이미 결정용으로 고쳐 놓은 모델에서 시작하면 훨씬 쉽다. 저자는 무엇을 고쳤는지 알아야 기반 모델을 이해할 수 있다며 원리부터 설명한다.

예시 질문은 장난스럽다. "개를 위한 우버를 만들어야 할까?" 보기는 A "그렇다, 개가 운전한다면", B "그렇다, 개가 운전하지 않는다면", C "아니다"이다.

같은 질문에 Gemma 4 31B는 글로 답한다. "C. 아니다"로 시작해 면허 문제, 다람쥐를 보면 경로를 벗어날 위험, 털 청소비까지 농담 섞인 설명을 늘어놓는다. 출력 토큰이 171개다. Gemma를 고쳐 만든 linden-1은 이렇게 답한다.

```json
{
  "model": "gradiated/linden-1",
  "answers": {
    "uber_for_dogs": {
      "type": "choice",
      "choice": "No",
      "confidence": 0.162,
      "probabilities": {
        "Yes, if dogs are the drivers": 0.115,
        "Yes, if dogs are not the drivers": 0.295,
        "No": 0.590
      }
    }
  },
  "usage": { "input_tokens": 209, "cached_input_tokens": 0, "output_tokens": 0 }
}
```

보기마다 확률이 있고 출력 토큰은 0이다. 어떻게 0일 수 있을까?

### 읽기와 쓰기는 따로 돈다

트랜스포머(Transformer) 모델이 질문을 받아 답을 쓰는 일은 두 단계로 나뉜다.

1. 프리필(prefill). 입력 토큰을 전부 모델에 통과시킨다. 입력 토큰은 한꺼번에 나란히 처리할 수 있다. 다 처리하면 첫 출력 토큰이 나오고 이 단계가 끝난다. 이때 모델은 무엇을 물었는지 파악한 상태이고 그 내용을 캐시에 담아 둔다.
2. 디코드(decode). 첫 출력 토큰을 모델에 넣어 둘째 토큰을 만든다. 둘째를 넣어 셋째를 만든다. 멈춤 토큰이 나올 때까지 하나씩 되풀이한다.

이해하는 단계와 글을 쓰는 단계가 깨끗이 갈려 있다. 그래서 결정 모델은 둘째 단계를 하지 않아도 된다. 모델 자체는 바뀌지 않는다. 돌리는 방식만 디코드를 건너뛰게 바꾼다.

엄밀히 말하면 프리필 끝에 첫 토큰이 하나 나오기는 한다. 저자도 이걸 짚는다. 그 토큰은 결정이 아니고 쓰이지도 않는다. 그래서 0으로 센다.

### 보기 글자만 남긴다

그럼 결정은 어디서 나오는가? 첫 토큰을 고르기 직전의 확률에서 나온다.

프리필이 끝나면 모델은 어휘(vocabulary)에 든 모든 토큰에 "다음에 올 확률"을 매긴다. Gemma의 어휘는 262,144개다. 채팅 모델은 여기서 가장 그럴듯한 토큰을 뽑아 글을 시작한다. 우리는 26만 개 가운데 보기 세 개에 걸친 분포만 원한다.

보기에 대문자를 붙인 데는 이유가 있다. Gemma의 어휘에서 대문자 한 글자는 저마다 토큰 하나다. 그리고 모델은 프롬프트를 읽으면서 보기 앞에 붙은 글자와 그 보기를 연결해 둔다.

그렇다면 다른 건 다 그대로 두고 토큰을 고르는 순간에만 대문자 토큰밖에 없는 척하면 어떨까? 실제로 그렇게 한다. 26만 개 가운데 A, B, C의 확률만 꺼내고 셋의 합이 1이 되게 다시 나눈다. 그 결과가 위 응답의 11.5%, 29.5%, 59.0%다.

이 개조는 결정 질문 형식의 프롬프트로 학습시켜 굳힌다. 저자는 모든 결정 모델이 꼭 이 방식으로 트랜스포머를 고치는 것은 아니지만 큰 줄기는 비슷하다고 덧붙인다.

> 해설: 이 블로그의 앞선 노트 두 편과 견줘 볼 만하다. [GLM-5.3-Flash 노트](/compendium/notes/typed-decisions-from-glm-flash/)는 학습 없이 기성 모델의 한 자리 logprob만 읽었다. 발상이 같다. linden-1은 거기에 학습을 더해 그 한 자리의 확률을 믿을 만하게 다듬은 셈이다. [Unsloth 노트](/compendium/notes/unsloth-decision-model/)의 모델은 길이 다르다. 어휘 확률을 쓰지 않고 따로 붙인 헤드가 보기마다 점수를 매긴다.

### confidence 0.162는 어디서 나왔나

응답을 다시 보자. '아니다'의 확률은 0.590인데 confidence는 0.162다. 왜 이렇게 낮을까? 계산법은 글에 없다. 옮긴 이가 맞춰 보니 엔트로피로 계산한 값과 일치한다.

$$\text{confidence} = 1 - \frac{H(p)}{\log k}, \qquad H(p) = -\sum_i p_i \log p_i$$

보기가 $k=3$개이고 확률이 0.115, 0.295, 0.590이면 $H(p) \approx 0.920$, $\log 3 \approx 1.099$이다. 그래서 $1 - 0.920/1.099 \approx 0.162$가 된다. 확률이 한 보기에 몰리면 1에 가까워지고 고르게 퍼지면 0에 가까워지는 값이다. 59%로 골랐어도 나머지 둘에 41%가 흩어져 있으니 확신은 낮다고 본 셈이다. 다만 숫자가 맞아떨어질 뿐이고 Gradiated가 밝힌 정의는 아니다.

## linden-1은 어떻게 나왔나

Gradiated는 Gemma를 직접 개조하지 않았다. 이미 개조된 결정 모델 KnowLine-31B[^knowline]에서 시작했다. 저자는 이 기반 모델이 손대기 전부터 자기들이 고른 벤치마크 지수에서 Jev와 GPT-6 Luna[^luna]보다 나았다고 쓴다. 여기에 상업적으로 써도 되는 공개 데이터로 전체 파인튜닝(full fine-tune)을 했다. 결과는 정확도와 보정(calibration)에서 "소폭 개선"이다. 저자가 직접 고른 표현이다.

모델 카드에 적힌 학습 내용은 이렇다. 두 단계에 걸쳐 약 150만 행을 썼고 GPU 시간으로 약 101시간이 들었다. 처음 체크포인트와 학습을 마친 체크포인트를 반반 섞어 가중치로 공개했다.

결과 수치는 글에 없고 모델 카드에 있다. 카드의 표를 옮긴다. 따로 적지 않은 숫자는 정확도(%)이고 굵은 글씨는 그 줄의 1위다.

| 벤치마크 | linden-1 | TypeSafe Jev 1.14 | GPT-6 Luna |
|---|---|---|---|
| Decision Index 0.3[^di] 공개 시험 (점) | **71.3** | 60.5 | 47.3 |
| JevBench (공개 분할 231문항) | **92.2** | 88.3 | 89.6 |
| Amazon ESCI (Macro-F1) | **63.6** | 56.9 | 53.7 |
| New Yorker 캡션 대회 | **87.1** | 72.0 | 69.5 |
| PubMedQA | **81.3** | 79.4 | 71.9 |
| Global-MMLU-Lite (비영어) | 84.2 | **84.7** | 80.4 |
| When2Call | **91.2** | 81.9 | 69.1 |
| 보정 오차 ECE (여섯 과목 평균, 낮을수록 좋음) | **0.030** | 0.067 | 0.093 |

속도도 카드에 있다. 150토큰쯤 되는 게시판 댓글에 예/아니요 질문 하나를 물으면 linden-1이 53ms, Jev가 165ms, GPT-6 Luna가 334ms다. 값은 모델 소개 페이지에 입력 100만 토큰당 0.02달러로 적혀 있다. Gemini Decision 2가 0.10달러였으니 5분의 1이다.

저자는 linden-1을 범용 결정 모델이자 더 학습하기 좋은 기반이라고 정리한다. 글의 본론은 여기서부터다.

## 내 일에 맞춘 모델: 헤드만 학습한다

좋은 기반이 있으면 그 위에서 내 일에 맞춘 모델을 후속 학습으로 만들 수 있다. 방법은 여럿이다. 저자는 그중 하나를 가장 단순하고 여기에 가장 잘 맞는다고 꼽는다. 고정한 기반 모델에 학습 가능한 헤드(trainable head)를 붙이는 방법이다.

고정(frozen)한다는 것은 기반 모델의 가중치를 건드리지 않는다는 뜻이다. 그 가중치는 학습에 들어가지 않는다. 대신 모델 뒤에 층을 몇 개 덧붙인다. 이것이 헤드다. 조금 커진 새 모델은 고정된 모델이 원래 냈을 답을 그대로 볼 수 있다. 새로 붙은 가중치는 그 답 위에 얹을 보정값만 배운다. 최종 답은 linden-1의 답에 헤드의 보정을 더한 것이다.

왜 이 방법인가? 저자의 답은 데이터 크기다. 작은 데이터셋으로 전체 파인튜닝을 하면 대개 어리석은 일이 된다. 바뀔 수 있는 파라미터가 많으면 모델이 작은 데이터에 과적합(overfitting)하기 쉽다. 예시를 외워 버리고 새 입력에서는 틀린다는 말이다. 헤드는 작다. 배울 것이 적으니 훨씬 적은 데이터로도 좋은 결과를 볼 수 있다. 저자는 이 방법이 놀랄 만큼 효과가 크고 아주 빠르고 시도하는 값이 매우 싸다고 쓴다.

데이터는 얼마나 있어야 할까? 정답이 달린 결정 사례가 **500개 이상** 있으면 시작할 수 있다. 수천 개면 훨씬 좋다. 결정은 맞았는지 틀렸는지 채점하기가 원래 쉽다. 그래서 저자는 데이터를 모으는 일이 그리 어렵지 않을 것이라고 본다. 한 문장이 눈에 띈다. 후속 학습 체계를 다 갖춘 팀보다 좋은 결정 모델을 학습시킬 데이터가 있는 팀이 더 많을 것이라고 한다.

## grad로는 몇 줄인가

Gradiated는 그 틈을 메우겠다며 grad[^grad]를 내놓았다. 오픈소스 후속 학습 도구이고 linden-1에 헤드를 붙여 학습하는 레시피가 들어 있다. 쓰는 쪽은 정답 달린 데이터만 준비하면 되고 나머지는 미리 맞춰져 있다고 한다.

학습 문서를 보면 데이터는 한 줄에 한 건씩 적는다. 입력(`state`), 질문(`questions`), 정답(`expected_output`)이 들어간다.

```json
{
  "state": { "ticket": "I was charged twice. Please fix this today." },
  "questions": {
    "category": {
      "type": "choice",
      "instructions": "Choose the department for this ticket.",
      "criteria": { "billing": "Charges or payments", "technical": "Something is broken", "other": "Anything else" }
    }
  },
  "expected_output": { "category": "billing" }
}
```

문서의 예제는 프롬프트 인젝션 시도를 가려내는 모델이다. 라벨 달린 프롬프트 1,733건으로 학습한다. 파이썬으로는 이렇다(문서의 코드를 줄였다).

```python
from pydantic import BaseModel
from grad import Grad
from grad.recipes import DecisionModelRecipe

client = Grad(api_key=os.environ["GRADIATED_API_KEY"])

class Injection(BaseModel):          # 모델이 답할 질문. 예/아니요 하나
    injection: bool

# 1. 정답 달린 기록을 올린다
dataset = client.datasets.push("injection-examples", "./prompt-injection.jsonl")

# 2. 학습한다. 기반은 gradiated/linden-1, 비용 상한은 1달러
recipe = DecisionModelRecipe(schema=Injection)
run = client.runs.create(dataset=dataset, name="injection-detector",
                         recipe=recipe, max_cost_usd=1).wait()

# 3. 배포하고 4. 부른다
client.deploy(run, model="injection-detector")
detector = client.decision("injection-detector", schema=Injection)
answer = detector.decide({"text": user_message})   # answer.injection: bool
```

문서에 적힌 세부는 다음과 같다.

- 기록의 15%를 떼어 시험용으로 쓰고 나머지로 학습한다. 시험용 기록은 confidence를 보정하는 데도 쓰고 linden-1이 원래 냈을 답과 견주는 데도 쓴다.
- 정답이 없는 기록과 8,192토큰을 넘는 기록은 건너뛴다.
- `--plan`을 붙이면 학습을 시작하지 않고 예상 비용과 시간만 보여 준다. `--max-cost-usd`로 상한을 걸면 거기서 멈추고 저장한다.
- 결과 화면에는 정확도와 보정이 나온다.

학습은 Gradiated의 GPU에서 해도 되고 자기 GPU에서 해도 된다. 만든 모델은 웹에서 시험해 볼 수 있고, 내려받아 직접 서빙하거나 Gradiated Cloud에 올릴 수 있다. 레시피가 답답하면 Trainer API로 더 자유롭게 짤 수 있다고 한다. 글 끝에는 grad가 나온 지 겨우 일주일이라는 말이 붙어 있다.

## 걸러 읽을 곳

이 글은 제품 소개다. 그 점을 염두에 두고 다섯 군데를 짚어 둔다.

첫째, "하루 학습으로 Jev를 앞섰다"는 말이다. 같은 글 뒤쪽에서 저자는 출발점인 KnowLine-31B가 이미 Jev보다 나았고 linden-1의 개선은 소폭이라고 쓴다. 그러니 앞선 힘의 대부분은 남이 만든 기반 모델에서 왔다. 이건 글의 주장을 깎기보다 오히려 받쳐 준다. 좋은 공개 기반에서 시작하면 쉽다는 게 글의 요지다. 다만 "하루"는 가볍게 읽어야 한다. 모델 카드에는 150만 행과 GPU 101시간이 적혀 있다. 하루와 101시간이 어떻게 맞는지는 글에 없다.

둘째, 성적표는 Gradiated가 직접 돌린 것이다. 카드는 세 모델을 같은 문항과 같은 채점기로 쟀다고 밝힌다. 그래도 제3자의 측정은 아니다. 표 안에도 걸리는 데가 있다. 비영어 과목에서는 Jev가 조금 앞선다. 그리고 Amazon ESCI, When2Call, New Yorker 세 과목은 그 벤치마크의 학습용 분할을 linden-1 학습에 썼다. 시험 문항은 걸러 냈다지만 카드 스스로 "분포 안 결과"라고 적는다. 개별 과목 가운데 Jev와 격차가 가장 큰 곳이 바로 이 세 과목이다. 종합 지수는 GitHub에 공개된 지수다. [Gemini 노트](/compendium/notes/gemini-decision-2/)에 나온 Artificial Analysis의 지수와는 다르다. 두 표의 점수를 나란히 놓고 견주면 안 된다.

셋째, 속도 비교는 조건이 다르다. linden-1은 GPU 한 장에서 혼자 돌리고 같은 기계에서 불렀다. Jev와 GPT-6 Luna는 공개 API를 거쳤다. 이 점은 카드에도 적혀 있다. 입력이 길어지면 순서가 뒤집힌다. 약 1,000토큰부터는 Jev가 더 빠르다. 8,500토큰짜리 문서에서는 linden-1이 367ms, Jev가 219ms다. 짧은 입력을 정확도 때문에 두 번 읽는 설계라고 한다. SDK 문서에 따르면 약 3,000토큰 이하 요청은 사용량도 길이의 두 배쯤으로 잡힌다. 0.02달러라는 단가를 볼 때 함께 셈해야 한다.

넷째, 정작 핵심인 헤드 학습에는 수치가 없다. 헤드를 붙이면 정확도가 얼마나 오르는지, 500개와 5,000개가 얼마나 다른지 보여 주는 실험이 글에도 문서에도 없다. "놀랄 만큼 효과가 크다"는 말뿐이다. 500개라는 숫자도 경험칙으로 읽어야 한다. grad는 나온 지 일주일 된 도구다.

다섯째, linden-1의 한계도 카드와 문서에 적혀 있다. 글자만 받는다. 이미지나 음성은 못 받는다. 문맥은 32K 토큰까지다. 학습과 평가를 거의 영어로만 했고 다른 언어 성능은 재지 않았다. 근거가 어느 쪽으로도 없을 때 예/아니요 답이 '예' 쪽으로 기운다. 한국어 문의를 가르는 데 쓰려면 직접 재 봐야 한다.

## 맺으며

지난 석 달의 흐름을 놓고 보면 이 글의 자리가 보인다. TypeSafe가 형식을 냈다. 여러 회사가 따라왔다. 구글이 들어왔다. 여기까지는 남이 만든 모델을 API로 빌려 쓰는 이야기였다. 이 글은 그다음 걸음이다. 공개된 가중치를 받아다 내 데이터로 고쳐 쓰라고 한다.

이 주장은 오래된 상식으로 돌아가는 길이기도 하다. 저자 말대로 결정 모델은 분류기의 진화다. 분류기는 원래 자기 데이터로 학습해 쓰던 물건이다. 달라진 건 출발점이다. 빈 모델이 아니라 세상 지식을 이미 읽은 31B 모델에서 시작한다. 그래서 정답 500개로도 해 볼 만하다는 것이다.

그 말이 맞는지는 아직 모른다. 글에 그 증거가 없기 때문이다. 다만 확인하는 값은 싸다. 정답 달린 사례가 수백 건 있는 팀이라면 1달러 상한을 걸고 직접 돌려 보면 된다.

## 함께 보기

- [글을 쓰지 않는 Gemini](/compendium/notes/gemini-decision-2/): 같은 형식을 구글이 API로 내놓은 발표. 결정 모델과 세 가지 질문 타입을 자세히 풀었다
- [LLM을 생성형에서 결정형으로](/compendium/notes/unsloth-decision-model/): 작은 LLM에 헤드를 달아 LoRA로 결정 모델을 학습하는 다른 길
- [GLM-5.3-Flash를 Jev 같은 System One 모델로 바꾸기](/compendium/notes/typed-decisions-from-glm-flash/): 학습 없이 한 자리의 logprob만 읽어 같은 일을 하는 방법

[^gradiated]: Gradiated. 모델 학습과 추론 서비스를 파는 회사. 사이트에는 PostHog가 소유한 브랜드라고 적혀 있다. 이 글의 모델 linden-1과 도구 grad를 만들었다.
[^gemma]: Gemma. 구글의 오픈 웨이트 LLM 계열. 이 글에서는 Gemma 4 31B가 linden-1의 뿌리가 되는 채팅 모델이다.
[^jev]: Jev. TypeSafe AI의 결정 모델 API. `noul`·`choice`·`score` 질문 형식을 정했다. 이 글에서는 OpenRouter에 처음 올라온 결정 모델이자 linden-1의 비교 상대(Jev 1.14)로 나온다.
[^openrouter]: OpenRouter. 여러 회사의 모델을 한 API로 묶어 부르게 해 주는 중개 서비스. 이 글에서는 결정 모델이 얼마나 쓰이는지를 보여 주는 통계의 출처다.
[^knowline]: KnowLine-31B. PelaAI가 Gemma 4 31B를 결정용으로 고쳐 공개한 모델(Apache-2.0). linden-1은 이 모델의 체크포인트에서 학습을 시작했다.
[^luna]: GPT-6 Luna. 모델 카드에 따르면 OpenAI의 Decisions API로 부르는 모델. 이 글에서는 Jev와 함께 linden-1의 비교 상대다.
[^di]: Decision Index 0.3. GitHub(`apolinario/decision-index`)에 공개된 결정 모델 벤치마크 묶음. Gradiated가 linden-1을 재는 종합 지수로 골랐다.
[^grad]: grad. Gradiated가 MIT 라이선스로 공개한 후속 학습 도구(`Gradiated/grad`). 명령줄 도구와 SDK로 데이터를 올리고 학습하고 배포한다. 이 글에서는 linden-1에 헤드를 붙여 학습하는 레시피를 제공한다.
