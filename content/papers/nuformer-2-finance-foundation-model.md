---
title: "NuFormer 2.0: 차세대 금융 파운데이션 모델"
date: 2026-12-30
draft: false
math: true
source_url: "https://arxiv.org/abs/2612.30145"
author: "Aman Gupta, Shao Tang, Daniel Braithwaite 외 (Nubank)"
tags: ["AI", "Finance", "Foundation Model", "Credit Risk", "Sequence Model", "Distillation", "Nubank"]
summary: "Nubank가 고객의 금융 이벤트 이력으로 학습한 파운데이션 모델 NuFormer 2.0의 기술 보고서. 과제 프롬프트를 받는 공유 디코더 하나가 부도·연체·지출·잔액·손실 심도 등 40개 타깃을 예측한다. 가장 큰 2.1은 파라미터 20억 개, 컨텍스트 32K 토큰이고, 약 9조 토큰 위치로 학습했다. 브라질 신용카드 리스크 예측의 누적 향상폭은 약 3.4 AUC 퍼센트포인트다."
---

짧은 요약은 [/notes/nuformer-2-finance-foundation-model/](/compendium/notes/nuformer-2-finance-foundation-model/)에서 볼 수 있다.

> **원문:** [NuFormer 2.0: The next generation of finance foundation models](https://arxiv.org/abs/2612.30145). Aman Gupta, Shao Tang, Daniel Braithwaite 외, Nubank, 기술 보고서(2026년 11월 10일), arXiv 2612.30145v1, CC BY 4.0
>
> **저자:** 교신저자는 Nubank AI Core 팀의 아만 굽타(Aman Gupta), 샤오 탕(Shao Tang), 대니얼 브레이스웨이트(Daniel Braithwaite)다. 브레이스웨이트는 이 보고서의 전작인 NuFormer 1.0 논문(Your spending needs attention, arXiv 2507.23267)의 제1저자이고, 굽타도 그 논문의 공저자다. 굽타와 탕은 이 보고서가 인용하는 Nubank 기술 블로그의 MFU 개선 글을 함께 썼다. 전체 저자 명단은 글 끝에 있다.
>
> 아래 글은 원문 보고서의 순서와 서술을 최대한 따라가며 한국어로 옮긴 것이다. 그림·표·수식 번호는 한국어 PDF와 같다. 그림 속 글자는 원문 그대로다.

**PDF 다운로드**

- [한국어 번역본 PDF](/compendium/papers/nuformer-2-finance-foundation-model.pdf): 원문 레이아웃을 보존한 한국어판
- [arxiv 원문 PDF](/compendium/papers/nuformer-2-finance-foundation-model-original.pdf)

## 초록

우리는 **NuFormer 2.0**을 소개한다. 순차적 사용자 이벤트로부터 학습해 고객의 미래 금융 결과를 예측하는 금융 파운데이션 모델(foundation model) 제품군이다. 과제 조건부(task-conditioned) 공유 디코더 하나가 다섯 범주(부도, 연체, 지출, 잔액, 손실 심도)에 걸친 40개 예측 타깃을 상품·고객군·예측 기간별로 지원한다. 가장 큰 구성인 NuFormer 2.1은 파라미터 **20억 개**, 컨텍스트 윈도우 **32K** 토큰에 이른다. 앞서 발표한 NuFormer 1.0과 견주면 파라미터 수는 약 **6배**, 컨텍스트 길이는 약 **16배**다.

NuFormer 2.0은 금융 이력에 대한 다음 토큰 예측(next-token prediction)과 수치 결과에 대한 병렬 토큰 예측(parallel token prediction)으로 학습한다. 2.1에서는 이 학습 구성을 사전학습(pretraining)과 파인튜닝(fine-tuning)을 합쳐 추정 **9조** 토큰 위치 규모로 키웠다. 새 모델은 Gated DeltaNet(GDN) 선형 어텐션(linear attention)과 소프트맥스 어텐션(softmax attention)을 함께 쓴다. 전체 어텐션(full attention) 모델과 비교하면 긴 시퀀스에서 더 빨리 학습하고 예측 성능도 더 좋다.

2025년의 NuFormer 1.0부터 2.1까지, 브라질 신용카드 리스크 예측에서 얻은 향상을 합치면 약 **3.4 AUC 퍼센트포인트로, 우리가 통상 잡는 연간 향상 기준치의 6.8배**다. NuFormer 2.0은 이제 콜롬비아와 멕시코 같은 시장에서도 리스크 예측을 개선하고 있다. 2.0 학습 스택은 1.0 스택에 비해 **모델 FLOPs 활용률(model FLOPs utilization)을 세 배 넘게** 끌어올려 Blackwell GPU에서 **40% 가까이**에 이르렀고, 학습 처리량(throughput)을 **2.7배**로 늘렸다. 2.0 교사 모델을 NuFormer 2.0 Mini로 증류(distillation)하면 예측 품질은 거의 그대로이면서 **프로덕션 시퀀스 추론 처리량은 4.4배**, **시퀀스 모델 파라미터는 3.8분의 1**이 된다.

NuFormer 2.0은 언어 모델 규모의 학습을 금융에 들여온다. 이로써 Nubank가 사업하는 어느 나라에서든, 자리를 잡은 브라질 사업부터 빠르게 크는 콜롬비아 사업까지, 최고 수준의 금융 예측을 위한 파운데이션 모델을 쓸 수 있게 된다.

<img src="/compendium/papers/nuformer-2-finance-foundation-model/abstract-overview.png" alt="" />

**그림 1.** **NuFormer 2.0**은 공유 디코더 하나로 순차적 사용자 이벤트에서 **40개 금융 예측 타깃**을 모델링한다. NuFormer 1.0(Braithwaite et al., 2025)은 과제마다 예측 시스템을 따로 파인튜닝했다. 2.0은 과제 프롬프트(task prompt)로 공유 디코더에 같은 고객 이력에서 어떤 결과를 예측할지 알려 준다. NuFormer 2.0은 모델 크기와 컨텍스트 길이도 키웠고 학습 처리량도 늘렸다.

## 1 서론

### 1.1 동기

텍스트, 이미지, 영상을 다루는 파운데이션 모델은 최근 몇 해 사이 빠르게 발전했다. 이 모델들이 여러 다운스트림 과제(downstream task)에서 보인 뛰어난 성능은 정형 금융 예측에 서로 이어진 두 가지 물음을 던진다. **고객 이벤트 이력으로 학습한 모델을 과제·상품·시장을 넘나들며 얼마나 폭넓게 다시 쓸 수 있는가? 그리고 학습 데이터를 늘리고, 모델을 키우고, 고객 이력을 길게 보면 예측 품질이 좋아지는가?**

우리는 NuFormer 2.0을 소개한다. 다음 토큰 예측으로 고객 시퀀스 데이터에서 학습하는 금융 파운데이션 모델 제품군이다. 과제 프롬프트가 공유 디코더에 같은 고객 이력에서 어떤 결과를 예측할지 알려 준다(그림 1). 우리 실험은 모델이 클수록, 학습 예제가 많을수록 예측 품질이 좋아질 수 있음을 시사한다(그림 11). 가장 큰 구성인 NuFormer 2.1은 **파라미터 20억 개, 컨텍스트 윈도우 32K 토큰**에 이른다. 발표된 NuFormer 1.0 (Braithwaite et al., 2025)과 견주면 **파라미터 수는 약 6배, 컨텍스트 길이는 약 16배**다. Nubank에 쌓인 10년 넘는 금융 활동을 바탕으로 2.1의 학습을 약 **9조 금융 토큰** 규모로 키웠다(그림 2). NuFormer 2.0은 분류와 회귀를 합쳐 40개 과제를 지원한다. 브라질, 콜롬비아, 멕시코에서 프로덕션 리스크 예측을 개선하고, 상품과 지역을 넘나드는 재사용도 뒷받침한다. 브라질 신용카드 모델을 브라질 안에서 개인 대출에 적응시킨 것, 브라질에서 학습한 모델을 콜롬비아의 신용카드 리스크 예측과 멕시코의 대출 리스크 예측에 적응시킨 것이 그 예다.

<img src="/compendium/papers/nuformer-2-finance-foundation-model/introduction-results-overview.png" alt="" />

**그림 2.** **파운데이션 모델은 세대, 상품, 시장에 걸쳐 향상을 가져온다.** T = 조(trillion)이며 사전학습과 파인튜닝으로 나뉜다. M과 B는 각각 백만, 십억 개 파라미터를 뜻한다. 상품 행은 NuFormer에서 얻은 피처를 쓴 경우와 테이블형(tabular) 데이터만 쓴 베이스라인을 비교한다. 시장 간 화살표는 모델 가중치를 옮긴 방향이다. 대상 시장 모델은 현지 데이터로 학습하고 평가한다. 대출 향상폭은 대상 시장마다 그 시장의 대출 베이스라인과 비교해 잰다. 향상폭 단위는 AUC 퍼센트포인트다. 음영으로 표시한 배수는 우리가 공통으로 쓰는 연간 향상 기준치 0.5포인트로 계산했다.

### 1.2 NuFormer 1.0에서 2.0으로

그림 2는 NuFormer 1.0에서 1.1, 2.0, 2.1로 이어진 흐름을 보여 준다. 4절은 디코더 아키텍처가 어떻게 바뀌었는지 설명한다(그림 6). 이 세대들을 거치며 우리는 학습 데이터와 고객 이력을 늘리고, 모델을 전면 개편하고, 예측 품질을 높이고, 학습 효율과 추론 처리량을 끌어올렸다(그림 2, 9).

**모델링과 데이터 표현.** Braithwaite et al. (2025)가 소개한 NuFormer 1.0은 대상 과제마다 인과적(causal) 트랜스포머(Transformer)와 수정한 DCNv2 테이블형 네트워크 (Wang et al., 2021)를 함께 파인튜닝했다. 2.0에서는 먼저 연산 자원을 크게 들여 공유 디코더를 대량의 고객 시퀀스 데이터로 학습한다. 그러면 응용 쪽에서는 디코더를 고정해 두고, 디코더의 점수나 임베딩을 응용별 테이블형 피처와 합치는 별도 예측기만 학습하면 된다. 우리는 이를 후기 융합(late fusion)이라 부른다(그림 3). 부록 그림 A.1은 두 융합 방식을 자세히 비교한다. 2.0 모델은 Gated DeltaNet 선형 어텐션 (Yang et al., 2025; Hatamizadeh et al., 2026)과 소프트맥스 어텐션을 번갈아 쌓는다. 하이브리드 선형 어텐션 덕분에 긴 시퀀스에서 더 빨리 학습할 수 있고 모델 품질도 높아진다(부록 A.1, 7절).

공유 예측 인터페이스는 분류와 회귀를 합쳐 40개 타깃을 지원하고, 디코더가 무엇을 예측할지는 과제 프롬프트가 지정한다. 수치 결과도 같은 토큰 기반 인터페이스로 순전파 한 번에 예측한다(4.3절). 이렇게 토큰 기반으로 형식을 통일했기 때문에 디코더 전용 언어 모델용으로 개발된 학습·추론 방법을 그대로 쓸 수 있다. 이미 40개 타깃을 지원하고 있고, NuFormer가 도울 수 있는 금융 의사결정의 범위는 앞으로도 크게 넓힐 여지가 있다고 본다.

NuFormer 2.1은 **24개 금융 데이터 소스**를 쓴다. 1.0에서는 다섯 개였다. 이로써 차입, 상환, 투자 활동, 계좌 잔액, 신용정보기관(credit bureau) 기록까지 다루게 됐다(표 1).

<img src="/compendium/papers/nuformer-2-finance-foundation-model/introduction-v1-v2.png" alt="" />

**그림 3.** **NuFormer 1.0은 과제마다 예측 시스템 하나를 파인튜닝한다.** NuFormer 2.1에서는 후기 융합 학습 동안 디코더를 고정한다. 음영은 함께 학습하는 구성 요소를 나타낸다. 점선 화살표는 각 손실이 어느 구성 요소를 갱신하는지 보여 준다. 후기 융합에서는 테이블형 피처가 바뀌어도 융합 모델만 다시 학습하면 된다. 모델 FLOPs 활용률(MFU)은 1.0 학습 스택의 약 12%에서 2.0에서는 40% 가까이로 올랐다. 하드웨어, 소프트웨어, 모델 구성도 함께 바뀌었다(그림 9).

**예측 품질과 전이.** 2025년에 NuFormer 1.0을 내놓은 뒤로 2.1까지 이어진 버전들은 브라질 신용카드 리스크 예측을 계속 개선했다. 1.0이 파운데이션 모델 이전(pre-FM) 베이스라인보다 나아진 폭부터 세면, 보고된 향상폭의 합은 약 **3.4 AUC 퍼센트포인트**로 우리가 통상 잡는 연간 향상 기준치의 **6.8배**다(그림 2). 그림 2에 정리한 프로덕션 과제 전체에서 우리 모델은 과제별 테이블형 베이스라인보다 **0.65–4.36 AUC 퍼센트포인트** 높다. 파운데이션 모델은 콜롬비아와 멕시코의 신용카드 리스크 예측도 개선한다. 전이 학습(transfer learning) 결과도 상품과 시장을 가리지 않고 좋다. 브라질 안에서는 신용카드 이력으로 학습한 모델이 개인 대출로 전이된다. 시장 사이에서는 브라질에서 학습한 모델이 콜롬비아의 신용카드 리스크 예측과 멕시코의 대출 리스크 예측으로 전이된다(그림 2, 표 5).

**학습 효율과 처리량.** NuFormer를 더 큰 모델과 더 긴 고객 이력으로 키우려면 학습 스택 전반을 손봐야 했다. 우리는 PyTorch의 완전 샤딩 데이터 병렬화(fully sharded data parallelism) (FSDP2; Zhao et al., 2023; PyTorch contributors, 2026)와 컨텍스트 병렬화(context parallelism) (Liu et al., 2023)를, 긴 컨텍스트 학습에 필요한 옵티마이저, 손실 계산, 데이터 공급, 복구 경로와 통합했다(그림 8). 최적화한 학습 스택은 **1.0 학습 스택의 2.7배 처리량**을 낸다(그림 2). 우리 하이브리드 모델은 Blackwell GPU에서 **모델 FLOPs 활용률 40% 가까이**에 이른다(그림 9; Patnia et al., 2026).

2.0 교사 모델을 NuFormer 2.0 Mini로 증류하면 예측 품질은 거의 그대로이면서 **시퀀스 모델 파라미터가 3.8분의 1로 줄고**, **프로덕션 시퀀스 추론 처리량은 4.4배**가 된다(그림 2, 8절). 우리는 Mini를 신용카드 리스크 예측에 배포했다. 시퀀스 모델 증류(7.3절, 그림 16b)와 시스템 전체 증류(그림 17)를 모두 살펴본다.

## 2 관련 연구

**금융 예측의 학습 규모.** 최근 나온 금융 파운데이션 모델로는 Visa의 TREASURE (Yeh et al., 2026), Stripe의 Payments Foundation Model (Stripe, 2025), Mastercard의 대형 테이블형 모델 (Flinter, 2026), Plaid의 거래 파운데이션 모델과 순차 파운데이션 모델 (Chetlapalli and Yao, 2026b; Chetlapalli and Yao, 2026a)이 있다. NuFormer 2.1은 금융 사전학습에 약 5조, 파인튜닝에 약 4조 토큰 위치를 쓴다(표 2). Revolut의 PRAGMA는 2,070억 토큰 코퍼스를 보고했고 (Ostroukhov et al., 2026), JPMorgan Chase의 Large Payments Model(LPM)은 최대 4,000억 토큰으로 사전학습했다고 보고했다 (Raman et al., 2026). 그림 5는 이 수치들을 범용 모델의 기본 학습량 보고치와 나란히 놓는다. Reflection의 Beam(24.75조, 중간 학습 포함) (Reflection Team, 2026), NVIDIA의 Nemotron 3 Super(25.05조, 컨텍스트 확장 포함) (NVIDIA, 2026), Z.ai의 GLM-5(약 28.5조) (GLM-5 Team, 2026), Alibaba의 Qwen3-Next(15조) (Qwen Team, 2025), Meta의 Llama 4 Maverick(약 22조) (Meta, 2025)이 그것이다.

**금융 이력의 표현과 선택.** TabBERT는 합성 카드 거래에서 가린 필드를 복원하고 (Padhi et al., 2021), CoLES는 같은 고객 이력에서 나온 조각끼리 짝을 맞춘다 (Babaev et al., 2022). LLM4ES는 거래를 텍스트로 인코딩하고 (Shestov et al., 2025), LATTE는 텍스트 요약으로 거래 인코더를 학습한다 (Fadeev et al., 2025). NuFormer 1.0은 정형 필드와 거래 설명을 결합한다 (Braithwaite et al., 2025). 윈도우 크기가 고정돼 있으면 최근 결제들이 오래된 대출 상환 기록을 밀어낼 수 있다. NuFormer 2.0은 소스별로 토큰을 배분한 다음, 선택한 이벤트를 시간순으로 정렬한다.

**공동 예측과 시장 간 전이.** EventGPT는 다음 이벤트 확률을 써서 고객이 다음 달에 특정 유형의 거래를 처음으로 할지 추정한다 (Burakov, 2026). TransactionGPT도 레이블이 있는 결과로 학습한다 (Dou et al., 2025). MBD-mini에서는 시퀀스 모델 예측과 트리 모델 예측을 결합했을 때 트리만 쓴 경우보다 상품 구매 순위 예측이 좋아졌다 (Relvas and Bernardo, 2026). NuFormer 1.0은 타깃마다 디코더와 테이블형 모델을 함께 튜닝했다 (Braithwaite et al., 2025). PRAGMA는 새 과제마다 예측기나 어댑터를 학습하고 (Ostroukhov et al., 2026), LPM은 결제 재시도 뒤 최종 승인 여부를 예측하도록 적응시킨다 (Raman et al., 2026). Featurespace는 사전학습된 인코더를 재사용해 새 시장의 발급사 세 곳에서 사기 분류기를 학습했다 (Skalski et al., 2023). NuFormer 2.0은 과제 조건부 예측을 응용별 후기 융합과 결합한다. 과제 프롬프트 덕분에 체크포인트 하나가 여러 예측 타깃을 맡을 수 있다. 브라질에서 학습한 모델이 다른 상품과 시장에 어떻게 적응하는지는 따로 평가한다(7.1절).

**긴 이력과 추론 비용.** 이력이 길어져도 Gated DeltaNet은 고정 크기 상태를 유지하고 (Yang et al., 2025), 전체 어텐션은 앞선 이벤트에 직접 접근한다. Olmo Hybrid는 합성 시퀀스에서 상태 추적과 회상(recall)이 가능함을 보였다 (Merrill et al., 2026). Mini를 포함한 우리 2.0 모델은 Qwen3-Next의 패턴을 따른다. Gated DeltaNet 층 셋 뒤에 전체 어텐션 층 하나를 두고, 이를 각 모델의 깊이까지 되풀이한다(표 3) (Qwen Team, 2025). 우리는 금융 이력에서 전체 어텐션을 Gated DeltaNet 하이브리드, Kimi Delta Attention 하이브리드 (Kimi Team, 2025)와 비교한다(부록 그림 20).

WeChat Pay는 사기 점수 산정에 쓰려고 고객 임베딩을 캐시한다 (Li et al., 2025). Tencent에서는 이후 활동까지 볼 수 있는 교사 모델이 가입 시점에 쓰는 리스크 모델을 지도한다 (Liu et al., 2025b). 우리는 일 단위 신용 점수 산정을 위해 Puzzle (Bercovich et al., 2025)에 바탕을 둔 하드웨어 인지 탐색으로 더 작은 디코더를 고른다. 디코더를 바꾸면 테이블형 모델이 쓰는 임베딩이 달라지므로, 토큰 예측과 최종 리스크 점수를 둘 다 증류한다 (Zanfelice et al., 2026).

## 3 데이터와 표현

### 3.1 데이터 소스

NuFormer 1.0은 순차적 사용자 이벤트 소스 다섯 개에서 학습했다. NuFormer 2.1 구성은 이 소스들을 그대로 두고 19개를 더해 모두 24개를 쓴다. 이 소스들 덕분에 사용자 이력은 금융 거래를 넘어 다른 고객 행동, 이벤트, 프로필 데이터까지 아우른다. 대출과 상환, 앱 보안 이벤트, 투자, 계좌 잔액, 신용정보기관 보고서 등이 여기에 들어간다(표 1).

데이터 파이프라인은 레코드를 원래 형식 그대로 읽고, 각 활동을 설명하는 필드를 보존한다. 신용 거래의 대출 할부금부터 계좌 잔액의 주기적 스냅숏까지 모두 그렇다. 우리는 쓸 수 있는 레코드를 사용자와 예측 시점마다 하나의 시간순 이력으로 합친다. 학습 구성에 따라 이 소스 가운데 일부만 쓸 수도 있다.

NuFormer 1.0은 이벤트 하나에 평균 14개 토큰을 썼다 (Braithwaite et al., 2025, 부록 A). 2,048토큰 컨텍스트 윈도우에는 이벤트가 약 146개 들어갔다. NuFormer 2.1은 이 윈도우를 32K로 늘렸고, 평균 토큰 밀도가 같다면 이벤트 2,000개 넘게 들어간다. 실제로 몇 개가 남는지는 사용자의 활동량, 소스 구성, 인코딩된 각 레코드의 길이에 달려 있다.

<img src="/compendium/papers/nuformer-2-finance-foundation-model/data-representation-source-summary.png" alt="" />

**표 1.** NuFormer 1.0과 2.1의 금융 데이터 소스. NuFormer 2.1은 소스를 다섯 개에서 24개로 늘려 더 넓은 범위의 고객 활동과 금융 정보를 다룬다.

### 3.2 이벤트 표현

NuFormer 1.0 (Braithwaite et al., 2025)을 따라, 자주 나오는 금융 이벤트 필드에는 특수 토큰을 쓰고 설명은 텍스트로 인코딩한다. 일부 실험은 금융 데이터로 바이트 쌍 인코딩(byte-pair encoding) 학습을 한 토크나이저를 쓴다. 다른 실험은 오픈소스 토크나이저에 같은 종류의 금융 이벤트 토큰을 더해 쓴다(7.2.2절). 그림 4b에서는 결제 방향과 금액 구간을 별도 토큰으로 인코딩하고 가맹점 이름은 텍스트로 인코딩한다. 이벤트마다 경과 시간 토큰(age token)이 붙는다. 이벤트와 예측 시점 사이의 시간을 나타내며, 모든 소스에서 같은 방식으로 잰다.

### 3.3 이력 선택

그림 4a는 자주 일어나는 이벤트가 다른 정보를 밀어내지 않도록 토큰 예산을 소스별로 배분하는 방식을 보여 준다. 남긴 이벤트를 하나씩 인코딩한 다음(그림 4b) 시간순으로 정렬한다. 연달아 나오는 이벤트들이 공유하는 공통 특수 토큰은 한 번만 인코딩하고, 이벤트마다 다른 세부 정보는 그대로 둔다(그림 4c).

<img src="/compendium/papers/nuformer-2-finance-foundation-model/data-representation-combined.png" alt="" />

**그림 4.** **고객 기록에서 모델 입력까지.** 여러 소스의 이벤트를 골라 토큰으로 인코딩하고, 하나의 간결한 고객 이력으로 합친다.

### 3.4 학습 규모

샘플 하나는 어느 예측 시점의 고객 이력을 담는다. 2.1은 짧은 시퀀스로 사전학습한 뒤 더 긴 이력으로 파인튜닝한다.

표 2는 NuFormer 네 버전의 학습 규모를 정리한다. 학습 예제가 늘고 시퀀스가 길어지면서 추정 학습량은 1.0의 약 0.5조 토큰에서 2.1의 9조 토큰으로 늘었다. 이 가운데 약 5조 토큰은 사전학습에, 4조 토큰은 파인튜닝에 쓴다. 2.0에서 2.1로 늘어난 분량은 두 컨텍스트 윈도우를 모두 두 배로 늘려, 모델이 고객 한 명당 더 긴 이력을 쓸 수 있게 한 데서 나온다.

<img src="/compendium/papers/nuformer-2-finance-foundation-model/data-representation-training-scale.png" alt="" />

**표 2.** NuFormer 버전별 학습 규모. 샘플 수 $\times$ 컨텍스트 길이로 계산하며, T는 조(trillion)를 뜻한다.

그림 5는 NuFormer 2.1의 학습 규모를 다른 금융 파운데이션 모델, 범용 LLM과 비교한다. 우리 스케일링 실험에서는 시험한 모든 모델 크기에서 토큰 예산이 클수록 검증 AUC가 꾸준히 좋아졌다(7.2절). 내부 데이터를 더 쓰면 잠재 학습량이 약 50조 토큰까지 늘 수 있다고 추정한다.

<img src="/compendium/papers/nuformer-2-finance-foundation-model/data-representation-model-training-scale.png" alt="" />

**그림 5.** **금융 모델과 범용 LLM의 학습 규모.** NuFormer는 사전학습과 파인튜닝을 나눠 표시했고, 다른 모델의 막대는 기본 학습량이다. 50T까지 이어진 점선은 내부 데이터를 더 썼을 때의 추정 합계다.

## 4 모델 아키텍처

### 4.1 아키텍처

NuFormer 2.0과 2.1은 Gated DeltaNet(GDN) 하이브리드 어텐션을 쓴다. 긴 컨텍스트에서 더 빨리 학습하고 예측 품질도 더 좋기 때문이다. 두 모델은 Qwen3-Next (Qwen Team, 2025)처럼 GDN 블록 셋 (Yang et al., 2025) 뒤에 인과적 소프트맥스 어텐션 블록 하나가 오는 묶음을 되풀이한다. NuFormer 2.0 Mini는 6층 디코더에 같은 블록 패턴을 쓴다(그림 6A). 디코더는 토큰화된 금융 이벤트를 읽고, 그 뒤에 오는 과제 프롬프트를 읽는다. 폭이 고정돼 있을 때 GDN의 연산량은 시퀀스 길이에 선형으로 늘고, 전체 어텐션은 제곱으로 는다. 두 블록 유형 모두 RMSNorm, 잔차 연결(residual connection), SwiGLU 피드포워드 층을 쓴다 (Zhang and Sennrich, 2019; Shazeer, 2020).

컨텍스트가 길어지면 우리 하이브리드 GDN 모델이 전체 어텐션을 앞지른다. 16K 컨텍스트에서 학습 처리량이 약 13% 높다(부록 A.1).

<img src="/compendium/papers/nuformer-2-finance-foundation-model/model-architecture-panel-a.png" alt="" />

<img src="/compendium/papers/nuformer-2-finance-foundation-model/model-architecture-panel-b.png" alt="" />

**그림 6A.** **NuFormer 백본과 후기 융합.** (A) NuFormer 2.0, 2.1, 2.0 Mini의 하이브리드 백본. (B) 고정한 디코더의 임베딩과 테이블형 피처의 후기 융합.

우리 비교에서는 하이브리드 어텐션의 검증 AUC도 더 높았다. 학습 연산량이 비슷할 때 그랬고(그림 14), 4K 컨텍스트에서 한 번씩 돌려 비교했을 때도 그랬다(부록 그림 20). 부록 A.2는 토이 과제 비교를 보고한다. Olmo Hybrid의 정리 1(상태 기반 회상 분리, State-Based Recall Separation)이 이론적 근거가 된다. 그 정리의 가정 아래에서는 순환(recurrence)과 어텐션을 함께 쓸 때 어느 한쪽만으로는 풀 수 없는 상태 기반 회상을 풀 수 있다 (Merrill et al., 2026). 가정은 부록 A.3에 적었다.

### 4.2 모델 구성

표 3은 발표된 1.0 베이스라인을 2.0(0.5B), 2.1(2B), 2.0 Mini(0.13B)와 비교한다. 여기서 보고하는 2.0 Mini 결과는 2.0을 교사로 쓴 것이다.

|  | 1.0 (0.33B) | 2.0 (0.5B) | 2.1 (2B) | 2.0 Mini (0.13B) |
|:--|--:|--:|--:|--:|
| 파라미터 수(백만)               | $\approx330$ |         508.4 |        1,886.7 |         133.8 |
| GDN / 전체 어텐션 블록 수       |       0 / 24 |        21 / 7 |         18 / 6 |         5 / 1 |
| 은닉 폭                         |        1,024 |         1,024 |          2,048 |         1,024 |
| 블록 정규화                     |    LayerNorm |       RMSNorm |  RMSNorm$^{*}$ |       RMSNorm |
| 피드포워드 유형                 |     GELU MLP |        SwiGLU |         SwiGLU |        SwiGLU |
| 피드포워드 폭                   |        4,096 |         3,072 |          6,144 |         1,728 |
| 어텐션 헤드 수(쿼리 / 키-값)    |      16 / 16 |        16 / 8 |          8 / 2 |         8 / 4 |
| 어텐션 헤드 폭                  |           64 |           128 |            256 |           128 |
| 어텐션 Q/K 정규화               |         없음 |       RMSNorm |  RMSNorm$^{*}$ |       RMSNorm |
| 어텐션 출력 게이트              |         없음 |          없음 |        Sigmoid |          없음 |
| GDN 헤드 수                     |            – |            12 |             16 |            12 |
| 헤드당 GDN 상태(키 $\times$ 값) |            – | $64\times128$ | $128\times128$ | $64\times128$ |
| 어텐션 헤드당 회전(rotary) 차원 |            0 |             0 |             64 |             0 |
| 어휘 크기                       |       16,384 |        32,770 |        250,680 |        32,770 |

**표 3.** **디코더 구성.** NuFormer 1.0의 파라미터 수는 근삿값이다 (Braithwaite et al., 2025). 나머지 합계는 어휘 가중치를 포함한다. Mini는 네 번째 블록에 어텐션을, 나머지 다섯 블록에 GDN을 쓴다. 어텐션 행은 소프트맥스 블록에 대한 것이다. $^{*}$영점 중심(zero-centered) RMSNorm. 프로젝션과 편향에 관한 세부 사항은 부록 A.5에 있다.

### 4.3 과제 조건부 예측과 후기 융합

학습된 과제 프롬프트가 예측할 결과와 예측 기간을 지정한다. 분류 과제에서는 디코더가 과제 프롬프트 위치의 결과 로짓을 클래스 확률로 바꾼다. 같은 위치의 은닉 상태는 다운스트림 모델에 넘기는 임베딩으로도 쓸 수 있다.

지출이나 잔액 같은 수치 결과에는 병렬 자릿수 예측(parallel-digit prediction)을 쓴다. 타깃 하나를 부호 하나와 숫자 일곱 자리로 표현하고, 소수점 위치는 타깃마다 고정한다. 부호와 각 자리 숫자는 과제 프롬프트 뒤에 놓인 각자의 마커 위치에서 예측한다. 소프트맥스 어텐션 마스크가 마커끼리 서로 참조하지 못하게 막으므로, 디코더는 여덟 토큰을 하나씩 차례로 디코딩하지 않고 순전파 한 번에 병렬로 예측한다. 학습에는 스칼라 회귀 손실이 아니라 부호와 숫자에 대한 토큰 교차 엔트로피(cross-entropy)를 쓰며, 타깃 값은 입력에 절대 나타나지 않는다. 수치 예측값은 부호 확률과 자릿수 확률을 각 자리의 자릿값과 결합해 복원한다(부록 A.4).

후기 융합은 캐시해 둔 디코더 임베딩과 응용별 테이블형 피처를 작은 DCNv2에서 결합한다(그림 6B; Wang et al., 2021). 우리 적응 실험에서는 캐시된 임베딩 위에서 융합 헤드만 학습하는 편이 디코더 어댑터와 융합 헤드를 함께 학습하는 것보다 대략 $10$–$20$배 빨랐다(부록 A.4).

## 5 학습과 증류

### 5.1 학습 목적 함수

사전학습과 파인튜닝의 학습 목적 함수는 다음과 같이 쓴다.

$$\mathcal{L} = \alpha\mathcal{L}_{\mathrm{token}} + \beta\mathcal{L}_{\mathrm{task}}. \tag{1}$$

음이 아닌 가중치 $\alpha$와 $\beta$는 학습 단계마다 따로 정한다. $\mathcal{L}_{\mathrm{token}}$은 지도 대상 토큰 타깃에 대한 전체 어휘 교차 엔트로피다. 금융 이력의 다음 토큰 타깃이 여기에 들어가고, 수치 과제에서는 4.3절에서 설명한 부호·숫자 타깃도 들어간다. $\mathcal{L}_{\mathrm{task}}$는 과제별로 더하는 손실이다. 예를 들어 분류 레시피는 사전학습 때 토큰 손실만 쓰고, 파인튜닝 때는 토큰 손실과 이진 교차 엔트로피에 같은 가중치를 준다. 이진 타깃과 수치 타깃의 손실 가중치와 마스킹 규칙은 부록 A.6에 있다.

### 5.2 금융 사전학습

사전학습 컨텍스트는 NuFormer 1.0의 2K 토큰에서 1.1과 2.0의 4K로 늘었다. NuFormer 2.1은 이 윈도우를 8K로 늘렸고, 처음부터 학습하지 않고 사전학습된 Bonsai 2B 가중치 (Prism ML, 2026)로 초기화한다. 초기화 방식 비교는 7.2.2절에 있다.

사전학습에서는 내부 가중치 행렬에 Muon을, 임베딩과 정규화 스케일을 비롯한 나머지 파라미터에 AdamW를 쓴다 (Jordan et al., 2024; Loshchilov and Hutter, 2019). 사전학습 중에는 Muon 갱신을 묶어서 처리한다(6.2절). 가중치 행렬이 여러 GPU에 샤딩돼 있을 때 Muon 갱신을 어떻게 계산하는지는 6.1절에서 설명한다. 선형 워밍업 뒤에는 학습률을 일정하게 유지하므로, 스케줄을 바꾸지 않고 학습을 이어 갈 수 있다 (Yano et al., 2026). 표 4는 학습 설정을 정리한 것이고, 실행별 설정은 부록 A.6에 있다.

| 설정                | 금융 사전학습    | 과제 파인튜닝               |
|:--------------------|:-----------------|:----------------------------|
| 컨텍스트 한도(토큰) | 8K               | 32K                         |
| 배치(갱신당 행 수)  | 1,024            | 256                         |
| 옵티마이저          | Muon과 AdamW     | AdamW                       |
| 기본 학습률         | $3\times10^{-4}$ | $3\times10^{-6}$            |
| 선형 워밍업 이후    | 일정한 학습률    | 최댓값의 1%까지 코사인 감쇠 |

**표 4.** **NuFormer 2.1 학습 설정.**

### 5.3 파인튜닝과 후기 융합

표 4의 설정에서 파인튜닝은 금융 사전학습의 마지막 체크포인트에서 시작해 32K 컨텍스트로 디코더 가중치 전체를 갱신하고, 검증 ROC AUC로 체크포인트를 고른다. 공유 체크포인트 하나로 여러 과제를 지원할 수 있지만, 새 상품이나 새 시장에 적응시키면 체크포인트가 따로 생긴다(7.1절).

후기 융합에서는 디코더를 고정하고, 캐시된 디코더 임베딩과 응용별 테이블형 피처를 입력으로 삼아 타깃 레이블로 작은 DCNv2를 학습한다(그림 6B). 테이블형 피처가 바뀌면 임베딩은 다시 쓰고 융합 네트워크만 다시 학습한다. 우리 적응 실험에서는 캐시된 임베딩 위에서 융합 헤드를 다시 학습하는 편이 디코더 어댑터와 융합 헤드를 함께 학습하는 것보다 훨씬 빨랐다(4.3절).

### 5.4 학생 모델 선택과 증류

사전학습과 파인튜닝을 마친 NuFormer 모델은 프로덕션에 배포되며, 거기서 하루에 1억 명 넘는 사용자를 처리할 수 있다. 그래서 우리는 하드웨어 인지 학생 아키텍처 선택과 과제별 증류를 결합해, 예측 품질 손실을 억제하면서 더 작은 모델을 만든다(그림 7).

학생 아키텍처 탐색은 Puzzle (Bercovich et al., 2025)에 바탕을 둔다. Puzzle은 혼합 정수 최적화(mixed-integer optimization)로 하드웨어 제약 아래에서 모델 아키텍처를 고르는 방법이다. 이 방법을 NuFormer의 하이브리드 아키텍처에 맞게 고쳤고, 실측한 구성 요소 실행 시간이 탐색을 이끌도록 했다 (Zanfelice et al., 2026). 실행 가능한 구성 요소들은 대상 하드웨어(B200/B300)와 소프트웨어 스택에서, 후보 기하(geometry)와 지원되는 실행 정책별로 프로파일링했다. 텐서 모양에 따라 달라지는 커널 성능과 실행 오버헤드를 잡아내려고 변환 연산과 레이아웃 연산도 측정에 넣었다. 탐색 목적 함수와 제약 조건은 부록 C.1에 있다.

<img src="/compendium/papers/nuformer-2-finance-foundation-model/minification-method.png" alt="" />

**그림 7.** 하드웨어 인지 학생 선택과 과제별 증류 (Zanfelice et al., 2026). **(a)** 실측한 구성 요소 실행 시간을 바탕으로, Puzzle 기반 탐색이 추정 아키텍처 지연 시간에 파라미터 목표에 대한 소프트 페널티를 더한 값을 최소화한다. **(b)** 고정한 교사와 관측 레이블이 선택된 학생을 지도한다. 실선 화살표는 입력, 출력, 아키텍처 선택을 나타낸다. 점선 화살표는 교사 가중치의 이전이 아니라 지도 신호를 나타낸다.

아키텍처를 고른 뒤에는 각 학생이 고정한 교사의 예측을 따라 하는 동시에 관측 레이블에서도 배우도록 학습한다 (Zanfelice et al., 2026). 행동 토큰 전용 증류(action-token-only distillation)에서는 교사의 지도를 모델이 부도 토큰이나 비부도 토큰을 예측하는 위치로 한정한다. 교사의 확률은 이진 관측 결과 옆에서 단계가 있는 타깃이 되어 주고, 증류를 예측 과제에 집중시킨다. 우리의 통제된 절제 실험(ablation)은 관측 레이블 지도는 고정해 둔 채 이 방식을 시퀀스 전체에 걸친 증류와 비교한다. 목적 함수와 학습 세부 사항은 부록 C.3에 있다.

시퀀스 모델을 바꾸면 후기 융합 네트워크가 쓰는 임베딩이 달라진다. 신용카드 예측에서는 이 네트워크도 증류한다. Mini의 임베딩과 테이블형 피처를 입력으로, 관측 레이블과 교사 융합 점수를 타깃으로 쓴다 (Zanfelice et al., 2026). 전체 배포 구성은 부록 B.1에 있다.

## 6 학습 인프라

더 큰 모델을 더 긴 고객 이력으로 학습하려면 학습 스택 전반을 바꿔야 했다. 가장 큰 NuFormer 1.0 모델은 분산 데이터 병렬화(distributed data parallelism, DDP)로 파라미터 3억 3천만 개를 2K 토큰 컨텍스트 윈도우에서 학습했다 (Braithwaite et al., 2025).

NuFormer 2.1은 파라미터가 20억 개이고 약 25만 토큰짜리 어휘를 쓴다(표 3). 파인튜닝은 32K 토큰 컨텍스트 윈도우를 쓴다(5절). DDP로는 GPU 하나에 샘플이 하나밖에 들어가지 않는다. 이 규모의 학습을 현실적으로 돌릴 수 있도록, 세 가지 목표를 중심으로 새 프레임워크를 설계했다.

- **역량.** 모델 상태와 활성값을 여러 GPU에 나눠 더 긴 이력을 담는다.

- **효율.** GPU 하나가 초당 처리하는 토큰 수를 늘린다.

- **완성도.** 샤딩을 프레임워크 안에 가둬, 기존 과제 헤드와 지표가 같은 인터페이스를 그대로 쓰게 한다.

### 6.1 완전 샤딩 데이터 병렬화(FSDP)와 컨텍스트 병렬화(CP)

20억 파라미터 모델을 32K 토큰에서 돌리려고 프레임워크에 3차원 병렬화를 더했다. DDP는 가중치, 그래디언트, 옵티마이저 상태를 GPU마다 복제한다. PyTorch FSDP의 두 번째 버전인 FSDP2는 그 상태를 여러 GPU에 샤딩하고 (Zhao et al., 2023; PyTorch contributors, 2026), 컨텍스트 병렬화는 이력 하나를 작은 GPU 묶음에 나눠 싣는다. 그래서 어느 한 장치도 이력 전체의 활성값을 들고 있지 않는다 (Liu et al., 2023). 우리 디바이스 메시(device mesh)는 복제본, 샤드, 컨텍스트 그룹을 결합한다. 이 병렬화 방식들이 함께 돌아가게 하려면 어텐션, 손실 계산, 옵티마이저 갱신을 고쳐야 했다.

**하이브리드 어텐션.** PyTorch는 전체 어텐션용 컨텍스트 병렬화를 제공한다. 여기에는 인과적 어텐션의 작업량을 고르게 하려고 GPU마다 앞쪽 청크와 뒤쪽 청크를 짝지어 싣는 헤드-테일(head–tail) 배치도 들어 있다. GDN에는 다른 방법이 필요하다. GDN의 순환과 짧은 합성곱은 이력을 순서대로 읽어야 하기 때문이다(4.1절). 우리는 헤드-테일 배치를 유지하려고, Flash Linear Attention (Flash Linear Attention contributors, n.d.)의 연속 배치용 컨텍스트 병렬 커널을 쓰지 않고 GDN을 위치가 아닌 배치 기준으로 샤딩한다. 올투올(all-to-all) 교환으로 컨텍스트 그룹의 각 GPU가 배치 가운데 자기 몫의 이력을 통째로 받고, 그 위에서 GDN을 한 번 돌린 다음, 출력 청크를 각각 그것을 보유한 GPU로 돌려보낸다(그림 8). 모든 GPU에서 배치 전체에 대해 GDN을 다시 계산하는 방식과 비교하면, GPU 두 대에서 종단 간 처리량이 약 12% 오른다.

**샤딩 아래에서도 단순한 로깅과 지표.** 이력을 여러 GPU에 나눠 실어도 연구자들이 이미 쓰고 있는 학습 인터페이스는 그대로여야 한다. 과제 헤드, 지표, 로거, 스케줄러, 체크포인트 정책이 어느 GPU가 어느 위치를 들고 있는지 추적할 필요는 없어야 한다. 그래서 샤딩을 모델 경계 안에 가둔다. 훅 하나가 배치를 모델에 들어갈 때 GPU별 조각으로 나누고, 다른 훅이 학습 스택의 나머지 부분이 읽을 출력을 다시 합친다. 경계 안쪽 코드는 로컬 조각을 다루고, 경계 바깥 코드는 샤딩하지 않은 학습에서와 똑같은 텐서를 본다.

이력이 여러 GPU에 나뉘어 있어도 손실은 일관되게 유지돼야 한다. 손실 값은 이력 전체를 포괄해야 평균과 로깅된 손실이 샤딩하지 않은 학습과 일치한다. 그러나 각 GPU는 자기가 가진 위치의 손실만 역전파해야 한다. 그러지 않으면 FSDP가 그래디언트 기여분을 중복해서 더하게 된다. 그래서 각 GPU $r$는 다음을 반환한다.

$$s_r + \mathrm{sg}(S - s_r),$$

여기서 $s_r$는 그 GPU가 가진 위치들의 손실 합, $S$는 컨텍스트 그룹 전체에 걸친 이 손실들의 합, $\mathrm{sg}$는 그래디언트를 끊는 연산이다. 모든 GPU가 이력 전체의 손실을 보고하지만 그래디언트는 $s_r$에서만 나온다. 그다음 FSDP가 이렇게 서로 겹치지 않는 그래디언트들을 합치는데, 이때 컨텍스트 그룹의 동료 GPU를 제외한 수로 나누므로 이들이 추가 예제로 계산되는 일이 없다.

**FSDP2에서의 Muon.** Muon은 가중치 행렬마다 그 행렬 전체에 대한 갱신을 직교화한다 (Jordan et al., 2024). 그런데 FSDP2는 GPU마다 행렬의 일부 조각만 저장하고, 조각을 따로 직교화하면 다른 갱신이 계산된다. Distributed Muon은 모든 GPU에 각 행렬의 전체 갱신을 모으는 방식으로 이 문제를 푸는데, 그러면 직교화가 모든 곳에서 되풀이된다 (Liu et al., 2025a). 우리의 샤딩된 Muon은 main-horse (2025)가 설명한 rank 조건부 방식을 따라, 각 행렬의 갱신을 GPU 한 대에 모아 거기서 직교화한 뒤 조각을 돌려보낸다. 담당 GPU가 돌아가며 바뀌므로 각 GPU는 갱신 가운데 자기 몫만 직교화하고, 전송은 연산과 겹쳐서 진행된다.

이 변경들을 합치면 20억 파라미터 모델을 32K 토큰 이력으로 학습하는 데 DDP가 요구하는 GPU의 절반만 쓰면 된다. 분산 실행에 맞게 데이터 로딩, 체크포인트 저장, 파라미터 동기화도 고쳤다. DDP 사전학습 체크포인트는 FSDP2 파인튜닝에 바로 불러올 수 있다.

<img src="/compendium/papers/nuformer-2-finance-foundation-model/training-infrastructure-context-parallel.png" alt="" />

**그림 8.** **NuFormer 프레임워크의 컨텍스트 병렬화.** (a) 어텐션은 헤드-테일 시퀀스 샤드 위에서 돌고, GDN은 올투올 교환으로 이력을 통째로 받는다. (b) 경계 훅이 샤딩을 모델 안에 가두고, 그래디언트를 끊은 손실이 로컬 그래디언트와 함께 이력 전체의 값을 보고한다. (c) 샤딩된 Muon은 돌아가며 바뀌는 담당 GPU에서 각 행렬의 갱신을 직교화한다. 크기는 설명을 위한 예시다.

### 6.2 처리량과 메모리 효율

더 큰 모델을 올리는 것은 첫걸음이었다. 그다음에는 학습 스텝을 빠르게 하고 최대 메모리 사용량을 낮추는 데 집중했다. 그래야 GPU당 배치를 키워 가용 연산 자원을 더 잘 쓸 수 있다. 커널, 컴파일러, 옵티마이저 개선은 앞서 낸 글 (Patnia et al., 2026)에서 자세히 설명했다. cuDNN의 어텐션 커널을 고르고, 학습 스텝을 컴파일하고, GDN 커널을 컴파일러에 맞게 다시 묶고, Muon 갱신을 묶어서 처리한 결과 통제된 환경에서 MFU가 약 20%에서 약 39%로 올랐다(그림 9). 17억 파라미터 모델을 16K 컨텍스트에서 돌린 별도 벤치마크에서는 최적화한 스택이 1.0 학습 스택의 약 $2.7$배 처리량을 냈다. 그 글에서 다룬 것 말고도 세 가지 변경이 최대 메모리를 줄이고 처리량을 높였다.

<img src="/compendium/papers/nuformer-2-finance-foundation-model/training-infrastructure-efficiency.png" alt="" />

**그림 9.** **GPU 한 대 한 대에서 더 짜내기.** (a) MFU는 NuFormer 1.0 스택의 약 12%(10–15% 범위 안; Yoshida et al., 2026)에서 약 39%로 올랐다. 첫 단계에는 새 GPU와 소프트웨어, 더 큰 모델, 더 긴 컨텍스트가 함께 들어 있다. 이후 단계는 16K 토큰의 고정된 B200 워크로드에서 한 최적화를 보여 준다 (Patnia et al., 2026). (b) 별개 실험들에서 얻은 최대 메모리 절감과 처리량 향상이다. 이 퍼센트 값들을 서로 더해서는 안 된다. 범위로 보고된 경우 짙은 막대는 낮은 쪽 값까지, 옅은 연장 부분은 높은 쪽 값까지 이른다.

**QuACK을 쓴 선형 교차 엔트로피.** NuFormer 2.1의 25만 토큰 어휘는 메모리를 많이 요구한다. 32K 토큰 이력 하나만으로도 bfloat16(BF16) 로짓이 약 16 GB 나온다. 우리는 QuACK (Dao AI Lab, n.d.)의 선형 교차 엔트로피 커널로 출력 프로젝션과 손실을 하나로 합친다. 순전파는 토큰을 청크 하나씩 재사용 가능한 버퍼에 프로젝션하고, 그 청크의 손실과 그래디언트를 계산한 뒤 다음으로 넘어간다. 그래서 로짓 텐서 전체도, 그 그래디언트도 저장하는 일이 없다. 손실 계산의 수정 한 가지와 함께, 이 커널들은 25만 어휘, 16K 토큰에서 최대 메모리를 45% 줄였다.

**더 새로운 소프트웨어 스택.** B300 GPU에서 PyTorch와 CUDA를 올리자 NuFormer 2.1의 폭 256짜리 어텐션 헤드에 cuDNN 네이티브 어텐션을 쓸 수 있게 됐다. GPU당 초당 토큰 수가 11–40% 늘었고, 늘어난 폭은 컨텍스트가 길수록 컸다.

**통신 모범 사례.** 샤딩을 하면 스텝마다 통신이 더해진다. 우리는 Muon 갱신을 BF16으로 보내 이 오버헤드를 줄인다. Muon의 Newton–Schulz 계산 정밀도와 맞춘 것이다. 그래디언트 누적을 쓰면 복제본 사이의 all-reduce도 각 스텝의 마지막 마이크로 배치로 미룰 수 있다. 노드 네 대로 돌린 실행에서 이런 개선으로 처리량이 6–7% 올랐다.

## 7 실험과 결과

### 7.1 주요 결과

**브라질 신용 리스크.** 그림 10은 브라질 신용카드의 ROC AUC 누적 향상폭을 보여 준다. T9는 T8보다 추정 0.35 퍼센트포인트(pp) 나아졌다. 그 무렵 우리의 전통적 모델은 포화에 가까워지고 있었을 수 있고, 그래서 1포인트를 더 올리기가 점점 어려워졌다. NuFormer는 세대마다 적어도 0.5 pp씩 올랐다. 0.5 pp는 우리가 성과가 좋은 한 해의 기준으로 삼는 값이다. 네 번의 향상폭을 합치면 3.4 pp다(그림 2).

<img src="/compendium/papers/nuformer-2-finance-foundation-model/experiments-results-historical-gains.png" alt="" />

**그림 10.** **브라질 신용카드의 ROC AUC 누적 향상폭.** 2021년 10월에 승인된 모델인 T5에서 누적 향상폭을 0으로 둔다. 이후의 점마다 보고된 향상폭 하나씩이 더해진다. 보라색 음영은 T6–T9 추정치의 합 위에 쌓인 NuFormer의 네 차례 향상폭(표 5)이다. 전통적 모델이 성숙하면 향상이 느려질 수 있으므로 회색 선은 외삽하지 않는다.

**여러 상품과 시장에서.** NuFormer 1.0 실험은 브라질 신용 리스크 예측에서 향상을 보였다. NuFormer 2.0은 브라질의 개인·사업자 신용카드와 대출의 리스크 예측에서 향상을 보인다. NuFormer 모델은 멕시코와 콜롬비아의 신용카드에서도 향상을 보인다.

**시장과 상품 사이의 전이.** 시장 간 실험에서는 대상 시장 모델을 브라질에서 학습한 가중치로 초기화한 뒤 현지 데이터로만 학습을 이어 갔다. 콜롬비아 신용카드에서는 브라질에서 학습한 모델에서 출발했을 때 처음부터 학습한 경우보다 검증 AUC가 높았다. 브라질에서 학습한 개인 대출 모델은 멕시코의 개인 대출 리스크 예측을 개선했다. 브라질 안에서는 신용카드 모델을 적응시켰더니 대출 예측이 좋아졌다(표 5).

| 시장 | 모델 또는 상품 | 베이스라인 | 예측 기간 | ROC AUC 향상폭(pp) |
|:--|:--|:--|:--|--:|
| 브라질, 개인 신용카드 | NuFormer 1.0 | 파운데이션 모델 이전 | 장기 | +0.90 |
|  | NuFormer 1.1 | NuFormer 1.0 | 장기 | +0.50 |
|  | NuFormer 2.0 | NuFormer 1.1 | 장기 | +1.35 |
|  | NuFormer 2.1 | NuFormer 2.0 | 장기 | +0.63 |
| 브라질, 리스크 모델에 NuFormer 피처를 더한 경우 | 개인 신용카드 | 각 상품의 테이블형 예측기 단독 | 중기 | +0.65 |
|  | 개인 신용카드 | 위와 같음 | 장기 | +0.85 |
|  | 재활성화된 개인 신용카드 | 위와 같음 | 중기 | +4.36 |
|  | 사업자 신용카드 | 위와 같음 | 장기 | +1.24 |
|  | 개인 대출 | 위와 같음 | 단기 | +3.78 |
|  | 개인 대출 | 위와 같음 | 장기 | +3.63 |
|  | 사업자 대출 | 위와 같음 | 단기 | +2.89 |
|  | 사업자 대출 | 위와 같음 | 중기 | +2.80 |
| 멕시코, 신용카드용 NuFormer | 신용한도 심사 하위 그룹 | 현지 테이블형 모델 | 장기 | +1.52 |
|  | 한도 상향 대상 계정 | 현지 테이블형 모델 | 장기 | +1.58 |
| 콜롬비아, 신용카드용 NuFormer | 신용한도 심사 하위 그룹 | 직전 프로덕션 테이블형 모델 | 장기 | +1.03 |
| 전이, 시장과 상품 사이 | 브라질 → 콜롬비아, 신용카드 | 무작위 초기화 | 장기 | +0.46 |
|  | 브라질 → 멕시코, 개인 대출 | 현지 테이블형 대출 모델 | 중기 | +3.0 |
|  | 브라질, 카드 → 대출 | 프로덕션 개인 대출 모델 | 장기 | +0.57 |

**표 5.** **NuFormer는 브라질, 멕시코, 콜롬비아에서 신용 리스크 예측을 개선한다.** 달력 기준 타깃에서 단기, 중기, 장기는 각각 대략 1개월, 3-4개월, 6개월의 예측 기간에 해당한다. 세로 눈금은 +0.50, 곧 성과가 좋은 한 해의 기준값을 표시한다.

브라질의 사업자 대출부터 콜롬비아와 멕시코의 신용카드까지, NuFormer는 표 5의 모든 베이스라인보다 나았다.

### 7.2 절제 실험

#### 7.2.1 모델 크기와 학습 데이터

우리는 학습 데이터의 양과 모델 크기가 브라질 신용카드 부도 과제에서 NuFormer의 성능에 어떤 영향을 주는지 알고 싶었다. 그래서 파라미터 8억 개에서 90억 개에 이르는 모델을 두 가지 토큰 예산으로 학습했다. 작은 두 모델에서는 오픈소스 가중치에서 출발하면 파인튜닝 뒤 AUC가 좋아지는지도 시험했다[^1](그림 11b). 모든 모델 크기에서 학습 예산을 약 4억 토큰에서 40억 토큰으로 늘리자 검증 AUC가 2.09에서 2.44 퍼센트포인트 좋아졌다(그림 11a).

<img src="/compendium/papers/nuformer-2-finance-foundation-model/experiments-results-ablation-panels-scale-initialization.png" alt="" />

**그림 11.** **브라질 신용카드 부도 예측에서의 모델 규모와 초기화.** (a) 모델 크기와 학습 데이터에 따른 검증 AUC 향상폭. (b) 파인튜닝 뒤의 테스트 AUC 향상폭. 같은 토큰 예산에서 사전학습 가중치 초기화와 무작위 초기화를 비교한다.

**전체 규모로 돌린 NuFormer 2.0과 2.1 학습에서는 포화의 뚜렷한 징후가 보이지 않는다(그림 12는 2.0 학습을 보여 준다). 사전학습이 이어지는 동안 검증 AUC는 오르는 추세이고 검증 손실은 계속 내려간다.**

<img src="/compendium/papers/nuformer-2-finance-foundation-model/experiments-results-pretraining-progress.png" alt="" />

**그림 12.** NuFormer 2.0은 약 2.5조 토큰으로 사전학습했다. 그림은 사전학습의 마지막 60%를 확대한 것이다. 검증 AUC는 오르는 추세였고 검증 손실은 계속 내려갔으며, 학습이 끝날 때까지 뚜렷한 정체 구간이 없었다. 각 계열은 자기 범위에 맞춰 스케일했고 절댓값은 생략했다.

#### 7.2.2 오픈 웨이트 모델 적응

NuFormer 2.1의 초기화 방식을 정하려고, 2B 아키텍처를 한 번은 처음부터, 한 번은 호환되는 오픈소스 모델 (Prism ML, 2026)의 가중치에서 출발해 사전학습했다. 두 실행 모두 약 400억 토큰 예산을 썼다. 파인튜닝 전 기준으로, 오픈소스 가중치에서 출발한 쪽의 ROC AUC가 검증에서 0.55 퍼센트포인트, 테스트 세트에서 0.96포인트 높았다(그림 13).

<img src="/compendium/papers/nuformer-2-finance-foundation-model/experiments-results-bonsai-initialization.png" alt="" />

**그림 13.** **NuFormer 2.1 아키텍처의 초기화.** 향상폭은 파인튜닝 전, 금융 사전학습이 끝난 시점에 잰 것이다. 두 실행 모두 같은 학습 레시피와 4K 컨텍스트 윈도우를 썼다.

#### 7.2.3 시퀀스 아키텍처와 학습 연산량

16K 토큰에서 Gated DeltaNet 하이브리드는 전체 어텐션을 앞질렀고, 학습 처리량이 적어도 13% 높았다(부록 A.1). 300건이 넘는 브라질 신용 리스크 실험에서, 가장 좋은 하이브리드 모델들은 비슷한 연산 예산에서 검증 AUC도 더 높았다. **하이브리드는 긴 컨텍스트에서 더 빨리 학습했고, 같은 검증 AUC에서 전체 어텐션을 따라잡는 데 드는 추정 학습 FLOPs가 약 82% 적었다(그림 14).**

<img src="/compendium/papers/nuformer-2-finance-foundation-model/experiments-results-compute.png" alt="" />

**그림 14.** **같은 검증 AUC에서의 학습 연산량.** 점은 검증 체크포인트다. 선은 각 연산 예산에서 도달한 최고 AUC를 잇는다. 화살표는 같은 AUC에서 두 곡선을 비교한다.

#### 7.2.4 분류와 회귀의 공동 학습

**우리는 회귀 과제를 더하면 분류 성능이 좋아지는지, 그리고 두 유형의 예측이 학습 데이터에 따라 어떻게 스케일하는지 시험했다.** NuFormer 2.1은 분류 타깃 15개와 회귀 타깃 25개를 지원한다. 4K 컨텍스트의 28층 전체 어텐션 디코더를 쓴 연구용 벤치마크에서 분류만 학습한 경우와 분류·회귀를 함께 학습한 경우를 비교했다. 공동 학습 모델은 세 가지 학습 예산 모두에서 두 분류 그룹의 평균 AUC가 조금 더 높았다(그림 15). 회귀 성능도 학습 데이터가 늘수록 좋아졌다.

<img src="/compendium/papers/nuformer-2-finance-foundation-model/experiments-results-multitask-scaling.png" alt="" />

**그림 15.** **연구 규모에서의 분류·회귀 공동 학습.** 패널 (a,b)는 강조한 분류 타깃과 그 밖의 분류 타깃에서 분류 전용 학습과 공동 학습을 비교한다. 패널 (c)는 회귀 성능을 보여 준다. 향상폭은 가중치를 두지 않은 그룹 평균의 상대 변화다. 패널 (a,b)는 82억 토큰 위치의 분류 전용 모델을 AUC 기준으로 삼고, (c)는 82억의 공동 학습 모델을 $R^2$ 기준으로 삼으며 확률 가중 수치 디코딩을 쓴다. 분류 타깃 두 개는 관련된 학습 타깃의 점수를 쓴다.

### 7.3 증류한 학생 모델의 품질과 처리량

브라질 신용카드 부도 리스크용 NuFormer 2.0 모델을 교사로 삼아 학생들의 예측 품질과 추론 처리량을 비교한다 (Zanfelice et al., 2026). 5.4절에서 설명한 아키텍처 탐색으로 학생 등급 네 개가 나왔다. 명목 파라미터 예산은 0.5B(Turbo), 0.13B(Mini), 14.3M(Extra Mini), 3M(Nano)이다(표 10). 부록 C.3.1은 통제된 증류 절제 실험을 보고하고, 8절은 배포한 모델을 평가한다.

후보 아키텍처는 예제 1억 4,360만 개에 대한 학습 에폭 하나의 20%를 마친 시점에 추렸다. 예비 실험에서 후보들의 순위는 대체로 이 시점이면 안정됐다. 그래서 선택된 학생들만 에폭을 끝까지 돌렸다. 8절의 배포된 Mini는 더 많은 데이터로 따로 학습한 것이다(부록 B.1).

<img src="/compendium/papers/nuformer-2-finance-foundation-model/compression-tradeoff.png" alt="" />

**그림 16.** 브라질 신용카드 과제의 증류 학생 모델(학습 예제 1억 4,360만 개) (Zanfelice et al., 2026). **(a)** 선택된 학생 네 개의 학습 중 검증 ROC AUC. 교사의 고정된 최고 검증 체크포인트를 기준으로 한 값이다. **(b)** 교사 대비 최종 테스트 AUC 변화와 추론 처리량 배수. AUC 변화는 상대 퍼센트 $100(\mathrm{AUC}_{\mathrm{student}}/\mathrm{AUC}_{\mathrm{teacher}}-1)$이고, 처리량 축은 로그 축이다.

학습을 마쳤을 때 검증 AUC가 교사에 가장 가까운 것은 Turbo와 Mini였고, Extra Mini와 Nano가 뒤를 이었다(그림 16a). 내부 벤치마크(그림 16b)에서 Mini는 상대 테스트 AUC가 $0.07\%$ 낮아지는 대신 교사의 $5.53$배 처리량을 냈고, Nano는 $0.63\%$ 낮아지는 대신 $35.19$배 처리량에 이르렀다. 길이 버킷과 버킷별 배치 크기를 쓰는 프로덕션 시퀀스 추론 파이프라인에서는 Mini가 교사의 약 $4.4$배 처리량을 냈다(8절).

## 8 응용 평가와 운영 동작

우리는 신용카드 부도 예측, 개인 대출, 다중 과제 신용 리스크 점수 산정에 과제 특화 학생 모델을 배포했다. 각자의 서빙 구성에서 학생들은 교사의 약 $4.4$배 시퀀스 추론 처리량을 냈다 (Zanfelice et al., 2026). 아래에서는 신용카드 배포를 자세히 살펴본다.

**학습 기간 이후(out-of-time) 품질.** 신용카드 배포에서는 학습이 끝난 뒤 내려진 홀드아웃 신용 결정 765만 건에서 장기 부도 타깃을 평가했다 (Zanfelice et al., 2026). 이 결정들 전체에서, 배포된 Mini 후기 융합 시스템의 ROC AUC는 교사 후기 융합 시스템보다 0.03% 낮았다. 시퀀스 모델만 놓고 보면 Mini의 ROC AUC는 교사보다 0.05% 낮았다. 상대 ROC AUC 차이는 $100(\mathrm{AUC}_{\mathrm{model}}/\mathrm{AUC}_{\mathrm{reference}}-1)$로, 퍼센트 단위로 나타낸다.

**순위와 안정성.** 각 모델은 같은 신용 결정들을 예측 부도 리스크 순으로 줄 세웠다. 우리는 각 순위에서 리스크가 가장 낮은 결정을 같은 비율만큼 고르고, 그 결정들의 관측된 장기 부도 리스크를 비교했다(그림 17a) (Zanfelice et al., 2026). 50% 기준에서 Mini가 고른 그룹의 리스크는 이전 프로덕션 모델이 고른 그룹보다 19.5% 낮았다. 교사 후기 융합 시스템에서는 이 감소폭이 20.3%였다. 이 사후 비교는 순위 매기기 동작을 보여 줄 뿐, 신용 정책을 바꿨을 때의 효과를 입증하지는 못한다.

우리는 과거 관측 1,000만 건 표본에서 장기 부도 타깃에 대한 Mini와 교사의 상대 ROC AUC 격차를 시간에 따라 추적했다. 그림 17b는 후기 융합 비교를 보여 주고, 부록 B.1(그림 18b)에는 시퀀스 모델 비교가 있다. Mini와 대응하는 교사 사이의 상대 AUC 격차는 시간에 따라 오르내렸지만, 홀드아웃 기간에 눈에 띄게 벌어지지는 않았다. 그 기간에 격차는 시퀀스 모델 단독보다 후기 융합 시스템에서 더 작았다.

<img src="/compendium/papers/nuformer-2-finance-foundation-model/compression-deployment.png" alt="" />

**그림 17.** 신용카드 후기 융합 배포 평가 (Zanfelice et al., 2026). **(a)** 표본 외·학습 기간 이후 모집단에서, 리스크가 가장 낮은 관측을 같은 비율로 골랐을 때 이전 프로덕션 대비 누적 장기 부도 리스크. **(b)** 과거 관측 1,000만 건 표본을 써서 본 Mini와 교사 후기 융합 시스템의 시간별 상대 ROC AUC 차이(%). 세로 점선은 학습 종료 시점이다. 결과는 점 추정치이고 비교는 사후적이다.

**처리량과 비용.** 프로덕션 시퀀스 추론에서 Mini는 초당 약 928행, 교사는 211행으로 측정됐다. 처리량이 $4.4$배다 (Zanfelice et al., 2026). 길이 버킷을 쓰고 버킷마다 배치 크기를 따로 골랐다. GPU 할당과 시간당 가격이 같다면, 관측된 $4.4$배 처리량 비율은 점수를 매기는 행 하나당 GPU 시간이 약 77% 줄고, 그만큼 행당 시퀀스 추론 GPU 비용도 준다는 뜻이다.

**배포.** 우리는 Mini와 그 증류된 후기 융합 네트워크를 신용카드 서빙 모집단 전체에 배포했다 (Zanfelice et al., 2026). 증류에서 멈춘 것은 이 응용이 예측 품질의 추가 손실을 거의 감당할 수 없었기 때문이다. 배포 구성, 확률 품질과 리스크 등급 구간 진단, 계정 모집단 비교, 추론 작업 소요 시간은 부록 B.1에 있다.

## 9 결론

우리는 NuFormer 2.0을 소개했다. 고객의 금융 이력에서 학습하고, 부도 리스크부터 지출과 잔액까지 40개 예측 과제를 지원하는 파운데이션 모델 제품군이다. 우리 모델은 브라질, 콜롬비아, 멕시코의 신용 리스크 예측에 큰 영향을 미쳤고, 세 시장 모두에서 현지 베이스라인보다 나았다. 지역 안팎의 전이도 보였다. 브라질 신용카드 모델을 브라질의 개인 대출에 적응시켰고, 브라질에서 학습한 모델을 콜롬비아의 신용카드 리스크와 멕시코의 개인 대출 리스크에 적응시켰다.

우리 실험에서 NuFormer 2.0의 아키텍처는 예측 정확도를 높였고 더 긴 컨텍스트에서 더 빨리 학습했다. 새 학습 스택은 우리 벤치마크에서 1.0 스택의 몇 배에 이르는 처리량을 냈다. 학습에 들여올 금융 데이터가 아직 훨씬 많이 남아 있고, 지금까지의 결과는 파운데이션 모델이 금융 예측의 올바른 방향임을 시사한다.

## 개인정보와 데이터 이용

NuFormer는 정해진 금융 예측 과제를 위해 개발한다. 개발과 적용에 쓰는 개인정보는 적용되는 개인정보 보호 법률, 문서화된 목적과 법적 근거, 그리고 적절한 데이터 최소화·접근·보존·보안·모델 거버넌스 통제에 따라 처리한다. 이 논문에서 다룬 시장 간 실험에서는 대상 시장 모델을 초기화하려고 모델 가중치만 옮겼다. 고객 단위 기록은 국가 사이에 옮기지 않았다. 대상 시장 모델은 현지 데이터로 학습하고 평가하고 보정했다. 이런 안전장치가 있다고 해서 적용되는 투명성 의무나 개인의 권리(자동화된 결정에 관한 권리 포함)가 없어지지는 않는다.

## 참고문헌

- Dmitrii Babaev, Nikita Ovsov, Ivan Kireev, Maria Ivanova, Gleb Gusev, Ivan Nazarov, and Alexander Tuzhilin. CoLES: Contrastive learning for event sequences with self-supervision. In *Proceedings of the 2022 International Conference on Management of Data*, 2022. doi: 10.1145/3514221.3526129. URL <https://arxiv.org/abs/2002.08232v3>.

- Akhiad Bercovich, Tomer Ronen, Talor Abramovich, Nir Ailon, Nave Assaf, Mohammed Dabbah, Ido Galil, Amnon Geifman, Yonatan Geifman, Izhak Golan, Netanel Haber, Ehud Dov Karpas, Roi Koren, Itay Levy, Pavlo Molchanov, Shahar Mor, Zach Moshe, Najeeb Nabwani, Omri Puny, Ran Rubin, Itamar Schen, Ido Shahaf, Oren Tropp, Omer Ullman Argov, Ran Zilberstein, and Ran El-Yaniv. Puzzle: Distillation-based NAS for inference-optimized LLMs. In *Proceedings of the 42nd International Conference on Machine Learning*, volume 267 of *Proceedings of Machine Learning Research*, pages 3806–3830. PMLR, 2025. URL <https://proceedings.mlr.press/v267/bercovich25a.html>.

- D. T. Braithwaite, Misael Cavalcanti, R. Austin McEver, Hiroto Udagawa, Daniel Silva, Rohan Ramanath, Felipe Meneses, Arissa Yoshida, Evan Wingert, Matheus Ramos, Brian Zanfelice, and Aman Gupta. Your spending needs attention: Modeling financial habits with transformers. arXiv:2507.23267v3, 2025. URL <https://arxiv.org/abs/2507.23267v3>. Revision 3, 29 October 2026; NuFormer 1.0 predecessor paper.

- Denis Burakov. EventGPT: Next-event pretraining on banking customer histories. arXiv:2611.03302v1, 2026. URL <https://arxiv.org/abs/2611.03302v1>.

- Raghu Chetlapalli and Wen Yao. Learning the grammar of money with a sequential foundation model. Plaid engineering blog, June 2026. URL <https://plaid.com/blog/sequential-foundation-model/>. 25 June 2026.

- Raghu Chetlapalli and Wen Yao. Building a transaction foundation model to power intelligent finance. Plaid engineering blog, April 2026. URL <https://plaid.com/blog/building-transaction-foundation-model-intelligent-finance/>. 2 April 2026.

- Dao AI Lab. QuACK: A quirky assortment of CuTe kernels. GitHub repository, n.d. URL <https://github.com/Dao-AILab/quack>. Accessed 24 November 2026.

- Yingtong Dou, Zhimeng Jiang, Tianyi Zhang, et al. TransactionGPT. arXiv:2511.08939v2, 2025. URL <https://arxiv.org/abs/2511.08939v2>. Revision 2, 2 March 2026.

- Egor Fadeev, Dzhambulat Mollaev, Aleksei Shestov, Omar Zoloev, Artem Sakhno, Dmitry Korolev, Ivan Kireev, Andrey Savchenko, and Maksim Makarenko. LATTE: Learning aligned transactions and textual embeddings for bank clients. arXiv:2508.10021v4, 2025. URL <https://arxiv.org/abs/2508.10021v4>.

- Flash Linear Attention contributors. Flash linear attention. GitHub repository, n.d. URL <https://github.com/fla-org/flash-linear-attention>. Accessed 24 November 2026.

- Steve Flinter. Meet Mastercard’s new generative AI model. Mastercard technical blog, March 2026. URL <https://www.mastercard.com/global/en/news-and-trends/stories/2026/mastercard-new-generative-ai-model.html>. 17 March 2026.

- GLM-5 Team. GLM-5: From vibe coding to agentic engineering. arXiv:2602.15763v2, February 2026. URL <https://arxiv.org/abs/2602.15763v2>. Revision 2, 24 February 2026.

- Ali Hatamizadeh, Yejin Choi, and Jan Kautz. Gated DeltaNet-2: Decoupling erase and write in linear attention. arXiv:2605.22791v2, 2026. URL <https://arxiv.org/abs/2605.22791v2>. Revision 2, 6 November 2026; accepted at NeurIPS 2026.

- Keller Jordan, Yuchen Jin, Vlado Boza, Jiacheng You, Franz Cesista, Laker Newhouse, and Jeremy Bernstein. Muon: An optimizer for hidden layers in neural networks, 2024. URL <https://kellerjordan.github.io/posts/muon/>.

- Kimi Team. Kimi Linear: An expressive, efficient attention architecture. arXiv:2510.26692v2, 2025. URL <https://arxiv.org/abs/2510.26692v2>.

- Guilin Li, Yun Zhang, Xiuyuan Chen, Chengqi Li, Bo Wang, Linghe Kong, Wenjia Wang, Weiran Huang, and Matthias Hwai Yong Tan. PANTHER: Generative pretraining beyond language for sequential user behavior modeling. In *Advances in Neural Information Processing Systems*, volume 38, 2025. doi: 10.52202/085713-5462. URL <https://doi.org/10.52202/085713-5462>.

- Hao Liu, Matei Zaharia, and Pieter Abbeel. Ring attention with blockwise transformers for near-infinite context. arXiv:2310.01889, 2023. URL <https://arxiv.org/abs/2310.01889>.

- Jingyuan Liu, Jianlin Su, Xingcheng Yao, et al. Muon is scalable for LLM training. arXiv:2502.16982, 2025. URL <https://arxiv.org/abs/2502.16982>.

- Senhao Liu, Zhiyu Guo, Zhiyuan Ji, Yueguo Chen, Yateng Tang, Yunhai Wang, Xuehao Zheng, and Xiang Ao. Beyond the pre-service horizon: Infusing in-service behavior for improved financial risk forecasting. In *Proceedings of IEEE ICDM*, pages 467–476, 2025. doi: 10.1109/ICDM65498.2025.00054. URL <https://arxiv.org/abs/2509.06385v3>.

- Ilya Loshchilov and Frank Hutter. Decoupled weight decay regularization. In *International Conference on Learning Representations*, 2019. URL <https://arxiv.org/abs/1711.05101>.

- main-horse. Various approaches to parallelizing Muon. Blog post, February 2025. URL <https://web.archive.org/web/20261027171847/https://main-horse.github.io/posts/parallelizing-muon/>. Published 23 February 2025; archived copy.

- William Merrill, Yanhong Li, Tyler Romero, et al. Olmo Hybrid: From theory to practice and back. arXiv:2604.03444v4, 2026. URL <https://arxiv.org/abs/2604.03444v4>.

- Meta. Llama 4 model card. Meta model card, April 2025. URL <https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md>. Released 5 April 2025; Maverick training-token count.

- NVIDIA. Nemotron 3 Super: Open, efficient mixture-of-experts hybrid Mamba-Transformer model for agentic reasoning. NVIDIA technical report, April 2026. URL <https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Super-Technical-Report.pdf>. Report dated 3 April 2026; model released 11 March 2026.

- Maxim Ostroukhov, Ruslan Mikhailov, Vladimir Iashin, Artem Sokolov, Andrei Akshonov, Vitaly Protasov, Andrey Goncharov, Dmitrii Beloborodov, Vince Mullin, Roman Yokunda Enzmann, Georgios Kolovos, Jason Renders, Pavel Nesterov, and Anton Repushko. PRAGMA: Revolut foundation model. arXiv:2604.08649v2, 2026. URL <https://arxiv.org/abs/2604.08649v2>. Revision 2, 24 August 2026.

- Inkit Padhi, Yair Schiff, Igor Melnyk, Mattia Rigotti, Youssef Mroueh, Pierre Dognin, Jerret Ross, Ravi Nair, and Erik Altman. Tabular transformers for modeling multivariate time series. In *Proceedings of IEEE ICASSP*, pages 3565–3569, 2021. doi: 10.1109/ICASSP39728.2021.9414142. URL <https://arxiv.org/abs/2011.01843v2>.

- Abhishek Patnia, Aman Gupta, and Shao Tang. Squeezing ∼2× MFU out of our training runs. Building Nubank, October 2026. URL <https://building.nu.com/squeezing-2x-mfu-out-of-our-training-runs/>. Published 15 October 2026.

- Prism ML. Bonsai 2 Ternary 2B: MLX model card. Hugging Face, 2026. URL <https://huggingface.co/prism-ml/Ternary-Bonsai-2-2B-mlx-2bit>.

- PyTorch contributors. PyTorch FSDP2 (fully_shard). PyTorch documentation, 2026. URL <https://docs.pytorch.org/docs/stable/distributed.fsdp.fully_shard.html>. Accessed 23 November 2026.

- Qwen Team. Qwen3-Next-80B-A3B-Instruct model card. Hugging Face, 2025. URL <https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct>.

- Natraj Raman, Abhenandhan Manoharan, Vishwasreddy Thuniki, Dhvani Kansara, Anirudh Som, Hassan Firouzi, Kostis Gourgoulias, Laukik Hoshing, Sudhir Kanala, Austin Reiter, Ebby Abdul, Shantanu Chandra, Ryan Schmiedl, Zack Anderson, and Sumitra Ganesh. Large payments model. arXiv:2611.15814v1, 2026. URL <https://arxiv.org/abs/2611.15814v1>.

- Reflection Team. Beam model technical report. arXiv:2611.26358v1, November 2026. URL <https://arxiv.org/abs/2611.26358v1>.

- Carlos Eduardo Martins Relvas and Gustavo di Giovanni Bernardo. How much do foundation models add to gradient boosting on financial event sequences? arXiv:2611.18914v1, 2026. URL <https://arxiv.org/abs/2611.18914v1>.

- Noam Shazeer. GLU variants improve transformer. arXiv:2002.05202, 2020. URL <https://arxiv.org/abs/2002.05202>.

- Aleksei Shestov, Omar Zoloev, Maksim Makarenko, Mikhail Orlov, Egor Fadeev, Ivan Kireev, and Andrey Savchenko. LLM4ES: Learning user embeddings from event sequences via large language models. arXiv:2508.05688v2, 2025. URL <https://arxiv.org/abs/2508.05688v2>.

- Piotr Skalski, David Sutton, Stuart Burrell, Iker Perez, and Jason Wong. Towards a foundation purchasing model: Pretrained generative autoregression on transaction sequences. In *Proceedings of the Fourth ACM International Conference on AI in Finance*, 2023. doi: 10.1145/3604237.3626850. URL <https://arxiv.org/abs/2401.01641v2>.

- Stripe. Applied AI: Delivering on growth. Stripe Sessions technical presentation and transcript, 2025. URL <https://stripe.com/sessions/2025/applied-ai-delivering-on-growth>.

- Ruoxi Wang, Rakesh Shivanna, Derek Z. Cheng, Sagar Jain, Dong Lin, Lichan Hong, and Ed H. Chi. DCN V2: Improved deep & cross network and practical lessons for web-scale learning to rank systems. In *Proceedings of the Web Conference 2021*, pages 1785–1797, 2021. doi: 10.1145/3442381.3450078. URL <https://doi.org/10.1145/3442381.3450078>.

- Songlin Yang, Jan Kautz, and Ali Hatamizadeh. Gated delta networks: Improving Mamba2 with delta rule. In *International Conference on Learning Representations*, 2025. URL <https://proceedings.iclr.cc/paper_files/paper/2025/hash/4904fad153f6434a7bcf04465d4be2cc-Abstract-Conference.html>.

- Kazuki Yano, Shun Kiyono, Sosuke Kobayashi, Sho Takase, and Jun Suzuki. Pre-training LLM without learning rate decay enhances supervised fine-tuning. In *International Conference on Learning Representations*, 2026. URL <https://arxiv.org/abs/2603.16127>.

- Chin-Chia Michael Yeh, Uday Singh Saini, Xin Dai, et al. TREASURE: A transformer-based foundation model for high-volume transaction understanding. In *Proceedings of ACM SIGKDD*, volume 1, pages 2518–2527, 2026. doi: 10.1145/3770854.3783942. URL <https://doi.org/10.1145/3770854.3783942>.

- Arissa Yoshida, Daniel Braithwaite, Marcelo Buga, and Taylor Foust. How we built a benchmarking framework to horizontally accelerate transaction model research. Building Nubank, September 2026. URL <https://building.nu.com/how-we-built-a-benchmarking-framework-to-horizontally-accelerate-transaction-model-research/>. Published 3 September 2026.

- Brian Zanfelice, D. T. Braithwaite, Gabriel Afriat, Shao Tang, Aman Gupta, Leonardo Neves, André Corrêa Santos, Rahul Mazumder, Hiroto Udagawa, Daniel Silva, and Rohan Ramanath. Small Credit Models: Task-Specialized Compression at Production Scale. Forthcoming manuscript, 2026.

- Biao Zhang and Rico Sennrich. Root mean square layer normalization. In *Advances in Neural Information Processing Systems*, 2019. URL <https://arxiv.org/abs/1910.07467>.

- Yanli Zhao, Andrew Gu, Rohan Varma, Liang Luo, Chien-Chin Huang, Min Xu, Less Wright, Hamid Shojanazeri, Myle Ott, Sam Shleifer, Alban Desmaison, Can Balioglu, Pritam Damania, Bernard Nguyen, Geeta Chauhan, Yuchen Hao, Ajit Mathews, and Shen Li. PyTorch FSDP: Experiences on scaling fully sharded data parallel. arXiv:2304.11277, 2023. URL <https://arxiv.org/abs/2304.11277>.

## 부록 A 아키텍처와 학습 세부 사항

### A.1 컨텍스트 길이별 학습 처리량

B300 GPU 여덟 대에서 4K, 8K, 16K 토큰 컨텍스트 길이로 학습 처리량 벤치마크를 돌렸다. 두 디코더 모두 파라미터 0.5B, 블록 28개였다. 4.2절의 하이브리드를 RoPE를 쓰는 전체 어텐션 베이스라인과 비교했다. 4K에서 16K로 가는 동안 처리량은 하이브리드가 12%, 전체 어텐션이 32% 떨어졌다. 4K와 8K에서는 전체 어텐션이 빨랐지만 16K에서는 하이브리드가 13% 빨랐다(표 6).

| 컨텍스트 | 전체 어텐션 | GDN 하이브리드 | 하이브리드 / 전체 어텐션 |
|:---------|------------:|---------------:|-------------------------:|
| 4K       |      1,006K |           877K |             $0.87\times$ |
| 8K       |        874K |           836K |             $0.96\times$ |
| 16K      |        683K |           773K |             $1.13\times$ |

**표 6.** **컨텍스트 길이별 학습 처리량.** 수치는 GPU 여덟 대가 초당 처리한 토큰 슬롯 전체를 센 것으로, 패딩을 포함한다.

### A.2 통제된 토이 과제

GDN 블록이 디코더가 변하는 값을 추적하는 데 도움이 되는지 시험하는 연구를 했다. 두 디코더 모두 블록이 둘이었다. 베이스라인은 두 블록 모두 전체 어텐션을 썼고, 하이브리드는 첫 블록을 단순화한 GDN 블록으로 바꿨다. 하이브리드는 회상 과제마다 시드 다섯 개 가운데 네 개에서, 리스크 예측에서는 다섯 개 모두에서 점수가 더 높았다(표 7).

|  | 교차 회상 | 지연 회상 | 리스크 예측 |
|:--|:--|:--|:--|
| 과제 | 키 여섯 개의 값이 덮어써지는 동안 그에 관한 질의 12개에 답한다. | 덮어쓰기 여섯 번이 모두 끝난 뒤, 최종 값에 관해 순서를 섞은 질의 12개에 답한다. | 피처 여덟 개를 여덟 번 수정한 뒤의 최종 값에서 표집한 이진 결과를 예측한다. |
| 갱신 횟수 / 배치 크기 | 100 / 64 | 100 / 64 | 200 / 128 |
| 시드당 홀드아웃 | 에피소드 512개 | 에피소드 512개 | 예제 2,048개 |
| 디코더 설정 | 폭 32, 헤드 넷, pre-RMSNorm, GELU, 학습된 위치 임베딩 (세 과제 공통) |  |  |
| 모델 크기 | 모델당 약 18K 파라미터, 차이는 파라미터 네 개 이내로 맞춤 (세 과제 공통) |  |  |
| 학습 | CPU, AdamW, 학습률 0.003, 가중치 감쇠 0.01, 그래디언트 클리핑 1 (세 과제 공통) |  |  |
| 지표 | 12개 모두 정답(%) | 12개 모두 정답(%) | ROC AUC |
| 전체 어텐션 | $93.24\pm4.44$ | $86.37\pm5.48$ | $0.7382\pm0.0189$ |
| GDN 하이브리드 | $95.74\pm3.25$ | $92.07\pm2.91$ | $0.7625\pm0.0229$ |

**표 7.** **토이 과제 설정과 결과.** 점수는 짝지은 시드 다섯 개에 대한 최종 체크포인트의 평균 $\pm$ 표준편차다. 각 짝 안에서 두 모델은 같은 학습 예제와 홀드아웃 예제를 봤다.

### A.3 이론적 근거의 범위

Olmo Hybrid의 정리 1(상태 기반 회상 분리)은 형식적 가정 아래에서 하이브리드의 상태 기반 회상을 순수 순환 모델, 순수 어텐션 모델과 분리한다 (Merrill et al., 2026). 분석은 깊이가 고정된 모델, 크기가 고정된 순환 상태, $O(\log n)$비트 산술을 가정한다. 구성에는 음의 고윳값을 갖는 GDN과 평균화 하드 어텐션(averaging-hard attention)을 쓰고, 트랜스포머와의 분리는 $\mathrm{TC}^{0}\ne\mathrm{NC}^{1}$을 가정한다. 정리 3은 다항식 패딩이 있을 때의 더 넓은 표현력 결과를 주며, 이는 정리 2의 어텐션 전용 상계와 대비된다. 이 결과들이 상태 추적과 검색을 결합할 동기가 된다.

### A.4 수치 예측과 후기 융합 학습 시간

**수치 예측.** 숫자 일곱 자리 각각에 대해, 0부터 9까지의 숫자를 예측 확률로 가중 평균한다. 각 평균에 그 타깃의 자릿값을 곱하고, 일곱 항을 더한 다음, 부호의 기댓값인 $P(+)-P(-)$를 곱한다.

**후기 융합 학습 시간.** 공동 학습한 NuFormer 1.1 신용카드 디코더의 임베딩을 재사용해 새 융합 헤드를 학습했다(그림 A.1). 원래의 테이블형 피처 집합과 그것을 몇 가지로 바꾼 집합을 시험했다(표 8). 원래 피처를 썼을 때, 공동 학습과 비교해 테스트 ROC AUC가 떨어지지 않았다.

<img src="/compendium/papers/nuformer-2-finance-foundation-model/appendix-fusion-comparison.png" alt="" />

**그림 A.1.** **공동 융합은 시퀀스 표현을 조정하고, 후기 융합은 그대로 둔다.** NuFormer 1.0은 기본 가중치를 고정한 채 LoRA 어댑터와 헤드를 함께 학습한다 (Braithwaite et al., 2025). NuFormer 2.0 교사 헤드는 캐시된 임베딩을 쓴다. 둘 다 결합(concatenation) 전에 테이블형 피처에만 교차 층(cross layer)을 적용한다. NuFormer 1.0은 패딩이 아닌 마지막 토큰의 임베딩을 정규화한다.

| 피처 집합 |          공동 학습 |    캐시된 임베딩 위의 헤드 |         속도 배수 |
|:----------|-------------------:|---------------------------:|------------------:|
| 수정본    | 15시간 (B200 32대) | 1.4–1.5시간 (L4 1대 + CPU) | 10.0–10.7$\times$ |
| 원본      | 97시간 (B200 64대) |       5시간 (L4 1대 + CPU) |      19.4$\times$ |

**표 8.** **융합 학습 시간.** 시간은 첫 학습 손실이 로깅된 때부터 마지막 손실이 로깅된 때까지이며, 전처리와 임베딩 생성은 제외한다. 원본 피처 실행에 쓴 학습 임베딩을 생성하는 데는 B200 GPU 48대로 약 15시간이 걸렸다.

### A.5 디코더 프로젝션과 편향

NuFormer 1.0은 쿼리, 키, 값을 프로젝션 하나에 묶는다. 하이브리드 디코더는 실행 시점에 이들을 따로 프로젝션한다. 어텐션과 피드포워드 프로젝션에 편향을 쓰는 것은 1.0뿐이다. GDN은 순환 감쇠용 오프셋(`dt_bias`)을 따로 학습한다.

NuFormer 2.1 체크포인트를 변환할 때는 묶여 있던 쿼리 가중치와 게이트 가중치를 나눈다. 시그모이드 게이트는 소프트맥스 블록의 출력 프로젝션 앞에서 작동한다. 모든 디코더는 각 믹서와 피드포워드 네트워크 앞, 그리고 마지막 블록 뒤에서 정규화한다. 하이브리드 디코더는 소프트맥스 쿼리와 키를 헤드별로 정규화한다.

### A.6 학습 레시피와 목적 함수 정의

두 모델 모두 표 4의 기본 학습률, 전역 배치, 스케줄 모양을 쓴다. NuFormer 2.1의 파인튜닝은 옵티마이저를 새로 만들어 32K 컨텍스트에서 시작했다.

| 모델 | 단계     | 컨텍스트(토큰) | 워밍업(갱신 횟수) | 가중치 감쇠 |
|:-----|:---------|---------------:|------------------:|------------:|
| 2.1  | 사전학습 |             8K |               300 |         0.1 |
| 2.1  | 파인튜닝 |            32K |               418 |         0.1 |
| 2.0  | 사전학습 |             4K |             2,000 |         0.1 |
| 2.0  | 파인튜닝 |            16K |             2,000 |        0.01 |

**표 9.** 학습 단계별 컨텍스트 길이, 선형 워밍업, 가중치 감쇠.

**이진 손실.** NuFormer 2.1은 토큰 손실만으로 사전학습했다. 패딩은 손실에 0을 보태지만, 정렬된 모든 위치가 분모에 들어간다. 파인튜닝은 무시 대상이 아닌 타깃(결과 포함)에 대한 토큰 손실과, 로짓 차이 $z_{+}-z_{-}$에 대한 이진 교차 엔트로피에 같은 가중치를 준다. 양성 레이블의 가중치는 2, 음성은 1이다. 분모는 가중치를 곱하기 전의 유효 결과 수를 센다. 데이터 로더는 1이 아닌 레이블을 모두 음성으로 인코딩하므로, 누락된 레이블은 상류에서 걸러 내야 한다.

**수치 손실.** 수치 예측에는 토큰 교차 엔트로피만 쓰고, 지도 대상 토큰에 대해 평균한다. 각 예제의 이력은 한 번만 기여한다. 관측된 결과만 프롬프트, 부호, 숫자 타깃을 낸다.

## 부록 B 추가 결과

### B.1 신용카드 프로덕션 평가 확장

8절의 신용카드 평가를 넓혀 리스크 등급 구간 배정과 월별 예측 품질을 살펴본다. 그림 18(a)는 교사 후기 융합 시스템과 Mini 후기 융합 시스템이 같은 관측을 같은 리스크 십분위나 이웃한 십분위에 얼마나 자주 배정하는지 보여 준다. 패널 (b)는 학습 종료 시점 전후의 시퀀스 모델 AUC 격차를 추적한다. 이 사후 진단들은 집계 AUC를 보완한다.

<img src="/compendium/papers/nuformer-2-finance-foundation-model/compression-deployment-supplement.png" alt="" />

**그림 18.** 신용카드 배포 진단 (Zanfelice et al., 2026). **(a)** 홀드아웃·학습 기간 이후 관측에서의 후기 융합 리스크 십분위 일치도. 행은 교사의 십분위 안에서의 비율이고, 임곗값은 모델마다 따로 정한다. **(b)** 6개월 부도 예측에서 Mini와 교사 시퀀스 모델의 월별 상대 ROC AUC 차이(%)(과거 관측 1,000만 건). 점선은 학습 종료 시점(2025년 8월 31일)이다. 결과는 사후 점 추정치다.

**확률 품질.** 확률 품질은 재보정 없이 6개월 Brier 점수로 평가했다(그림 19a).

**리스크 등급 구간 일치도.** 두 후기 융합 시스템이 한 관측을 같은 번호의 구간에 배정한 비율을 비교해 리스크 등급 구간 일치도를 쟀다(그림 18a). 표본 외·학습 기간 이후 모집단에서 이 비율은 교사의 구간에 따라 63.6%에서 90.1% 사이였고, 나머지 관측은 대부분 바로 옆 구간에 배정됐다. 모델마다 임곗값을 스스로 정하므로, 이 일치도는 상대 순위에 관한 것이지 고정된 정책 임곗값에서 결정이 똑같다는 뜻은 아니다.

**계정 모집단.** 계정 모집단을 비교하려고, 홀드아웃 계정의 관측과 함께 학습에 들어 있던 계정의 관측 1,480,705건을 평가했다 (Zanfelice et al., 2026). 그림 19b는 2025년 9월과 10월에 교사, Turbo, Mini의 상대 6개월 ROC AUC 격차를 보여 준다. 학습량, 초기화, 지도 방식이 서로 다르므로 이 격차를 모델 용량 하나로만 설명할 수는 없다.

<img src="/compendium/papers/nuformer-2-finance-foundation-model/production-diagnostics.png" alt="" />

**그림 19.** 신용카드 확률 품질과 모집단 비교 (Zanfelice et al., 2026). **(a)** 홀드아웃·학습 기간 이후 관측에서의 6개월 Brier 점수. 재보정하지 않은 원래 확률을 썼고, 낮을수록 좋다. **(b)** 2025년 9월과 10월의 상대 6개월 ROC AUC 격차 $100(\mathrm{AUC}_{\mathrm{training}}/\mathrm{AUC}_{\mathrm{heldout}}-1)$. 양의 격차는 학습 계정 관측에서 AUC가 더 높다는 뜻이다. 두 모집단에는 서로 다른 계정이 들어 있고, 결과는 신뢰구간 없는 점 추정치다.

**추론 작업 소요 시간.** 8절은 프로덕션 처리량을 초당 행 수로 보고했다. 길이 버킷을 쓰고 버킷마다 배치 크기를 따로 골라 측정한 값이다. 학습 기간 이후의 공통 워크로드로 프로덕션 작업을 따로 비교했을 때는 교사가 6,520.60 s, Mini가 1,551.56 s로 $4.20$배 빨랐다. 그다음 Mini의 길이 버킷을 다시 튜닝해 소요 시간을 1,481 s로 줄였고, 속도 배수는 $4.40$배로 올랐다.

**배포 구성.** 신용카드 배포에는 Mini를 골랐다 (Zanfelice et al., 2026). 약 5억 800만 파라미터짜리 시퀀스 교사를 1억 3,400만 파라미터짜리 학생으로 바꾼 것이다. 깊이는 교사의 28층에서 6층으로 줄었고, 은닉 폭과 최대 컨텍스트는 각각 1,024와 16K 토큰 그대로다. Mini는 무작위 가중치로 초기화하고, 고정한 파인튜닝 교사에서 예제 약 2억 3,700만 개로 증류했다. 교사 파인튜닝 예제 수의 두 배다. 이는 7.3절의 1억 4,360만 예제 비교와는 별개의, 더 큰 실행이다.

예측 시스템은 후기 융합으로 시퀀스 임베딩과 테이블형 피처를 결합한다. 우리는 시퀀스 모델과 후기 융합 예측을 둘 다 증류했다. 학생 융합 네트워크는 Mini의 임베딩과 테이블형 피처를 입력으로 받고, 관측 레이블과 교사 후기 융합 점수로 학습했다. 교사 융합 네트워크와 학생 융합 네트워크는 아키텍처가 같다 (Zanfelice et al., 2026).

일 단위 점수 산정에는 학생 시스템을 썼지만, 모델을 준비하는 데는 여전히 교사 연산이 필요했다. 그 결과 비용 면에서는 교사 준비와 추가 학생 학습에 드는 비용을, 되풀이되는 추론이 싸지는 것과 맞바꾸게 된다.

### B.2 고정 컨텍스트에서의 시퀀스 아키텍처

4K 토큰 고정 컨텍스트에서, 두 하이브리드 아키텍처 모두 최종 체크포인트에서 전체 어텐션 베이스라인을 넘었다(그림 20).

<img src="/compendium/papers/nuformer-2-finance-foundation-model/experiments-results-architecture.png" alt="" />

**그림 20.** **4K 토큰 컨텍스트에서의 시퀀스 아키텍처.** 각 모델의 학습 예산은 약 410억 토큰이었다. Gated DeltaNet 하이브리드와 Kimi Delta Attention(KDA) 하이브리드 (Kimi Team, 2025)의 최종 검증 ROC AUC 향상폭은 전체 어텐션을 기준으로 한 값이다.

## 부록 C 증류 방법과 보충 결과

이 부록은 7.3절의 압축 연구를 뒷받침한다. 아키텍처 탐색의 수식화, 후보 목록, 통제된 증류 절차와 결과를 싣는다.

### C.1 하드웨어 인지 아키텍처 탐색

아키텍처 탐색에는 밀집(dense) BF16 실행과, 지원되는 가지치기(pruning)·양자화(quantization) 정책을 넣었다 (Zanfelice et al., 2026). 정책 $c$는 그 연산들이 후보 기하와 대상 하드웨어·소프트웨어에 맞을 때만 후보가 된다. 밀집 실행을 탐색에 남겨 두었으므로 추가 압축은 선택 사항이 된다.

지연 시간은 실행 가능한 기하와 정책의 유한한 목록에 대해 구성 요소별 측정값에서 추정했다. 프로파일에 추론 시점의 변환 연산과 레이아웃 연산을 넣어, 파라미터 수나 연산 수만으로는 드러나지 않는 텐서 모양 의존 성능과 런타임 오버헤드를 잡아냈다.

기하 $q$는 잔차 폭, MLP 폭, 헤드 기하를 정한다. GDN 셋에 SDPA 하나가 오는 패턴을 쓰고, 선택한 깊이에서 잘랐으며, 명시적인 위치 임베딩은 쓰지 않았다. 각 등급 안에서는 어휘, 컨텍스트 길이, 배치 크기, 임베딩 묶기(tying) 여부를 고정했다. Turbo와 Mini는 임베딩 가중치와 출력 가중치를 묶지 않았고, Extra Mini와 Nano는 묶었다.

유효한 $(q,c)$마다 전체 깊이 $L$과 SDPA 수 $m$을 바꿔 가며, GDN 블록은 $L-m$개가 되게 했다. 밀집 부모 모델의 파라미터 수 $P_0$는 $(L,m)$에 대한 아핀 함수다. BF16 추정 지연 시간 $\widehat T_0$와 정책별 지연 시간 $\widehat T_c$는 각각 모델 수준의 고정 비용과 MLP를 포함한 블록 전체 비용의 합이다. 명목 파라미터 목표 $x>0$에 대해 다음 문제를 풀었다.

$$\begin{aligned}
 \min_{L,m,e}\quad
 &\frac{(1-\alpha)\widehat T_0+\alpha\widehat T_c}{T_{\mathrm{ref}}}
   +\lambda\frac{e}{x}\\
 \text{s.t.}\quad
 &L_{\min}\le L\le L_{\max},\\
 &4m\le L\le4m+3,\\
 &e\ge P_0-x,\quad e\ge x-P_0,\\
 &L,m\in\mathbb Z_{\ge0},\quad e\ge0.
\end{aligned} \tag{2}$$

블록 수 제약은 잘라 낸 하이브리드 패턴이 요구하는 대로 $m=\lfloor L/4\rfloor$를 주고, 모든 등급에서 $L_{\min}=6$을 쓴다. 가중치 $\alpha\in[0,1]$는 밀집 지연 시간 추정치와 정책별 추정치를 섞고, $\lambda\ge0$는 파라미터 목표에서 벗어난 만큼 페널티를 준다. 변수 $e$는 $|P_0-x|$의 상계이며, 파라미터 수를 강제하는 범위는 두지 않았다. 양수인 지연 시간 정규화 상수 $T_{\mathrm{ref}}$는 한 탐색 안의 모든 선택지에 공통이다.

$(\alpha,\lambda)$ 설정 하나하나를 유효한 기하-정책 쌍 전체에 대해 평가했다. 목적 함수 값을 비교하고 가중치를 바꿔 가며 후보를 얻은 뒤, 종단 간 실행 시간과 메모리를 점검하고, 증류와 예측 성능 평가로 넘어갔다. 압축에 따른 속도 배수는 각 후보의 밀집 베이스라인을 기준으로 나타낸다. 지연 시간과 처리량의 역수 관계는 입력 배치가 같다고 가정한 것이다.

### C.2 후보 아키텍처

밀집 부모 모델의 규모 네 가지를 탐색했다. Turbo는 약 508M 파라미터, Mini는 133.8M, Extra Mini는 14.26M, Nano는 3M이다 (Zanfelice et al., 2026). 구성 요소는 B200 GPU 한 대에서 배치 크기 8, 컨텍스트 길이 16K로 프로파일링했다. 후보 목록은 32,770 토큰 어휘, 위에서 말한 하이브리드 패턴과 임베딩 묶기 선택, 최소 6층을 쓴다.

$\alpha\in\mathcal A=\{0,0.25,0.5,0.75,1\}$와 $\lambda\in\{1,3,10\}$를 조합해 등급마다 설정 15개를 만들었고, 주 분석에는 $\lambda=3$을 썼다. 표 10은 선택된 아키텍처 아홉 개와, 각 아키텍처를 고른 가중치 쌍 전체를 싣는다. 여기서 $\mathcal A_+=\{0.25,0.5,0.75,1\}$이고, 파라미터 수는 압축 전 밀집 부모 모델의 것이다.

| 등급 | 모델 | $d$ | $L$ | $f$ | $n_G/n_S$ | $h_G$ | $(h_Q/h_{KV})\times d_h$ | $P_0$ (M) | $\alpha$ | $\lambda$ |
|:--|:--|--:|--:|--:|:-:|--:|:-:|--:|:-:|:-:|
| Turbo | C1 | 2,048 | 6 | 8,064 | 5/1 | 12 | $16/8\times128$ | 507.330 | $\mathcal A_+$ | $\{1,3,10\}$ |
|  | C2 | 2,048 | 6 | 8,096 | 5/1 | 12 | $16/8\times128$ | 508.509 | $0$ | $\{1,3,10\}$ |
| Mini | C1 | 1,280 | 6 | 272 | 5/1 | 12 | $8/4\times128$ | 133.645 | $0$ | $\{3,10\}$ |
|  | C2 | 768 | 6 | 4,064 | 5/1 | 9 | $6/3\times128$ | 126.106 | $0$ | $1$ |
|  | C3 | 1,280 | 6 | 256 | 5/1 | 12 | $8/4\times128$ | 133.276 | $0.25$ | $1$ |
|  | C4 | 1,024 | 6 | 1,728 | 5/1 | 12 | $8/4\times128$ | 133.765 | $\mathcal A_+$ | $\{3,10\}$ |
|  |  |  |  |  |  |  |  |  | $\{0.5,0.75,1\}$ | $1$ |
| Extra Mini | C1 | 256 | 6 | 800 | 5/1 | 3 | $2/1\times128$ | 14.266 | $\mathcal A$ | $\{3,10\}$ |
|  | C2 | 256 | 6 | 768 | 5/1 | 3 | $2/1\times128$ | 14.118 | $\mathcal A$ | $1$ |
| Nano | C1 | 64 | 6 | 624 | 5/1 | 1 | $2/1\times32$ | 3.000 | $\mathcal A$ | $\{1,3,10\}$ |

등급별 목표 파라미터 수는 Turbo 508.000M, Mini 133.765M, Extra Mini 14.263M, Nano 3.000M이다. Turbo와 Mini는 임베딩과 출력 가중치를 묶지 않았고, Extra Mini와 Nano는 묶었다.

**표 10.** 시험한 격자에서의 후보 아키텍처와 이를 고른 가중치 쌍 전체 (Zanfelice et al., 2026). 탐색 가중치 $\alpha$는 밀집 지연 시간 추정치와 최적화된 지연 시간 추정치를 섞고, $\lambda$는 밀집 부모 모델의 파라미터 목표에서 벗어난 만큼 페널티를 준다.

선택된 후보는 모두 6층이다. GDN 블록 다섯에 SDPA 블록 하나다. Turbo는 MLP 폭만 다르다. C2는 밀집 전용 목적 함수가 골랐고, C1은 시험한 양의 $\alpha$ 모두가 골랐다. Mini C1과 C3는 넓은 잔차 스트림에 좁은 MLP를 결합하고, C2는 반대로 잔차 폭이 작고 MLP가 넓다. C2는 파라미터 목표보다 5.73% 적고, 예산 페널티가 가장 약한 $(\alpha,\lambda)=(0,1)$에서만 나타난다.

Extra Mini에서는 $\lambda$가 선택되는 MLP 폭을 바꾸지만 나머지 기하는 바꾸지 않는다. Nano는 설정 15개 모두에서 3M 파라미터에 가까운 아키텍처 하나가 선택된다. 두 등급 모두 BF16 실행을 고른다. 이 결과는 유한한 후보 목록 안에서 지연 시간 목적 함수가 낸 답이다. 예측 품질은 여전히 증류와 평가를 거쳐야 알 수 있다. 파라미터 목표도, 6층이라는 해도 AUC가 유지된다는 것을 보장하지 않는다.

### C.3 통제된 증류: 학습과 평가

교사와 학생의 예측 분포 사이 발산에서 증류 손실 두 가지를 계산한다. $\mathcal{L}_{\mathrm{KD,act}}$는 레이블 예측 위치에서만 평균하고, $\mathcal{L}_{\mathrm{KD,all}}$은 레이블 위치를 포함해 유효한 예측 위치 전체에서 평균한다. 혼합 가중치 $w$가 두 손실의 상대적 기여를 조절한다.

$$\mathcal{L}_{\mathrm{KD}}(w) = w \mathcal{L}_{\mathrm{KD,act}} + (1-w) \mathcal{L}_{\mathrm{KD,all}}, \qquad w \in [0,1]. \tag{3}$$

이 증류 항을 관측 레이블 지도와 결합해 학습 목적 함수를 얻었다.

$$\begin{aligned}
\mathcal{L} = {} & \alpha(t) \mathcal{L}_{\mathrm{KD}}(w) \\
& + (1-\alpha(t))\left(0.5 \mathcal{L}_{\mathrm{CE,all}} + 0.5 \mathcal{L}_{\mathrm{BCE,label}}\right).
\end{aligned} \tag{4}$$

지도 학습 항은 행동 가중치를 바꾸는 동안 고정해 두었다. 따라서 $w{=}0$이어도 과제 레이블 지도가 빠지지는 않았고, $w{=}1$은 증류 성분을 행동 토큰 위치로만 한정했다.

온라인 행동 가중치 절제 실험에서는 어휘 상위 16개 항목으로 한정한 교사 예측, 온도 1.5, 스큐 파라미터 0.1의 스큐 역방향 쿨백-라이블러 발산(skew reverse Kullback-Leibler divergence) 손실, FP32 발산 계산을 썼다 (Zanfelice et al., 2026). KD 계수 $\alpha(t)$는 학습의 처음 10% 동안 0으로 두고, 다음 5%에 걸쳐 0.9까지 선형으로 올린 뒤 고정했다. Muon으로 학습했고 학습률 $6\times10^{-4}$, 가중치 감쇠 0.01, 워밍업 갱신 2,000회, 코사인 감쇠를 썼으며, 컨텍스트는 16K 토큰, 전역 배치는 256이었다. 각 아키텍처 안에서는 행동 가중치가 달라져도 초기화, 데이터 시드 42, 학습 예산, 옵티마이저, 스케줄, 하드웨어 배치를 고정했다.

식 3의 두 KD 항은 각자의 유효 위치에서 따로 평균했고, 패딩과 무시 대상 레이블은 뺐다. 전체 위치 항에는 행동 레이블이 들어간다. 행동 항은 관측 레이블 직전의 인과적 출력을 쓰므로, 그 레이블은 예측 컨텍스트에 없다. 양 끝의 경로는 $w{=}0$에서 전체 위치 KD, $w{=}1$에서 행동 전용 KD다. 교사의 상위 16개 인덱스가 공유 어휘 지지 집합(support)을 정한다. 온도 스케일링 뒤에 교사 분포와 학생 분포를 그 지지 집합 위에서 다시 정규화했다. 분포 손실에는 온도 제곱 배수를 그대로 둔다.

KD 계수 $\alpha(t)$는 부록 C.1의 아키텍처 탐색 가중치와 별개다. 목표값 0.9에서 관측 레이블 지도는 모든 $w$에 대해 $0.05\mathcal{L}_{\mathrm{CE,all}}+0.05\mathcal{L}_{\mathrm{BCE,label}}$만큼 기여한다. 따라서 행동 전용 증류 중에도 시퀀스 교차 엔트로피는 계속 작동한다.

Mini와 Extra Mini는 B200 GPU 여덟 대에서 GPU당 시퀀스 네 개, 누적 스텝 여덟 번으로 전역 배치 256을 맞춰 학습했다. 에폭의 약 5%마다 검증했고, 실험마다 검증 AUC가 최대인 체크포인트를 테스트 체크포인트로 골랐다.

테스트 추론은 BF16, 배치 4, 컨텍스트 길이 16,384, 모델당 독립 추론 액터 여덟 개로 돌렸다. 점수를 내기 전에 예측을 점검했다. 계정/타임스탬프 키가 고유하고 널이 아닌지, 관측과 레이블이 원본 데이터와 정확히 정렬되는지, 점수가 $[0,1]$ 안의 유한한 값인지를 봤다. 상대 테스트 AUC 변화는 본문의 퍼센트 정의와 고정된 교사 기준을 써서 나타낸다.

#### C.3.1 과제별 증류

행동 가중치는 5.4절에서 말한, 예제 1,000만 개의 통제된 연구에서 평가했다. Mini의 경우 시드 하나로 돌린 이 연구에서 교사와의 상대 테스트 AUC 격차가 $w=0$의 $0.93\%$에서 $w=0.5$의 $0.34\%$로 줄었다(그림 21) (Zanfelice et al., 2026). $w=1$에서는 격차가 $0.41\%$였다. 행동 전용 교사 예측을 캐시하기 쉽도록, 오프라인 레시피에는 이 설정을 골랐다.

<img src="/compendium/papers/nuformer-2-finance-foundation-model/mini-action-weight.png" alt="" />

**그림 21.** Mini 행동 가중치 연구(학습 예제 1,000만 개, 시드 하나) (Zanfelice et al., 2026). 막대는 고정된 교사 기준 대비 상대 테스트 ROC AUC 부족분 $100(1-\mathrm{AUC}_{\mathrm{Mini}}/\mathrm{AUC}_{\mathrm{teacher}})$을 보여 주며, 실행마다 검증 AUC가 가장 좋은 체크포인트를 썼다. 격차가 작을수록 AUC가 높다.

표 11의 지도 학습 손실은 혼합 가중치를 곱하기 전에 따로 기록한 것이고, 낮을수록 좋다. 시퀀스 교차 엔트로피는 중간 행동 가중치에서 가장 낮다. 이 관측은 행동 가중치가 커질수록 다음 토큰 모델링이 단조롭게 나빠진다는 생각을 뒷받침하지 않는다.

| $w$ |    시퀀스 CE |   레이블 BCE |
|----:|-------------:|-------------:|
|   0 |     0.425783 |     0.272651 |
| 0.5 | **0.421170** | **0.265917** |
|   1 |     0.429326 |     0.265998 |

## 저자와 기여

NuFormer 연구·개발 (AI Core)

- 핵심 연구: Aman Gupta, Shao Tang, Daniel Braithwaite, Abhishek Patnia, Taylor Foust, Fábio Souza, Gregory Dexter, Marcelo Buga, Brian Zanfelice, Wenhui Zhu, R. Austin McEver, Arissa Yoshida, André Santos, Wendy Wang, Ozan Sayin
- 모델 개발과 평가: Misael Cavalcanti, Gustavo Millen, Nicolas Gomes, João Dias, Stelios Karvanis, Amin Hosseiny Marani, Arthur Baia, Willians Cassiano de F. Abreu, Leonardo Neves, Pietro Golfeto
- 데이터와 인프라: Gustavo Vieira, Neriton Tolentino, Gabriel Gandour, Guilherme Miguel, Artur Lima, Samuel E. Vendramini, Eduardo Simplício, Arthur C. S. Mota, Vinícius Freitas, Nithin Reddy, Matthew Doerksen, Henrique Fernandes, Alvaro Tedeschi, Lucas Ikeda
- 프로덕트 운영: Christine Lin, Louise Farias, Fernando Prado

리더십

Sarabjeet Singh, Abhishek Shivanna, Rahul Samir Mehta, Gustavo Millen, Hiroto Udagawa, Helder Dias, Daniel Silva, Rohan Ramanath

Nubank 협력 팀

- Core Limit Policies: Guilherme Peixoto, Rick Slangen, Vitor Santa Rosa
- Lending: Ivanildo Santos, Juliana Cesaro, Edmar Rezende, Isabela Ramos, Juliano G. de Oliveira, Arthur Goes, Diego Lee, Carlos Fernandes, Renata Andrade, Bruna Alves, Luiza Mattoso, Júlia Lima, Raphael Salles, Daniel Bion, Andre Galliez, Jonas Araujo
- Lending New Markets: Andryw Ramos, Daniel Falbel
- Credit Strategy: Tarso Sartori, Diandra Kubo, Luiza Padilha, Hamadys Benavides
- Evaluations: Angelo Carmignani, Camila F. S. Campos, Denis Reis, Rafael Hauy, Felipe Frigeri, Diego Cosavalente, Isabela Araujo, Pedro Schoen, Pedro Lealdino, Vinicius Oliveira, Fabiana Suarez
- 협력 팀 리더십: Gabriel Bessa, Daniel Seerig, Alexandre Floriano, Luis Weitzel, Steve Bainbridge, Jeremy Selesner

[^1]: [0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B) 체크포인트와 [2B](https://huggingface.co/Qwen/Qwen3.5-2B) 체크포인트의 모델 카드.
