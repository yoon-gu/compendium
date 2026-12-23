빈칸을 메우지 마라, 불규칙 시계열을 시계열 파운데이션 모델에 넣는 법 (Splunk AI)
태그: 시계열 파운데이션 모델, time series foundation model, TSFM, 불규칙 시계열, irregular time series, 시계열 예측, time series forecasting, 제로샷 예측, zero-shot forecasting, Chronos-2, TimesFM, Toto, CTSM, Time-IMM, EasyTPP, 시간 점 과정, temporal point process, TPP, 이벤트 시퀀스, event sequence, 리샘플링, resampling, 결측 보간, imputation, 전처리, 로그 데이터, 관측 가능성, observability, 의료 시계열, MIMIC, 릿지 회귀, 기준선, baseline, MAE, Splunk AI, Cisco, Chin-Chia Michael Yeh, Liang Gou, arXiv, 논문 리뷰, AI 논문, 듣는편람

혈압은 잴 때만 기록되고 서버 로그는 일이 터질 때만 찍힙니다. 이렇게 간격이 들쭉날쭉한 시계열을 Chronos나 TimesFM 같은 시계열 파운데이션 모델에 넣으려면 어떻게 해야 할까요? 일정한 눈금에 맞춰 빈칸을 메우는 것이 정말 최선일까요?
Splunk AI 연구진의 2026년 12월 논문 "Time Series Foundation Models Can Be Effective Forecasters for Irregular Time Series"(arXiv 2612.29573)를 13장면으로 풀어 읽습니다. 시계열 파운데이션 모델이 무엇인지부터 논문의 숫자를 어떻게 걸러 읽을지까지 다룹니다.

논문의 방법은 간단합니다. 눈금에 맞추지 않고 관측을 차례대로 넣습니다. 한 칸이 관측 하나이고, 값 옆에 직전 관측과의 시간 간격을 붙입니다. 모델 구조는 그대로이고 추가 학습도 없습니다. 모델이 내놓는 다음 칸이 곧 다음 관측이라 값과 함께 언제 올지도 나옵니다.

Time-IMM 벤치마크의 아홉 계열 85개 시계열에서 다섯 모델(Chronos-2, CTSM 1.0, TimesFM 2.5, Toto 1.0, Toto 2.0) 모두 격자 방식보다 값 오차가 낮았습니다. 점 과정 벤치마크 EasyTPP에서는 다음 사건의 시각을 일곱 가운데 네 곳에서 더 잘 맞혔고, 사건의 종류는 여섯 가운데 다섯 곳에서 밀렸습니다.

다만 걸러 읽을 곳이 있습니다. 논문이 이겼다고 한 학습 모델들은 직전 값을 그대로 베끼는 방법보다도 오차가 컸습니다. 값 예측의 이득은 모델이 간격을 알게 돼서가 아니라 지어낸 눈금이 사라져서 생겼습니다. 격차를 통계로 확인한 계열은 아홉 가운데 두 곳뿐입니다.

이런 분께 맞습니다
- 로그, 거래 기록, 진료 기록처럼 관측이 드문드문한 데이터를 예측해야 하는 분
- 시계열 파운데이션 모델을 쓰기 전에 리샘플링과 보간부터 하고 있는 분
- 시계열 파운데이션 모델이라는 말을 처음 듣고, 무엇을 넣고 무엇이 나오는지 알고 싶은 분

{챕터}

원문(영어): https://arxiv.org/abs/2612.29573
한국어 번역·정리 노트: https://yoon-gu.github.io/compendium/notes/tsfm-irregular-time-series/
함께 보기, 사건 단위로 찍히는 시장 데이터를 생성 모델로 다루는 이야기: https://youtu.be/SPLx5_vGdl8

화면의 그림과 애니메이션은 논문 그림을 쓰지 않고 새로 그렸습니다. 수치는 논문 본문과 부록 표에서 옮겼고, 혈압 값과 예측 예시는 설명하려고 지어낸 것입니다.

AI 사용 안내: 원문 정리와 대본 작성에 AI(Claude)를 썼고, 나레이션은 AI 음성(Typecast)입니다.

듣는편람은 읽을 만한 글을 골라 한국어로 풀어 읽어 주는 채널입니다. 구독하시면 매주 한 편씩 받아 보실 수 있어요.

#시계열파운데이션모델 #불규칙시계열 #TimesFM
