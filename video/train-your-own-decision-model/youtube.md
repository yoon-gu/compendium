결정 모델은 직접 학습하라, 글 쓰는 LLM에서 확률만 꺼내는 원리와 헤드 학습법 (Gradiated)
태그: 결정 모델, decision model, 결정 모델 학습, train your own decision model, Gradiated, linden-1, grad, PostHog, Charley Carriero, 파인튜닝, fine-tuning, 헤드 학습, trainable head, frozen model, 과적합, overfitting, 분류 모델, LLM 분류, 확률 보정, calibration, confidence, 엔트로피, prefill, decode, 로짓, logprob, 출력 토큰, Gemma, KnowLine, TypeSafe Jev, GPT-6 Luna, OpenRouter, Decision Index, 오픈 웨이트, open weight, 프롬프트 인젝션, 콘텐츠 검수, 라우팅, 라벨 데이터, post-training, LLM 비용, AI 에이전트, 모델 카드, model card, 벤치마크, When2Call, 분류기, AI 뉴스, 듣는편람

스팸인지 아닌지 가리는 일을 하루에 백만 번 한다면, 그 일에 무엇이든 아는 큰 LLM이 필요할까요? 글 쓰는 모델은 어떻게 글을 한 글자도 쓰지 않고 확률만 내놓는 결정 모델이 될까요?
Gradiated의 Charley Carriero가 2026년 12월 21일에 쓴 글 "You probably want to train your own decision model."을 14장면으로 풀어 읽습니다. 원리부터 직접 학습하는 법, 그리고 회사가 낸 성적표를 어떻게 걸러 읽을지까지 다룹니다.

글의 주장은 두 가지입니다. 되풀이되는 판단에는 작고 잘 학습된 결정 모델이 맞고, 그런 모델은 공개된 모델에서 시작하면 직접 만들 수 있다는 것입니다.

원리는 이렇습니다. 글 쓰는 모델의 일은 읽기(prefill)와 쓰기(decode)로 나뉩니다. 결정 모델은 쓰기를 통째로 건너뜁니다. 그리고 첫 토큰을 고르기 직전의 확률에서 보기 글자 A, B, C만 남기고 합이 100%가 되게 다시 나눕니다. 그래서 출력 토큰이 0입니다.

내 일에 맞추는 방법으로 글쓴이는 헤드 학습을 권합니다. 기반 모델 linden-1은 고정하고 뒤에 붙인 작은 층만 학습합니다. 정답 달린 사례는 500개 이상, 되도록 수천 개가 필요하다고 합니다. 학습 도구 grad의 예제는 1,733건으로 프롬프트 인젝션을 가려내는 모델을 만들고, 비용 상한을 1달러로 겁니다.

다만 이 글은 자사 모델과 도구를 알리는 글입니다. 성적표는 회사가 직접 잰 것이고, 격차가 큰 세 시험은 그 시험의 학습용 문제로 가르친 것이며, 속도는 잰 조건이 다릅니다. 무엇보다 헤드를 붙이면 정확도가 얼마나 오르는지 보여 주는 숫자가 글에 없습니다.

이런 분께 맞습니다
- 분류, 검수, 라우팅을 큰 LLM에 맡기고 있는데 더 싸고 빠른 길이 궁금한 개발자
- 정답 달린 데이터가 수백 건 있고, 그걸로 내 모델을 만들 수 있는지 알고 싶은 분
- 결정 모델이 출력 토큰 0으로 답하는 원리를 그림으로 이해하고 싶은 분

{챕터}

원문(영어): https://gradiated.com/library/train-your-own-decision-model/
한국어 번역·정리 노트: https://yoon-gu.github.io/compendium/notes/train-your-own-decision-model/
함께 보기, 같은 형식을 구글이 API로 내놓은 Gemini Decision 2: https://youtu.be/IfnusysJMwA

화면의 그림과 애니메이션은 원문 그림을 쓰지 않고 새로 그렸습니다. 수치는 원문과 그 글이 링크한 모델 카드, 학습 문서에서 옮겼습니다. 확신 점수의 계산식은 옮긴 이가 숫자를 맞춰 본 것이고 회사가 밝힌 정의가 아닙니다. 설명용으로 지어낸 막대는 화면에 따로 적었습니다.

AI 사용 안내: 원문 정리와 대본 작성에 AI(Claude)를 썼고, 나레이션은 AI 음성(Typecast)입니다.

듣는편람은 읽을 만한 글을 골라 한국어로 풀어 읽어 주는 채널입니다. 구독하시면 매주 한 편씩 받아 보실 수 있어요.

#결정모델 #파인튜닝 #LLM
