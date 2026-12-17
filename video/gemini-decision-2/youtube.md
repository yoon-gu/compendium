Google이 글을 쓰지 않는 Gemini를 냈다, 묻는 말에 확률로만 답하는 결정 모델 Gemini Decision 2
태그: Gemini Decision 2, 제미나이 디시전, Gemini, 제미나이, Google DeepMind, 구글 딥마인드, 결정 모델, decision model, Decisions API, 분류 모델, LLM 분류, 확률 보정, calibration, confidence, threshold, 라우팅, routing, 도구 선택, tool calling, 재정렬, reranking, RAG, 멀티모달, multimodal, 컴플라이언스, 콘텐츠 검수, LLM 비용, 출력 토큰, Artificial Analysis, Decision Index, 벤치마크, When2Call, MMMU-Pro, TypeSafe Jev, Liquid, Perplexity Decider, AI 에이전트, 에이전트 가드레일, System 1, 구조화 출력, JSON 모드, AI Studio, Felix Yu, Sarah McCarthy, AI 뉴스, 듣는편람

LLM에게 "이 문의는 환불 요청인가?"를 물으면 글이 돌아옵니다. 그런데 그 답을 받아 쓰는 프로그램은 글이 아니라 예인지 아니요인지, 얼마나 확실한지만 알면 됩니다. 글을 한 글자도 쓰지 않고 확률만 돌려주는 모델은 어디에 쓸까요?
Google DeepMind가 2026년 12월 15일에 낸 발표문 "Gemini Decision 2: A frontier decision model"을 14장면으로 풀어 읽습니다. 결정 모델이 무엇인지부터 구글이 낸 성적표를 어떻게 걸러 읽을지까지 다룹니다.

결정 모델은 입력 하나와 질문 목록을 한 번 읽고 질문마다 보기별 확률을 돌려줍니다. 질문은 예/아니요, 객관식, 척도 세 가지입니다. 출력 토큰은 늘 0이라 풀어야 할 글이 없고, 확신 점수에 threshold를 걸어 자동으로 처리할 것과 사람에게 넘길 것을 가릅니다.

구글 발표로는 Artificial Analysis Decision Index 79점으로 앞 세대보다 13점 올랐고, 답은 120-170ms에 옵니다. 값은 입력 100만 토큰에 0.10달러이고 출력은 무료입니다. 글, 이미지, 오디오, 영상, PDF를 한 요청에 섞어 넣을 수 있습니다.

다만 성적표는 구글이 낸 것입니다. 열두 과목 가운데 세 과목은 다른 모델이 앞서고, "공동 1등"이라는 말은 표와 맞지 않으며, 영상 과목은 경쟁 모델이 빈칸입니다. 앞 세대에서 옮길 때 threshold를 다시 잡아야 하는 이유와 "입력을 믿지 말라"는 공식 문서의 경고도 함께 짚습니다.

이런 분께 맞습니다
- 분류, 라우팅, 검수를 LLM에 JSON으로 시키고 다시 해석하는 코드를 유지하는 개발자
- 에이전트가 도구를 부를지, 화면이 떴는지 같은 빠른 판단을 싸게 붙이려는 분
- 결정 모델이라는 말을 처음 듣고, 생성형 모델과 무엇이 다른지 알고 싶은 분

{챕터}

원문(영어): https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/
한국어 번역·정리 노트: https://yoon-gu.github.io/compendium/notes/gemini-decision-2/
함께 보기, 같은 형식의 결정 모델을 직접 학습시키는 이야기: https://youtu.be/pvrkJ7Ak6AU

화면의 그림과 애니메이션은 원문 그림을 쓰지 않고 새로 그렸습니다. 수치는 구글의 발표문과 Decisions API 공식 문서에서 옮겼고, 값 어림셈만 옮긴 이의 계산입니다.

AI 사용 안내: 원문 정리와 대본 작성에 AI(Claude)를 썼고, 나레이션은 AI 음성(Typecast)입니다.

듣는편람은 읽을 만한 글을 골라 한국어로 풀어 읽어 주는 채널입니다. 구독하시면 매주 한 편씩 받아 보실 수 있어요.

#GeminiDecision2 #결정모델 #Gemini
