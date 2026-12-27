오픈 웨이트 모델, 어디서부터 시작할까? 하니스와 추론 API와 모델을 따로 고르는 입문 안내 (Alex Balashov)
태그: 오픈 웨이트, open weight, 오픈 모델, open models, Getting started with open models, Alex Balashov, 에이전트 하니스, agent harness, 추론 API, OpenRouter, 오픈라우터, LM Studio, 로컬 LLM, local LLM, OpenCode, Goose, Kimi K3, GLM, DeepSeek, Qwen, 캐시 적중, 토큰 비용, 양자화, HuggingFace, Claude Code, Codex, 코딩 에이전트, AI 코딩, GPU 대여, 데이터 프라이버시, 도구 권한, MCP, llama.cpp, vLLM, 오픈소스 AI, 중국 AI 모델, 벤치마크, 구독 요금, API 요금, AI 에이전트, MLX, Runpod, Zed, 오픈 모델 입문, Kimi, ZDR, 추론 서버, 프롬프트 캐싱, safetensors, GGUF, Moonshot AI, Pi, 에이전트, LLM, AI, 듣는편람

Claude Code나 Codex 말고 다른 모델을 써 보고 싶은데 무엇부터 바꿔야 할지 막막하신가요? 오픈 웨이트 모델은 내려받기만 하면 내 컴퓨터에서 쓸 수 있을까요?
Alex Balashov가 2026년 12월에 쓴 입문 안내 "Getting started with open models"를 15장면으로 풀어 읽습니다. 코딩 도구를 하니스, 추론 API, 모델 세 겹으로 풀고, 겹마다 무엇을 보고 고르는지, 그리고 이 글을 어디까지 믿을지를 함께 다룹니다.

글쓴이의 요지는 이렇습니다. Claude Code나 Codex는 하니스일 뿐이고 Opus나 Fable은 모델일 뿐입니다. 그 사이에 추론 API 서버가 있습니다. 세 겹은 따로 갈아 끼울 수 있고, 코드에서는 주소와 모델 이름 두 줄만 바뀝니다.

길은 두 갈래입니다. 큰 모델은 남의 장비에서 씁니다. OpenRouter 계정을 만들고 10-20달러를 넣고 하니스를 깔면 됩니다. 작은 모델은 내 장비에서 씁니다. LM Studio로 시작하고, 복잡함이 어느 선 아래인 일에 씁니다.

겹별로 따질 것도 정리합니다. 돈은 모델과 하니스에서 나갑니다. 캐시 적중과 하니스의 토큰 효율에 따라 값이 크게 갈린다고 합니다. 데이터는 추론 API에서 샙니다. 사고를 내는 것은 모델이 아니고 도구를 쥔 하니스이니, 쓰기 전에 도구 권한의 기본값을 확인하라고 합니다.

걸러 들을 곳도 있습니다. 이 글은 한 사람의 경험에서 나온 의견이고 측정값이 없습니다. Flash 모델이 큰 모델의 90%쯤이라는 말은 글쓴이 스스로 지어낸 숫자라고 밝혔고, 모델 이름과 버전은 금방 낡습니다. 원문에 나오는 업계 소식과 모델 값은 확인하지 않아 영상에서 옮기지 않았습니다.

이런 분께 맞습니다
- Claude Code나 Codex만 써 봤고 오픈 웨이트 모델을 처음 써 보려는 개발자
- API 요금이 왜 하니스와 캐시에 따라 달라지는지 궁금한 분
- 회사 데이터를 남의 API에 보내도 되는지 따져 봐야 하는 분

{챕터}

원문(영어): https://gist.github.com/abalashov/8d0dcc9f036381b235c0e229541b78c0
한국어 번역·정리 노트: https://yoon-gu.github.io/compendium/notes/getting-started-open-models/
함께 보기, 토큰값을 내린 것은 에이전트의 캐시였다는 OpenRouter 통계: https://youtu.be/bLrnN34Gfao

화면의 그림과 애니메이션은 새로 그렸습니다. 4장의 코드는 원문에 없고 이해를 도우려고 덧붙였습니다. 값 막대와 벤치마크 막대는 모양만 그린 것이고 화면에 따로 적었습니다.

AI 사용 안내: 원문 정리와 대본 작성에 AI(Claude)를 썼고, 나레이션은 AI 음성(Typecast)입니다.

듣는편람은 읽을 만한 글을 골라 한국어로 풀어 읽어 주는 채널입니다. 구독하시면 매주 한 편씩 받아 보실 수 있어요.

#오픈웨이트 #로컬LLM #코딩에이전트
