---
title: "TabDiff: 표 형식 데이터 생성을 위한 혼합형 확산 모델"
date: 2026-12-03
draft: false
math: true
source_url: "https://arxiv.org/abs/2410.20626"
author: "Juntong Shi, Minkai Xu, Harper Hua, Hengrui Zhang, Stefano Ermon, Jure Leskovec (Stanford University 외)"
tags: ["AI", "Diffusion Model", "Tabular Data", "Synthetic Data", "Generative Model", "ICLR 2025"]
summary: "수치형 열과 범주형 열이 섞인 표 형식 데이터를 하나의 연속 시간 확산 모델로 생성한다. 열마다 노이즈 스케줄을 따로 학습하고, 확률적 샘플러로 디코딩 오차를 바로잡으며, 분류기 없는 유도로 결측값을 대치한다. 일곱 개 데이터셋, 여덟 가지 지표에서 기존 모델보다 평균적으로 앞섰다."
---

짧은 요약은 [/notes/tabdiff-mixed-type-diffusion/](/compendium/notes/tabdiff-mixed-type-diffusion/)에서 볼 수 있다.

> **원문:** [TabDiff: a Mixed-type Diffusion Model for Tabular Data Generation](https://arxiv.org/abs/2410.20626) — Juntong Shi, Minkai Xu, Harper Hua, Hengrui Zhang, Stefano Ermon, Jure Leskovec, Stanford University·University of Southern California·University of Illinois Chicago, ICLR 2025, arXiv 2410.20626v3
>
> **저자:** 교신저자 민카이 쉬(Minkai Xu)는 스탠퍼드 대학교 소속으로 확산 모델을 분자·그래프 같은 구조화된 데이터에 적용해 왔다. 공저자 스테파노 에르몬(Stefano Ermon)은 이 논문이 인용하는 점수 기반 생성 모델 연구(Song & Ermon, 2019)의 공저자인 스탠퍼드 교수이고, 유레 레스코베츠(Jure Leskovec)는 그래프 기계학습으로 이름난 스탠퍼드 교수다.
>
> 아래 글은 원문 논문의 순서와 서술을 최대한 따라가며 한국어로 옮긴 것이다. 수식·표·그림 번호는 한국어 PDF와 같다.

**PDF 다운로드**

- [한국어 번역본 PDF](/compendium/papers/tabdiff-mixed-type-diffusion.pdf) — 원문 레이아웃을 보존한 한국어판
- [arxiv 원문 PDF](/compendium/papers/tabdiff-mixed-type-diffusion-original.pdf)

## 초록

고품질 표 형식 데이터(tabular data)를 합성하는 일은 데이터셋 증강(dataset augmentation)부터 개인정보 보호(privacy protection)에 이르기까지 여러 데이터 과학 과제에서 중요한 주제다. 그러나 표 형식 데이터는 본래 데이터 타입이 이질적이고, 열 사이의 상관관계가 복잡하며, 열별 분포가 정교하기 때문에 표현력 있는 생성 모델을 만들기가 어렵다. 이 논문에서는 표 형식 데이터의 모든 혼합형(mixed-type) 분포를 하나의 모델로 모델링하는 결합 확산 프레임워크 TabDiff를 소개한다. 핵심 혁신은 수치형 데이터와 범주형 데이터를 위한 결합 연속 시간 확산 과정(continuous-time diffusion process)을 개발한 것으로, 여기서 우리는 특성 분포 사이의 큰 격차에 대응하기 위해 특성별로 학습 가능한 확산 과정을 제안한다. TabDiff는 서로 다른 입력 타입을 다루는 트랜스포머(transformer)로 매개변수화되며, 프레임워크 전체를 종단간(end-to-end)으로 효율적으로 최적화할 수 있다. 나아가 샘플링 중 누적되는 디코딩 오차를 자동으로 바로잡는 혼합형 확률적 샘플러(stochastic sampler)를 도입하고, 조건부 결측 열 값 대치를 위한 분류기 없는 유도(classifier-free guidance, CFG)를 제안한다. 일곱 개 데이터셋에 대한 종합 실험에서 TabDiff는 여덟 가지 지표 모두에서 기존의 경쟁력 있는 기준 모델들보다 평균적으로 우수한 성능을 보였으며, 열 쌍 상관관계(pair-wise column correlation) 추정에서는 최고 성능 모델보다 최대 22.5% 개선되었다.
코드는 <https://github.com/MinkaiXu/TabDiff>에서 볼 수 있다.

## 1 서론

표 형식 데이터는 다양한 데이터베이스 어디에나 존재하며, 이를 위한 효과적인 생성 모델을 개발하는 일은 학습 데이터 증강(data augmentation) (Fonseca and Bacao 2023), 데이터 개인정보 보호(privacy) (Assefa et al. 2021; Hernandez et al. 2022), 결측값 대치(missing value imputation) (You et al. 2020; Zheng and Charoenphakdee 2022)에 이르기까지 수많은 데이터 처리·분석 과제의 근본적인 문제이다. 기존 데이터셋과 같은 형식과 통계적 성질을 공유하는 다목적 합성(synthetic) 표 형식 데이터가 있으면, 작업 흐름에서 실제 데이터를 완전히 대체하거나 데이터를 보충해 그 효용을 높일 수 있으며, 이는 데이터를 공유하고 사용하기 쉽게 만든다. 전체 데이터 품질을 해치지 않으면서 데이터를 익명화하고 표본 크기를 늘릴 수 있는 능력은 데이터 과학 분야에 혁신을 가져올 수 있다. 국소적 공간 상관관계를 지닌 순수한 연속 픽셀 값으로 이루어진 이미지 데이터나, 같은 사전 공간을 공유하는 토큰으로 이루어진 텍스트 데이터와 달리, 표 형식 데이터의 특성(feature)은 훨씬 복잡하고 다양한 분포를 가지며 (L. Xu et al. 2019; Borisov et al. 2023), 이 때문에 여러 열에 걸친 결합 확률을 학습하기가 어렵다. 더 구체적으로, 이러한 내재적 이질성은 두 측면에서 걸림돌이 된다. 1) 전형적인 표 형식 데이터는 흔히 혼합형 데이터 타입, 즉 연속 변수(예를 들어 수치형 특성(numerical feature))와 이산 변수(예를 들어 범주형 특성(categorical feature))를 함께 담고 있다. 2) 같은 특성 타입 안에서도 특성마다 나타내는 의미가 다르므로 데이터 성질이 정확히 같지 않고, 그 결과 열별(column-wise) 주변 분포(marginal distribution)가 서로 다르다(같은 값 범위로 정규화한 뒤에도 그렇다).

지난 몇 년간 자기회귀 모델(autoregressive model) (Borisov et al. 2023), VAE (Liu et al. 2023), GAN (L. Xu et al. 2019) 등 표 형식 데이터 생성을 위한 수많은 심층 생성 모델이 제안되었다. 이들은 재표집(resampling) (Chawla et al. 2002) 같은 전통적인 기계학습 생성 기법에 비해 생성 품질을 눈에 띄게 개선했지만, 제한된 모델 용량 탓에 생성된 데이터의 품질은 여전히 만족스러운 수준과는 거리가 멀다. 최근 확산 모델(diffusion model) (Song and Ermon 2019; Ho, Jain, and Abbeel 2020; Rombach et al. 2022)이 빠르게 발전하면서, 연구자들은 이 강력한 프레임워크를 표 형식 데이터로 확장하는 방안을 활발히 탐구하고 있다 (Kim et al. 2022; Kotelnikov et al. 2023; Zhang et al. 2024). 예를 들어 Zheng and Charoenphakdee (2022; Zhang et al. 2024)는 다양한 인코딩 기법으로 모든 특성을 잠재 연속 공간으로 변환한 뒤 그곳에서 가우시안 확산(Gaussian diffusion)을 적용하고, Kotelnikov et al. (2023; Lee, Kim, and Park 2023)는 이산 시간(discrete-time) 연속 확산 과정과 이산 확산 과정 (Austin et al. 2021)을 결합해 수치형 특성과 범주형 특성을 따로 다룬다. 그러나 기존 방법들은 추가적인 인코딩 부담이나 불완전한 이산 시간 확산 모델링 때문에 차선의 성능에 머물러 있으며, 어느 것도 혼합형 프레임워크에서 특성별(feature-wise) 분포 이질성 문제를 고려하지 않는다.

이 논문에서 우리는 표 형식 데이터 생성을 위한 새롭고 원리에 기반한 혼합형 확산 프레임워크인 TabDiff를 제시한다. TabDiff는 수치형 특성과 범주형 특성을 하나의 결합 확산 과정(diffusion process)으로 교란하고, 모든 모달리티를 동시에 노이즈 제거(denoising)하는 단일 모델을 학습한다. 우리의 핵심 혁신은 서로 다른 특성 분포 사이의 높은 이질성에 대응하기 위해 혼합형 특성별 학습 가능한(learnable) 확산 과정을 개발한 것이다. 이러한 특성별 학습 가능한 노이즈 스케줄(noise schedule)은 학습 단계에서 모델이 모델 용량을 여러 특성에 최적으로 배분할 수 있게 한다. 또한 모델이 학습된 스케줄에 따라 유연한 순서로 여러 특성을 노이즈 제거할 수 있으므로, 샘플링(sampling) 과정에서 모델이 내재된 상관관계를 포착하도록 유도한다. 우리는 서로 다른 입력 타입을 처리하는 트랜스포머로 TabDiff를 매개변수화하고, 전체 프레임워크를 종단간 방식으로 효율적으로 최적화한다. 프레임워크는 증거 하한(evidence lower bound, ELBO)의 연속 시간(continuous-time) 극한으로 학습된다. 노이즈 제거 샘플링 중의 디코딩 오차를 줄이기 위해, 샘플링 동안 누적된 디코딩 오차를 자동으로 교정하는 혼합형 확률적 샘플러를 설계한다. 아울러 TabDiff가 결측 열 대치 같은 조건부 생성(conditional generation) 과제에도 적용될 수 있음을 강조하며, 조건부 생성 품질을 높이기 위해 분류기 없는 유도 기법을 추가로 도입한다.

TabDiff는 몇 가지 주목할 만한 장점을 지닌다. 1) 우리 모델은 표현력 있는 연속 시간 확산 프레임워크로 원래 데이터 공간에서 결합 분포(joint distribution)를 학습한다. 2) 프레임워크는 서로 다른 특성 주변 분포에 민감하게 반응하며, 특성별 정보와 열 쌍 상관관계를 적응적으로 추론할 수 있다. 우리는 널리 쓰이는 일곱 개의 표 형식 데이터 합성 벤치마크에서 TabDiff를 최고 성능(state-of-the-art, SOTA) 방법들과 비교하는 포괄적인 실험을 수행한다. 결과는 TabDiff가 여덟 가지 서로 다른 평가 지표에서 기존 방법들을 일관되게 능가하며, 열 쌍 상관관계 추정에서는 최고 성능 모델보다 최대 $22.5\%$ 개선됨을 보여 준다. 이는 혼합형 표 형식 데이터에 대한 우리 모델의 뛰어난 생성 능력을 시사한다.

<figure>
<img src="/compendium/papers/tabdiff-mixed-type-diffusion/TabDiff_flowchart_longer_blue-largefont_drawio-crop.png" alt="" />
<figcaption><b>그림 1.</b> TabDiff의 개략적인 구조. TabDiff는 수치형 열을 정규화하고, 범주형 열을 추가 [MASK] 클래스가 붙은 원-핫(one-hot) 벡터로 변환한다. 모든 모달리티에 결합 순방향 확산 과정이 적용되며, 각 열의 노이즈 비율은 학습 가능한 스케줄이 제어한다. 새 샘플은 역방향 과정으로 생성된다. 노이즈 제거 네트워크가 <span class="math inline"><strong>x</strong><sub>1</sub></span>을 점진적으로 노이즈 제거해 <span class="math inline"><strong>x</strong><sub>0</sub></span>으로 만든 뒤, 역변환을 적용해 원래 형식을 복원한다.</figcaption>
</figure>

## 2 방법

### 2.1 개요

**표기법**. 주어진 혼합형 표 형식 데이터셋 ${\mathcal{T}}$에 대해, 수치형 특성과 범주형 특성의 개수를 각각 $M_{\text{num}}$과 $M_{\text{cat}}$으로 나타낸다. 데이터셋은 데이터 항목의 모음 ${\mathcal{T}}= \{\mathbf{x}\} = \{[\mathbf{x}^{\text{num}},\mathbf{x}^{\text{cat}}]\}$으로 표현되며, 각 항목 $\mathbf{x}$는 수치형 특성 $\mathbf{x}^{\text{num}}$과 범주형 특성 $\mathbf{x}^{\text{cat}}$을 이어 붙인 벡터이다. 수치형 특성은 $M_{\text{num}}$차원 벡터 $\mathbf{x}^{\text{num}} \in \mathbb{R}^{M_{\text{num}}}$으로 표현하고, $i$번째 특성을 $(\mathbf{x}^{\text{num}})_i \in \mathbb{R}$로 나타낸다. 유한한 $C_j$개의 범주를 갖는 각 범주형 열은 원-핫 열 벡터 $(\mathbf{x}^{\text{cat}})_j \in \{0, 1\}^{(C_j+1)}$로 표현하며, 여기에는 \[MASK\] 상태 전용의 추가 차원이 하나 있다. $(C_j+1)$번째 범주가 특수한 \[MASK\] 상태에 해당하며, 이에 대한 원-핫 벡터로 ${\mathbf{m}}\in \{0,1\}^K$를 사용한다. 또한 $\text{cat} (\cdot;\boldsymbol{\pi})$를 확률 $\boldsymbol{\pi} \in \Delta ^ K$로 주어지는 $K$개 클래스 위의 범주형 분포로 정의하며, 여기서 $\Delta ^ K$는 $K$-심플렉스이다.

이미지나 텍스트 같은 일반적인 데이터 타입과 달리, 표 형식 데이터의 분포는 혼합형 데이터로 결정되므로 이를 위한 생성 모델을 개발하기는 어렵다. 그래서 우리는 연속 시간 확산 프레임워크를 사용해 결합 분포 $p(\mathbf{x})$를 모델링하는 통합 생성 모델 TabDiff를 제안한다. TabDiff는 유한한 샘플로부터 분포를 학습하고, 충실하고(faithful) 다양하며 새로운 샘플을 무조건적으로 생성할 수 있다. 그림 1에 개략적인 구조를 제시했는데, 여기에는 순방향 *확산* 과정과 역방향 *생성* 과정이 포함되며 둘 다 연속 시간에서 정의된다. 확산 과정은 데이터에 노이즈를 점진적으로 더하고, 생성 과정은 $\theta$로 매개변수화된 신경망으로 사전 노이즈 분포에서 데이터를 복원하는 법을 학습한다. 이어지는 절들에서는 학습 가능한 노이즈 스케줄을 갖춘 통합 확산 프레임워크를 어떻게 개발하는지, 그리고 실제로 학습과 샘플링을 어떻게 수행하는지 자세히 설명한다.

### 2.2 혼합형 확산 프레임워크

확산 모델 (Sohl-Dickstein et al. 2015; Song and Ermon 2019; Ho, Jain, and Abbeel 2020)은 순방향(forward) 및 역방향(reverse) 마르코프 과정(Markov process)을 통해 데이터 분포를 학습하는 가능도 기반(likelihood-based) 생성 모델이다. 우리의 목표는 실제 데이터셋의 통계적 분포를 충실하게 모방하는 혼합형 표 형식 데이터를 생성하기 위한, 원리에 기반한 확산 모델을 개발하는 것이다. 우리 프레임워크 TabDiff는 데이터 공간에서 직접 동작하고 각 표 열을 그 고유한 데이터 타입 그대로 자연스럽게 다루도록 설계되었다. TabDiff는 서로 다른 확산 스케줄 $\boldsymbol\sigma^{\text{num}}$과 $\boldsymbol\sigma^{\text{cat}}$으로 수치형 데이터 타입과 범주형 데이터 타입에 노이즈를 따로 점진적으로 주입하는 혼합 순방향 과정 위에 구축된다. $\{\mathbf{x}_t:t\sim [0,1]\}$를 연속 시간 변수 $t \in [0,1]$로 색인되는 확산 과정의 데이터 수열이라 하자. 여기서 $\mathbf{x}_0 \sim p_0$는 실제 데이터 분포에서 뽑은 *i.i.d.* 샘플이고, $\mathbf{x}_1 \sim p_1$은 사전 분포(prior distribution)에서 뽑은 순수 노이즈이다. 그러면 혼합 순방향 확산 과정은 다음과 같이 나타낼 수 있다. 

$$q(\mathbf{x}_t \mid \mathbf{x}_0) =
    q \left( \mathbf{x}_{t}^{\text{num}} \mid \mathbf{x}_{0}^{\text{num}}, \boldsymbol\sigma^{\text{num}}(t) \right)
    \cdot
    q \left( \mathbf{x}_{t}^{\text{cat}} \mid \mathbf{x}_{0}^{\text{cat}}, \boldsymbol\sigma^{\text{cat}}(t) \right).$$

 그러면 참 역방향 과정은 다음의 결합 사후 분포(posterior)로 나타낼 수 있다. 

$$q(\mathbf{x}_s \mid \mathbf{x}_t, \mathbf{x}_0) = q(\mathbf{x}_s^{\text{num}} \mid \mathbf{x}_t, \mathbf{x}_0)
    \cdot
    q(\mathbf{x}_s^{\text{cat}} \mid \mathbf{x}_t, \mathbf{x}_0),$$

 여기서 $s$와 $t$는 $0<s<t<1$을 만족하는 임의의 두 시간 단계이다. 우리는 참 사후 분포와 일치하도록 노이즈 제거 모델 $p_\theta(\mathbf{x}_s|\mathbf{x}_t)$를 학습하는 것을 목표로 한다. 아래에서는 연속 특성과 범주형 특성에 대한 확산 과정의 구체적인 정식화를 나누어 논의한다. 명확성을 위해, 이해에 꼭 필요하지 않을 때는 $\mathbf{x}^{\text{num}}$과 $\mathbf{x}^{\text{cat}}$의 위첨자를 생략한다.

**수치형 특성을 위한 가우시안 확산**. 이 논문에서는 연속 특성 $\mathbf{x}^{\text{num}}$에 대한 순방향 확산을 확률 미분 방정식(stochastic differential equation, SDE) $\rm d \mathbf{x} = {\mathbf{f}}(\mathbf{x}, t) \rm d t + g(t) \rm d {\mathbf{w}},

**범주형 특성을 위한 마스킹 확산(masked diffusion)**, 범주형 특성에 대해서는 언어 모델링을 위한 이산 상태 공간 확산(discrete state-space diffusion)의 최근 발전 (Austin et al. 2021; Shi et al. 2024; Sahoo et al. 2024)에서 착안한다. 순방향 확산 과정은 데이터 분포 $\text{cat} (\cdot;\mathbf{x})$와, 모든 확률 질량이 \[MASK\] 상태에 할당된 목표 분포 $\text{cat} (\cdot;{\mathbf{m}})$ 사이를 매끄럽게 보간하는 마스킹(흡수) 과정(masking (absorbing) process)으로 정의된다. 

$$q(\mathbf{x}_t | \mathbf{x}_0) =  \text{cat} (\mathbf{x}_t;\alpha_t\mathbf{x}_0 + (1 - \alpha_t){\mathbf{m}}) .$$

 $\alpha_t \in [0,1]$는 $t$에 대한 순감소 함수이며, $\alpha_0 \approx 1$, $\alpha_1 \approx 0$이다. 이는 실제 데이터 $\mathbf{x}_0$가 시간 단계 $t$에서 마스킹될 확률을 나타낸다. 시간 $t=1$에 이르면 모든 입력이 확률 1로 마스킹된다. 실제로 이 스케줄은 $\alpha_t = \exp(-\boldsymbol\sigma^{\text{cat}}(t)) $로 매개변수화되며, 여기서 $\boldsymbol\sigma^{\text{cat}}(t):[0,1] \to \mathbb{R}^+$는 순증가 함수이다. 이러한 순방향 과정은 단계 전이 확률 $q(\mathbf{x}_t | \mathbf{x}_s) = \text{cat}(\mathbf{x}_t ; \alpha_{t\mid s} \mathbf{x}_s + (1 - \alpha_{t\mid s}) {\mathbf{m}})$을 수반하며, 여기서 $\alpha_{t\mid s} = \alpha_t/\alpha_s$이다. 내부적으로 이 전이는 각 확산 단계에서 데이터가 확률 $(1 - \alpha_{t\mid s})$로 \[MASK\] 상태로 교란되고, 일단 교란되면 $t=1$까지 그 상태에 머문다는 뜻이다.

수치형 특성과 마찬가지로, 범주형 특성에 대한 역방향 노이즈 제거 과정에서 확산 모델 ${\bm{\mu}}_\theta$는 ‘마스킹된’ 상태에서 각 열의 마스킹을 점진적으로 해제하는 것을 목표로 한다. $\mathbf{x}_0$를 조건으로 한 참 사후 분포는 다음과 같은 닫힌 형태를 갖는다. 

$$q(\mathbf{x}_{s} | \mathbf{x}_t, \mathbf{x}_0) =
    \begin{cases}
    \text{cat}(\mathbf{x}_{s}; \mathbf{x}_t) & \mathbf{x}_t \neq {\mathbf{m}}, \\
    \text{cat}\left( \mathbf{x}_{s}; \frac{(1 - \alpha_{s}) {\mathbf{m}}+ (\alpha_{s} - \alpha_t) \mathbf{x}_0}{1 - \alpha_t} \right) & \mathbf{x}_t = {\mathbf{m}}.
    \end{cases}$$

 $\mathbf{x}_0$를 추정하는 노이즈 제거 네트워크 $\mu^{\text{cat}}_{\theta}(\mathbf{x}_t, t): C \times [0, 1] \to \Delta^C$를 도입하고, 이를 통해 알 수 없는 참 사후 분포를 다음과 같이 근사한다. 

$$p_{\theta}(\mathbf{x}_{s}^{\text{cat}} | \mathbf{x}_t^{\text{cat}}) =
    \begin{cases}
    \text{cat}(\mathbf{x}_{s}^{\text{cat}}; \mathbf{x}_t^{\text{cat}}) & \mathbf{x}_t^{\text{cat}} \neq {\mathbf{m}}, \\
    \text{cat}\left( \mathbf{x}_{s}^{\text{cat}}; \frac{(1 - \alpha_{s}) {\mathbf{m}}+ (\alpha_{s} - \alpha_t) {\bm{\mu}}_{\theta}^{\text{cat}}(\mathbf{x}_t, t)}{1 - \alpha_t} \right) & \mathbf{x}_t = {\mathbf{m}},
    \end{cases}
    $$

 이는 각 역방향 단계에서 $(\alpha_s - \alpha_t)/(1 - \alpha_t)$의 확률로 $x_0$를 복원하며, 일단 복원되면 $x_t$는 과정의 나머지 동안 고정된 채로 유지됨을 뜻한다. 많은 연구 (Kingma et al. 2021; Shi et al. 2024)가 이산화 해상도를 높이면 더 촘촘한 증거 하한을 근사하는 데 도움이 됨을 보였다. 따라서 우리는 연속 시간 극한에서 가능도 하한 $\mathcal{L}_{\text{cat}}$을 최적화하는 방식을 택한다. 

$$\mathcal{L}_{\text{cat}}(\theta, k) = \mathbb{E}_q \int_{t=0}^{t=1} \frac{\alpha'_t}{1 - \alpha_t} \mathbb{1}_{\{\mathbf{x}_t = {\mathbf{m}}\}} \log \langle \boldsymbol \mu_\theta^{\text{cat}}(\mathbf{x}_t, t), \mathbf{x}_0^{\text{cat}} \rangle dt ,$$

 여기서 $\alpha'_t$는 $\alpha_t$의 1차 도함수이다.

### 2.3 적응적으로 학습 가능한 노이즈 스케줄을 이용한 학습

**알고리즘 1** 학습\
repeat\
$\mathbf{x}_0 \sim p_0(\mathbf{x})$ 샘플링\
$t \sim U (0, 1)$ 샘플링\
$\boldsymbol \epsilon_{\text{num}} \sim \mathcal{N}(0, \mathbf{I}_M{_{\text{num}}})$ 샘플링\
$\mathbf{x}_t^{\text{num}} = \mathbf{x}_0^{\text{num}} + \boldsymbol \sigma^{\text{num}}(t) \boldsymbol \epsilon_{\text{num}}$\
$\boldsymbol \alpha_t = \exp(-\boldsymbol \sigma^{\text{cat}}(t))$\
$\mathbf{x}_t^{\text{cat}} \sim \rm q(\mathbf{x}_t | \mathbf{x}_0, \boldsymbol \alpha_t)$ 샘플링 — 식 (6)\
$\mathbf{x}_t = [\mathbf{x}_t^{\text{num}}, \mathbf{x}_t^{\text{cat}}]$\
$\nabla_{\theta, \rho, {k}} {\mathcal{L}}_{\text{TabDiff}}$로 경사 하강 한 단계 수행\
until 수렴

표 형식 데이터는 본질적으로 이질성이 매우 크다. 수치형과 범주형이라는 서로 다른 데이터 유형이 섞여 있고, 같은 데이터 유형 안에서도 특성마다 분포가 제각각이다. 따라서 세 RGB 채널에 걸쳐 비슷한 분포를 공유하는 픽셀이나 정확히 같은 어휘 공간을 공유하는 단어 토큰과 달리, 표의 각 열(특성)은 저마다 고유한 주변 분포를 가지며, 이 때문에 모델은 서로 다른 특성에 걸쳐 자신의 용량을 적응적으로 분배해야 한다. 우리는 각 특성마다 더 세밀한 노이즈 스케줄을 따로 적응적으로 학습할 것을 제안한다. 학습 가능한 노이즈 스케줄의 유연성과 강건성 사이의 균형을 맞추기 위해, 우리는 두 가지 함수족을 설계한다. 수치형용 거듭제곱 평균 스케줄(power-mean schedule)과 범주형용 로그 선형 스케줄(log-linear schedule)이다.

**수치형 특성을 위한 거듭제곱 평균 스케줄**. 식 (3)의 수치형 노이즈 스케줄 $\boldsymbol\sigma^{\text{num}}(t)$에 대해, 우리는 $\boldsymbol \sigma^{\text{num}}(t) = [\sigma_{\rho_i}^{\text{num}}(t)]$로 정의하며, 여기서 $\rho_i$는 개별 수치형 특성마다의 학습 가능한 매개변수이다. $\forall i \in \{1,\cdots, M_{\text{num}}\}$에 대해 $\sigma_{\rho_i}^{\text{num}}(t)$는 다음과 같다.

$$\sigma_{\rho_i}^{\text{num}}(t) = \left(\sigma_{\text{min}} ^{\frac{1}{\rho_i}} + t (\sigma_{\text{max}}^{\frac{1}{\rho_i}} - \sigma_{\text{min}}^{\frac{1}{\rho_i}})\right)^{\rho_i}. $$

**범주형 특성을 위한 로그 선형 스케줄**. 마찬가지로, 절 2.2의 범주형 노이즈 스케줄 $\boldsymbol\sigma^{\text{cat}}(t)$에 대해 우리는 $\boldsymbol\sigma^{\text{cat}}(t) = [\sigma_{k_j}^{\text{cat}}(t)]$로 정의하며, 여기서 $k_i$는 개별 범주형 특성마다의 학습 가능한 매개변수이다. $\forall j \in \{1,\cdots, M_{\text{cat}}\}$에 대해 $\sigma_{k_j}^{\text{cat}}(t)$는 다음과 같다. 

$$% \sigma_{k_j}^{\text{cat}}(t) = - \log(1 - t ^ {k_j}).
    \alpha_{k_j}^{\text{cat}}(t) = 1-t^{kj}
    $$

 실제로는 모든 수치형 특성에 대해 초기 노이즈 수준과 최종 노이즈 수준을 똑같이 고정하여, $\forall i \in \{1,\cdots, M_{\text{num}}\}$에 대해 $\sigma_i^{\text{num}}(0) = \sigma_{\text{min}}$이고 $\sigma_i^{\text{num}}(1) =\sigma_{\text{max}}$가 되도록 한다. 범주형 특성에 대해서도 비슷하게 초기 및 최종 노이즈 수준에 경계를 두며, 자세한 내용은 부록 B.1에 있다. 이렇게 하면 스케줄의 자유도를 제한할 수 있고, 그 결과 학습이 안정된다.

**결합 목적 함수**. 우리는 손실 함수를 수정할 필요 없이 역전파(backpropagation)를 통해 $M_{\text{num}} + M_{\text{cat}}$개의 매개변수 $\rho_1, \cdots, \rho_{M_{\text{num}}}$과 $k_1,\cdots, k_{M_{\text{cat}}}$을 갱신한다. $\mathcal{L}_{\text{num}}$과 $\mathcal{L}_{\text{cat}}$을 합치면, 두 가중치 항 $\lambda_{\text{num}}$과 $\lambda_{\text{cat}}$을 갖는 전체 손실 $\mathcal{L}$은 다음과 같다.

$$\begin{aligned}
    &\mathcal{L}_{\text{TabDiff}}(\theta, \rho, {k})
    = \lambda_{\text{num}}\mathcal{L}_{\text{num}}(\theta,\rho) + \lambda_{\text{cat}}\mathcal{L}_{\text{cat}}(\theta, {k}) \\
    \quad &=
    \mathbb{E}_{t \sim U(0,1)}
    \mathbb{E}_{(\mathbf{x}_t, \mathbf{x}_0) \sim q(\mathbf{x}_t, \mathbf{x}_0)}
    \left(
    \lambda_{\text{num}} \left\| {\bm{\mu}}_\theta^{\text{num}}(\mathbf{x}_t, t) - \boldsymbol \epsilon \right\|_2^2
    +
    \frac{\lambda_{\text{cat}} \, \alpha'_t}{1 - \alpha_t} \mathbb{1}_{\{\mathbf{x}_t = {\mathbf{m}}\}} \log \langle \boldsymbol \mu_\theta^{\text{cat}}(\mathbf{x}_t, t), \mathbf{x}_0^{\text{cat}} \rangle
    \right).
\end{aligned}$$

 식 (3)와 식 (6)에서 정의한 순방향 과정(forward process)을 바탕으로, 자세한 학습 절차를 알고리즘 1에 제시한다. 여기서는 균등 분포 $U(0, 1)$에서 연속 시간 단계 $t$를 샘플링한 뒤, 이 같은 시간 인덱스를 기준으로 수치형 특성과 범주형 특성을 각자의 노이즈 스케줄에 따라 교란한다. 그런 다음 $\mathbf{x}_t^{\text{num}}$과 $\mathbf{x}_t^{\text{cat}}$을 이어 붙여 모델에 입력하고, 식 (12)에서 정의한 결합 손실 함수에 대해 경사를 계산한다.

### 2.4 역방향 확률적 샘플러를 이용한 샘플링

**알고리즘 2** 샘플링\
$\mathbf{x}_T^{\text{num}} \sim \mathcal{N}(0, \mathbf{I}_M{_{\text{num}}})$ 샘플링, $\mathbf{x}_T^{\text{cat}} = \boldsymbol m$\
for $t=T$ to $1$\
$t^+ \leftarrow t + \gamma_t t, \gamma_t = 1/T$\
$\triangleright$ 수치형 순방향 교란:\
$\boldsymbol \epsilon^{\text{num}} \sim \mathcal{N}(0, \mathbf{I}_M{_{\text{num}}})$ 샘플링\
$\mathbf{x}_{t^+}^{\text{num}} \leftarrow \mathbf{x}_t^{\text{num}} + \sqrt{\boldsymbol \sigma^{\text{num}}(t^+)^2 - \boldsymbol \sigma^{\text{num}}(t)^2}\boldsymbol \epsilon^{\text{num}}$\
$\triangleright$ 범주형 순방향 교란:\
$\mathbf{x}_{t^+}^{\text{cat}} \sim q \left( \mathbf{x}_{t^+}^{\text{cat}}|\mathbf{x}_{t}^{\text{cat}},\, 1 - \boldsymbol \alpha_{t^+}/ \boldsymbol \alpha_t \right)$ 샘플링 — 식 (6)\
$\triangleright$ 이어 붙이기:\
$\mathbf{x}_{t^+} = [\mathbf{x}_{t^+}^{\text{num}}, \mathbf{x}_{t^+}^{\text{cat}} ]$\
$\triangleright$ 수치형 역방향 ODE:\
$d\mathbf{x}^{\text{num}} = (\mathbf{x}_{t^+}^{\text{num}} - \mu_\theta^{\text{num}}(\mathbf{x}_{t^+}, t^+)) / \boldsymbol \sigma^{\text{num}}(t^+)$\
$\mathbf{x}_{t-1}^{\text{num}} \leftarrow \mathbf{x}_{t^+}^{\text{num}} + (\boldsymbol \sigma^{\text{num}}(t-1) - \boldsymbol \sigma^{\text{num}}(t^+)) d\mathbf{x}^{\text{num}}$\
$\triangleright$ 범주형 역방향 샘플링:\
$\mathbf{x}_{t-1}^{\text{cat}}\sim p_{\theta} (\mathbf{x}_{t-1}^{\text{cat}} | \mathbf{x}_{t^+}^{\text{cat}},\mu_\theta^{\text{cat}}(\mathbf{x}_{t^+}, t^+))$ 샘플링 — 식 (8)\
end for\
return $\mathbf{x}_0^{\text{num}}, \mathbf{x}_0^{\text{cat}}$

결합 샘플링 과정의 눈에 띄는 성질 하나는, 중간에 디코딩된 범주형 특성이 샘플링 도중 더 이상 갱신되지 않는다는 점이다(식 (8) 참고). 그러나 표 형식 데이터는 열 사이의 상관관계가 복잡하게 얽힌 고도로 구조화된 데이터이므로, 우리는 모델이 샘플링 도중 오류를 바로잡기를 기대한다. 이를 위해 우리는 각 노이즈 제거 단계마다 추가적인 순방향 과정으로 역방향 과정(backward process)을 다시 시작하는 새로운 확률적 샘플러를 도입한다. 연속 확산에 관한 관련 연구 Karras et al. (2022; Y. Xu et al. 2023)는 이러한 확률성을 도입하면 생성 품질이 더 좋아질 수 있음을 보였다. 우리는 이 직관을 표 형식 데이터 생성의 수치형 특성과 범주형 특성 모두로 확장한다. 각 샘플링 단계 $t$에서, 먼저 계수 $\gamma_t$에 따라 현재 시간 단계 $t$에 작은 시간 증분을 더해 $t^+ = t + \gamma_t t$로 만든 뒤, 결합 확산 과정 식 (6), (3)로 $t^+$와 $t$ 사이의 중간 순방향 샘플링을 수행한다. 노이즈가 늘어난 샘플 $\mathbf{x}_{t^+}$에서 출발하여, $\mathbf{x}^{\text{num}}$과 $\mathbf{x}^{\text{cat}}$에 대해 각각 $t^+$부터 $t-1$까지 ODE를 역방향으로 한 번의 갱신으로 푼다. 이 프레임워크는 순방향 단계에서 디코딩된 특성을 무작위로 교란함으로써 자기 교정(self-correction)을 가능하게 한다. 샘플링 프레임워크는 알고리즘 2에 정리하였고, 확률적 샘플러에 대한 제거 실험(ablation study)은 절 4.4에 제시한다. 샘플링 과정의 예시도 부록 C에 실었다.

### 2.5 분류기 없는 유도를 이용한 조건부 생성

TabDiff는 조건부 생성 모델로도 확장할 수 있으며, 이는 결측값 대치 같은 많은 과제에서 중요하다. 이 절에서 $\mathbf{y} = \{[\mathbf{y}^{\text{num}},\mathbf{y}^{\text{cat}}]\}$는 표 형식 데이터에서 주어진 속성들의 모음으로 범주형 특성과 수치형 특성을 모두 포함하며, $\mathbf{x}$는 관심 대상인 결측 특성을 나타낸다. 대치란 $\mathbf{y}$를 조건으로 $\mathbf{x} = \{[\mathbf{x}^{\text{num}},\mathbf{x}^{\text{cat}}]\}$를 예측하는 것을 뜻한다. TabDiff는 다른 주어진 특성 $\mathbf{y}_t$를 $\mathbf{y}$로 고정한 채 $\mathbf{x}_t$에 대해서만 노이즈 제거 샘플링을 수행함으로써 조건부 생성으로 자유롭게 확장할 수 있다.

확산 모델에 관한 기존 연구 (Dhariwal and Nichol 2021)는 유도용 분류기/회귀기 $p(\mathbf{y}\mid\mathbf{x})$를 사용하면 조건부 생성 품질을 더 높일 수 있음을 보였다. 그러나 $\mathbf{x}$가 고차원 이산 객체일 때는 유도용 분류기를 학습하기가 어려워지며, 기존 방법들은 보통 $\mathbf{x}$를 연속으로 완화하여 이를 처리한다 (Vignac et al. 2023). 연속 확산을 위해 개발된 분류기 없는 유도 프레임워크 (Ho and Salimans 2022)에서 영감을 받아, 우리는 분류기가 필요 없고 혼합형 $\mathbf{x}$와 $\mathbf{y}$를 효과적으로 다루는 통합 CFG 프레임워크를 제안한다. 유도된 조건부 샘플 분포는 $\tilde{p}_{\theta}(\mathbf{x}_t | \mathbf{y}) \propto p_{\theta}(\mathbf{x}_t | \mathbf{y}) p_{\theta}(\mathbf{y} | \mathbf{x}_t)^{\omega}$로 주어지며, 여기서 $\omega > 0$는 유도의 강도를 조절한다. 베이즈 정리를 적용하면 다음을 얻는다. 

$$\begin{aligned}
    \tilde{p}_{\theta}(\mathbf{x}_t | \mathbf{y})
    \propto p_{\theta}(\mathbf{x}_t | \mathbf{y}) p_{\theta}(\mathbf{y} | \mathbf{x}_t)^{\omega}
    = p_{\theta}(\mathbf{x}_t | \mathbf{y}) \left( \frac{p_{\theta}(\mathbf{x}_t | \mathbf{y}) p(\mathbf{y}) }{p_{\theta}(\mathbf{x}_t)} \right) ^{\omega}
    = \frac{p_{\theta}(\mathbf{x}_t | \mathbf{y})^{\omega+1}}{p_{\theta}(\mathbf{x}_t)^{\omega}} p(\mathbf{y})^{\omega}.
\end{aligned}$$

 $p(\mathbf{y})$는 $\theta$에 의존하지 않으므로 생략한다. 확률에 로그를 취하면 다음을 얻는다. 

$$\log\tilde{p}_{\theta}(\mathbf{x}_t | \mathbf{y})
    = (1+\omega)\log p_{\theta}(\mathbf{x}_t | \mathbf{y}) - \omega \log p_{\theta}(\mathbf{x}_t),
    $$

 이는 샘플링 단계에 다음과 같은 변화가 생긴다는 뜻이다. 수치형 특성의 경우, ${\bm{\mu}}_\theta^{\text{num}}(\mathbf{x}_t, t)$를 조건부 추정값과 무조건부 추정값의 보간으로 대체한다 (Ho and Salimans 2022). 

$$\tilde{{\bm{\mu}}}_\theta^{\text{num}}(\mathbf{x}_t,
    \mathbf{y}, t) = (1+\omega) {\bm{\mu}}_\theta^{\text{num}}(\mathbf{x}_t, \mathbf{y}, t) - \omega {\bm{\mu}}_\theta^{\text{num}}(\mathbf{x}_t, t).
    $$

 그리고 범주형 특성의 경우에는 대신 다음을 만족하는 $\tilde{p}_{\theta}(\mathbf{x}_{s}^{\text{cat}} | \mathbf{x}_t, \mathbf{y})$로 $x_0$를 예측한다. 

$$\log \tilde{p}_{\theta}(\mathbf{x}_{s}^{\text{cat}} | \mathbf{x}_t, \mathbf{y})
    = (1+\omega) \log p_{\theta}(\mathbf{x}_{s}^{\text{cat}} | \mathbf{x}_t, \mathbf{y})  - \omega \log {p}_{\theta}(\mathbf{x}_{s}^{\text{cat}} | \mathbf{x}_t).
    $$

 결측값 대치 과제에서 목표 열은 $\mathbf{x}$이고, 나머지 열이 $\mathbf{y}$를 이룬다. 유도된 확률은 모든 표 열에 대해 학습한 원래의 무조건부 모델을 조건부 모델로 활용하고, 결측 열에 대한 무조건부 확률을 위한 작은 모델 하나만 추가로 필요로 하므로, CFG 구현은 매우 가벼워진다. CFG 샘플링에 대한 실험 결과는 절 4.3에, 구현 세부 사항은 부록 B.2에 제시한다.

## 3 관련 연구

최근 연구들은 표 형식 데이터를 위한 다양한 생성 모델을 개발해 왔다. VAE 기반 방법인 TVAE (L. Xu et al. 2019)와 GOGGLE (Liu et al. 2023), 그리고 GAN(생성적 적대 신경망, Generative Adversarial Networks) 기반 방법인 CTGAN (L. Xu et al. 2019)과 TabelGAN (Park et al. 2018) 등이 있다. 이 방법들은 보통 복잡한 데이터 분포를 다루기에 모델 표현력이 충분하지 않다. 최근 확산 모델은 다양한 데이터 유형에서 강력한 생성 능력을 보여 왔고, 그에 따라 여러 표 형식 데이터 생성 방법에 채택되었다. Kotelnikov et al. (2023; Lee, Kim, and Park 2023)는 수치형 특성과 범주형 특성에 대해 별도의 이산 시간 확산 과정 (Austin et al. 2021)을 각각 설계하였다. 그러나 이들은 확산 과정을 이산적인 시간 단계 위에 구축했는데, 이는 더 느슨한 ELBO 추정을 낳아 최적이 아닌 생성 품질로 이어진다는 것이 입증되었다 (Song et al. 2021; Kingma et al. 2021). 확산 과정의 제한된 이산화로 인한 이러한 문제를 해결하고 연속 시간 프레임워크로 나아가기 위해, Zheng and Charoenphakdee (2022; Zhang et al. 2024)는 다양한 인코딩 기법으로 특성을 잠재 연속 공간으로 변환한다. 고급 확산 모델은 주로 가우시안 교란을 받는 연속 확률 변수를 위해 설계되어 표 형식 데이터를 직접 다룰 수 없기 때문이다. 그러나 이러한 해법들은 인코딩 오버헤드 때문에 최적이 아닌 성능에 갇히거나, 간접적인 모델링과 낮은 모델 용량 탓에 서로 다른 모달리티 사이의 복잡한 동시 출현 패턴을 포착하지 못하는 것으로 드러났다. 동시대 연구 Mueller, Gruber, and Fok (2024)도 특성별 확산 스케줄을 제안했지만, 이 모델은 여전히 가우시안 확산 프레임워크에서 연속 잠재 공간으로의 인코딩에 의존한다. 요약하면, 기존 방법 중 어느 것도 연속 시간 극한에서의 강력한 혼합형 확산 프레임워크를 탐구하지 않았고, 혼합형 확산 과정에서의 특성별 이질성 문제를 명시적으로 다루지도 않았다.

## 4 실험

우리는 데이터 충실도(fidelity)와 개인정보 보호부터 다운스트림 과제(downstream task) 성능에 이르는 여러 데이터셋과 지표에 걸쳐 TabDiff를 다양한 생성 모델과 비교하여 평가한다. 나아가 학습 가능한 노이즈 스케줄 등 TabDiff의 각 구성 요소가 얼마나 효과적인지 조사하기 위해 제거 실험을 수행한다.

### 4.1 실험 설정

**데이터셋**. 실험은 일곱 개의 실제 표 형식 데이터셋(tabular dataset) – Adult, Default, Shoppers, Magic, Faults, Beijing, News, Diabetes – 에서 수행하며, 각 데이터셋은 수치형 속성과 범주형 속성을 모두 포함한다. 또한 각 데이터셋에는 분류 또는 회귀라는 고유한 기계학습 과제가 하나씩 있다. 데이터셋의 상세 정보는 부록 A.1에 제시한다.

**기준 모델**. 제안하는 TabDiff를 널리 쓰이는 여덟 가지 합성 표 형식 데이터 생성 방법과 비교한다. 이 방법들은 네 그룹으로 나뉜다. 1) GAN 기반 방법: CTGAN (L. Xu et al. 2019); 2) VAE 기반 방법: TVAE (L. Xu et al. 2019)와 GOGGLE (Liu et al. 2023); 3) 자기회귀 언어 모델(autoregressive language model): GReaT (Borisov et al. 2023); 4) 확산 기반 방법: STaSy (Kim, Lee, and Park 2023), CoDi (Lee, Kim, and Park 2023), TabDDPM (Kotelnikov et al. 2023), TabSyn (Zhang et al. 2024).

**평가 방법**. 선행 방법 (Zhang et al. 2024)을 따라, 세 그룹으로 나뉘는 여덟 가지 지표로 합성 데이터(synthetic data)의 품질을 평가한다 – 1) **충실도**: Shape, Trend, $\alpha$-Precision, $\beta$-Recall, Detection은 합성 데이터가 실제 데이터 분포를 얼마나 충실하게 복원하는지 평가한다; 2) **다운스트림 과제**: 기계학습 효율성(machine learning efficiency, MLE)과 결측값 대치는 모델이 다운스트림 과제를 뒷받침할 잠재력을 드러낸다; 3) **개인정보 보호**: 최근접 레코드 거리(Distance to Closest Records, DCR) 점수는 합성 데이터가 학습 데이터와 얼마나 가까운지를 측정해 개인정보 보호 수준을 평가한다. 이 모든 지표에 대한 자세한 소개는 부록 A.2에 있다.

**구현 세부 사항**. 보고하는 모든 실험 결과는 검증 성능이 가장 좋은 모델로 생성한 합성 데이터를 무작위로 20번 샘플링한 결과의 평균이다. 하드웨어/소프트웨어 정보와 하이퍼파라미터 설정 같은 추가 구현 세부 사항은 부록 D에 있다.

### 4.2 데이터 충실도와 개인정보 보호

**Shape와 Trend**. 먼저 Shape와 Trend 지표로 합성 데이터의 충실도를 평가한다. Shape는 합성 데이터가 각 단일 열의 주변 밀도(marginal density)를 포착하는 능력을 측정하고, Trend는 실제 데이터에서 서로 다른 열 사이의 상관관계를 재현하는 능력을 평가한다.

데이터셋별로 측정한 Shape와 Trend 지표의 상세 결과는 각각 표 1, 2에 제시한다. Shape 지표에서 TabDiff는 일곱 개 데이터셋 중 다섯 개에서 모든 기준 모델을 능가하며, 현재 최고 성능 방법인 TabSyn을 평균 $13.3\%$ 앞선다. 이는 TabDiff가 다양한 데이터셋에서 개별 속성의 주변 분포를 유지하는 데 뛰어남을 보여 준다. Trend 지표에서 TabDiff는 모든 기준 모델을 일관되게 능가하며 TabSyn을 $22.6\%$ 앞선다. 이 큰 향상은 TabDiff가 이전 방법들보다 열과 열 사이의 관계를 훨씬 잘 포착함을 시사한다. 특히 TabDiff는 더 크고 범주형 비중이 높은 데이터셋인 Diabetes에서도 강한 성능을 유지하며, Shape와 Trend 모두에서 가장 경쟁력 있는 기준 모델을 $35\%$ 넘게 앞선다. 이처럼 뛰어난 성능은 우리 모델이 더 높은 차원과 이산 특성을 지닌 데이터셋을 모델링할 수 있음을 보여 준다.

**추가 충실도 지표**. 나아가 $\alpha$-precision, $\beta$-recall, CS2T 점수로 충실도를 평가한다. 평균적으로 TabDiff는 이 세 지표 모두에서 다른 방법들을 능가한다. 이 세 가지 추가 충실도 지표의 결과는 부록 E.1에 제시한다.

**데이터 개인정보 보호**. 개인정보를 보호하는 능력은 합성 데이터를 평가할 때 또 하나의 중요한 요소다. 합성 데이터가 개별 실제 데이터 예시를 복사(또는 약간 수정)한 것이 아니라 데이터 분포 매니폴드에서 균일하게 샘플링되기를 바라기 때문이다. 이 절에서는 최근접 레코드 거리(DCR) 점수 지표 (Zhang et al. 2024)를 사용한다. 이 지표는 합성 예시의 최근접 이웃이 학습 집합이 아닌 홀드아웃(holdout) 집합에서 나올 확률을 측정한다.

지면 제약으로 인해, 추가 충실도 지표와 데이터 개인정보 보호 지표에 대한 설명 및 해당 실험은 부록 A.2, E로 미룬다.

### 4.3 다운스트림 과제 성능

<div id="tbl:exp-shape">

| **방법**     |             **Adult**             |            **Default**            |           **Shoppers**            |             **Magic**             |            **Beijing**            |             **News**              |           **Diabetes**            |        **평균**        |
|:-------------|:---------------------------------:|:---------------------------------:|:---------------------------------:|:---------------------------------:|:---------------------------------:|:---------------------------------:|:---------------------------------:|:----------------------:|
| CTGAN        |        $16.84\pm$ $0.03$        |        $16.83\pm0.04$         |         $21.15\pm0.10$          |          $9.81\pm0.08$          |         $21.39\pm0.05$          |         $16.09\pm 0.02$         |         $9.82\pm0.08$         |        $15.99$         |
| TVAE         |         $14.22\pm0.08$          |        $10.17\pm0.05$         |         $24.51\pm0.06$          |          $8.25\pm0.06$          |         $19.16\pm0.06$          |         $16.62\pm0.03$          |        $18.86\pm0.13$         |        $15.97$         |
| GOGGLE       |              $16.97$              |              $17.02$              |              $22.33$              |              $1.90$               |              $16.93$              |              $25.32$              |              $24.92$              |        $17.91$         |
| GReaT        |        $12.12\pm0.04$         |        $19.94\pm0.06$         |         $14.51\pm0.12$          |         $16.16\pm0.09$          |          $8.25\pm0.12$          |                OOM                |                OOM                |        $14.20$         |
| STaSy        |         $11.29\pm0.06$          |          $5.77\pm0.06$          |          $9.37\pm0.09$          |          $6.29\pm0.13$          |          $6.71\pm0.03$          |          $6.89\pm0.03$          |                OOM                |         $7.72$         |
| CoDi         |         $21.38\pm0.06$          |        $15.77\pm$ $0.07$        |         $31.84\pm0.05$          |         $11.56\pm0.26$          |         $16.94\pm0.02$          |         $32.27\pm0.04$          |        $21.13\pm0.25$         |        $21.55$         |
| TabDDPM      |          $1.75\pm0.03$          |        $1.57\pm$ $0.08$         |          $2.72\pm0.13$          |          $1.01\pm0.09$          |          $1.30\pm0.03$          |         $78.75\pm0.01$          |         $31.44\pm0.05$          |        $16.93$         |
| TabSyn$^{1}$ |        ${0.81}{\pm0.05}$        | $\textbf{1.01}\boldsymbol{\pm0.08}$ |        ${1.44}{\pm0.07}$        |        ${1.03}{\pm0.14}$        |        ${1.26}{\pm0.05}$        | $\textbf{2.06}\boldsymbol{\pm0.04}$ |        ${1.85}{\pm0.02}$        |        ${1.35}$        |
| TabDiff      | $\textbf{0.63}\boldsymbol{\pm0.05}$ |        ${1.24}{\pm0.07}$        | $\textbf{1.28}\boldsymbol{\pm0.09}$ | $\textbf{0.78}\boldsymbol{\pm0.08}$ | $\textbf{1.03}\boldsymbol{\pm0.05}$ |        ${2.35}{\pm0.03}$        | $\textbf{0.89}\boldsymbol{\pm0.23}$ |    $\textbf{1.17}$     |
| 개선율       |      ${22.2 \% \downarrow}$       |       ${0.0\% \downarrow}$        |      ${11.11\% \downarrow}$       |      ${14.29\% \downarrow}$       |      ${18.25\% \downarrow}$       |        ${0\% \downarrow }$        |      ${46.39\% \downarrow }$      | ${13.3\% \downarrow }$ |

**표 1.** **Shape** 오류율(%) 성능 비교.

</div>

<div class="tablenotes">

TabSyn의 성능은 우리가 재현해 얻었다. 나머지 기준 모델의 결과는 Diabetes를 제외하고\
Zhang et al. (2024)에서 가져왔다. OOM 항목은 부록 D에서 설명한다.

</div>

<div id="tbl:exp-trend">

| **방법** |             **Adult**             |            **Default**            |           **Shoppers**            |             **Magic**             |            **Beijing**            |             **News**              |           **Diabetes**            |       **평균**        |
|:---------|:---------------------------------:|:---------------------------------:|:---------------------------------:|:---------------------------------:|:---------------------------------:|:---------------------------------:|:---------------------------------:|:---------------------:|
| CTGAN    |         $20.23\pm1.20$          |         $26.95\pm0.93$          |         $13.08\pm0.16$          |          $7.00\pm0.19$          |         $22.95\pm0.08$          |          $5.37\pm0.05$          |         $18.95\pm0.34$          |        $16.36$        |
| TVAE     |         $14.15\pm0.88$          |        $19.50\pm0.95$         |         $18.67\pm0.38$          |          $5.82\pm0.49$          |         $18.01\pm0.08$          |          $6.17\pm0.09$          |         $32.74\pm0.26$          |        $16.44$        |
| GOGGLE   |              $45.29$              |              $21.94$              |              $23.90$              |              $9.47$               |              $45.94$              |              $23.19$              |              $27.56$              |        $28.18$        |
| GReaT    |         $17.59\pm0.22$          |        $70.02\pm0.12$         |         $45.16\pm0.18$          |         $10.23\pm0.40$          |         $59.60\pm0.55$          |                OOM                |                OOM                |        $44.24$        |
| STaSy    |         $14.51\pm0.25$          |         $5.96\pm0.26$         |          $8.49\pm0.15$          |          $6.61\pm0.53$          |          $8.00\pm0.10$          |          $3.07\pm0.04$          |                OOM                |        $7.77$         |
| CoDi     |         $22.49\pm0.08$          |        $68.41\pm0.05$         |         $17.78\pm0.11$          |          $6.53\pm0.25$          |          $7.07\pm0.15$          |         $11.10\pm0.01$          |         $29.21\pm0.12$          |        $23.21$        |
| TabDDPM  |          $3.01\pm0.25$          |          $4.89\pm0.10$          |          $6.61\pm0.16$          |          $1.70\pm0.22$          |          $2.71\pm0.09$          |         $13.16\pm0.11$          |         $51.54\pm0.05$          |        $11.95$        |
| TabSyn   |        ${1.93}{\pm0.07}$        |        ${2.81}{\pm0.48}$        |        ${2.13}{\pm0.10}$        |        ${0.88}{\pm0.18}$        |        ${3.13}{\pm0.34}$        |        ${1.52}{\pm0.03}$        |        ${3.90}{\pm0.04}$        |       ${2.33}$        |
| TabDiff  | $\textbf{1.49}\boldsymbol{\pm0.16}$ | $\textbf{2.55}\boldsymbol{\pm0.75}$ | $\textbf{1.74}\boldsymbol{\pm0.08}$ | $\textbf{0.76}\boldsymbol{\pm0.12}$ | $\textbf{2.59}\boldsymbol{\pm0.15}$ | $\textbf{1.28}\boldsymbol{\pm0.04}$ | $\textbf{2.20}\boldsymbol{\pm0.16}$ |    $\textbf{1.80}$    |
| 개선율   |       ${22.8\% \downarrow}$       |       ${9.3\% \downarrow}$        |       ${18.3\% \downarrow}$       |       ${13.6\% \downarrow}$       |       ${4.4\% \downarrow}$        |       ${15.8\% \downarrow}$       |       ${37.3\% \downarrow}$       | ${22.6\% \downarrow}$ |

**표 2.** **Trend** 오류율(%) 성능 비교.

</div>

<div id="tbl:exp-mle">

|             |                                   |                                   |                                   |                                   |                                   |                                   |                                   |                 |
|:------------|:---------------------------------:|:---------------------------------:|:---------------------------------:|:---------------------------------:|:---------------------------------:|:---------------------------------:|:---------------------------------:|:---------------:|
| 방법        |             **Adult**             |            **Default**            |           **Shoppers**            |             **Magic**             |            **Beijing**            |           **News**$^1$            |           **Diabetes**            |  **평균 격차**  |
|             |          AUC $\uparrow$           |          AUC $\uparrow$           |          AUC $\uparrow$           |          AUC $\uparrow$           |         RMSE $\downarrow$         |         RMSE $\downarrow$         |          AUC $\uparrow$           |      $\%$       |
| 실제 데이터 |          $.927\pm.000$          |          $.770\pm.005$          |          $.926\pm.001$          |          $.946\pm.001$          |          $.423\pm.003$          |          $.842\pm.002$          |          $.704\pm.002$          |      $0.0$      |
| CTGAN       |          $.886\pm.002$          |          $.696\pm.005$          |          $.875\pm.009$          |          $.855\pm.006$          |          $.902\pm.019$          |          $.880\pm.016$          |          $.569\pm.004$          |     $23.7$      |
| TVAE        |          $.878\pm.004$          |          $.724\pm.005$          |          $.871\pm.006$          |          $.887\pm.003$          |          $.770\pm.011$          |          $1.01\pm.016$          |          $.594\pm.009$          |     $20.2$      |
| GOGGLE      |          $.778\pm.012$          |          $.584\pm.005$          |          $.658\pm.052$          |          $.654\pm.024$          |          $1.09\pm.025$          |          $.877\pm.002$          |          $.475\pm.008$          |     $42.1$      |
| GReaT       |          $.913\pm.003$          |          $.755\pm.006$          |          $.902\pm.005$          |          $.888\pm.008$          |          $.653\pm.013$          |                OOM                |                OOM                |     $13.3$      |
| STaSy       |          $.906\pm.001$          |          $.752\pm.006$          |          $.914\pm.005$          |          $.934\pm.003$          |          $.656\pm.014$          |          $.871\pm.002$          |                OOM                |     $10.9$      |
| CoDi        |          $.871\pm.006$          |          $.525\pm.006$          |          $.865\pm.006$          |          $.932\pm.003$          |          $.818\pm.021$          |          $1.21\pm.005$          |          $.505\pm.004$          |     $30.2$      |
| TabDDPM     |          $.907\pm.001$          |          $.758\pm.004$          |          $.918\pm.005$          |          $.935\pm.003$          |          $.592\pm.011$          |          $4.86\pm3.04$          |          $.521\pm.008$          |     $11.95$     |
| TabSyn      |        ${.909}{\pm.001}$        | $\textbf{.763}\boldsymbol{\pm.002}$ |        ${.914}{\pm.004}$        | $\textbf{.937}\boldsymbol{\pm.002}$ |         ${.580}\pm.009$         | $\textbf{.862}\boldsymbol{\pm.024}$ |        ${.684}{\pm.002}$        |    ${6.78}$     |
| TabDiff     | $\textbf{.912}\boldsymbol{\pm.002}$ | $\textbf{.763}\boldsymbol{\pm.005}$ | $\textbf{.921}\boldsymbol{\pm.004}$ |        ${.936}{\pm.003}$        | $\textbf{.555}\boldsymbol{\pm.013}$ |        ${.866}{\pm.021}$        | $\textbf{.689}\boldsymbol{\pm.016}$ | $\textbf{5.76}$ |

**표 3.** **MLE**(기계학습 효율성, Machine Learning Efficiency) 평가: 분류 과제에는 AUC를, 회귀 과제에는 RMSE를 사용한다.

</div>

**기계학습 효율성.** 고품질 합성 데이터의 핵심 장점은 실제 데이터셋을 대신하는 익명화된 대리물로 쓰여 분류·회귀 같은 다운스트림 과제에서 효과적인 학습을 뒷받침할 수 있다는 점이다. 합성 테이블이 다운스트림 과제 학습을 뒷받침하는 능력은 기계학습 효율성(MLE)으로 측정한다. 확립된 프로토콜 (Kim, Lee, and Park 2023; Lee, Kim, and Park 2023; L. Xu et al. 2019)을 따라, 먼저 실제 데이터셋을 학습 집합과 테스트 집합으로 나눈 뒤 주어진 생성 모델을 실제 학습 집합으로 학습시킨다. 이어서 모델에서 실제 학습 집합과 같은 크기의 합성 데이터셋을 샘플링하고, 이를 사용해 XGBoost 분류기 또는 XGBoost 회귀기 (Chen and Guestrin 2016)를 학습시킨다. 마지막으로 이 기계학습 모델들을 실제 테스트 집합으로 평가해, 분류 과제에서는 AUC 점수를, 회귀 과제에서는 RMSE를 계산한다.

표 3에 제시한 MLE 결과에 따르면, TabDiff는 모든 데이터셋에서 일관되게 최고 또는 두 번째 성능을 달성하며, 가장 높은 평균 성능으로 가장 경쟁력 있는 기준 모델 TabSyn을 $15.0\%$ 앞선다. 이는 우리 방법이 다운스트림 기계학습 과제 학습과 가장 관련 깊은 실제 데이터의 핵심 특성을 포착하고 재현하는 능력이 뛰어남을 보여 준다. 다만 TabDiff가 MLE에서 강한 성능을 보이기는 하지만, 데이터 충실도 지표에서는 성능이 서로 다른 방법들이 매우 비슷한 MLE 점수를 받을 수 있음을 관찰했다. 이는 현재 설정에서 평가한 MLE 점수가 데이터 품질의 신뢰할 만한 지표가 아닐 수 있음을 시사한다. 따라서 부록 E에서 추가 품질 지표로 MLE를 보완하며, 이 지표들은 TabDiff의 우수한 성능을 더 잘 드러낸다.

<div id="tbl:exp-impute">

|                                     |                 |                 |                 |                 |                   |                   |                 |                 |
|:------------------------------------|:---------------:|:---------------:|:---------------:|:---------------:|:-----------------:|:-----------------:|:---------------:|:---------------:|
| 방법                                |    **Adult**    |   **Default**   |  **Shoppers**   |    **Magic**    |    **Beijing**    |     **News**      |  **Diabetes**   | **평균 개선율** |
|                                     | AUC $\uparrow$  | AUC $\uparrow$  | AUC $\uparrow$  | AUC $\uparrow$  | RMSE $\downarrow$ | RMSE $\downarrow$ | AUC $\uparrow$  |       \%        |
| XGBoost로 예측                      |     $92.7$      |     $77.0$      |     $92.6$      |    ${94.6}$     |      $0.423$      |     ${0.842}$     |    ${70.4}$     |      $0.0$      |
| TabSyn으로 대치                     |    ${93.1}$     |    ${86.7}$     | $\textbf{96.5}$ |    ${91.3}$     | $\textbf{0.386}$  |     ${0.818}$     |    ${66.6}$     |    ${4.99}$     |
| TabDiff + CFG $(\omega=0.0)$로 대치 |    ${92.5}$     |    ${91.6}$     |    ${95.7}$     |    ${92.5}$     |     ${0.424}$     |     ${0.828}$     |    ${66.0}$     |    ${3.76}$     |
| TabDiff + CFG $(\omega=0.6)$로 대치 | $\textbf{93.2}$ | $\textbf{91.7}$ |    ${96.4}$     | $\textbf{93.0}$ |     ${0.414}$     | $\textbf{0.815}$  | $\textbf{66.9}$ | $\textbf{5.60}$ |

**표 4.** 결측값 대치 과제에서 TabDiff의 성능. TabSyn이 사용한 생성적 접근법과 직접 비교하며, 참고용으로 XGBoost 분류기/회귀기의 성능을 함께 제시한다.

</div>

**결측값 대치.** 나아가 결측값 대치 과제를 통해 TabDiff의 조건부 생성 능력을 평가한다. Zhang et al. (2024)의 접근을 따라, 각 데이터셋 고유의 분류/회귀 과제를 대치 과제로 취급한다. 구체적으로, 각 테이블에 대해 학습 집합으로 생성 모델을 학습시켜 나머지 열을 조건으로 대상 열을 생성하게 한다. 대치 성능은 모델이 테스트 집합의 대상 열을 복원하는 정확도로 측정한다. 이 과제에 분류기 없는 유도를 구현하는 것은 간단하다. 조건부 모델은 앞의 무조건부 생성 과제에서 모든 열로 학습시킨 무조건부 TabDiff로 근사한다. 무조건부 모델로는 훨씬 작은 노이즈 제거 네트워크(denoising network)를 써서 대상 열만으로 TabDiff를 학습시킨다. 상세한 구현은 부록 D에, 결과는 표 4에 제시한다.

결과에서 보듯이, TabDiff는 일곱 개 데이터셋 중 다섯 개에서 TabSyn보다 높은 대치 정확도를 달성하며, 생성 모델이 아닌 XGBoost 분류기보다 평균 $5.60\%$ 향상된다. 이는 TabDiff가 조건부 표 형식 데이터 생성에서 뛰어난 능력을 지녔음을 나타낸다. 또한 모델이 $\omega=0.0$(CFG를 쓰지 않은 TabDiff와 동일)보다 $\omega=0.6$에서 일관되게 더 좋은 성능을 보임을 실험으로 확인해, 우리 CFG 프레임워크의 효과를 입증한다.

### 4.4 제거 실험

| **방법**            | **Shape**         | **Trend**         |
|:--------------------|:------------------|:------------------|
| TabSyn              | ${1.35}$          | ${2.33}$          |
| TabDiff-Fix.+Det.   | ${1.39}$          | ${2.29}$          |
| TabDiff-Fix.+Sto.   | ${1.20}$          | ${1.93}$          |
| TabDiff-Learn.+Det. | ${1.24}$          | ${1.92}$          |
| TabDiff-Learn.+Sto. | ${\textbf{1.17}}$ | ${\textbf{1.80}}$ |

**표 5.** 확률적 샘플러와 학습 가능한 노이즈 스케줄에 대한 제거 실험.

<img src="/compendium/papers/tabdiff-mixed-type-diffusion/loss.png" alt="" />

**그림 2.** 적응적으로 학습 가능한 노이즈 스케줄은 학습 손실을 줄인다.

**확률적 샘플러.** 절 2.4에서 논의한 확률적 샘플러의 효과를 평가하기 위해 제거 실험을 수행한다. 결과는 표 5에 제시한다. ‘Det.’와 ‘Sto.’는 각각 결정론적 샘플러와 확률적 샘플러의 약어로 쓴다. 결정론적 샘플러는 Song et al. (2021; Karras et al. 2022)에 기술된 일반적인 확산 역방향 과정을 가리키며, 일련의 결정론적 ODE 단계로 이루어진다. 표 5에 따르면, 고정된 노이즈 스케줄과 학습 가능한 노이즈 스케줄 모두에서, 학습 가능한 노이즈 스케줄을 켰는지와 무관하게, 확률적 샘플러를 쓴 TabDiff는 충실도 지표 Shape와 Trend에서 결정론적 샘플러를 일관되게 능가한다. 이는 역방향 확산 샘플링 중 디코딩 오차를 줄이는 데 추가적인 확률성이 효과적임을 확인해 준다.

**적응적으로 학습 가능한 노이즈 스케줄.** 다음으로, 우리의 적응적으로 학습 가능한 노이즈 스케줄(learnable noise schedule)의 효과를 평가하기 위해 제거 실험을 수행한다. 학습 가능한 스케줄을 쓴 모델을 학습 불가능한 노이즈 스케줄을 쓴 모델과 비교하는데, 후자에서는 수치형 특성의 노이즈 파라미터를 식 (10)에서 $\rho_i\equiv7, \, \forall i$로, 수치형 특성에 대해서는 식 (11)에서 $k_j\equiv1, \forall j$로 고정한다. 이 두 모델을 각각 ‘Learn.’과 ‘Fix.’라 부른다. 표 5의 결과에 따르면, 학습 가능한 노이즈 스케줄은 확률적 샘플러를 켰는지와 무관하게, 특히 Trend에서 성능을 크게 향상시킨다. 나아가 Adult 데이터셋에서 두 모델의 학습 손실 변화를 그림 2에 그려 학습 과정을 자세히 살펴본다. 그림에 따르면, 학습 가능한 스케줄(주황색 곡선)은 식 (12)의 수치형 손실과 범주형 손실을 모두 크게 줄인다.

### 4.5 합성 데이터 시각화

<figure>
<img src="/compendium/papers/tabdiff-mixed-type-diffusion/vis_1d.png" alt="" />
<figcaption><b>그림 3.</b> 생성된 데이터의 주변 밀도를 실제 데이터와 비교한 시각화. 위와 가운데: 개별 수치형 열; 아래: 개별 범주형 열.</figcaption>
</figure>

<figure>
<img src="/compendium/papers/tabdiff-mixed-type-diffusion/heatmap.png" alt="" />
<figcaption><b>그림 4.</b> 열 쌍 상관관계 히트맵. 값은 오차율을 나타낸다(밝을수록 좋다).</figcaption>
</figure>

네 가지 모델—CoDi, TabDDPM, TabSyn, 그리고 우리의 TabDiff—과 네 가지 데이터셋 Adult, Beijing, Magic, Shoppers에 걸쳐 단일 열 주변 분포와 열 쌍 상관관계를 비교하는 포괄적인 시각화를 제시한다. 그림 3에서는 선택한 수치형 특성에 대한 1차원 커널 밀도 추정(kernel density estimation, KDE) 곡선과 선택한 범주형 특성에 대한 히스토그램을 함께 보인다. 그림에 따르면 TabDiff 샘플의 밀도가 실제 데이터의 밀도와 가장 가깝게 일치하며, 이는 TabDiff가 원래의 분포 패턴을 포착하는 능력을 잘 보여 준다. 또한 그림 4에는 각 열 쌍의 상관관계 오차율을 나타내는 상관관계 히트맵을 포함한다. 이 그림들은 TabDiff가 실제 상관관계 점수에 가장 가깝게 일치함을 일관되게 보여 주며, 실제 데이터의 열별 상관관계를 포착하는 뛰어난 능력을 드러낸다.

## 5 결론

이 논문에서는 고품질 합성 데이터를 생성하기 위한 혼합형 확산 프레임워크인 TabDiff를 소개했다. TabDiff는 혼합 확산 과정을 결합해 수치형 특성과 범주형 특성을 각자의 본래 형식 그대로 다룬다. 특성들의 서로 다른 분포와 그 상호 관계를 다루기 위해, 학습 가능한 열별 노이즈 스케줄과 확률적 샘플러를 비롯한 몇 가지 핵심 혁신을 추가로 도입했다. 다양한 데이터셋과 지표로 광범위한 실험을 수행해 TabDiff를 기존 접근법들과 포괄적으로 비교했다. 그 결과는 TabDiff가 원래 데이터 분포를 학습하고, 다운스트림 과제를 뒷받침할 충실하고 다양한 합성 데이터를 생성하는 데 뛰어난 능력을 지녔음을 보여 준다.

## 감사의 글

NSF 과제 번호 OAC-1835598 (CINES), CCF-1918940 (Expeditions), DMS-2327709 (IHBEM), IIS-2403318 (III)의 지원과 Stanford Data Applications Initiative, Wu Tsai Neurosciences Institute, Stanford Institute for Human-Centered AI, Chan Zuckerberg Initiative, Amazon, Genentech, GSK, Hitachi, SAP, UCB의 지원에 깊이 감사드린다. 또한 ARO (W911NF-21-1-0125), ONR (N00014-23-1-2159), Chan Zuckerberg Biohub의 지원에도 깊이 감사드린다. Minkai Xu는 Sequoia Capital Stanford Graduate Fellowship의 아낌없는 지원에 감사드린다.

## 부록 A 실험 설정 상세

### A.1 데이터셋

UCI 기계학습 저장소(UCI Machine Learning Repository)[^1]의 표 형식 데이터셋 일곱 개, 즉 Adult, Default, Shoppers, Magic, Beijing, News, Diabetes를 사용한다. 각 표 형식 데이터셋에는 기계학습 과제가 하나씩 딸려 있다. 분류(classification): Adult, Default, Magic, Shoppers, Diabetes. 회귀(regression): Beijing, News. 데이터셋 통계는 표 6에 정리했다.

<div id="tbl:exp-dataset">

| **데이터셋** |   \# 행   | \# Num | \# Cat | \# Max Cat | \# 학습  | \# 검증  | \# 테스트 | 과제 |     |
|:-------------|:---------:|:------:|:------:|:----------:|:--------:|:--------:|:---------:|:----:|:---:|
| **Adult**    | $48,842$  |  $6$   |  $9$   |    $42$    | $28,943$ | $3,618$  | $16,281$  | 분류 |     |
| **Default**  | $30,000$  |  $14$  |  $11$  |    $11$    | $24,000$ | $3,000$  |  $3,000$  | 분류 |     |
| **Shoppers** | $12,330$  |  $10$  |  $8$   |    $20$    | $9,864$  | $1,233$  |  $1,233$  | 분류 |     |
| **Magic**    | $19,019$  |  $10$  |  $1$   |    $2$     | $15,215$ | $1,902$  |  $1,902$  | 분류 |     |
| **Beijing**  | $43,824$  |  $7$   |  $5$   |    $31$    | $35,058$ | $4,383$  |  $4,383$  | 회귀 |     |
| **News**     | $39,644$  |  $46$  |  $2$   |    $7$     | $31,714$ | $3,965$  |  $3,965$  | 회귀 |     |
| **Diabetes** | $101,766$ |  $9$   |  $27$  |   $716$    | $61,059$ | $2,0353$ | $20,354$  | 분류 |     |

**표 6.** 데이터셋 통계. \# Num은 수치형 열의 개수, \# Cat은 범주형 열의 개수를 뜻한다. \# Max Cat은 범주가 가장 많은 범주형 열의 범주 개수를 뜻한다.

</div>

### A.2 평가 지표

#### A.2.1 Shape와 Trend

Shape와 Trend는 SDMetrics[^2]가 제안한 지표다. 각각 열별 밀도 추정 성능과 열 쌍 상관관계 추정 성능을 측정하는 데 쓰인다. Shape는 열별 밀도 추정을 정량화하기 위해 수치형 열에는 콜모고로프-스미르노프 검정(Kolmogorov-Sirnov Test, KST)을, 범주형 열에는 총변동 거리(Total Variation Distance, TVD)를 사용한다. Trend는 열 쌍 상관관계를 정량화하기 위해 수치형 열에는 피어슨 상관(Pearson correlation)을, 범주형 열에는 분할표 유사도(contingency similarity)를 사용한다.

**Shape**. *콜모고로프-스미르노프 검정(KST)*: 두 (연속) 분포 $p_r(x)$와 $p_s(x)$($r$은 실제, $s$는 합성을 뜻한다)가 주어졌을 때, KST는 두 분포에 대응하는 누적 분포 함수(Cumulative Distribution Function, CDF) 사이 차이의 상한으로 두 분포 간 거리를 정량화한다: 

$${\rm KST} = \sup\limits_{x}  | F_r(x) - F_s(x) |,$$

 여기서 $F_r(x)$와 $F_s(x)$는 각각 $p_r(x)$와 $p_s(x)$의 CDF이다: 

$$F(x) = \int_{-\infty}^x p(x) {\rm d} x.$$

*총변동 거리*: TVD는 각 범주 값의 빈도를 계산해 확률로 나타낸다. 그다음 TVD 점수는 범주별 확률 차이의 평균이다: 

$${\rm TVD} = \frac{1}{2} \sum\limits_{\omega \in \Omega} |R(\omega) - S(\omega)|,$$

 여기서 $\omega$는 열 $\Omega$에서 가능한 모든 범주를 나타낸다. $R(\cdot)$과 $S(\cdot)$은 이 범주들의 실제 빈도와 합성 빈도를 나타낸다.

**Trend**. *피어슨 상관계수*: 피어슨 상관계수는 두 연속 분포가 선형 상관관계에 있는지를 측정하며 다음과 같이 계산한다: 

$$\rho_{x, y}  = \frac{ {\rm Cov} (x, y)}{\sigma_x \sigma_y},$$

 여기서 $x$와 $y$는 두 연속형 열이다. Cov는 공분산, $\sigma$는 표준편차다.

그다음 상관관계 추정 성능은 실제 데이터의 상관과 합성 데이터의 상관 사이 차이의 평균으로 측정한다: 

$${\text{Pearson Score}} = \frac{1}{2} \mathbb{E}_{x,y} | \rho^{R}(x,y) - \rho^{S} (x,y)  |,$$

 여기서 $\rho^R(x,y)$와 $\rho^S(x,y))$는 각각 실제 데이터와 합성 데이터에서 열 $x$와 열 $y$ 사이의 피어슨 상관계수를 나타낸다. $\rho \in [-1, 1]$이므로 평균 점수를 $2$로 나누어 $[0,1]$ 범위에 들게 하며, 점수가 작을수록 추정이 좋다.

*분할표 유사도*: 범주형 열 쌍 $A$와 $B$에 대해, 분할표 유사도 점수는 총변동 거리를 사용해 두 분할표(contingency table) 사이의 차이를 계산한다. 이 과정은 아래 식으로 요약된다: 

$$\text{Contingency Score} = \frac{1}{2} \sum\limits_{\alpha \in A} \sum\limits_{\beta \in B} | R_{\alpha, \beta} - S_{\alpha, \beta}|,$$

 여기서 $\alpha$와 $\beta$는 각각 열 $A$와 열 $B$에서 가능한 모든 범주를 나타낸다. $R_{\alpha, \beta}$와 $S_{\alpha, \beta}$는 각각 실제 데이터와 합성 데이터에서 $\alpha$와 $\beta$의 결합 빈도다.

#### A.2.2 $\alpha$-Precision과 $\beta$-Recall

Liu et al. (2023)과  Alaa et al. (2022)을 따라, Alaa et al. (2022)에서 제안한 $\alpha$-Precision과 $\beta$-Recall을 채택한다. 이 둘은 합성 데이터가 얼마나 충실한지를 정량화하는 샘플 수준(sample-level) 지표다. 대체로 $\alpha$-Precision은 합성 데이터의 충실도, 즉 각 합성 예시가 실제 데이터 분포에서 나왔는지를 평가하고, $\beta$-Recall은 합성 데이터의 포괄 범위(coverage), 예를 들어 합성 데이터가 실제 데이터 분포 전체를 덮을 수 있는지를 평가한다(다시 말해, 실제 데이터 샘플이 합성 데이터에 가까운지를 본다.)

#### A.2.3 탐지

탐지(detection)는 합성 데이터와 실제 데이터가 섞여 있을 때 합성 데이터를 실제 데이터와 구별해 내기가 얼마나 어려운지를 측정한다. SDMetrics가 구현한 분류기 2표본 검정(classifier-two-sample-test, C2ST)을 사용하며, 여기서는 로지스틱 회귀(logistic regression) 모델이 탐지기 역할을 한다.

#### A.2.4 기계학습 효율성

MLE에서는 먼저 각 데이터셋을 실제 학습 세트와 테스트 세트로 나눈다. 생성 모델은 실제 학습 세트로 학습한다. 학습이 끝나면 같은 크기의 합성 세트를 샘플링한다.

MLE 과제에서 합성 데이터의 성능은 실제 학습 데이터를 썼을 때와 합성 학습 데이터를 썼을 때의 테스트 점수 차이로 평가한다. 이를 위해 먼저 실제 학습 세트로 기계학습 모델을 학습하는데, 실제 학습 세트를 $8:1$ 비율로 학습 세트와 검증 세트로 나눈다. 분류기/회귀기는 학습 세트로 학습하고, 최적 하이퍼파라미터 설정은 검증 세트에서의 성능에 따라 고른다. 최적 하이퍼파라미터 설정을 얻은 뒤, 해당 분류기/회귀기를 학습 세트로 다시 학습하고 실제 테스트 세트에서 평가한다. 합성 데이터의 성능도 같은 방식으로 얻는다.

## 부록 B 방법 상세

### B.1 적응적으로 학습 가능한 노이즈 스케줄

수치적 안정성을 위해 $\sigma_{\text{min}}$과 $\sigma_{\text{max}}$를 $(0, 1)$ 안으로 제한해야 한다. 식 (10)에서 보듯, 우리의 거듭제곱 평균 노이즈 스케줄(power-mean noise schedule) 정식화는 노이즈 수준을 $\sigma_\text{min}$과 $\sigma_\text{max}$ 사이로 제한한다. 수치형 특성의 노이즈 수준도 제한되도록 $t$를 구간 $[\delta, 1-\delta]$로 선형 사상하며, 이에 따라 식 (11)을 다음과 같이 다시 쓴다. 

$${\sigma_{k_j}^{\text{cat}}(t) = -\log\left(1 - \left( (1 -  \delta) \cdot t^{k_j} + \delta \right) \right)}.$$

### B.2 분류기 없는 유도

이 절에서는 분류기 없는 유도(classifier-free guidance)를 적용한 조건부 생성을 구현하는 방법을 자세히 설명한다.

**$\tilde{p}_{\theta}(\mathbf{x}_{s}^{\text{cat}} | \mathbf{x}_t, \mathbf{y})$를 계산하는 간단한 방법.** 먼저 우리의 간단한 마스킹 확산 프레임워크에서는 범주형 열에 대한 유도된 사후 확률 $\tilde{p}_{\theta}(\mathbf{x}_{s}^{\text{cat}} | \mathbf{x}_t, \mathbf{y})$를, 모델이 내놓은 $\mathbf{x}_0$의 원래 추정값, 즉 ${\bm{\mu}}_\theta^{\text{cat}}(\mathbf{x}_t, \mathbf{y}, t)$와 ${\bm{\mu}}_\theta^{\text{cat}}(\mathbf{x}_t, t)$를 직접 보간하는 것만으로 간단히 계산할 수 있음을 보인다.

$\mathbf{x}_t$가 이미 마스킹이 풀려 있다면(즉, $\mathbf{x} = {\mathbf{m}}$), 앞에서와 같이 현재 상태에 머문다. 그렇지 않으면 식 (16)에 따라 사후 확률을 계산한다. 아래의 모든 연산은 원소별(element-wise)로 수행된다는 점에 유의한다. 

$$\begin{aligned}
        \log \tilde{p}_{\theta}(\mathbf{x}_{s}^{\text{cat}} | \mathbf{x}_t, \mathbf{y})
    &= (1+\omega) \log p_{\theta}(\mathbf{x}_{s}^{\text{cat}} | \mathbf{x}_t, \mathbf{y})  - \omega \log {p}_{\theta}(\mathbf{x}_{s}^{\text{cat}} | \mathbf{x}_t). \\
    \tilde{p}_{\theta}(\mathbf{x}_{s}^{\text{cat}} | \mathbf{x}_t, \mathbf{y}) &= \frac{p_{\theta}(\mathbf{x}_{s}^{\text{cat}} | \mathbf{x}_t, \mathbf{y})^{\omega+1}}{{p}_{\theta}(\mathbf{x}_{s}^{\text{cat}} | \mathbf{x}_t)^{\omega}}
    \\
    \quad &= \frac{\left( \frac{(1 - \alpha_{s}) {\mathbf{m}}+ (\alpha_{s} - \alpha_t) {\bm{\mu}}_{\theta}^{\text{cat}}(\mathbf{x}_t, \mathbf{y}, t)}{1 - \alpha_t} \right)^{\omega+1} }{\left( \frac{(1 - \alpha_{s}) {\mathbf{m}}+ (\alpha_{s} - \alpha_t) {\bm{\mu}}_{\theta}^{\text{cat}}(\mathbf{x}_t, t)}{1 - \alpha_t} \right)^{\omega}}
    \\
    &= \frac{\left( (1 - \alpha_{s}) {\mathbf{m}}+ (\alpha_{s} - \alpha_t) {\bm{\mu}}_{\theta}^{\text{cat}}(\mathbf{x}_t, \mathbf{y}, t) \right)^{\omega+1}}{\left( (1 - \alpha_{s}) {\mathbf{m}}+ (\alpha_{s} - \alpha_t) {\bm{\mu}}_{\theta}^{\text{cat}}(\mathbf{x}_t, t) \right)^{\omega}} \frac{1}{1-\alpha_t}
    \end{aligned}$$

 ${\bm{\mu}}_{\theta}^{\text{cat}}$와 ${\mathbf{m}}$은 상대가 양의 질량을 가질 수 있는 차원에서 반드시 확률 질량이 0이어야 하므로, 합의 거듭제곱을 거듭제곱의 합으로 바꿀 수 있다: 

$$\begin{aligned}
    &= \frac{\left( (1 - \alpha_{s}) {\mathbf{m}}\right)^{\omega+1} + \left((\alpha_{s} - \alpha_t) {\bm{\mu}}_{\theta}^{\text{cat}}(\mathbf{x}_t, \mathbf{y}, t) \right)^{\omega+1}}
    {\left( (1 - \alpha_{s}) {\mathbf{m}}\right)^{\omega} + \left( (\alpha_{s} - \alpha_t) {\bm{\mu}}_{\theta}^{\text{cat}}(\mathbf{x}_t, t) \right)^{\omega}} \frac{1}{1-\alpha_t}
    \end{aligned}$$

 같은 성질에 의해 ${\mathbf{m}}$과 ${\bm{\mu}}_{\theta}^{\text{cat}}$에 대해 나눗셈을 따로 수행할 수 있다: 

$$\begin{aligned}
    &= \left( (1 - \alpha_{s}) {\mathbf{m}}+ (\alpha_{s} - \alpha_t) \frac{{\bm{\mu}}_{\theta}^{\text{cat}}(\mathbf{x}_t, \mathbf{y}, t)^{\omega+1}}{{\bm{\mu}}_{\theta}^{\text{cat}}(\mathbf{x}_t, t)^{\omega}}\right) \frac{1}{1-\alpha_t} \\
    &= \frac{(1 - \alpha_{s}) {\mathbf{m}}+ (\alpha_{s} - \alpha_t) \exp\bigl( (1+\omega)\log{\bm{\mu}}_{\theta}^{\text{cat}}(\mathbf{x}_t, \mathbf{y}, t) - \omega\log{\bm{\mu}}_{\theta}^{\text{cat}}(\mathbf{x}_t, t)  \bigr)}{1 - \alpha_t}
    \end{aligned}$$

 따라서 $\tilde{p}_{\theta}(\mathbf{x}_{s}^{\text{cat}} | \mathbf{x}_t, \mathbf{y})$를 다음과 같이 정식화할 수 있다. 

$$\tilde{p}_{\theta}(\mathbf{x}_{s}^{\text{cat}} | \mathbf{x}_t, \mathbf{y}) =
    \begin{cases}
    \text{cat}(\mathbf{x}_{s}^{\text{cat}}; \mathbf{x}_t^{\text{cat}}) & \mathbf{x}_t^{\text{cat}} \neq {\mathbf{m}}, \\
    \text{cat}\left( \mathbf{x}_{s}^{\text{cat}}; \frac{(1 - \alpha_{s}) {\mathbf{m}}+ (\alpha_{s} - \alpha_t) \tilde{{\bm{\mu}}}_{\theta}^{\text{cat}}(\mathbf{x}_t, t)}{1 - \alpha_t} \right) & \mathbf{x}_t = {\mathbf{m}},
    \end{cases}$$

 여기서 $\tilde{{\bm{\mu}}}_{\theta}^{\text{cat}}(\mathbf{x}_t, t)$는 ${\bm{\mu}}_\theta^{\text{cat}}(\mathbf{x}_t, \mathbf{y}, t)$와 ${\bm{\mu}}_\theta^{\text{cat}}(\mathbf{x}_t, t)$의 보간으로 간단히 계산할 수 있다: 

$$\log \tilde{{\bm{\mu}}}_{\theta}^{\text{cat}}(\mathbf{x}_t, t) = (1+\omega)\log{\bm{\mu}}_{\theta}^{\text{cat}}(\mathbf{x}_t, \mathbf{y}, t) - \omega\log{\bm{\mu}}_{\theta}^{\text{cat}}(\mathbf{x}_t, t)$$

## 부록 C 학습 및 샘플링 과정의 상세 설명

**학습 세부 사항.** 알고리즘 1은 수치형 변수와 범주형 변수를 함께 처리하는 우리의 하이브리드 확산 모델의 학습 절차를 정리한 것이다. 매 학습 반복마다 먼저 학습 데이터 분포 $p(\mathbf{\mathbf{x}_0})$에서 초기 데이터 포인트 $\mathbf{\mathbf{x}}_0$을 샘플링하고, $[0, 1]$에서 균일하게 시점 $t$를 샘플링한다. 그다음 순방향 확산 단계를 수행한다. 각 수치형 특성에는 $\boldsymbol \sigma^{\text{num}}(t)$가 세기를 정하는 가우시안 노이즈를 더하고, 각 범주형 특성은 확률 $\boldsymbol \alpha_t$로 마스크 토큰 ${\mathbf{m}}$으로 바꾼다(즉, 식 (6)). 노이즈가 섞인 수치형 성분과 범주형 성분을 이어 붙여 표의 행의 노이즈 버전 $\mathbf{x}_t$를 만든다. 마지막으로 학습 목표 ${\mathcal{L}}_{\text{TabDiff}}$를 계산하고 모델 파라미터 $\theta$, $\rho$, $k$에 대해 경사 하강을 수행한다.

**샘플링 세부 사항.** 여기서는 알고리즘 2에 기술한 역방향 샘플링 과정을 보여 주기 위해 그림 5에 생생한 시각적 예시를 제시한다. 이 예시는 수치형 열 두 개(영화 상영 시간과 IMDB 평점)와 범주형 열 두 개(장르와 수상 여부)로 이루어진 표를 생성하는 과정을 보여 준다. 각 행은 독립적인 샘플 하나를 나타낸다.

먼저 $t=1.0$(첫 번째 프레임)에서 수치형 특성은 가우시안 노이즈로 초기화되고, 범주형 성분은 모두 마스킹되어 있다. 그런 다음 알고리즘은 $t=1.0$에서 $0.0$까지 시점을 거꾸로 반복한다.

각 시점 $t$에서 먼저 순방향 확률적 섭동(forward stochastic perturbation) 단계(알고리즘 2의 <span style="color: goldenrod">노란색</span> 부분)를 수행하는데, 이것이 우리 확률적 샘플러의 핵심이다. 모든 특성을 학습 때의 순방향 단계와 같은 과정을 따라 노이즈가 약간 더 많은 상태인 $t^+$로 먼저 순방향 섭동한다. 이 단계는 그림 5의 시각화에 명시적으로 그려져 있지 않지만, 예를 들어 세 번째 프레임으로 넘어가는 동안 마스크가 풀린 “None” 항목이 확률적으로 다시 \[MASK\] 상태로 바뀔 수 있음을 뜻한다. 그러면 모델이 그 값을 다시 예측할 수 있고, 다음 프레임에서 “None”과 다른 결과(예를 들어 “Won”)가 나올 수도 있다.

확률적 섭동 다음에는 노이즈 제거/마스크 해제 단계(알고리즘 2의 <span style="color: cyan">파란색</span> 부분)를 수행한다. 수치형 특성은 ODE를 풀어 $\mathbf{x}_{t-1}^{\text{num}}$으로 노이즈를 제거한다. 갱신량은 현재 상태와 모델 예측 사이의 정규화된 차이 $d\mathbf{x}^{\text{num}}$에 노이즈 수준의 감소분을 곱해 정해진다. 범주형 변수에는 마스크 해제 단계를 수행한다. 직관적으로 말하면, 이미 마스크가 풀린 열은 현재 상태에 머문다. 그림 5에서 “None” 항목이 한 번 바뀐 뒤 계속 유지되는 것이 그 예이다. 아직 마스킹된 열이라면, 샘플링이 진행될수록 커지는 일정한 확률($\frac{\alpha_{t-1}-\alpha_t}{1-\alpha_t}$)로 마스크 토큰을 그 열의 유효한 값 중 하나로 바꾼다. 어떤 토큰으로 마스크를 풀지는 그 열의 가능한 모든 범주에 대해 모델이 예측한 확률 $\mu_{\theta}^{\text{cat}}(x_t, t)$에 따라 고른다.

<figure>
<img src="/compendium/papers/tabdiff-mixed-type-diffusion/grid_gif.png" alt="" />
<figcaption><b>그림 5.</b> TabDiff의 생성 과정을 생생하게 보여 주는 시각화.</figcaption>
</figure>

## 부록 D 구현 세부 사항

실험은 메모리 16G의 Nvidia RTX A4000 GPU 한 장에서 수행했으며, TabDiff는 PyTorch로 구현했다. <span id="appendix:implementation_details" label="appendix:implementation_details"></span>

**데이터 전처리.** 원시 표 형식 데이터셋에는 보통 비어 있는 항목이 있다. 그래서 전처리 첫 단계에서는 기존 연구 (Kotelnikov et al. 2023; Zhang et al. 2024)와 같은 방식으로 이 결측값(missing value)을 채운다. 수치형 결측값은 열 평균으로 바꾸고, 범주형 결측값은 새로운 범주 하나로 취급한다. 또한 수치형 특성은 값의 범위가 제각각이라 학습이 더 어렵고 불안정해지기 쉽다. 이를 막기 위해 수치형 값을 QuantileTransformer[^3]로 변환하고, 샘플링 때는 그 역변환으로 원래 값을 복원한다.

**데이터 분할.** Diabetes를 제외한 데이터셋은 (Zhang et al. 2024)과 정확히 같은 분할을 따른다. 각 데이터셋은 “real” 세트와 “test” 세트로 나뉜다. 데이터 충실도를 평가하는 무조건부 생성 과제와 결측값 대치(imputation) 과제에서는 모델을 “real” 세트로 학습하고 “real” 세트로 평가한다. MLE 과제에서는 “real” 세트를 다시 학습 세트와 검증 세트로 나누고, “test” 세트를 테스트에 쓴다. 마지막으로 데이터 개인정보 보호 척도인 DCR에서는 원본 데이터셋을 똑같이 반으로 나누어 한쪽은 학습 세트로, 다른 쪽은 홀드아웃 세트로 쓴다.

Diabetes는 MLE 과제를 위해 학습·검증·테스트 세트로 0.6/0.2/0.2 비율로 나눈다. 무조건부 생성 과제와 결측값 대치 과제에서는 학습 세트와 테스트 세트를 각각 “real” 세트와 “test” 세트로 본다. DCR에는 똑같이 반으로 나누는 분할을 적용한다.

**노이즈 제거 네트워크의 구조.** 구현에서는 선형 층을 써서 각 열을 개별적으로 $d$차원 벡터로 사영해, 모든 열이 같은 중요도로 다뤄지게 한다. 임베딩 크기 $d$는 Zhang et al. (2024)에서 쓴 크기와 같은 4로 둔다. 그다음 사영된 벡터를 2층 트랜스포머로 처리하며, 위치 인코딩(positional encoding)은 끝에 덧붙인다. 변환된 벡터들은 이어 붙여져 시간 임베딩을 조건으로 받는 5층 MLP를 통과한다. 마지막으로 또 하나의 트랜스포머와 원래 차원을 복원하는 사영 층을 차례로 적용해 출력을 얻는다. 공유 MLP 모델이 파라미터의 대부분을 차지하므로, 우리 노이즈 제거 네트워크는 TabDDPM (Kotelnikov et al. 2023)과 TabSyn (Zhang et al. 2024)에서 실험한 네트워크와 비슷한 수의 파라미터를 가진다.

**하이퍼파라미터 설정.** TabDiff는 모든 데이터셋에 같은 하이퍼파라미터 설정을 쓴다. 모델은 Adam 옵티마이저로 8000 에폭 동안 학습한다. 학습 배치 크기와 샘플링 배치 크기는 각각 4,096과 10,000으로 둔다. TabDiff의 하이퍼파라미터 가운데 $\sigma_{\text{min}}$과 $\sigma_{\text{max}}$는 Karras et al. (2022)의 최적 설정을 참고해 $0.002$와 $80.0$으로 두고, $\delta$는 $1\mathrm{e}{-3}$으로 둔다. 손실 가중치는 $\lambda_{\text{cat}}$을 1.0으로 고정하고, $\lambda_{\text{num}}$은 학습이 진행됨에 따라 $1.0$에서 $0.0$으로 선형 감소시킨다.

추론 때는 학습 손실이 가장 낮은 체크포인트를 고른다. 우리 모델은 이산화 단계가 50개($T=50$)뿐이어도 본문에 보고한 우수한 성능을 낸다.

**실험 결과 표의 OOM에 관한 세부 사항**:

1.  GOOGLE은 공식 코드에서 샘플링 중 무작위 시드를 고정해 두었으며, 우리도 일관성을 위해 이를 따른다.

2.  GReaT는 최대 길이 제한 때문에 News에 적용할 수 없다.

3.  STaSy는 카디널리티가 높은 범주형 열이 있는 Diabetes에서 메모리가 부족하다.

4.  TabDDPM은 News와 Diabetes 데이터셋에서 의미 있는 내용을 생성하지 못한다.

**결측값 대치.** 절 4.3에서 언급했듯이, 목표 열의 무조건부 모델은 더 작은 노이즈 제거 네트워크로 TabDiff를 그 열에 학습해 얻는다. 이 네트워크는 구조는 같게 두되 MLP 층 수를 하나로 줄인다.

## 부록 E 상세 실험 결과

이어지는 절에서는 $\alpha$-precision, $\beta$-recall, 탐지 점수(C2ST), DCR 결과를 자세히 논의한다.

### E.1 추가 충실도 지표

**$\boldsymbol{\alpha}$-precision.** 먼저 합성 데이터의 품질을 재는 지표인 $\alpha$-Precision 점수로 TabDiff를 평가한다. 점수가 높을수록 합성 데이터가 실제 데이터에 더 충실하다는 뜻이다. 일곱 개 데이터셋 전체의 결과를 표 7에 제시한다. TabDiff는 모든 데이터셋에서 최고 또는 두 번째로 좋은 성능을 낸다. 구체적으로 TabDiff는 평균 $\alpha$-Precision 점수 98.22로 1위를 차지해 다른 모든 기준 모델(baseline)을 앞선다.

**$\boldsymbol{\beta}$-recall.** 다음으로, 합성 데이터가 실제 데이터 분포를 얼마나 덮는지 평가하는 $\beta$-Recall 점수로 TabDiff와 기준 모델을 비교한다. 결과는 표 8에 있으며, 점수가 높을수록 실제 데이터의 특성 공간을 더 폭넓게 덮는다는 뜻이다. TabDiff는 최상위 기준 모델을 꾸준히 앞서거나 대등하며, 가장 높은 평균 $\beta$-Recall 점수 49.40을 기록한다. 이는 생성된 데이터가 실제 분포의 넓은 범위에 걸쳐 있음을 보여 준다. 일부 기준 모델은 특정 데이터셋에서 더 높은 점수를 얻었지만, $\alpha$-Precision에서는 경쟁력 있는 성능을 보이지 못한다. 더 넓은 범위의 특성을 담으려면 세밀한 디테일을 일부 포기해야 하기 때문이다.

전반적으로 TabDiff는 데이터를 폭넓게 덮는 것과 세밀한 디테일을 보존하는 것 사이에서 균형을 유지한다. 이 균형은 TabDiff가 원본 데이터 분포의 폭과 깊이를 모두 충실하게 담은 합성 데이터를 생성할 수 있음을 보여 준다.

**탐지 점수.** 마지막으로, 합성 데이터를 실제 데이터와 구별하기가 얼마나 어려운지 평가하는 C2ST 검정으로 합성 데이터의 충실도를 평가한다. 결과는 표 9에 있으며, 점수가 높을수록 충실도가 좋다. TabDiff는 일곱 개 데이터셋 중 다섯 개에서 최고 성능을 내며, 가장 경쟁력 있는 기준 모델을 평균 $6.89\%$ 앞선다. 특히 TabDiff는 카디널리티가 높은 범주형 특성이 아주 많은 Diabetes(표 6의 *\# Max Cat* 참고)에서 뛰어나, 고품질 범주형 데이터를 생성하는 능력을 보여 준다. 따라서 이 결과는 TabDiff가 실제 데이터와 매우 닮은 합성 데이터를 생성할 수 있음을 보여 준다.

<div id="tbl:exp-alpha-precision">

| 방법    |             **Adult**              |            **Default**             |            **Shoppers**            |             **Magic**              |            **Beijing**             |              **News**              |            **Diabetes**            |     **평균**     | **순위** |
|:--------|:----------------------------------:|:----------------------------------:|:----------------------------------:|:----------------------------------:|:----------------------------------:|:----------------------------------:|:----------------------------------:|:----------------:|:--------:|
| CTGAN   |          $77.74\pm0.15$          |          $62.08\pm0.08$          |          $76.97\pm0.39$          |          $86.90\pm0.22$          |          $96.27\pm0.14$          |          $96.96\pm0.17$          |          $79.89\pm0.10$          |     $82.40$      |   $5$    |
| TVAE    |          $98.17\pm0.17$          |          $85.57\pm0.34$          |          $58.19\pm0.26$          |          $86.19\pm0.48$          |          $97.20\pm0.10$          |          $86.41\pm0.17$          |          $19.24\pm0.15$          |     $75.85$      |   $7$    |
| GOGGLE  |              $50.68$               |              $68.89$               |              $86.95$               |              $90.88$               |              $88.81$               |              $86.41$               |              $23.09$               |     $70.81$      |   $9$    |
| GReaT   |          $55.79\pm0.03$          |          $85.90\pm0.17$          |          $78.88\pm0.13$          |          $85.46\pm0.54$          | $\textbf{98.32}\boldsymbol{\pm0.22}$ |                OOM                 |                OOM                 |     $80.87$      |   $6$    |
| STaSy   |          $82.87\pm0.26$          |          $90.48\pm0.11$          |          $89.65\pm0.25$          |          $86.56\pm0.19$          |          $89.16\pm0.12$          |          $94.76\pm0.33$          |                OOM                 |     $88.91$      |   $3$    |
| CoDi    |          $77.58\pm0.45$          |          $82.38\pm0.15$          |          $94.95\pm0.35$          |          $85.01\pm0.36$          |        ${98.13}{\pm0.38}$        |          $87.15\pm0.12$          |          $64.80\pm0.53$          |     $84.29$      |   $4$    |
| TabDDPM |          $96.36\pm0.20$          |          $97.59\pm0.36$          |          $88.55\pm0.68$          |          $98.59\pm0.17$          |         $97.93{\pm0.30}$         |          $0.00\pm0.00$           |          $28.35\pm0.11$          |     $72.48$      |   $8$    |
| TabSyn  | $\textbf{99.39}\boldsymbol{\pm0.18}$ | $\textbf{98.65}\boldsymbol{\pm0.23}$ |        ${98.36}{\pm0.52}$        |        ${99.42}{\pm0.28}$        |        ${97.51}{\pm0.24}$        |        ${95.05}{\pm0.30}$        | $\textbf{96.61}\boldsymbol{\pm0.24}$ |    ${97.86}$     |   $2$    |
| TabDiff |        ${99.02}{\pm0.20}$        |        ${98.49}{\pm0.28}$        | $\textbf{99.11}\boldsymbol{\pm0.34}$ | $\textbf{99.47}\boldsymbol{\pm0.21}$ |        ${98.06}{\pm0.24}$        | $\textbf{97.36}\boldsymbol{\pm0.17}$ |        ${95.69}{\pm0.19}$        | $\textbf{98.22}$ |   $1$    |

**표 7.** $\alpha$-Precision 점수 비교. <span style="color: brickred">**굵은 글씨**</span>는 데이터셋별 최고 점수를 표시한다. 점수가 높을수록 성능이 좋다.

</div>

<div id="tbl:exp-beta-recall">

| 방법    |             **Adult**              |            **Default**             |            **Shoppers**            |             **Magic**              |            **Beijing**             |              **News**              |            **Diabetes**            |     **평균**     | **순위** |
|:--------|:----------------------------------:|:----------------------------------:|:----------------------------------:|:----------------------------------:|:----------------------------------:|:----------------------------------:|:----------------------------------:|:----------------:|:--------:|
| CTGAN   |          $30.80\pm0.20$          |          $18.22\pm0.17$          |         $31.80\pm0.350$          |          $11.75\pm0.20$          |          $34.80\pm0.10$          |          $24.97\pm0.29$          |          $9.42\pm0.26$           |     $23.11$      |   $8$    |
| TVAE    |          $38.87\pm0.31$          |          $23.13\pm0.11$          |          $19.78\pm0.10$          |          $32.44\pm0.35$          |          $28.45\pm0.08$          |          $29.66\pm0.21$          |          $4.92\pm0.13$           |     $25.32$      |   $7$    |
| GOGGLE  |               $8.80$               |              $14.38$               |               $9.79$               |               $9.88$               |              $19.87$               |               $2.03$               |               $3.74$               |      $9.78$      |   $9$    |
| GReaT   |        ${49.12}{\pm0.18}$        |          $42.04\pm0.19$          |          $44.90\pm0.17$          |          $34.91\pm0.28$          |          $43.34\pm0.31$          |                OOM                 |                OOM                 |     $43.34$      |   $3$    |
| STaSy   |          $29.21\pm0.34$          |          $39.31\pm0.39$          |          $37.24\pm0.45$          |        ${53.97}{\pm0.57}$        |          $54.79\pm0.18$          |          $39.42\pm0.32$          |                OOM                 |     $42.32$      |   $4$    |
| CoDi    |          $9.20\pm0.15$           |          $19.94\pm0.22$          |          $20.82\pm0.23$          |          $50.56\pm0.31$          |          $52.19\pm0.12$          |          $34.40\pm0.31$          |          $2.70\pm0.06$           |     $27.12$      |   $6$    |
| TabDDPM |          $47.05\pm0.25$          |          $47.83\pm0.35$          |          $47.79\pm0.25$          | $\textbf{48.46}\boldsymbol{\pm0.42}$ |        ${56.92}{\pm0.13}$        |          $0.00\pm0.00$           |          $0.03\pm0.01$           |     $35.44$      |   $5$    |
| TabSyn  |        ${47.92}{\pm0.23}$        |        ${46.45}{\pm0.35}$        |        ${49.10}{\pm0.60}$        |        ${48.03}{\pm0.50}$        |         $59.15{\pm0.22}$         | $\textbf{43.01}\boldsymbol{\pm0.28}$ |        ${33.72}{\pm0.16}$        |    ${46.77}$     |   $2$    |
| TabDiff | $\textbf{51.64}\boldsymbol{\pm0.20}$ | $\textbf{51.09}\boldsymbol{\pm0.25}$ | $\textbf{49.75}\boldsymbol{\pm0.64}$ |        ${48.01}{\pm0.31}$        | $\textbf{59.63}\boldsymbol{\pm0.23}$ |        ${42.10}{\pm0.32}$        | $\textbf{41.74}\boldsymbol{\pm0.17}$ | $\textbf{49.40}$ |   $1$    |

**표 8.** $\beta$-Recall 점수 비교. <span style="color: brickred">**굵은 글씨**</span>는 데이터셋별 최고 점수를 표시한다. 점수가 높을수록 결과가 좋다.

</div>

<div id="tbl:exp-detection">

| **방법** |       **Adult**        |     **Default**      |     **Shoppers**      |      **Magic**       |      **Beijing**      |        **News**        |      **Diabetes**       |        **평균**        |
|:---------|:----------------------:|:--------------------:|:---------------------:|:--------------------:|:---------------------:|:----------------------:|:-----------------------:|:----------------------:|
| CTGAN    |        $0.5949$        |       $0.4875$       |       $0.7488$        |       $0.6728$       |       $0.7531$        |        $0.6947$        |        $0.5593$         |        $0.6444$        |
| TVAE     |        $0.6315$        |       $0.6547$       |       $0.2962$        |       $0.7706$       |       $0.8659$        |        $0.4076$        |        $0.0487$         |        $0.5250$        |
| GOGGLE   |        $0.1114$        |       $0.5163$       |       $0.1418$        |       $0.9526$       |       $0.4779$        |        $0.0745$        |        $0.0912$         |        $0.3380$        |
| GReaT    |        $0.5376$        |       $0.4710$       |       $0.4285$        |       $0.4326$       |       $0.6893$        |          OOM           |           OOM           |        $0.5118$        |
| STaSy    |        $0.4054$        |       $0.6814$       |       $0.5482$        |       $0.6939$       |       $0.7922$        |        $0.5287$        |           OOM           |        $0.6083$        |
| CoDi     |        $0.2077$        |       $0.4595$       |       $0.2784$        |       $0.7206$       |       $0.7177$        |        $0.0201$        |        $0.0008$         |        $0.3435$        |
| TabDDPM  |        $0.9755$        |       $0.9712$       |       $0.8349$        |  $\textbf{0.9998}$   |       $0.9513$        |        $0.0002$        |       ${0.1980}$        |        $0.7044$        |
| TabSyn   |       ${0.9910}$       |  $\textbf{0.9826}$   |      ${0.9662}$       |       $0.9960$       |      ${0.9528}$       |       ${0.9255}$       |       ${0.5953}$        |        $0.9156$        |
| TabDiff  |   $\textbf{0.9950}$    |      ${0.9774}$      |   $\textbf{0.9843}$   |      ${0.9989}$      |   $\textbf{0.9781}$   |   $\textbf{0.9308}$    |    $\textbf{0.9865}$    |   $\textbf{0.9787}$    |
| 개선율   | ${0.40 \% \downarrow}$ | ${0.0\% \downarrow}$ | ${1.87\% \downarrow}$ | ${0.0\% \downarrow}$ | ${2.66\% \downarrow}$ | ${0.57\% \downarrow }$ | ${65.71\% \downarrow }$ | ${6.89\% \downarrow }$ |

**표 9.** 로지스틱 회귀 분류기를 사용한 Detection 점수. 점수가 높을수록 성능이 우수하다.

</div>

### E.2 데이터 개인정보 보호.

표 10은 모든 데이터셋의 DCR 점수를 보여 준다. DCR 점수는 생성된 데이터 샘플이 테스트 세트보다 학습 세트에 더 비슷할 확률을 나타내며, 50%에 가까울수록 이상적이다. 학습 분포와 테스트 분포에 대한 유사도가 균형을 이룬다는 뜻이기 때문이다. 모든 데이터셋에서 TabDiff는 꾸준히 50%에 가까운 DCR 점수를 얻어, 원본 데이터 분포에 대한 충실도를 유지하면서도 잘 일반화하는 능력을 보여 준다.

<div id="tbl:dcr">

| **방법** |       **Adult**       |      **Default**      |      **Shoppers**      |      **Beijing**       |       **News**        |      **Diabetes**      |
|:---------|:---------------------:|:---------------------:|:----------------------:|:----------------------:|:---------------------:|:----------------------:|
| STaSy    |   $50.33$%$\pm0.19$   |   $50.23$%$\pm0.09$   |   $51.53$%$\pm0.16$    |   $50.59$%$\pm0.29$    | **$50.59$%$\pm0.14$** |          OOM           |
| CoDi     |   $49.92$%$\pm0.18$   |   $51.82$%$\pm0.26$   |   $51.06$%$\pm0.18$    |   $50.87$%$\pm0.11$    |   $50.79$%$\pm0.23$   |   $51.12$%$\pm0.19$    |
| TabDDPM  |   $51.14$%$\pm0.18$   |   $52.15$%$\pm0.20$   |   $63.23$%$\pm0.25$    |   $80.11$%$\pm2.68$    |  $79.31$% $\pm0.29$   |   $37.76$% $\pm0.23$   |
| TabSyn   |   $50.94$%$\pm0.17$   |   $51.20$%$\pm0.18$   |   $52.90$% $\pm0.22$   | **$50.37$%$\pm 0.13$** |  $50.85$% $\pm0.33$   |   $50.62$% $\pm0.28$   |
| TabDiff  | **$50.10$%$\pm0.32$** | **$51.11$%$\pm0.36$** | **$50.24$% $\pm0.62$** |   $50.50$% $\pm0.36$   |   $51.04$% $\pm.32$   | **$50.43$% $\pm0.18$** |

**표 10.** DCR 점수. 생성된 데이터 샘플이 테스트 세트보다 학습 세트에 더 가까울 확률을 나타낸다. 점수가 $50\%$에 가까울수록 바람직하다. <span style="color: brickred">**굵은 글씨**</span>는 데이터셋별 최고 점수를 표시한다.

</div>

## 부록 F 모델 효율성과 강건성 연구

이 절에서는 TabDDPM의 효율성과 강건성을 철저히 분석한다. 효율성 측면에서는 **네 가지 지표**를 써서 TabDiff의 학습·샘플링 속도를 다른 경쟁력 있는 기준 모델(TabDDPM, TabSyn)과 비교한다. 강건성 측면에서는 먼저 확산 기반 모델에서 이산화 단계 수(즉, 효율성)와 샘플 품질 사이의 상충 관계를 살펴본다. 그다음 세부 오차율인 Shape과 Trend를 들여다보며 모델이 데이터셋의 특정 열을 학습하는 쪽으로 치우쳐 있는지 확인한다. 마지막으로 경쟁 기준 모델에서 발견한 강건성 문제를 논의한다. 실험 전체에 걸쳐 수치형 열과 범주형 열의 수가 균형 잡힌 대표 데이터셋인 Adult를 쓴다. 결과는 경쟁 방법들 가운데 TabDiff가 가장 효과적일 뿐 아니라 가장 강건하고 효율도 높다는 것을 보여 준다. 아래에서 자세한 분석을 제시한다.

### F.1 효율성

**학습 시간.** 먼저 각 방법의 학습 시간을 잰다. 에폭 수는 각 방법의 기본 설정으로 두고, 검증 빈도는 모두 200 에폭마다 한 번으로 같게 둔다. 측정 결과는 표 11의 첫 번째 열에 있으며, TabSyn 항목은 VAE 학습 시간 + 확산 모델 학습 시간으로 나누어 적었다.

세 방법 모두 학습 한 번을 마치는 데 비슷한 시간이 걸리며, TabSyn이 TabDiff보다 $10\%$ 빠르고 TabDiff가 TabDDPM보다 $20\%$ 빠르다. 지금 TabDiff와 TabSyn 사이의 차이는 TabDiff의 네트워크 구조가 TabSyn보다 약간 더 깊기 때문일 가능성이 크다. 우리는 TabDiff의 구조를 더 최적화해 효율을 높일 수 있다고 보며, 이는 향후 과제로 남긴다.

그렇더라도 효율성을 평가할 때는 모델의 강건성도 함께 고려해야 한다. 부록 F.2에서 강조하듯이 TabSyn의 학습 과정은 VAE 학습의 어려움 때문에 눈에 띄게 불안정하며, TabDiff에 견줄 만한 품질의 샘플을 생성하는 모델을 얻으려면 여러 번 다시 학습해야 하는 경우가 많다. 한편 TabDDPM은 News와 Diabetes에서의 낮은 성능에서 보듯이 더 복잡한 데이터셋으로 확장되지 못한다. 따라서 학습 강건성까지 고려하면 TabDiff는 모든 경쟁 방법 가운데 가장 강건하고 효율적인 모델이다.

**학습 수렴.** 다음으로 학습 중간 체크포인트에서 생성한 샘플의 품질을 평가해 학습 수렴을 살펴본다. 그림 6에 결과를 그렸다. 곡선을 보면 TabDiff가 다른 방법보다 빨리 수렴하는데, 데이터셋을 같은 횟수만큼 보았을 때(즉, 같은 에폭에서) TabDiff가 더 고품질의 샘플을 생성하기 때문이다.

**함수 평가 횟수(Number of Function Evaluation, NFE).** 샘플링에 대해서는 먼저 각 방법에서 확산 단계 하나(즉, $x_t$에서 $x_{t-1}$로 가는 노이즈 제거 단계)에 드는 네트워크 호출 수를 이론적으로 분석한다. 그 수는 표 11의 세 번째 열에 있다. TabDiff와 TabSyn은 Karras et al. (2022)에서 소개한 2차 보정 기법을 쓰기 때문에 네트워크 호출이 한 번 더 든다.

**샘플링 시간.** 테스트 세트와 같은 수의 샘플(Adult의 경우 32561개)을 생성하는 데 걸리는 시간을 실제로 잰다. 그 수치는 표 11의 두 번째 열에 있다. 이에 따르면 TabDiff와 TabSyn은 TabDDPM보다 $\sim10\times$ 빠르게 샘플링한다. TabDiff와 TabSyn은 모두 기본적으로 TabDDPM보다 샘플링 단계를 20배 적게 쓰는 대신 단계마다 TabDDPM보다 두 배 많은 네트워크 호출을 하므로, 이 결과는 예상할 수 있는 것이다. TabDiff의 샘플링 시간이 약간 더 긴 것도 더 깊은 네트워크를 평가하기 때문이다. 이 역시 향후 연구에서 최적화할 수 있다고 본다.

| **방법** | **학습 시간 (분)** | **샘플링 시간 (초)** | **NFE** |
|:---------|:------------------:|:--------------------:|:-------:|
| TabDDPM  |       $112$        |  $125.1\pm{0.01}$  |   $1$   |
| TabSyn   |     $45+40=85$     |  $8.8\pm{0.005}$   |   $2$   |
| TabDiff  |        $94$        |  $15.2\pm{0.007}$  |   $2$   |

**표 11.** 모델 효율성.

<img src="/compendium/papers/tabdiff-mixed-type-diffusion/convergence.png" alt="" />

**그림 6.** 모델 수렴 속도.

### F.2 강건성

**이산화 단계 수로 품질-효율 상충 관계 조절하기.** 연속 시간 확산 모델(현재 TabDiff와 TabSyn이 여기에 속한다)의 장점 하나는 임의의 이산화 단계 수로 샘플링할 수 있어 샘플 품질과 샘플링 효율 사이를 유연하게 조절할 수 있다는 것이다. 이산화 단계 수를 달리해 샘플링할 때 TabDiff와 TabSyn의 성능이 어떻게 달라지는지 비교하는 실험을 수행한다. 결과와 그 시각화는 표 12과 그림 7에 있다.

결과를 보면 TabDiff는 모든 이산화 단계 수에서 꾸준히 더 높은 샘플 품질을 낸다. 특히 단계 수를 5개(샘플링에 1초밖에 걸리지 않음)로 줄이면 TabSyn은 오차율이 $50\%$에 가까워지는 데서 보듯이 의미 있는 내용을 생성하지 못한다. 반면 TabDiff는 이렇게 매우 제한된 조건에서도 여전히 타당하고 일관된 내용을 생성한다.

|             |            |           |             |           |
|:------------|:----------:|:---------:|:-----------:|:---------:|
|             | **TabSyn** |           | **TabDiff** |           |
| **단계 수** | **Shape**  | **Trend** |  **Shape**  | **Trend** |
| 5           |  $34.09$   |  $49.30$  |   $12.51$   |  $22.15$  |
| 10          |   $1.99$   |  $3.92$   |   $1.55$    |  $3.36$   |
| 25          |   $0.84$   |  $1.96$   |   $0.62$    |  $1.50$   |
| 50          |   $0.81$   |  $1.95$   |   $0.63$    |  $1.49$   |
| 100         |   $0.82$   |  $1.94$   |   $0.64$    |  $1.53$   |

**표 12.** 샘플링 단계 수에 대한 제거 실험.

<img src="/compendium/papers/tabdiff-mixed-type-diffusion/sample_step.png" alt="" />

**그림 7.** 샘플링 단계 수 제거 실험 시각화

**열별 학습 편향 평가** “이질적인 특성들에 모델 용량을 최적으로 배분한다”는 것이 무슨 뜻인지 밝히기 위해, 생성 품질이 특성마다 어떻게 달라지는지 분석한다. 표 5에 제시한 Shape 오차와 Trend 오차는 모든 열과 모든 열 쌍에 대해 평균한 값이다. 이번에는 대표 데이터셋 Adult를 써서 열마다, 열 쌍마다의 오차를 그림 8, 9에 시각화하고, 오차의 편차를 정량적으로 재기 위해 정규화된 표준편차를 표 13에 함께 제시한다. 모든 결과는 학습 가능한 스케줄을 쓴 TabDiff가 평균 오차가 더 낮을 뿐 아니라 열 간 오차도 더 고르다는 것을 보여 준다. 이 균형은 학습 가능한 스케줄이 모델로 하여금 데이터의 여러 차원에 용량을 고르게 배분하도록 도와, 이질적인 분포를 다루는 능력을 높인다는 것을 보여 준다.

| **방법**       |    **Shape**    |    **Trend**    | **Shape 표준편차** | **Trend 표준편차** |
|:---------------|:---------------:|:---------------:|:------------------:|:------------------:|
| TabSyn         |    ${0.81}$     |    ${1.93}$     |      ${1.01}$      |      ${0.88}$      |
| TabDiff-Fixed  |    ${0.74}$     |    ${1.73}$     |      ${0.42}$      |      ${0.75}$      |
| TabDiff-Learn. | $\textbf{0.63}$ | $\textbf{1.49}$ |  $\textbf{0.29}$   |  $\textbf{0.64}$   |

**표 13.** 열별 학습 편향 평가.

<img src="/compendium/papers/tabdiff-mixed-type-diffusion/balanced_shape.png" alt="" />

**그림 8.** 학습 가능한 스케줄을 쓴 TabDiff는 Shape 성능이 더 고르다.

<img src="/compendium/papers/tabdiff-mixed-type-diffusion/balanced_trend.png" alt="" />

**그림 9.** 학습 가능한 스케줄을 쓴 TabDiff는 Trend 성능이 더 고르다.

**기준 모델의 강건성 문제.** 경쟁 기준 모델들에서 몇 가지 강건성 문제를 확인했다. 구체적으로 TabDDPM은 더 큰 데이터셋으로 확장하는 데 어려움을 겪고, TabSyn의 성능은 VAE의 학습 품질에 크게 좌우되는데 이 품질은 실행마다 크게 달라질 수 있다.

<u>TabDDPM</u>: 표 1, 2의 결과에서 보듯이 TabDDPM은 News나 Diabetes 같은 더 큰 데이터셋에서 낮은 성능을 보인다. 의미 있는 샘플을 생성하지 못했기 때문인데, 그림 11에서 TabDDPM이 생성한 Diabetes 샘플의 수치형 열이 모두 정의역의 최솟값과 최댓값으로 붕괴한 것을 볼 수 있다. 학습 로그를 살펴본 결과, 이렇게 생성 성능이 낮은 것은 그림 10에서 보듯이 학습 손실이 폭발했기 때문일 수 있음을 발견했다.

<u>TabSyn</u>: TabSyn은 또 다른 경쟁력 있는 표 형식 데이터 생성 모델로, 우리가 아는 한 성능이 TabDiff에 가장 가깝다. 그러나 이 방법에는 한계가 있다. Zhang et al. (2024)에서 언급했듯이, VAE는 원래 데이터 형태를 복원하는 유일한 구성 요소이므로 VAE의 품질이 TabSyn의 성능에 큰 영향을 미친다. TabSyn의 결과를 재현할 때 학습 실행마다 샘플 품질이 크게 달라지는 것을 관찰했다. 성능이 낮은 실행에 대해서는 확산 모델을 다시 학습하고 학습 에폭 수까지 늘려 보았지만 결과가 나아지지 않았다. 이는 문제가 VAE에 있음을 확인해 준다.

이를 더 보여 주기 위해, 무작위 학습 실행 10회에 걸쳐 평균한 Shape과 Trend 결과를 표 14에 제시한다(참고: 본문에서는 이전 연구의 관례를 따라 같은 체크포인트로 20번 실행한 결과를 보고했으며, TabSyn은 가장 잘 재현된 실행의 결과를 넣었다). 이 추가 결과는 더 작은 평균과 표준편차에서 보듯이 TabDiff가 학습 실행 간에 훨씬 더 일관된 성능을 낸다는 것을 보여 준다.

| **방법**        |         **Adult**          |            **Default**            |         **Beijing**         |
|:----------------|:--------------------------:|:---------------------------------:|:---------------------------:|
| TabSyn (Shape)  | ${1.31}\boldsymbol{\pm0.64}$ | $\textbf{1.17}\boldsymbol{\pm0.21}$ | ${2.69}\boldsymbol{\pm1.44}$  |
| TabSyn (Trend)  | ${2.73}\boldsymbol{\pm0.98}$ |    ${5.05}\boldsymbol{\pm2.22}$     | ${5.05}\boldsymbol{\pm1.88}$  |
| TabDiff (Shape) | $\textbf{0.65}{\pm0.08}$ |        ${1.19}{\pm0.12}$        |  $\textbf{1.07}{\pm0.6}$  |
| TabDiff (Trend) | $\textbf{1.47}{\pm0.18}$ |    $\textbf{2.46}{\pm0.62}$     | $\textbf{2.61.}{\pm0.20}$ |

**표 14.** 서로 다른 학습 실행 간 모델의 일관성.

<img src="/compendium/papers/tabdiff-mixed-type-diffusion/diabetes_loss.png" alt="" />

**그림 10.** TabDDPM은 Diabetes에서 수렴하지 못했다.

<img src="/compendium/papers/tabdiff-mixed-type-diffusion/Diabetes1dKDE_tabddpm.png" alt="" />

**그림 11.** TabDDPM은 Diabetes에서 의미 있는 샘플을 생성하지 못했다.

## 참고문헌

<div id="refs" class="references csl-bib-body hanging-indent">

<div id="ref-faithful" class="csl-entry">

Alaa, Ahmed, Boris Van Breugel, Evgeny S Saveliev, and Mihaela van der Schaar. 2022. “How Faithful Is Your Synthetic Data? Sample-Level Metrics for Evaluating and Auditing Generative Models.” In *International Conference on Machine Learning*, 290–306. PMLR.

</div>

<div id="ref-privacy" class="csl-entry">

Assefa, Samuel A., Danial Dervovic, Mahmoud Mahfouz, Robert E. Tillman, Prashant Reddy, and Manuela Veloso. 2021. “Generating Synthetic Data in Finance: Opportunities, Challenges and Pitfalls.” In *Proceedings of the First ACM International Conference on AI in Finance*. ICAIF ’20. Association for Computing Machinery.

</div>

<div id="ref-d3pm" class="csl-entry">

Austin, Jacob, Daniel D Johnson, Jonathan Ho, Daniel Tarlow, and Rianne Van Den Berg. 2021. “Structured Denoising Diffusion Models in Discrete State-Spaces.” *Advances in Neural Information Processing Systems* 34: 17981–93.

</div>

<div id="ref-great" class="csl-entry">

Borisov, Vadim, Kathrin Sessler, Tobias Leemann, Martin Pawelczyk, and Gjergji Kasneci. 2023. “Language Models Are Realistic Tabular Data Generators.” In *The Eleventh International Conference on Learning Representations*.

</div>

<div id="ref-smote" class="csl-entry">

Chawla, Nitesh V, Kevin W Bowyer, Lawrence O Hall, and W Philip Kegelmeyer. 2002. “SMOTE: Synthetic Minority over-Sampling Technique.” *Journal of Artificial Intelligence Research* 16: 321–57.

</div>

<div id="ref-xgboost" class="csl-entry">

Chen, Tianqi, and Carlos Guestrin. 2016. “Xgboost: A Scalable Tree Boosting System.” In *Proceedings of the 22nd ACM SIGKDD Conference on Knowledge Discovery and Data Mining*, 785–94.

</div>

<div id="ref-dhariwal2021diffusion" class="csl-entry">

Dhariwal, Prafulla, and Alexander Quinn Nichol. 2021. “Diffusion Models Beat GANs on Image Synthesis.” In *Advances in Neural Information Processing Systems*, edited by A. Beygelzimer, Y. Dauphin, P. Liang, and J. Wortman Vaughan.

</div>

<div id="ref-fonseca2023tabular" class="csl-entry">

Fonseca, Joao, and Fernando Bacao. 2023. “Tabular and Latent Space Synthetic Data Generation: A Literature Review.” *Journal of Big Data* 10 (1): 115.

</div>

<div id="ref-privacy_health" class="csl-entry">

Hernandez, Mikel, Gorka Epelde, Ane Alberdi, Rodrigo Cilla, and Debbie Rankin. 2022. “Synthetic Data Generation for Tabular Health Records: A Systematic Review.” *Neurocomputing* 493: 28–45.

</div>

<div id="ref-ddpm" class="csl-entry">

Ho, Jonathan, Ajay Jain, and Pieter Abbeel. 2020. “Denoising Diffusion Probabilistic Models.” In *Proceedings of the 34th International Conference on Neural Information Processing Systems*, 6840–51.

</div>

<div id="ref-ho2022classifierfreediffusionguidance" class="csl-entry">

Ho, Jonathan, and Tim Salimans. 2022. “Classifier-Free Diffusion Guidance.” *arXiv Preprint arXiv:2207.12598*.

</div>

<div id="ref-edm" class="csl-entry">

Karras, Tero, Miika Aittala, Timo Aila, and Samuli Laine. 2022. “Elucidating the Design Space of Diffusion-Based Generative Models.” In *Proceedings of the 36th International Conference on Neural Information Processing Systems*, 26565–77.

</div>

<div id="ref-stasy" class="csl-entry">

Kim, Jayoung, Chaejeong Lee, and Noseong Park. 2023. “STaSy: Score-Based Tabular Data Synthesis.” In *The Eleventh International Conference on Learning Representations*.

</div>

<div id="ref-sos" class="csl-entry">

Kim, Jayoung, Chaejeong Lee, Yehjin Shin, Sewon Park, Minjung Kim, Noseong Park, and Jihoon Cho. 2022. “Sos: Score-Based Oversampling for Tabular Data.” In *Proceedings of the 28th ACM SIGKDD Conference on Knowledge Discovery and Data Mining*, 762–72.

</div>

<div id="ref-vdm" class="csl-entry">

Kingma, Diederik, Tim Salimans, Ben Poole, and Jonathan Ho. 2021. “Variational Diffusion Models.” *Advances in Neural Information Processing Systems* 34: 21696–707.

</div>

<div id="ref-tabddpm" class="csl-entry">

Kotelnikov, Akim, Dmitry Baranchuk, Ivan Rubachev, and Artem Babenko. 2023. “Tabddpm: Modelling Tabular Data with Diffusion Models.” In *International Conference on Machine Learning*, 17564–79. PMLR.

</div>

<div id="ref-codi" class="csl-entry">

Lee, Chaejeong, Jayoung Kim, and Noseong Park. 2023. “CoDi: Co-Evolving Contrastive Diffusion Models for Mixed-Type Tabular Synthesis.” In *International Conference on Machine Learning*, 18940–56. PMLR.

</div>

<div id="ref-goggle" class="csl-entry">

Liu, Tennison, Zhaozhi Qian, Jeroen Berrevoets, and Mihaela van der Schaar. 2023. “GOGGLE: Generative Modelling for Tabular Data by Learning Relational Structure.” In *The Eleventh International Conference on Learning Representations*.

</div>

<div id="ref-mueller2024continuousdiffusionmixedtypetabular" class="csl-entry">

Mueller, Markus, Kathrin Gruber, and Dennis Fok. 2024. “Continuous Diffusion for Mixed-Type Tabular Data.” <https://arxiv.org/abs/2312.10431>.

</div>

<div id="ref-tablegan" class="csl-entry">

Park, Noseong, Mahmoud Mohammadi, Kshitij Gorde, Sushil Jajodia, Hongkyu Park, and Youngmin Kim. 2018. “Data Synthesis Based on Generative Adversarial Networks.” *Proceedings of the VLDB Endowment* 11 (10).

</div>

<div id="ref-ldm" class="csl-entry">

Rombach, Robin, Andreas Blattmann, Dominik Lorenz, Patrick Esser, and Björn Ommer. 2022. “High-Resolution Image Synthesis with Latent Diffusion Models.” In *Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition*, 10684–95.

</div>

<div id="ref-mdlm" class="csl-entry">

Sahoo, Subham Sekhar, Marianne Arriola, Yair Schiff, Aaron Gokaslan, Edgar Marroquin, Justin T Chiu, Alexander Rush, and Volodymyr Kuleshov. 2024. “Simple and Effective Masked Diffusion Language Models.” *arXiv Preprint arXiv:2406.07524*.

</div>

<div id="ref-shijiaxin" class="csl-entry">

Shi, Jiaxin, Kehang Han, Zhe Wang, Arnaud Doucet, and Michalis K Titsias. 2024. “Simplified and Generalized Masked Diffusion for Discrete Data.” *arXiv Preprint arXiv:2406.04329*.

</div>

<div id="ref-sohl-dickstein15" class="csl-entry">

Sohl-Dickstein, Jascha, Eric Weiss, Niru Maheswaranathan, and Surya Ganguli. 2015. “Deep Unsupervised Learning Using Nonequilibrium Thermodynamics.” In *International Conference on Machine Learning*, 2256–65. PMLR.

</div>

<div id="ref-song2019generative" class="csl-entry">

Song, Yang, and Stefano Ermon. 2019. “Generative Modeling by Estimating Gradients of the Data Distribution.” *Advances in Neural Information Processing Systems* 32.

</div>

<div id="ref-vp" class="csl-entry">

Song, Yang, Jascha Sohl-Dickstein, Diederik P Kingma, Abhishek Kumar, Stefano Ermon, and Ben Poole. 2021. “Score-Based Generative Modeling Through Stochastic Differential Equations.” In *The Ninth International Conference on Learning Representations*.

</div>

<div id="ref-vignac2023digress" class="csl-entry">

Vignac, Clement, Igor Krawczuk, Antoine Siraudin, Bohan Wang, Volkan Cevher, and Pascal Frossard. 2023. “DiGress: Discrete Denoising Diffusion for Graph Generation.” In *The Eleventh International Conference on Learning Representations*.

</div>

<div id="ref-ctgan" class="csl-entry">

Xu, Lei, Maria Skoularidou, Alfredo Cuesta-Infante, and Kalyan Veeramachaneni. 2019. “Modeling Tabular Data Using Conditional GAN.” In *Proceedings of the 33rd International Conference on Neural Information Processing Systems*, 7335–45.

</div>

<div id="ref-xu2023restart" class="csl-entry">

Xu, Yilun, Mingyang Deng, Xiang Cheng, Yonglong Tian, Ziming Liu, and Tommi Jaakkola. 2023. “Restart Sampling for Improving Generative Processes.” *Advances in Neural Information Processing Systems* 36: 76806–38.

</div>

<div id="ref-you2020handling" class="csl-entry">

You, Jiaxuan, Xiaobai Ma, Yi Ding, Mykel J Kochenderfer, and Jure Leskovec. 2020. “Handling Missing Data with Graph Representation Learning.” *Advances in Neural Information Processing Systems* 33: 19075–87.

</div>

<div id="ref-zhang2024mixedtype" class="csl-entry">

Zhang, Hengrui, Jiani Zhang, Zhengyuan Shen, Balasubramaniam Srinivasan, Xiao Qin, Christos Faloutsos, Huzefa Rangwala, and George Karypis. 2024. “Mixed-Type Tabular Data Synthesis with Score-Based Diffusion in Latent Space.” In *The Twelfth International Conference on Learning Representations*.

</div>

<div id="ref-TabCSDI" class="csl-entry">

Zheng, Shuhan, and Nontawat Charoenphakdee. 2022. “Diffusion Models for Missing Value Imputation in Tabular Data.” *arXiv Preprint arXiv:2210.17128*.

</div>

</div>

[^1]: <https://archive.ics.uci.edu/datasets>

[^2]: <https://docs.sdv.dev/sdmetrics>

[^3]: <https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.QuantileTransformer.html>
