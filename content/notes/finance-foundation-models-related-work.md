---
title: "금융 파운데이션 모델 논문 여섯 편이 인용한 선행 연구 133편"
date: 2026-12-30
draft: false
source_url: "https://arxiv.org/abs/2612.30145"
author: "여섯 논문의 참고문헌 정리 (Visa Research, Visa Applied AI, Revolut, JPMorgan Chase, Nubank)"
tags: ["AI", "Finance", "Foundation Model", "Payments", "Related Work", "Survey"]
summary: "TREASURE, TransactionGPT, HAT-GPT-S, PRAGMA, LPM, NuFormer 2.0의 관련 연구 대목이 인용한 문헌 170건을 뽑아 겹치는 것을 합쳤더니 133편이 나왔다. 여섯 편이 모두 인용한 문헌은 없고 109편은 한 논문에만 나온다. 금융 거래와 이벤트를 다룬 34편은 인용한 논문의 설명과 함께, 나머지 99편은 주제별로 제목과 인용한 곳을 적었다."
---

> **출발점:** [금융 파운데이션 모델 여섯 곳 비교](/compendium/notes/finance-foundation-models-landscape/)에서 읽은 논문 여섯 편의 참고문헌.
>
> **저자:** 이 글은 한 편의 번역이 아니다. 논문 여섯 편의 관련 연구 대목이 인용한 문헌을 모아 겹치는 것을 합친 목록이다. 여섯 편은 Visa Research의 TREASURE(Chin-Chia Michael Yeh 외)와 TransactionGPT(Yingtong Dou 외), Visa Applied AI의 HAT-GPT-S(Jacek Haneczok 외), Revolut의 PRAGMA(Ostroukhov 외), JPMorgan Chase의 LPM(Natraj Raman 외), Nubank의 NuFormer 2.0이다.

## 어떻게 모았나

비교 노트를 쓰고 나니 궁금한 것이 하나 남았다. 이 논문들은 어떤 연구를 딛고 섰나? 그래서 여섯 편의 관련 연구 절을 열고 거기서 인용한 문헌을 전부 뽑았다.

방법은 단순하다. arXiv의 HTML 판에서 관련 연구 절에 나오는 참고문헌을 스크립트로 추출했다. 그다음 제목이 같은 문헌을 하나로 합쳤다. HAT-GPT-S는 관련 연구 절이 따로 없다. 선행 연구를 서론에서 다루기 때문에 서론을 대신 썼다. Stripe, Mastercard, Plaid의 자료는 블로그와 발표라 참고문헌이 없다.

| 논문 | 뽑은 절 | 인용 수 |
|---|---|---|
| TREASURE (arXiv 2511.19693v3) | 2절 Related Work | 12 |
| TransactionGPT (arXiv 2511.08939v2) | 7절 Related Work | 45 |
| HAT-GPT-S (arXiv 2612.13142v1) | 1절 Introduction | 27 |
| PRAGMA (arXiv 2604.08649v2) | 4절 Related Work | 40 |
| LPM (arXiv 2611.15814v1) | 2절 Related Work | 18 |
| NuFormer 2.0 (arXiv 2612.30145v1) | 2절 Related work | 28 |

모두 170건이고 겹치는 것을 합치면 133편이다.

## 먼저 보이는 것

여섯 편이 모두 인용한 문헌은 하나도 없다. 가장 많이 겹친 문헌도 네 편에만 나오고 그런 문헌은 셋뿐이다. Featurespace[^featurespace]의 구매 파운데이션 모델(2023), NuFormer 1.0, TransactionGPT다. 세 편에 나온 문헌이 7편, 두 편에 나온 문헌이 14편이다. 나머지 109편은 한 논문에만 나온다. 같은 문제를 푸는 논문들인데 참고문헌은 거의 겹치지 않는다.

여섯 편끼리는 서로 얼마나 인용했을까? 인용은 나온 순서를 따른다. 늦게 나온 논문일수록 앞선 논문을 많이 들었다. 예외가 하나 있다. TREASURE와 TransactionGPT는 같은 Visa Research에서 같은 달에 나왔는데 서로 인용하지 않았다.

| 논문 (arXiv 첫 판) | 여섯 편 가운데 인용한 것 | NuFormer 1.0 인용 |
|---|---|---|
| TransactionGPT (2025년 11월) | 없음 | 아니오 |
| TREASURE (2025년 11월) | 없음 | 아니오 |
| PRAGMA (2026년 4월) | TransactionGPT | 예 |
| LPM (2026년 11월) | TransactionGPT, TREASURE, PRAGMA | 예 |
| HAT-GPT-S (2026년 12월) | TransactionGPT, TREASURE, PRAGMA | 예 |
| NuFormer 2.0 (2026년 12월) | TREASURE, TransactionGPT, PRAGMA, LPM | 예 |

논문마다 기대는 분야도 다르다. TransactionGPT는 시계열, 점 과정(point process), 테이블형 모델을 넓게 훑어 인용이 45건으로 가장 많다. HAT-GPT-S는 계층 예측(hierarchical forecasting) 문헌 9편을 혼자 인용했다. 그룹 금액의 합이 카드 전체 금액과 맞아야 하는 모델이라 그렇다. PRAGMA는 언어 모델, 마스킹 학습, 추천 시스템 쪽이 많다. LPM은 테이블형, 시계열, 그래프 파운데이션 모델을 차례로 짚는다. NuFormer 2.0은 금융 거래 문헌을 19편으로 가장 많이 들었다.

## 금융 거래와 이벤트를 다룬 문헌 34편

비교 노트의 주제와 바로 닿는 문헌이다. 맨 오른쪽 칸은 내가 그 문헌을 읽고 쓴 요약이 아니다. 인용한 논문이 본문에서 어떻게 소개했는지를 옮겼다. 여섯 편 자신과 블로그 자료는 비교 노트에 자세히 적었으니 여기서는 짧게 넘긴다.

| 자료 | 저자·연도 | 인용한 곳 | 인용한 논문의 설명 |
|---|---|---|---|
| [Towards a foundation purchasing model: pretrained generative autoregression on transaction sequences](https://doi.org/10.1145/3604237.3626850) | Skalski et al. (2023) | TREASURE, TransactionGPT, HAT-GPT-S, NuFormer 2.0 | Featurespace의 모델. 거래를 이벤트열로 보고 다음 거래를 생성하도록 사전학습했다. TREASURE는 가장 가까운 선행 연구로 꼽으면서 GRU 기반이고 결제망 신호를 쓰지 않는다는 점을 차이로 들었다. NuFormer 2.0은 사전학습한 인코더로 새 시장 발급사 세 곳의 사기 분류기를 학습한 사례로 인용했다. |
| [Your spending needs attention: Modeling financial habits with transformers](https://arxiv.org/abs/2507.23267) | Braithwaite et al. (2025) | HAT-GPT-S, PRAGMA, LPM, NuFormer 2.0 | NuFormer 1.0. PRAGMA의 설명으로는 토큰화한 거래열만으로 디코더 전용 트랜스포머를 사전학습하고, 파인튜닝 때 DCN V2 테이블형 망으로 기존 수작업 피처와 섞는다. |
| [TransactionGPT](https://arxiv.org/abs/2511.08939) | Dou et al. (2025) | HAT-GPT-S, PRAGMA, LPM, NuFormer 2.0 | [비교 노트](/compendium/notes/finance-foundation-models-landscape/) 참고. PRAGMA는 거래 생성과 이상 탐지, 다음 식당, 다음 업종의 세 설정에서 따로 학습하고 평가한 모델이라고 소개했다. |
| [TREASURE: A Transformer-Based Foundation Model for High-Volume Transaction Understanding](https://doi.org/10.1145/3770854.3783942) | Yeh et al. (2026) | HAT-GPT-S, LPM, NuFormer 2.0 | [비교 노트](/compendium/notes/finance-foundation-models-landscape/) 참고. |
| [PRAGMA: Revolut Foundation Model](https://arxiv.org/abs/2604.08649) | Ostroukhov et al. (2026) | HAT-GPT-S, LPM, NuFormer 2.0 | [비교 노트](/compendium/notes/finance-foundation-models-landscape/) 참고. NuFormer 2.0은 새 과제마다 예측기나 어댑터를 학습하는 모델로 인용했다. |
| [Large payments model](https://arxiv.org/abs/2611.15814) | Raman et al. (2026) | NuFormer 2.0 | [비교 노트](/compendium/notes/finance-foundation-models-landscape/) 참고. NuFormer 2.0은 결제 재시도 뒤의 최종 승인 여부를 예측하도록 적응시킨 사례로 인용했다. |
| [Tabular transformers for modeling multivariate time series](https://doi.org/10.1109/ICASSP39728.2021.9414142) | Padhi et al. (2021) | TransactionGPT, HAT-GPT-S, NuFormer 2.0 | TabBERT. NuFormer 2.0의 설명으로는 합성 카드 거래에서 가린 필드를 복원한다. HAT-GPT-S는 거래가 고른 간격의 시계열이 아니라 불규칙한 이벤트라는 대목에서 인용했다. |
| [PANTHER: generative pretraining beyond language for sequential user behavior modeling](https://arxiv.org/abs/2510.10102) | Li et al. (2025) | TransactionGPT, NuFormer 2.0 | NuFormer 2.0의 설명으로는 WeChat Pay가 사기 점수 산정에 쓰려고 고객 임베딩을 캐시한 사례다. TransactionGPT는 트랜스포머로 거래열을 읽고 자기지도 목표를 쓴 예로 들었다. |
| [A foundation model for consumption, transactions, and actions: the inception of behaviorgpt](https://research.unboxai.com/foundation-model-for-consumption-transactions-and-actions.html) | Brüel Gabrielsson et al. (2025) | TransactionGPT | BehaviorGPT. Unbox AI의 블로그 글이다. TransactionGPT가 트랜스포머 기반 거래열 모델의 예로 들었다. |
| [FraudTransformer: time-aware gpt for transaction fraud detection](https://arxiv.org/abs/2509.23712) | Aminian et al. (2025) | TransactionGPT | TransactionGPT가 지도 학습으로 과제에 바로 맞춘 트랜스포머 거래열 모델의 예로 들었다. |
| Universal representations for financial transactional data: embracing local, global, and external contexts | Bazarova et al. (2024) | TransactionGPT | TransactionGPT가 거래 속성을 복원하거나 생성하는 자기지도 목표의 예로 들었다. |
| Fata-trans: field and time-aware transformer for sequential tabular data | Zhang et al. (2023) | TransactionGPT | TransactionGPT가 트랜스포머 기반 거래열 모델의 예로 들었다. |
| Et-rnn: applying deep learning to credit loan applications | Babaev et al. (2019) | TransactionGPT | TransactionGPT가 RNN으로 거래열을 읽고 지도 학습으로 푼 예로 들었다. 대출 신청 심사가 과제다. |
| [CoLES: Contrastive learning for event sequences with self-supervision](https://doi.org/10.1145/3514221.3526129) | Babaev et al. (2022) | NuFormer 2.0 | NuFormer 2.0의 설명으로는 같은 고객 이력에서 나온 조각끼리 짝을 맞추는 대조 학습이다. |
| [LLM4ES: Learning user embeddings from event sequences via large language models](https://arxiv.org/abs/2508.05688) | Shestov et al. (2025) | NuFormer 2.0 | NuFormer 2.0의 설명으로는 거래를 텍스트로 인코딩한다. |
| [LATTE: Learning aligned transactions and textual embeddings for bank clients](https://arxiv.org/abs/2508.10021) | Fadeev et al. (2025) | NuFormer 2.0 | NuFormer 2.0의 설명으로는 텍스트 요약으로 거래 인코더를 학습한다. |
| [EventGPT: Next-event pretraining on banking customer histories](https://arxiv.org/abs/2611.03302) | Burakov (2026) | NuFormer 2.0 | NuFormer 2.0의 설명으로는 다음 이벤트 확률을 써서 고객이 다음 달에 특정 유형의 거래를 처음 할지 추정한다. |
| [How much do foundation models add to gradient boosting on financial event sequences?](https://arxiv.org/abs/2611.18914) | Relvas and Bernardo (2026) | NuFormer 2.0 | NuFormer 2.0의 설명으로는 MBD-mini 데이터에서 시퀀스 모델 예측과 트리 모델 예측을 합쳤더니 트리만 쓴 것보다 상품 구매 순위 예측이 좋아졌다. |
| [Beyond the pre-service horizon: Infusing in-service behavior for improved financial risk forecasting](https://doi.org/10.1109/ICDM65498.2025.00054) | Liu et al. (2025b) | NuFormer 2.0 | NuFormer 2.0의 설명으로는 Tencent의 사례다. 이후 활동까지 볼 수 있는 교사 모델이 가입 시점에 쓰는 리스크 모델을 지도한다. |
| Small Credit Models: Task-Specialized Compression at Production Scale | Zanfelice et al. (2026) | NuFormer 2.0 | Nubank의 후속 원고(출간 예정). NuFormer 2.0이 토큰 예측과 최종 리스크 점수를 함께 증류하는 대목에서 인용했다. |
| [Applied AI: Delivering on growth](https://stripe.com/sessions/2025/applied-ai-delivering-on-growth) | Stripe (2025) | NuFormer 2.0 | Stripe Sessions 2025 발표. [비교 노트](/compendium/notes/finance-foundation-models-landscape/) 참고. |
| [Stripe’s payments foundation model](https://stripe.com/gb/payments/ai) | Stripe (2026) | LPM | Stripe의 제품 소개 페이지. LPM이 산업계 사례로 들었다. |
| [Meet Mastercard’s new generative AI model](https://www.mastercard.com/global/en/news-and-trends/stories/2026/mastercard-new-generative-ai-model.html) | Flinter (2026) | NuFormer 2.0 | Mastercard 블로그. [비교 노트](/compendium/notes/finance-foundation-models-landscape/) 참고. |
| [Building a transaction foundation model to power intelligent finance](https://plaid.com/blog/building-transaction-foundation-model-intelligent-finance/) | Chetlapalli and Yao (2026b) | NuFormer 2.0 | Plaid 블로그. [비교 노트](/compendium/notes/finance-foundation-models-landscape/) 참고. |
| [Learning the grammar of money with a sequential foundation model](https://plaid.com/blog/sequential-foundation-model/) | Chetlapalli and Yao (2026a) | NuFormer 2.0 | Plaid 블로그. [비교 노트](/compendium/notes/finance-foundation-models-landscape/) 참고. |
| [Introducing Atum: A Foundation Model for Banking](https://medium.com/ai-at-lloyds-banking-group/introducing-atum-a-foundation-model-for-banking-4d5291577d50) | AI at Lloyds Banking Group (2026) | LPM | Lloyds Banking Group의 블로그 글. LPM이 산업계 사례로 들었다. |
| Intention-aware heterogeneous graph attention networks for fraud transactions detection | Liu et al. (2021) | TransactionGPT | TransactionGPT가 그래프 신경망으로 거래를 다룬 예로 들었다. 사기 거래 탐지가 과제다. |
| Diga: guided diffusion model for graph recovery in anti-money laundering | Li et al. (2023) | TransactionGPT | TransactionGPT가 그래프 신경망으로 거래를 다룬 예로 들었다. 자금세탁방지가 과제다. |
| [TransNet: transaction networks for tabular data](https://www.tdcommons.org/dpubs_series/6780) | Xu et al. (2024) | TransactionGPT | TransactionGPT가 피처 교차가 테이블형 거래 데이터에 잘 듣는다는 근거로 인용했다. 공개 기술 문서(Technical Disclosure Commons)다. |
| [Toward structured financial foundation models](https://arxiv.org/abs/2610.26516) | Raman et al. (2026) | LPM | LPM이 정형 데이터 파운데이션 모델을 개관하는 첫 문장에서 인용했다. 1저자가 LPM과 같다. |
| [Multimodal Financial Foundation Models (MFFMs): Progress, Prospects, and Challenges](https://arxiv.org/abs/2506.01973) | Liu, Cao, and Deng (2025) | HAT-GPT-S | HAT-GPT-S가 개인정보 제약과 데이터 소유권 때문에 결제 거래의 대규모 사전학습이 더디다는 대목에서 인용했다. |
| [FinBERT: a pretrained language model for financial communications](https://arxiv.org/abs/2006.08097) | Yang et al. (2020) | PRAGMA | PRAGMA의 설명으로는 인코더 구조를 금융 말뭉치에 맞춘 텍스트 모델이다. |
| [Bloomberggpt: A large language model for finance](https://arxiv.org/abs/2303.17564) | Wu et al. (2023) | HAT-GPT-S, PRAGMA | PRAGMA의 설명으로는 금융 데이터와 일반 웹 말뭉치를 섞어 학습한 대형 생성 모델이다. |
| [Fingpt: Open-source financial large language models](https://arxiv.org/abs/2306.06031) | Yang, Liu, and Wang (2023) | HAT-GPT-S, PRAGMA | PRAGMA의 설명으로는 공개 모델을 LoRA로 가볍게 적응시키는 금융 LLM 틀이다. |

## 나머지 99편

금융 밖의 문헌이다. 제목과 인용한 곳만 적는다. 주제는 내가 제목을 보고 나눴다.

### 테이블형 데이터 모델 23편

| 논문 | 저자·연도 | 인용한 곳 |
|---|---|---|
| Accurate predictions on small data with a tabular foundation model | Hollmann et al. (2025) | TransactionGPT, PRAGMA, LPM |
| [Why tabular foundation models should be a research priority](https://arxiv.org/abs/2405.01147) | Van Breugel and Van Der Schaar (2024) | TREASURE, TransactionGPT, HAT-GPT-S |
| [TabPFN-2.5: advancing the state of the art in tabular foundation models](https://arxiv.org/abs/2511.08667) | Grinsztajn et al. (2025) | PRAGMA, LPM |
| [Tabpfn: A transformer that solves small tabular classification problems in a second](https://arxiv.org/abs/2207.01848) | Hollmann et al. (2022) | HAT-GPT-S, PRAGMA |
| [Tabtransformer: tabular data modeling using contextual embeddings](https://arxiv.org/abs/2012.06678) | Huang et al. (2020) | TransactionGPT, PRAGMA |
| [Saint: improved neural networks for tabular data via row attention and contrastive pre-training](https://arxiv.org/abs/2106.01342) | Somepalli et al. (2021) | TransactionGPT, PRAGMA |
| [XTab: Cross-table Pretraining for Tabular Transformers](https://arxiv.org/abs/2305.06090) | Zhu et al. (2023) | HAT-GPT-S, LPM |
| Tabnet: attentive interpretable tabular learning | Arik and Pfister (2021) | TransactionGPT |
| Trompt: towards a better deep neural network for tabular data | Chen et al. (2023) | PRAGMA |
| KumoRFM: a foundation model for in-context learning on relational data | Fey et al. (2025) | TransactionGPT |
| Revisiting deep learning models for tabular data | Gorishniy et al. (2021) | PRAGMA |
| Anameta: a table understanding dataset of field metadata knowledge shared by multi-dimensional data analysis tasks | He et al. (2023) | TransactionGPT |
| TabLLM: few-shot classification of tabular data with large language models | Hegselmann et al. (2023) | LPM |
| TabICL: a tabular foundation model for in-context learning on large data | Jingang et al. (2025) | TransactionGPT |
| Rethinking tabular data understanding with large language models | Liu et al. (2024) | LPM |
| TabDPT: Scaling Tabular Foundation Models on Real Data | Ma et al. (2025) | HAT-GPT-S |
| [TabICLv2: a better, faster, scalable, and open tabular foundation model](https://arxiv.org/abs/2602.11139) | Qu et al. (2026) | LPM |
| [Relational transformer: toward zero-shot foundation models for relational data](https://arxiv.org/abs/2510.06377) | Ranjan et al. (2025) | TransactionGPT |
| [Language modeling on tabular data: a survey of foundations, techniques and evolution](https://arxiv.org/abs/2408.10548) | Ruan et al. (2024) | TransactionGPT |
| Table meets LLM: can large language models understand structured table data? a benchmark and empirical study | Sui et al. (2024) | LPM |
| [Unitabe: a universal pretraining protocol for tabular foundation model in data science](https://arxiv.org/abs/2307.09249) | Yang et al. (2023) | TREASURE |
| TaBERT: Pretraining for joint understanding of textual and tabular data | Yin et al. (2020) | HAT-GPT-S |
| Mitra: mixed synthetic priors for enhancing tabular foundation models | Zhang et al. (2025) | PRAGMA |

### 시계열 파운데이션 모델과 예측 15편

| 논문 | 저자·연도 | 인용한 곳 |
|---|---|---|
| [Time-llm: time series forecasting by reprogramming large language models](https://arxiv.org/abs/2310.01728) | Jin et al. (2023) | TransactionGPT, PRAGMA |
| Foundation models for time series analysis: a tutorial and survey | Liang et al. (2024) | TransactionGPT, LPM |
| Chronos: learning the language of time series | Ansari et al. (2024) | PRAGMA |
| A decoder-only foundation model for time-series forecasting | Das et al. (2024) | TREASURE |
| Tiny time mixers (ttms): fast pre-trained models for enhanced zero/few-shot forecasting of multivariate time series | Ekambaram et al. (2024) | TransactionGPT |
| [TimeGPT-1](https://arxiv.org/abs/2310.03589) | Garza et al. (2023) | TransactionGPT |
| Position: what can large language models tell us about time series analysis | Jin et al. (2024) | TransactionGPT |
| [Foundation models for time series: a survey](https://arxiv.org/abs/2504.04011) | Kottapalli et al. (2025) | LPM |
| ITransformer: inverted transformers are effective for time series forecasting | Liu et al. (2024) | TransactionGPT |
| Lag-llama: towards foundation models for time series forecasting | Rasul et al. (2023) | TREASURE |
| Are language models actually useful for time series forecasting? | Tan et al. (2024) | TransactionGPT |
| Toward a foundation model for time series data | Yeh et al. (2023) | TREASURE |
| A transformer-based framework for multivariate time series representation learning | Zerveas et al. (2021) | TransactionGPT |
| [Large language models for time series: a survey](https://arxiv.org/abs/2402.01801) | Zhang et al. (2024) | TransactionGPT |
| Informer: beyond efficient transformer for long sequence time-series forecasting | Zhou et al. (2021) | TransactionGPT |

### 점 과정 5편

모두 TransactionGPT가 인용했다. 거래열이 겉보기에는 점 과정과 닮았지만 거래 하나에 담긴 정보가 훨씬 많다는 대목에서다.

| 논문 | 저자·연도 | 인용한 곳 |
|---|---|---|
| The neural hawkes process: a neurally self-modulating multivariate point process | Mei and Eisner (2017) | TransactionGPT |
| Decomposable transformer point processes | Panos (2024) | TransactionGPT |
| [Transformer embeddings of irregularly spaced events and their participants](https://arxiv.org/abs/2201.00044) | Yang et al. (2021) | TransactionGPT |
| Self-attentive hawkes process | Zhang et al. (2020) | TransactionGPT |
| Transformer hawkes process | Zuo et al. (2020) | TransactionGPT |

### 계층 예측과 정합 9편

모두 HAT-GPT-S가 인용했다.

| 논문 | 저자·연도 | 인용한 곳 |
|---|---|---|
| TACTiS: Transformer-Attentional Copulas for Time Series | Drouin, Marcotte, and Chapados (2022) | HAT-GPT-S |
| Simultaneously reconciled quantile forecasting of hierarchically related time series | Han, Dasgupta, and Ghosh (2021) | HAT-GPT-S |
| Optimal combination forecasts for hierarchical time series | Hyndman et al. (2011) | HAT-GPT-S |
| When rigidity hurts: Soft consistency regularization for probabilistic hierarchical time series forecasting | Kamarthi et al. (2023) | HAT-GPT-S |
| Probabilistic hierarchical forecasting with deep Poisson mixtures | Olivares et al. (2024) | HAT-GPT-S |
| Probabilistic forecast reconciliation: Properties, evaluation and score optimisation | Panagiotelis et al. (2023) | HAT-GPT-S |
| End-to-end learning of coherent probabilistic forecasts for hierarchical time series | Rangapuram et al. (2021) | HAT-GPT-S |
| High-dimensional multivariate forecasting with low-rank Gaussian Copula Processes | Salinas et al. (2019) | HAT-GPT-S |
| Optimal forecast reconciliation for hierarchical and grouped time series through trace minimization | Wickramasuriya, Athanasopoulos, and Hyndman (2019) | HAT-GPT-S |

### 추천과 사용자 행동 시퀀스 11편

| 논문 | 저자·연도 | 인용한 곳 |
|---|---|---|
| TALLRec: an effective and efficient tuning framework to align large language model with recommendation | Bao et al. (2023) | PRAGMA |
| Wide & deep learning for recommender systems | Cheng et al. (2016) | TransactionGPT |
| Recommendation as language processing (RLP): a unified pretrain, personalized prompt & predict paradigm (P5) | Geng et al. (2022) | PRAGMA |
| Self-attentive sequential recommendation | Kang and McAuley (2018) | PRAGMA |
| [Scaling recommender transformers to one billion parameters](https://arxiv.org/abs/2507.15994) | Khrylchenko et al. (2025) | PRAGMA |
| BERT4Rec: sequential recommendation with bidirectional encoder representations from transformer | Sun et al. (2019) | PRAGMA |
| Deep & cross network for ad click predictions | Wang et al. (2017) | TransactionGPT |
| DCN V2: improved deep & cross network and practical lessons for web-scale learning to rank systems | Wang et al. (2021) | PRAGMA |
| TransAct: transformer-based realtime user action model for recommendation at Pinterest | Xia et al. (2023) | PRAGMA |
| [TransAct V2: lifelong user action sequence modeling on Pinterest recommendation](https://arxiv.org/abs/2506.02267) | Xia et al. (2025) | PRAGMA |
| [Actions speak louder than words: trillion-parameter sequential transducers for generative recommendations](https://arxiv.org/abs/2402.17152) | Zhai et al. (2024) | PRAGMA |

### 그래프 파운데이션 모델 2편

| 논문 | 저자·연도 | 인용한 곳 |
|---|---|---|
| Graph foundation models: concepts, opportunities and challenges | Liu et al. (2025) | LPM |
| AnomalyGFM: graph foundation model for zero/few-shot anomaly detection | Qiao et al. (2025) | LPM |

### 트랜스포머와 언어 모델 일반 13편

| 논문 | 저자·연도 | 인용한 곳 |
|---|---|---|
| Language models are few-shot learners | Brown et al. (2020) | TREASURE, HAT-GPT-S, PRAGMA |
| Attention is all you need | Vaswani et al. (2017) | TREASURE, HAT-GPT-S, PRAGMA |
| [On the opportunities and risks of foundation models](https://arxiv.org/abs/2108.07258) | Bommasani et al. (2021) | TREASURE, HAT-GPT-S |
| Bert: Pre-training of deep bidirectional transformers for language understanding | Devlin et al. (2019) | HAT-GPT-S, PRAGMA |
| [Learning phrase representations using rnn encoder-decoder for statistical machine translation](https://arxiv.org/abs/1406.1078) | Cho et al. (2014) | TREASURE |
| FlashAttention: fast and memory-efficient exact attention with io-awareness | Dao et al. (2022) | PRAGMA |
| Switch Transformers: scaling to trillion parameter models with simple and efficient sparsity | Fedus et al. (2022) | PRAGMA |
| [Gemini 1.5: unlocking multimodal understanding across millions of tokens of context](https://arxiv.org/abs/2403.05530) | Gemini Team (2024) | PRAGMA |
| LoRA: low-rank adaptation of large language models | Hu et al. (2022) | PRAGMA |
| [GPT-4o system card](https://arxiv.org/abs/2410.21276) | Hurst et al. (2024) | PRAGMA |
| [Mixtral of experts](https://arxiv.org/abs/2401.04088) | Jiang et al. (2024) | PRAGMA |
| [RoBERTa: a robustly optimized bert pretraining approach](https://arxiv.org/abs/1907.11692) | Liu et al. (2019) | PRAGMA |
| Exploring the limits of transfer learning with a unified text-to-text transformer | Raffel et al. (2020) | PRAGMA |

### 비전과 멀티모달, 마스킹 학습 12편

| 논문 | 저자·연도 | 인용한 곳 |
|---|---|---|
| Flamingo: a visual language model for few-shot learning | Alayrac et al. (2022) | TREASURE, TransactionGPT |
| [An image is worth 16x16 words: transformers for image recognition at scale](https://arxiv.org/abs/2010.11929) | Dosovitskiy et al. (2020) | TransactionGPT, PRAGMA |
| Self-supervised learning from images with a joint-embedding predictive architecture | Assran et al. (2023) | PRAGMA |
| Data2vec: a general framework for self-supervised learning in speech, vision and language | Baevski et al. (2022) | PRAGMA |
| [BEiT: BERT pre-training of image transformers](https://arxiv.org/abs/2106.08254) | Bao et al. (2021) | PRAGMA |
| Taming transformers for high-resolution image synthesis | Esser et al. (2021) | TransactionGPT |
| Masked autoencoders are scalable vision learners | He et al. (2022) | PRAGMA |
| Visual instruction tuning | Liu et al. (2023) | TransactionGPT |
| Learning transferable visual models from natural language supervision | Radford et al. (2021) | TREASURE |
| Generating diverse high-fidelity images with vq-vae-2 | Razavi et al. (2019) | TransactionGPT |
| Neural discrete representation learning | Van Den Oord et al. (2017) | TransactionGPT |
| [Transfusion: predict the next token and diffuse images with one multi-modal model](https://arxiv.org/abs/2408.11039) | Zhou et al. (2024) | TransactionGPT |

### NuFormer 2.0이 비교한 모델 구조와 학습 규모 9편

NuFormer 2.0만 인용했다. 네 편은 긴 이력을 싸게 읽는 구조와 증류에 관한 문헌이다. 나머지 다섯 편은 학습 토큰 수를 견주려고 든 범용 모델 문헌이다. 그 가운데 Qwen3-Next는 구조의 본보기로도 인용했다.

| 논문 | 저자·연도 | 인용한 곳 |
|---|---|---|
| [Puzzle: Distillation-based NAS for inference-optimized LLMs](https://proceedings.mlr.press/v267/bercovich25a.html) | Bercovich et al. (2025) | NuFormer 2.0 |
| [GLM-5: From vibe coding to agentic engineering](https://arxiv.org/abs/2602.15763) | GLM-5 Team (2026) | NuFormer 2.0 |
| [Kimi Linear: An expressive, efficient attention architecture](https://arxiv.org/abs/2510.26692) | Kimi Team (2025) | NuFormer 2.0 |
| [Olmo Hybrid: From theory to practice and back](https://arxiv.org/abs/2604.03444) | Merrill et al. (2026) | NuFormer 2.0 |
| [Llama 4 model card](https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md) | Meta (2025) | NuFormer 2.0 |
| [Nemotron 3 Super: Open, efficient mixture-of-experts hybrid Mamba-Transformer model for agentic reasoning](https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3-Super-Technical-Report.pdf) | NVIDIA (2026) | NuFormer 2.0 |
| [Qwen3-Next-80B-A3B-Instruct model card](https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct) | Qwen Team (2025) | NuFormer 2.0 |
| [Beam model technical report](https://arxiv.org/abs/2611.26358) | Reflection Team (2026) | NuFormer 2.0 |
| [Gated delta networks: Improving Mamba2 with delta rule](https://proceedings.iclr.cc/paper_files/paper/2025/hash/4904fad153f6434a7bcf04465d4be2cc-Abstract-Conference.html) | Yang et al. (2025) | NuFormer 2.0 |

## 읽을 때 조심할 곳

- 금융 문헌 표의 설명은 인용한 논문의 말이다. 표에 실린 문헌을 직접 읽고 확인하지는 않았다.
- 관련 연구 절만 봤다. 서론이나 방법 절에서만 인용한 문헌은 빠졌다. HAT-GPT-S만 서론을 썼다.
- 링크는 참고문헌에 arXiv 번호나 주소가 적힌 문헌에만 달았다. 링크를 하나씩 열어 보지는 않았다.
- 제목과 저자·연도 표기는 참고문헌에 적힌 그대로다. 그래서 대소문자가 고르지 않다.
- 판이 달라 따로 적힌 문헌은 제목이 같으면 하나로 합쳤다. TabPFN의 arXiv 판과 학회 판이 그런 경우다.
- PRAGMA는 arXiv의 최신 판인 v2에서 뽑았다. 비교 노트는 v1 번역본을 근거로 썼다.

[^featurespace]: Featurespace. 사기 탐지 모델을 만드는 영국 회사. 2023년에 거래열을 생성 방식으로 사전학습한 모델을 발표했고 TREASURE가 가장 가까운 선행 연구로 꼽았다.
