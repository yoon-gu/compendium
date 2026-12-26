// "오픈 웨이트 모델, 어디서부터 시작하나" 회차 — 그림 화면 열네 편. 캔버스 888x720, 세로 슬라이드 본문 폭에 1:1 로 박힌다.
// 소품은 CellGemma 회차(At·Num·Code·useMarks)와 불규칙 시계열 회차(Head·Sm·Hi·Item·Chip…) 것을 그대로 쓴다.
// 색 약속: 하니스 = 잉크(숲 초록), 추론 API = 호박색, 모델 = 회백색, 위험·경고 = 붉은색.
// 원문(Alex Balashov, GitHub Gist, 2026-12)에는 측정값이 없다. 막대가 나오는 그림(cost, bench)은 모양만 그린 것이고 화면에 그렇게 적는다.
// swap 의 코드는 원문에 없고 이해를 도우려고 덧붙인 것이다(주소는 두 서비스의 기본값).
// 나타나는 순서는 나레이션이 부르는 순서다(figures/timing.py 의 RULES 와 짝).
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { Episode } from "../lib/episode";
import { At, MONO, Num, SERIF, useMarks } from "../cellgemma/parts";
import { Chip, Head, Hi, Item, Rule, Sm } from "../tsirr";

const INK = C.ink;
const API = C.warn;
const W = 888;

type Kind = "harness" | "api" | "model";
const COL: Record<Kind, string> = { harness: INK, api: API, model: C.sub };
const BG: Record<Kind, string> = { harness: C.inkT, api: C.warnT, model: C.soft };

/** 겹 하나. 왼쪽 굵은 괘선 + 평면 바탕, 이름은 굵게, 설명은 옆에. */
const Band: React.FC<{ y: number; a: number; kind: Kind; name: string; note?: React.ReactNode; h?: number; x?: number; w?: number; size?: number }> = ({ y, a, kind, name, note, h = 76, x = 0, w = W, size = 31 }) => (
  <>
    <At x={x} y={y} w={w} h={h} a={a} style={{ boxSizing: "border-box", borderLeft: `8px solid ${COL[kind]}`, background: BG[kind] }} />
    <At x={x + 28} y={y + (h - 44) / 2} w={w - 40} a={a} style={{ fontSize: size, fontWeight: 800, lineHeight: "44px", color: COL[kind] === C.sub ? C.txt : COL[kind], whiteSpace: "nowrap" }}>{name}</At>
    {note && <At x={x + 300} y={y + (h - 40) / 2 + 1} w={w - 316} a={a} style={{ fontSize: 26, lineHeight: "40px", color: C.sub, whiteSpace: "nowrap" }}>{note}</At>}
  </>
);

// ── 2장 ────────────────────────────────────────────────────────────────────
const Layers: React.FC<Timing> = ({ marks }) => {
  const [one, h, m, api, cc, opus, swap, alt, two] = useMarks(marks, 9);
  return (
    <Stage>
      <Head>하나로 보이던 물건을 풀면</Head>
      <At x={0} y={60} w={W} h={70} a={one} style={{ boxSizing: "border-box", border: `2px solid ${C.line}`, background: C.soft, fontSize: 28, lineHeight: "66px", textAlign: "center", color: C.sub }}>설치하고, 구독료를 내고, 쓰는 물건 하나</At>
      <At x={0} y={136} w={W} a={one} style={{ fontSize: 28, lineHeight: "36px", textAlign: "center", color: C.gray }}>↓</At>
      <Band y={184} a={h} kind="harness" name="하니스" note={cc > 0.5 ? "Claude Code, Codex는 하니스일 뿐" : undefined} />
      <Band y={268} a={api} kind="api" name="추론 API 서버" />
      <Band y={352} a={m} kind="model" name="모델" note={opus > 0.5 ? "Opus, Fable은 모델일 뿐" : undefined} />
      {[184, 268, 352].map((y) => <At key={y} x={W - 70} y={y + 16} w={54} a={swap} style={{ fontSize: 34, lineHeight: "44px", textAlign: "center", color: C.txt }}>⇄</At>)}
      <Sm y={446} a={swap} size={27} color={C.txt}>세 겹은 따로따로 갈아 끼울 수 있는 부품</Sm>
      <Sm y={488} a={alt} size={25}>겹마다 쓸 만한 오픈소스 대안이 있다 (글쓴이)</Sm>
      <Rule y={546} a={two} />
      <Sm y={560} a={two} size={26}>처음에 정할 두 가지</Sm>
      <Chip x={0} y={608} w={436} h={60} a={two} tone="ink" size={28}>어떤 하니스를 쓸지</Chip>
      <Chip x={452} y={608} w={436} h={60} a={two} size={28}>어떤 모델을 쓸지</Chip>
    </Stage>
  );
};

// ── 3장 ────────────────────────────────────────────────────────────────────
const Jobs: React.FC<Timing> = ({ marks }) => {
  const [h, loop, tools, ctx, m, text, api, relay, log] = useMarks(marks, 9);
  const row = (i: number, y: number, a: number, t: string, d: string) => (
    <>
      <At x={28} y={y} w={40} a={a} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 36, lineHeight: "44px", color: INK }}>{i}</At>
      <Sm x={76} y={y + 3} w={250} a={a} size={27} color={C.txt}>{t}</Sm>
      <Sm x={330} y={y + 4} w={558} a={a} size={24}>{d}</Sm>
    </>
  );
  return (
    <Stage>
      <Head>세 낱말을 하나씩</Head>
      <Band y={58} a={h} kind="harness" name="하니스" note="모델을 둘러싼 프로그램" h={62} />
      {row(1, 130, loop, "루프를 돌린다", "묻고, 답을 받고, 다시 묻는 반복")}
      {row(2, 178, tools, "도구를 열어 준다", "파일을 읽고 명령을 실행하게 한다")}
      {row(3, 226, ctx, "맥락을 관리한다", "무엇을 보여 줄지, 어떻게 줄일지")}
      <Band y={296} a={m} kind="model" name="모델" note="가중치 = 학습으로 얻은 숫자 묶음" h={62} />
      <Chip x={28} y={372} w={130} h={50} a={text} size={25}>글</Chip>
      <At x={166} y={372} w={50} a={text} style={{ fontSize: 28, lineHeight: "50px", textAlign: "center", color: C.gray }}>→</At>
      <Chip x={224} y={372} w={170} h={50} a={text} size={25} tone="off">모델</Chip>
      <At x={402} y={372} w={50} a={text} style={{ fontSize: 28, lineHeight: "50px", textAlign: "center", color: C.gray }}>→</At>
      <Chip x={460} y={372} w={130} h={50} a={text} size={25}>글</Chip>
      <Sm x={612} y={378} w={276} a={text} size={24}>그게 전부다</Sm>
      <Band y={452} a={api} kind="api" name="추론 API 서버" note="하니스와 모델 사이" h={62} />
      <Sm x={28} y={528} w={860} a={relay} size={26} color={C.txt}>하니스가 보낸 요청을 모델에 넣고 답을 돌려준다</Sm>
      <Hi y={588} a={log} size={26} tone="oth">기록과 감시도 이 겹에서 이뤄진다 (글쓴이의 견해)</Hi>
    </Stage>
  );
};

// ── 4장 ────────────────────────────────────────────────────────────────────
const Ln: React.FC<{ y: number; a: number; hot?: number; children: React.ReactNode }> = ({ y, a, hot = 0, children }) => (
  <>
    <At x={0} y={y} w={W} h={40} a={a * hot} style={{ background: C.warnT, boxSizing: "border-box", borderLeft: `8px solid ${API}` }} />
    <At x={24} y={y} w={W - 30} a={a} style={{ fontFamily: MONO, fontSize: 24, lineHeight: "40px", whiteSpace: "pre", color: hot > 0.5 ? C.txt : C.sub }}>{children}</At>
  </>
);

const Swap: React.FC<Timing> = ({ marks }) => {
  const [q, compat, two, mine, up, orAddr, down, local, same, cfg] = useMarks(marks, 10);
  return (
    <Stage>
      <Head>갈아 끼운다는 것의 실제 모양</Head>
      <Sm y={54} a={compat} size={26} color={C.txt}>추론 서버는 모두 같은 모양의 창구를 낸다 · OpenAI 호환 API</Sm>
      <Sm y={94} a={mine} size={23} color={API}>이해를 도우려고 덧붙인 코드 · 원문에는 없다</Sm>
      <Sm y={140} a={Math.max(q, up)} size={24}>큰 모델 · 남의 장비</Sm>
      <At x={0} y={178} w={W} h={176} a={Math.max(q, up)} style={{ background: C.code }} />
      <Ln y={184} a={Math.max(q, up)}>client = OpenAI(</Ln>
      <Ln y={224} a={Math.max(q, up)} hot={Math.max(two, orAddr)}>{'  base_url="https://openrouter.ai/api/v1",'}</Ln>
      <Ln y={264} a={Math.max(q, up)}>{'  api_key="<키>")'}</Ln>
      <Ln y={304} a={Math.max(q, up)} hot={two}>{'create(model="moonshotai/kimi-k3", …)'}</Ln>
      <Sm y={372} a={down} size={24}>작은 모델 · 내 컴퓨터</Sm>
      <At x={0} y={410} w={W} h={176} a={down} style={{ background: C.code }} />
      <Ln y={416} a={down}>client = OpenAI(</Ln>
      <Ln y={456} a={down} hot={local}>{'  base_url="http://localhost:1234/v1",'}</Ln>
      <Ln y={496} a={down}>{'  api_key="lm-studio")'}</Ln>
      <Ln y={536} a={down} hot={local}>{'create(model="qwen4-35b-a3b", …)'}</Ln>
      <Sm y={602} a={same} size={26} color={C.txt}>바뀐 것은 주소와 모델 이름 두 줄 · 나머지는 같다</Sm>
      <Sm y={646} a={cfg} size={25}>하니스도 설정에 주소와 키를 넣으면 모델이 바뀐다</Sm>
    </Stage>
  );
};

// ── 5장 ────────────────────────────────────────────────────────────────────
const Weights: React.FC<Timing> = ({ marks }) => {
  const [open, dl, not, cost, person, fork, big, bigpay, bigjob, small, smallmem, smalljob] = useMarks(marks, 12);
  const cell = (x: number, y: number, a: number, t: string, strong = false) => (
    <At x={x} y={y} w={340} a={a} style={{ fontSize: 26, lineHeight: "44px", color: strong ? C.txt : C.sub, fontWeight: strong ? 800 : 400, whiteSpace: "nowrap" }}>{t}</At>
  );
  const lab = (y: number, a: number, t: string) => <Sm x={0} y={y + 3} w={170} a={a} size={23}>{t}</Sm>;
  return (
    <Stage>
      <Head>오픈 웨이트(open-weight)의 뜻</Head>
      <Chip x={0} y={60} w={300} h={58} a={open} size={27} tone="ink">가중치를 공개했다</Chip>
      <At x={308} y={60} w={44} a={dl} style={{ fontSize: 28, lineHeight: "58px", textAlign: "center", color: C.gray }}>=</At>
      <Chip x={360} y={60} w={528} h={58} a={dl} size={27}>누구나 내려받을 수 있다</Chip>
      <At x={308} y={126} w={44} a={not} style={{ fontSize: 28, lineHeight: "58px", textAlign: "center", color: C.bad }}>≠</At>
      <Chip x={360} y={126} w={528} h={58} a={not} size={27} tone="bad">내 컴퓨터에서 실행할 수 있다</Chip>
      <Sm y={206} a={cost} size={25}>최고급 오픈 모델을 서비스할 장비 (글쓴이의 어림)</Sm>
      <At x={0} y={244} w={W} a={cost} style={{ lineHeight: "64px", whiteSpace: "nowrap" }}><Num size={44}>수십만 달러 후반 - 수백만 달러</Num></At>
      <Sm y={312} a={person} size={24} color={C.bad}>개인이 살 물건이 아니다</Sm>
      <Rule y={364} a={fork} />
      <Sm y={374} a={fork} size={25}>그래서 길이 두 갈래</Sm>
      <At x={190} y={420} w={330} h={52} a={big} style={{ boxSizing: "border-box", borderBottom: `4px solid ${API}`, fontSize: 28, fontWeight: 800, lineHeight: "48px", color: API }}>큰 모델</At>
      <At x={550} y={420} w={338} h={52} a={small} style={{ boxSizing: "border-box", borderBottom: `4px solid ${INK}`, fontSize: 28, fontWeight: 800, lineHeight: "48px", color: INK }}>작은 모델</At>
      {lab(482, Math.max(big, small), "실행하는 곳")}{cell(190, 482, big, "남의 장비", true)}{cell(550, 482, small, "내 장비", true)}
      {lab(530, Math.max(bigpay, smallmem), "드는 것")}{cell(190, 530, bigpay, "토큰 값")}{cell(550, 530, smallmem, "메모리 큰 컴퓨터")}
      {lab(578, Math.max(bigpay, smallmem), "데이터")}{cell(190, 578, bigpay, "밖으로 나간다")}{cell(550, 578, smallmem, "나가지 않는다")}
      {lab(626, Math.max(bigjob, smalljob), "쓰는 일")}{cell(190, 626, bigjob, "길고 복잡한 일")}{cell(550, 626, smalljob, "짧고 범위가 좁은 일")}
    </Stage>
  );
};

// ── 6장 ────────────────────────────────────────────────────────────────────
const Start: React.FC<Timing> = ({ marks }) => {
  const [four, s1, broker, s2, s3, s4, oc, why, goose, lean] = useMarks(marks, 10);
  const sub = (y: number, a: number, t: string, color: string = C.gray) => <Sm x={66} y={y} w={822} a={a} size={24} color={color}>{t}</Sm>;
  return (
    <Stage>
      <Head>남의 장비로 큰 모델 쓰기</Head>
      <Sm y={52} a={four} size={25}>글쓴이가 권하는 시작</Sm>
      <Item y={92} a={s1} i={1} size={29}>OpenRouter 계정을 만든다</Item>
      {sub(146, broker, "여러 추론 업체를 한 창구로 묶는 중개 서비스 · 잔액 하나로 모델 수백 개")}
      <Rule y={194} a={s2} />
      <Item y={200} a={s2} i={2} size={29}>추론 업체를 고르는 설정을 본다</Item>
      {sub(254, s2, "글쓴이는 미국 업체만 · 꼭 그럴 필요는 없다고 덧붙였다")}
      <Rule y={302} a={s3} />
      <Item y={308} a={s3} i={3} size={29}>10-20달러를 넣는다</Item>
      {sub(362, s3, "실험에는 그 이상 필요 없다")}
      <Rule y={410} a={s4} />
      <Item y={416} a={s4} i={4} size={29}>하니스를 깐다{oc > 0.5 ? " · OpenCode로 시작" : ""}</Item>
      {sub(470, why, "가장 좋아서가 아니라 Claude Code 화면에서 옮겨 가기 쉬워서", C.txt)}
      <Rule y={528} a={goose} />
      <Chip x={0} y={548} w={300} h={56} a={goose} size={26}>코딩이 아닌 일</Chip>
      <At x={308} y={548} w={50} a={goose} style={{ fontSize: 28, lineHeight: "56px", textAlign: "center", color: C.gray }}>→</At>
      <Chip x={366} y={548} w={220} h={56} a={goose} size={26} tone="ink">Goose</Chip>
      <Sm y={622} a={lean} size={24}>코딩 하니스의 지침은 코드 쓰는 쪽으로 기울어 있다 (글쓴이의 경험)</Sm>
    </Stage>
  );
};

// ── 7장 ────────────────────────────────────────────────────────────────────
const Models: React.FC<Timing> = ({ marks }) => {
  const [stale, date, kimi, opus, glm, n1, flash, cheap, p90, made, save] = useMarks(marks, 11);
  return (
    <Stage>
      <Head>글쓴이가 든 모델</Head>
      <Hi y={56} a={stale} size={26} tone="oth">이 대목이 가장 빨리 낡는다{date > 0.5 ? " · 2026년 12월 기준" : ""}</Hi>
      <Sm x={0} y={160} w={200} a={kimi} size={24}>최고 수준</Sm>
      <At x={200} y={150} w={688} a={kimi} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 42, lineHeight: "56px" }}>Kimi K3</At>
      <Sm x={420} y={162} w={468} a={opus} size={25} color={INK}>"이쪽 세계의 Opus"</Sm>
      <Rule y={220} a={glm} />
      <Sm x={0} y={236} w={200} a={glm} size={24}>같은 급</Sm>
      <Sm x={200} y={234} w={688} a={glm} size={29} color={C.txt}>GLM 5.3, DeepSeek V4 Pro</Sm>
      <Sm x={200} y={282} w={688} a={n1} size={24} color={API}>Kimi가 조금 앞선다는 느낌 · 표본은 글쓴이 한 사람</Sm>
      <Rule y={338} a={flash} />
      <Sm x={0} y={354} w={200} a={flash} size={24}>날마다 쓰는 일</Sm>
      <Sm x={200} y={352} w={688} a={flash} size={29} color={C.txt}>Flash 모델</Sm>
      <Sm x={200} y={398} w={688} a={cheap} size={24}>최고급 모델을 줄여 만든 저렴한 판</Sm>
      <At x={200} y={444} w={300} a={p90} style={{ lineHeight: "76px", whiteSpace: "nowrap", opacity: p90 * (made > 0.5 ? 0.45 : 1) }}>
        <Num size={58}>90%</Num><span style={{ fontSize: 25, color: C.gray }}> 쯤</span>
      </At>
      <Sm x={430} y={462} w={458} a={made} size={25} color={C.bad}>근거 없이 지어낸 숫자라고 스스로 밝혔다</Sm>
      <Hi y={566} a={save} size={27}>큰 모델은 정말 머리가 필요할 때를 위해 아껴 둔다</Hi>
    </Stage>
  );
};

// ── 8장 ────────────────────────────────────────────────────────────────────
const Cost: React.FC<Timing> = ({ marks }) => {
  const [pay, right, depends, three, cache, prefix, hit, flash, eff, differ, learn, flat] = useMarks(marks, 12);
  return (
    <Stage>
      <Head>값은 무엇이 정하나 · 막대는 모양만 그린 것</Head>
      <Sm y={54} a={pay} size={26} color={C.txt}>쓴 만큼 내는 요금은 정액 구독보다 비싸다{right > 0.5 ? " · 글쓴이도 인정" : ""}</Sm>
      <Sm x={0} y={104} w={250} a={depends} size={26} color={API}>얼마나? 고르기 나름</Sm>
      {["모델", "하는 일", "하니스"].map((t, i) => <Chip key={t} x={270 + i * 208} y={98} w={196} h={50} a={three} size={25}>{t}</Chip>)}
      <Rule y={170} a={cache} />
      <Sm y={180} a={cache} size={25} color={INK}>근거 하나 · 캐시</Sm>
      <At x={0} y={224} w={590} h={52} a={prefix} style={{ boxSizing: "border-box", background: hit > 0.5 ? C.inkT : C.soft, border: `${hit > 0.5 ? 3 : 2}px solid ${hit > 0.5 ? INK : C.line}`, fontSize: 24, lineHeight: `${hit > 0.5 ? 46 : 48}px`, textAlign: "center", color: hit > 0.5 ? INK : C.sub }}>되풀이되는 앞부분 · 도구 목록과 지침</At>
      <At x={596} y={224} w={292} h={52} a={prefix} style={{ boxSizing: "border-box", background: C.soft, border: `2px solid ${C.line}`, fontSize: 24, lineHeight: "48px", textAlign: "center", color: C.sub }}>새 내용</At>
      <Sm y={286} a={hit} size={24} color={C.txt}>앞부분은 값을 깎아 준다 = 캐시 적중</Sm>
      <Sm y={286} a={flash} size={24} align="right">Flash 모델 몇 가지는 할인이 아주 후하다</Sm>
      <Rule y={340} a={eff} />
      <Sm y={350} a={eff} size={25} color={INK}>근거 둘 · 하니스의 토큰 효율</Sm>
      <Sm x={0} y={396} w={150} a={differ} size={24}>하니스 A</Sm>
      <At x={150} y={400} w={300 * differ} h={30} a={differ} style={{ background: INK }} />
      <Sm x={0} y={438} w={150} a={differ} size={24}>하니스 B</Sm>
      <At x={150} y={442} w={620 * differ} h={30} a={differ} style={{ background: API }} />
      <Sm y={482} a={differ} size={23}>같은 일을 시켜도 쓰는 토큰이 꽤 다르다 · 얼마나 다른지 원문에 숫자는 없다</Sm>
      <Hi y={540} a={learn} size={27}>쓴 만큼 내 보면 아껴 쓰는 법을 배운다</Hi>
      <Sm y={640} a={flat} size={24} color={API}>정액 구독은 언젠가 사라지거나 크게 오른다 (글쓴이의 전망)</Sm>
    </Stage>
  );
};

// ── 9장 ────────────────────────────────────────────────────────────────────
const Bench: React.FC<Timing> = ({ marks }) => {
  const [trust, big, gap, q, stop, tryIt] = useMarks(marks, 6);
  return (
    <Stage>
      <Head>벤치마크를 읽는 법 · 막대는 모양만 그린 것</Head>
      <Sm y={56} a={trust} size={27} color={C.txt}>글쓴이는 벤치마크를 크게 믿지 않는다</Sm>
      <Sm y={98} a={big} size={25}>멀리서 본 큰 그림 정도로만 쓴다</Sm>
      <Sm x={0} y={170} w={230} a={gap} size={25}>미국 최고급 모델</Sm>
      <At x={240} y={170} w={648 * gap} h={40} a={gap} style={{ background: C.gray }} />
      <Sm x={0} y={226} w={230} a={gap} size={25}>중국 최고급 모델</Sm>
      <At x={240} y={226} w={629 * gap} h={40} a={gap} style={{ background: INK }} />
      <At x={240 + 629} y={226} w={19} h={40} a={gap} style={{ boxSizing: "border-box", border: `2px dashed ${API}` }} />
      <Sm y={278} a={gap} size={24} align="right" color={API}>점수가 조금 낮다</Sm>
      <Rule y={336} a={q} />
      <At x={0} y={356} w={W} a={q} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 40, lineHeight: 1.4, color: C.txt }}>3%쯤 못한 모델을 써서<br />손해 볼 일을 지금 하고 있는가</At>
      <Sm y={500} a={stop} size={26} color={API}>뚜렷한 답이 없으면 벤치마크는 그만 읽는다</Sm>
      <Hi y={566} a={tryIt} size={27}>같은 일을 시켜 보고 나온 결과를 직접 견준다</Hi>
    </Stage>
  );
};

// ── 10장 ───────────────────────────────────────────────────────────────────
const Local: React.FC<Timing> = ({ marks }) => {
  const [low, below, long, line, e1, e2, e3, enough, harness, pair, lms, compat, mac, quant] = useMarks(marks, 14);
  return (
    <Stage>
      <Head>내 장비로 작은 모델</Head>
      <Sm y={52} a={low} size={26} color={API}>기대부터 낮춘다</Sm>
      <Sm x={230} y={52} w={658} a={below} size={25} color={C.txt}>큰 모델에 한참 못 미친다{long > 0.5 ? " · 긴 작업에서 특히" : ""}</Sm>
      <Rule y={104} a={line} />
      <Sm y={112} a={line} size={25}>쓰는 곳 · 복잡함이 어느 선 아래인 일</Sm>
      {[["테이블 14개를 잇는 SQL 쓰기", e1], ["명령어 하나 물어보기", e2], ["커밋 여러 개를 요약 하나로 묶기", e3]].map(([t, a], i) => (
        <React.Fragment key={i}>
          <At x={0} y={158 + i * 44} w={8} h={36} a={a as number} style={{ background: INK }} />
          <Sm x={24} y={157 + i * 44} w={864} a={a as number} size={26} color={C.txt}>{t}</Sm>
        </React.Fragment>
      ))}
      <Sm y={292} a={enough} size={24}>이런 일은 오래전부터 로컬 모델로 충분했다 (글쓴이)</Sm>
      <Rule y={342} a={harness} />
      <Sm y={350} a={harness} size={26} color={INK}>작은 모델일수록 하니스가 더 중요하다</Sm>
      <Chip x={0} y={398} w={400} h={52} a={pair} tone="ink" size={24}>좋은 하니스 + 평범한 모델</Chip>
      <At x={404} y={398} w={80} a={pair} style={{ fontSize: 30, lineHeight: "52px", textAlign: "center", color: C.txt }}>&gt;</At>
      <Chip x={488} y={398} w={400} h={52} a={pair} tone="off" size={24}>나쁜 하니스 + 좋은 모델</Chip>
      <Rule y={476} a={lms} />
      <Sm x={0} y={488} w={300} a={lms} size={27} color={C.txt}>시작은 LM Studio</Sm>
      <Sm x={300} y={490} w={588} a={lms} size={24}>모델을 내려받아 실행해 주는 프로그램</Sm>
      <Sm y={532} a={compat} size={24}>호환 창구가 들어 있어 하니스를 그대로 연결한다</Sm>
      <Sm y={578} a={mac} size={25} color={C.txt}>메모리 64-128GB 맥 → <span style={{ fontFamily: MONO, fontSize: 24 }}>Qwen4-35B-A3B</span></Sm>
      <Sm y={624} a={quant} size={24}>모자라면 양자화한 판 · 가중치의 정밀도를 낮춰 작게 만든 것</Sm>
    </Stage>
  );
};

// ── 11장 ───────────────────────────────────────────────────────────────────
const Rent: React.FC<Timing> = ({ marks }) => {
  const [rent, when, batch, pricey, easy, home, r1, r2, r3, pick] = useMarks(marks, 10);
  const way = (i: number, y: number, a: number, t: string, d: string, on = false) => (
    <>
      <At x={0} y={y} w={W} h={2} a={a} style={{ background: C.line }} />
      {on && <At x={0} y={y + 2} w={W} h={62} a={a} style={{ background: C.inkT }} />}
      <At x={12} y={y + 8} w={40} a={a} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 38, lineHeight: "48px", color: INK }}>{i}</At>
      <Sm x={64} y={y + 13} w={480} a={a} size={26} color={C.txt}>{t}</Sm>
      <Sm x={560} y={y + 14} w={328} a={a} size={23} align="right" color={on ? INK : C.gray}>{d}</Sm>
    </>
  );
  return (
    <Stage>
      <Head>내 장비도 남의 서비스도 아닌 길</Head>
      <Hi y={56} a={rent} size={28}>GPU를 시간 단위로 빌린다</Hi>
      <Sm y={152} a={when} size={25} color={C.txt}>개인 정보나 규정 때문에 남의 서비스를 못 쓸 때</Sm>
      <Sm y={194} a={batch} size={25} color={C.txt}>한 시간쯤이면 끝나는 일괄 작업</Sm>
      <Chip x={0} y={246} w={300} h={50} a={pricey} tone="oth" size={25}>값은 꽤 비싸다</Chip>
      <Chip x={312} y={246} w={576} h={50} a={easy} size={25}>어렵지는 않다 · 몇 분 만에 띄웠다 (글쓴이)</Chip>
      <Sm y={340} a={home} size={26}>집 컴퓨터를 밖에서 쓰는 세 가지</Sm>
      {way(1, 386, r1, "화면을 공유해 원격 접속", "단순하고 번거롭다")}
      {way(2, 452, r2, "추론 서버만 띄우고 밖에서 부른다", pick > 0.5 ? "글쓴이의 선택 · 가장 유연" : "가장 유연하다", pick > 0.5)}
      {way(3, 518, r3, "하니스를 원격으로 조종", "특정 하니스에 묶인다")}
      <At x={0} y={584} w={W} h={2} a={r3} style={{ background: C.line }} />
    </Stage>
  );
};

// ── 12장 ───────────────────────────────────────────────────────────────────
const Node: React.FC<{ x: number; y: number; w: number; a: number; kind: Kind | "plain"; hot?: boolean; children: React.ReactNode }> = ({ x, y, w, a, kind, hot, children }) => (
  <At x={x} y={y} w={w} h={60} a={a} style={{ boxSizing: "border-box", border: `${hot ? 4 : 2}px solid ${kind === "plain" ? C.line : COL[kind]}`, background: kind === "plain" ? C.soft : BG[kind], fontSize: 25, fontWeight: hot ? 800 : 400, lineHeight: `${hot ? 52 : 56}px`, textAlign: "center", color: kind === "plain" || kind === "model" ? C.txt : COL[kind], whiteSpace: "nowrap" }}>{children}</At>
);
const Arrow: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => <At x={x} y={y} w={40} a={a} style={{ fontSize: 26, lineHeight: "60px", textAlign: "center", color: C.gray }}>→</At>;

const Leak: React.FC<Timing> = ({ marks }) => {
  const [worry, where, see, guard, log, judge, notbad, or, broker, dc, noev, end] = useMarks(marks, 12);
  return (
    <Stage>
      <Head>데이터는 어디서 새는가</Head>
      <Node x={0} y={62} w={220} a={worry} kind="harness">하니스</Node>
      <Arrow x={224} y={62} a={worry} />
      <Node x={268} y={62} w={352} a={worry} kind="api" hot={where > 0.5}>추론 API</Node>
      <Arrow x={624} y={62} a={worry} />
      <Node x={668} y={62} w={220} a={worry} kind="model">모델</Node>
      <Sm x={268} y={130} w={620} a={where} size={24} color={API}>걱정할 자리는 여기 (글쓴이)</Sm>
      {[["들어오는 요청을 본다", see], ["나가는 답에 안전장치를 건다", guard], ["한 일을 기록한다", log]].map(([t, a], i) => (
        <React.Fragment key={i}>
          <At x={268} y={178 + i * 42} w={8} h={34} a={a as number} style={{ background: API }} />
          <Sm x={290} y={176 + i * 42} w={598} a={a as number} size={25} color={C.txt}>{t}</Sm>
        </React.Fragment>
      ))}
      <Sm y={308} a={judge} size={24}>위험해 보이는 요청을 판단하는 것도 이 겹</Sm>
      <Sm y={308} a={notbad} size={24} align="right">검사 자체가 나쁜 것은 아니다</Sm>
      <Rule y={360} a={or} />
      <Sm y={370} a={or} size={25}>OpenRouter는 믿을 만한가</Sm>
      <Node x={0} y={416} w={220} a={or} kind="harness">하니스</Node>
      <Arrow x={224} y={416} a={broker} />
      <Node x={268} y={416} w={270} a={broker} kind="api">OpenRouter · 중개인</Node>
      <Arrow x={542} y={416} a={dc} />
      <Node x={586} y={416} w={302} a={dc} kind="plain">데이터센터 업체</Node>
      <Sm x={268} y={482} w={270} a={broker} size={22} align="center">무관심하지는 않다</Sm>
      <Sm x={586} y={482} w={302} a={dc} size={22} align="center">GPU 시간을 팔고 싶을 뿐</Sm>
      <Sm y={530} a={noev} size={25} color={API}>이 믿음에 증거는 없다고 글쓴이가 스스로 적었다</Sm>
      <Hi y={590} a={end} size={27} tone="bad">정말 민감한 일이면 남의 서비스에 닿게 하지 않는다</Hi>
    </Stage>
  );
};

// ── 13장 ───────────────────────────────────────────────────────────────────
const Tools: React.FC<Timing> = ({ marks }) => {
  const [q, alone, nocode, fmt, exc, run, news, check, goose, oc] = useMarks(marks, 10);
  return (
    <Stage>
      <Head>내려받은 모델이 나쁜 짓을 할 수 있는가</Head>
      <At x={0} y={60} w={430} h={270} a={q} style={{ boxSizing: "border-box", border: `2px solid ${C.line}`, background: C.soft }} />
      <Sm x={20} y={70} w={390} a={q} size={28} color={C.txt}>모델</Sm>
      <Sm x={20} y={116} w={390} a={alone} size={25} color={INK}>혼자서는 못 한다</Sm>
      <Sm x={20} y={158} w={390} a={nocode} size={24}>숫자 덩어리 · 코드를 담지 않는다</Sm>
      <At x={20} y={204} w={390} a={fmt} style={{ fontFamily: MONO, fontSize: 24, lineHeight: "38px" }}>.safetensors</At>
      <Sm x={20} y={242} w={390} a={fmt} size={23}>설계부터 가중치만 담는 형식</Sm>
      <Sm x={20} y={284} w={390} a={exc} size={22} color={API}>드문 예외 · pickle, GGUF 템플릿</Sm>
      <At x={458} y={60} w={430} h={270} a={run} style={{ boxSizing: "border-box", border: `4px solid ${INK}`, background: C.inkT }} />
      <Sm x={478} y={70} w={390} a={run} size={28} color={INK}>하니스</Sm>
      <Sm x={478} y={116} w={390} a={run} size={25} color={C.txt}>실행하는 것은 이쪽</Sm>
      {["파일 읽기와 쓰기", "명령 실행", "네트워크"].map((t, i) => <Chip key={t} x={478} y={166 + i * 52} w={390} h={46} a={run} size={23}>{t}</Chip>)}
      <Sm y={348} a={news} size={24} color={C.txt}>에이전트 사고는 누군가 모델에게 도구를 건네주어서 일어났다 (글쓴이)</Sm>
      <Hi y={408} a={check} size={27}>쓰기 전에 도구 권한의 기본값을 확인한다</Hi>
      <Chip x={0} y={510} w={170} h={52} a={goose} size={25}>Goose</Chip>
      <Sm x={190} y={516} w={698} a={goose} size={25} color={C.txt}>기본 권한이 꽤 넓게 열려 있다</Sm>
      <Chip x={0} y={572} w={170} h={52} a={oc} size={25}>OpenCode</Chip>
      <Sm x={190} y={578} w={698} a={oc} size={25} color={C.txt}>불편할 만큼 느슨하다</Sm>
      <Sm y={644} a={oc} size={22}>글쓴이가 최근에 알고 놀랐다고 적은 것 · 어떤 설정인지는 적지 않았다</Sm>
    </Stage>
  );
};

// ── 14장 ───────────────────────────────────────────────────────────────────
const Caveats: React.FC<Timing> = ({ marks }) => {
  const [four, c1, c1b, c2, c2b, c3, c3b, c4, c4b, extra] = useMarks(marks, 10);
  const sub = (y: number, a: number, t: string, color: string = C.gray) => <Sm x={66} y={y} w={822} a={a} size={24} color={color}>{t}</Sm>;
  return (
    <Stage>
      <Head>걸러 읽을 곳</Head>
      <Sm y={52} a={four} size={25}>쓸모 있는 안내서 · 그래도 가려 읽을 네 가지</Sm>
      <Item y={92} a={c1} i={1} size={29}>측정값이 없다</Item>
      {sub(146, c1b, "값이 얼마나 갈리는지 숫자가 하나도 없다")}
      <Rule y={194} a={c2} />
      <Item y={200} a={c2} i={2} size={29}>모델 이름은 금방 낡는다</Item>
      {sub(254, c2b, "이름은 버리고 고르는 방식만 가져간다", C.txt)}
      <Rule y={302} a={c3} />
      <Item y={308} a={c3} i={3} size={29}>글쓴이의 입장이 뚜렷하다</Item>
      {sub(362, c3b, "추론 API를 설명한 대목에는 추정이 섞여 있다")}
      <Rule y={410} a={c4} />
      <Item y={416} a={c4} i={4} size={29}>권한 경고에 세부가 없다</Item>
      {sub(470, c4b, "쓰려는 하니스의 문서를 직접 본다", C.txt)}
      <Rule y={528} a={extra} />
      <Sm y={544} a={extra} size={24} color={API}>원문의 업계 소식과 모델 값은 확인하지 않아 옮기지 않았다</Sm>
      <Hi y={602} a={extra} size={27}>방향은 가져가고 값은 직접 측정한다</Hi>
    </Stage>
  );
};

// ── 15장 ───────────────────────────────────────────────────────────────────
const Summary: React.FC<Timing> = ({ marks }) => {
  const [three, money, moneyA, data, dataA, acc, accA, keep, look, ten, later] = useMarks(marks, 11);
  const qa = (y: number, qa_: number, aa: number, q: string, tags: [string, Kind][]) => (
    <>
      <At x={0} y={y} w={W} h={2} a={qa_} style={{ background: C.line }} />
      <Sm x={0} y={y + 14} w={430} a={qa_} size={27} color={C.txt}>{q}</Sm>
      {tags.map(([t, k], i) => (
        <At key={t} x={888 - (tags.length - i) * 218} y={y + 8} w={210} h={50} a={aa} style={{ boxSizing: "border-box", borderLeft: `8px solid ${COL[k]}`, background: BG[k], fontSize: 25, fontWeight: 800, lineHeight: "50px", textAlign: "center", color: k === "model" ? C.txt : COL[k] }}>{t}</At>
      ))}
    </>
  );
  return (
    <Stage>
      <Head>오늘의 정리</Head>
      <Band y={58} a={three} kind="harness" name="하니스" h={52} size={27} x={0} w={288} />
      <Band y={58} a={three} kind="api" name="추론 API" h={52} size={27} x={300} w={288} />
      <Band y={58} a={three} kind="model" name="모델" h={52} size={27} x={600} w={288} />
      <Sm y={122} a={three} size={25}>물건을 세 겹으로 풀면 겹별로 따질 수 있다</Sm>
      {qa(176, money, moneyA, "돈은 어디서 나가나", [["모델", "model"], ["하니스", "harness"]])}
      {qa(244, data, dataA, "데이터는 어디서 새나", [["추론 API", "api"]])}
      {qa(312, acc, accA, "사고는 어디서 나나", [["하니스", "harness"]])}
      <At x={0} y={380} w={W} h={2} a={acc} style={{ background: C.line }} />
      <Sm y={404} a={keep} size={25}>지금 쓰는 모델을 버리라는 글이 아니다</Sm>
      <Hi y={456} a={look} size={29}>고개를 들고 둘러보라</Hi>
      <Sm y={560} a={ten} size={27} color={C.txt}>10달러쯤 넣고 하니스 하나를 깔면 직접 해 볼 수 있다</Sm>
      <Sm y={608} a={later} size={25}>옮겨 갈지는 그다음에 정해도 늦지 않다</Sm>
    </Stage>
  );
};

export const OpenWFolder: React.FC = () => (
  <Episode name="getting-started-open-models" prefix="ow" items={[
    ["layers", Layers, 720, 9], ["jobs", Jobs, 720, 9], ["swap", Swap, 720, 10], ["weights", Weights, 720, 12], ["start", Start, 720, 10],
    ["models", Models, 720, 11], ["cost", Cost, 720, 12], ["bench", Bench, 720, 6], ["local", Local, 720, 14], ["rent", Rent, 720, 10],
    ["leak", Leak, 720, 12], ["tools", Tools, 720, 10], ["caveats", Caveats, 720, 10], ["summary", Summary, 720, 11],
  ]} />
);
