// OpenRouter State of AI 2026 회차 — 그림 화면 열여섯 편. 캔버스 888x720, 슬라이드 본문 폭에 1:1 로 박힌다.
// 소품(At·Row·Say·Num·useMarks)은 CellGemma 회차 것을 그대로 쓴다 — 같은 '트랙' 방향(상자 없이 띠와 괘선).
// 숫자는 모두 원문 본문의 것이고, 나타나는 순서는 나레이션이 부르는 순서다(figures/timing.py 의 RULES 와 짝).
import React from "react";
import { C, Timing } from "../lib/ui";
import { Stage } from "../lib/ui";
import { Episode } from "../lib/episode";
import { At, Num, Row, Say, SERIF, useMarks } from "../cellgemma/parts";

// 머리글은 처음부터 떠 있다(a 는 받기만 한다) — 첫 언급이 5초 뒤인 화면에서 클립 자리가 비어 보이지 않게.
const Head: React.FC<{ a?: number; children: React.ReactNode }> = ({ children }) => (
  <At x={0} y={10} w={888} style={{ fontSize: 32, lineHeight: "44px", color: C.gray }}>{children}</At>
);

/** 이름표가 위, 띠가 아래인 막대. 값이 아주 작아도 이름표가 띠에 묻히지 않는다. 띠는 a 를 따라 자란다. */
const Bar: React.FC<{ y: number; a: number; label: React.ReactNode; n: string; frac: number; color?: string }> = ({ y, a, label, n, frac, color = C.ink }) => (
  <>
    <At x={0} y={y} w={640} a={a} style={{ fontSize: 32, lineHeight: "46px" }}>{label}</At>
    <At x={0} y={y} w={888} a={a} style={{ textAlign: "right", fontFamily: SERIF, fontWeight: 700, fontSize: 42, lineHeight: "46px", color: color === C.gray ? C.txt : color }}>{n}</At>
    <At x={0} y={y + 54} w={888} h={34} a={a} style={{ background: C.track }} />
    <At x={0} y={y + 54} w={Math.max(6, 888 * frac * a)} h={34} a={a} style={{ background: color }} />
  </>
);

const Note: React.FC<{ y: number; a: number; children: React.ReactNode }> = ({ y, a, children }) => (
  <At x={0} y={y} w={888} a={a} style={{ fontSize: 32, lineHeight: 1.45, color: C.sub }}>{children}</At>
);

const Rule: React.FC<{ y: number; a: number }> = ({ y, a }) => <At x={0} y={y} w={888} h={2} a={a} style={{ background: C.line }} />;

const Router: React.FC<Timing> = ({ marks }) => {
  const [hub, dev, name, many, log] = useMarks(marks, 5);
  return (
    <Stage>
      <At x={0} y={24} w={888} h={96} a={dev} style={{ background: C.track, fontSize: 34, lineHeight: "96px", textAlign: "center" }}>개발자 — 열쇠(API 키) 하나</At>
      <At x={0} y={128} w={888} a={dev} style={{ fontSize: 40, textAlign: "center", color: C.ink }}>↓</At>
      <At x={0} y={190} w={888} h={130} a={hub} style={{ background: C.inkT, borderLeft: `8px solid ${C.ink}`, boxSizing: "border-box" }} />
      <At x={0} y={206} w={888} a={hub} style={{ fontSize: 40, fontWeight: 800, textAlign: "center", color: C.ink }}>OpenRouter</At>
      <At x={0} y={262} w={888} a={name} style={{ fontSize: 30, textAlign: "center", color: C.sub }}>요청마다 모델 이름만 바꿔 적는다</At>
      <At x={0} y={328} w={888} a={many} style={{ fontSize: 40, textAlign: "center", color: C.ink }}>↓</At>
      {["추론 회사 A", "추론 회사 B", "추론 회사 C"].map((s, i) => (
        <At key={s} x={i * 300} y={390} w={288} h={96} a={many} style={{ background: C.track, fontSize: 32, lineHeight: "96px", textAlign: "center" }}>{s}</At>
      ))}
      <Note y={498} a={many}>같은 모델을 여러 회사가 판다 — 그중 한 곳을 골라 보낸다</Note>
      <Say y={590} a={log} size={32}>어떤 모델이, 어디서, 얼마에, 얼마나 — 기록이 쌓인다</Say>
    </Stage>
  );
};

const Agentic: React.FC<Timing> = ({ marks }) => {
  const [head, turns, tools, gap, label] = useMarks(marks, 5);
  return (
    <Stage>
      <Head a={head}>신호 일곱 개로 점수를 매긴다 — 10월 평균</Head>
      <At x={0} y={70} w={400} a={turns} style={{ textAlign: "right", fontSize: 30, color: C.gray }}>에이전틱 키 : 사람 키</At>
      <Row y={120} a={turns} v="112 : 6" name="한 대화가 오간 횟수" h={110} vw={430} nw={458} />
      <Row y={230} a={tools} v="80% : 1%" name="도구를 쓴 요청" h={110} vw={430} nw={458} />
      <Row y={340} a={gap} v="8.5초 : 47초" name="요청 사이 간격" h={110} vw={430} nw={458} />
      <Rule y={450} a={gap} />
      <Say y={500} a={label} tone="warn" size={32}>행동에 붙인 딱지다 — 사람 키 안에도 프로그램이 섞여 있을 수 있다</Say>
    </Stage>
  );
};

const Growth: React.FC<Timing> = ({ marks }) => {
  const [first, last, year, total, late] = useMarks(marks, 5, [1]);
  return (
    <Stage>
      <Head a={first}>한 주에 처리한 토큰</Head>
      <Bar y={72} a={first} label="2025년 12월 첫 주" n="5.4조" frac={5.4 / 250} color={C.gray} />
      <Bar y={184} a={last} label="2026년 11월 마지막 주" n="250조" frac={1} />
      <Bar y={296} a={year} label="그 전 1년 전체" n="127조" frac={127 / 250} color={C.gray} />
      <Say y={430} a={total} size={34}>1년 합계 127조 → 3130조, 스물다섯 배</Say>
      <Note y={570} a={late}>그 절반 가까이가 마지막 여덟 주에 몰렸다</Note>
    </Stage>
  );
};

const Share: React.FC<Timing> = ({ marks }) => {
  const [head, before, tokens, calls, gapNote] = useMarks(marks, 5, [2]);
  return (
    <Stage>
      <Head a={head}>2026년 2월 첫 주, 에이전트가 사람을 넘었다</Head>
      <Bar y={72} a={before} label="1년 전 12월 — 토큰" n="19%" frac={0.19} color={C.gray} />
      <Bar y={184} a={tokens} label="11월 — 토큰" n="79%" frac={0.79} />
      <Bar y={296} a={calls} label="11월 — 호출 건수" n="21%" frac={0.21} color={C.warn} />
      <Say y={440} a={gapNote} size={34}>건수는 다섯에 하나, 토큰은 다섯에 넷</Say>
    </Stage>
  );
};

const Request: React.FC<Timing> = ({ marks }) => {
  const [agent, human, times, input, reasoning] = useMarks(marks, 5, [0]);
  return (
    <Stage>
      <Head a={agent}>요청 하나의 길이 (10월 평균, 토큰)</Head>
      <Bar y={72} a={agent} label="에이전트 요청" n="86,200" frac={1} />
      <Bar y={184} a={human} label="사람 요청" n="3,500" frac={1 / 24} color={C.gray} />
      <At x={0} y={292} w={888} a={times} style={{ fontSize: 34, lineHeight: "84px", color: C.gray }}><Num size={64} color={C.ink}>24배</Num> 길다</At>
      <Rule y={392} a={input} />
      <At x={0} y={416} w={888 * 0.99} h={64} a={input} style={{ background: C.ink, color: C.paper, fontSize: 32, fontWeight: 800, lineHeight: "64px", textAlign: "center" }}>에이전트 요청의 99%가 입력</At>
      <At x={888 * 0.99} y={416} w={888 * 0.01} h={64} a={input} style={{ background: C.warn }} />
      <At x={0} y={486} w={888} a={input} style={{ textAlign: "right", fontSize: 30, color: C.warn }}>출력 1%</At>
      <Say y={560} a={reasoning} size={32}>그 출력의 59%는 답이 아니라 추론 토큰</Say>
    </Stage>
  );
};

const Ratio: React.FC<Timing> = ({ marks }) => {
  const [head, cached, fresh, out, save] = useMarks(marks, 5);
  return (
    <Stage>
      <Head a={head}>토큰 하나의 값 — 캐시에서 읽은 입력을 1로 놓으면</Head>
      <Bar y={72} a={cached} label="캐시에서 읽은 입력" n="1" frac={1 / 28} />
      <Bar y={184} a={fresh} label="새로 읽은 입력" n="약 8" frac={8 / 28} color={C.warn} />
      <Bar y={296} a={out} label="모델이 쓴 출력" n="약 28" frac={1} color={C.bad} />
      <Say y={440} a={save} size={34}>똑같은 앞부분이 캐시에 맞으면 여덟 배 싸게 지나간다</Say>
    </Stage>
  );
};

const CacheCalc: React.FC<Timing> = ({ marks }) => {
  const [head, none, hit, some, times] = useMarks(marks, 5, [1]);
  return (
    <Stage>
      <Head a={head}>에이전트 요청 하나 — 86,200토큰, 입력이 99%</Head>
      <Bar y={72} a={none} label="캐시 없이 전부 제값에" n="약 70만 7천" frac={1} color={C.bad} />
      <Note y={196} a={hit}>입력의 91%를 캐시에서 읽으면</Note>
      <Bar y={260} a={some} label="91% 캐시" n="약 16만 3천" frac={163234 / 706840} />
      <At x={0} y={390} w={888} a={times} style={{ fontSize: 34, lineHeight: "92px", color: C.gray }}><Num size={72} color={C.ink}>4.3배</Num> 싸다 — 모델도 요청도 그대로</At>
      <Note y={520} a={head}>단위: 캐시에서 읽은 입력 토큰 하나의 값 = 1<br />보고서 숫자를 넣어 직접 해 본 셈</Note>
    </Stage>
  );
};

const OpenClosed: React.FC<Timing> = ({ marks }) => {
  const [before, now, spend, grew, fresh] = useMarks(marks, 5, [1]);
  return (
    <Stage>
      <Head a={before}>오픈 웨이트 모델의 몫</Head>
      <Bar y={72} a={before} label="1년 전 — 토큰" n="31%" frac={0.31} color={C.gray} />
      <Bar y={184} a={now} label="11월 말 — 토큰" n="78%" frac={0.78} />
      <Bar y={296} a={spend} label="지출 — 4분의 3은 여전히 클로즈드" n="약 1/4" frac={0.26} color={C.warn} />
      <Note y={420} a={grew}>클로즈드 모델 지출도 1월부터 여섯 배 가까이 늘었다</Note>
      <Say y={510} a={fresh} size={32}>돈을 빼앗았다기보다 싼 토큰이 새로 생겨났다</Say>
    </Stage>
  );
};

const Frontier: React.FC<Timing> = ({ marks }) => {
  const [head, june, sept, opus, oct, nov] = useMarks(marks, 6);
  return (
    <Stage>
      <Head a={head}>클로즈드 네 곳의 지출 몫</Head>
      <Row y={66} a={june} v="68%" name="6월" note="Anthropic" h={96} vw={250} nw={220} />
      <Row y={162} a={sept} v="40 : 39" name="9월" note="OpenAI가 새 모델로 추격" h={96} vw={250} nw={220} />
      <Say y={270} a={opus} size={30}>3주 뒤 Claude Opus 5.5 — 값이 경쟁 모델의 절반 아래</Say>
      <Row y={376} a={oct} v="52%" name="10월" note="Anthropic 복귀" h={96} vw={250} nw={220} />
      <Row y={472} a={nov} v="19 → 34%" name="11월 하순" note="Google 새 모델" h={96} vw={250} nw={220} />
      <Rule y={568} a={nov} />
      <Note y={600} a={nov}>그때마다 계기는 새 모델 하나였다</Note>
    </Stage>
  );
};

const Split: React.FC<Timing> = ({ marks }) => {
  const [head, vol, money, flash, opus, gap] = useMarks(marks, 6);
  return (
    <Stage>
      <Head a={head}>일을 37가지로 나눠 보면</Head>
      <Row y={60} a={vol} v="29" name="토큰 1위" note="DeepSeek의 값싼 모델" h={88} vw={130} nw={220} />
      <Row y={148} a={money} v="18" name="지출 1위" note="Claude Opus 5.5" h={88} vw={130} nw={220} />
      <Rule y={236} a={flash} />
      <At x={0} y={252} w={888} a={flash} style={{ fontSize: 30, color: C.gray }}>가장 큰 일, 소프트웨어 구현</At>
      <Bar y={300} a={flash} label="DeepSeek 모델 — 토큰의" n="33%" frac={0.33} />
      <Bar y={412} a={opus} label="Opus 5.5 — 토큰 3.5%로 지출의" n="27%" frac={0.27} color={C.warn} />
      <Say y={540} a={gap} size={30}>단가는 서른 배 차이 — 읽기와 반복은 싼 모델, 어려운 판단은 비싼 모델</Say>
    </Stage>
  );
};

const Age: React.FC<Timing> = ({ marks }) => {
  const [three, before, one, old, peak] = useMarks(marks, 5, [0]);
  return (
    <Stage>
      <Head a={three}>10월 토큰이 간 곳</Head>
      <Bar y={64} a={three} label="나온 지 석 달 안 된 모델" n="82%" frac={0.82} />
      <Bar y={170} a={before} label="1년 전에는" n="52%" frac={0.52} color={C.gray} />
      <Bar y={276} a={one} label="한 달 안 된 모델" n="43%" frac={0.43} />
      <Bar y={382} a={old} label="여섯 달 넘은 모델 (1년 전 19%)" n="6%" frac={0.06} color={C.bad} />
      <Say y={520} a={peak} tone="warn" size={32}>전체 토큰의 18%로 정점을 찍고 두 주 만에 절반 넘게 잃은 모델도 있다</Say>
    </Stage>
  );
};

const Price: React.FC<Timing> = ({ marks }) => {
  const [jan, nov, drop, spring, twice] = useMarks(marks, 5, [1]);
  return (
    <Stage>
      <Head a={jan}>유료 토큰 100만 개의 평균 가격</Head>
      <Bar y={72} a={jan} label="1월 첫 주" n="88센트" frac={1} color={C.gray} />
      <Bar y={184} a={spring} label="봄" n="60-80센트" frac={0.8} color={C.gray} />
      <Bar y={296} a={nov} label="11월 말" n="14센트" frac={14 / 88} />
      <At x={0} y={410} w={888} a={drop} style={{ fontSize: 34, lineHeight: "92px", color: C.gray }}><Num size={72} color={C.ink}>−84%</Num></At>
      <Say y={540} a={twice} size={32}>봄에는 머물다가 여름과 가을에 두 번 꺾였다</Say>
    </Stage>
  );
};

const Shapley: React.FC<Timing> = ({ marks }) => {
  const [head, cache, open, mix, list, who] = useMarks(marks, 6);
  return (
    <Stage>
      <Head a={head}>84% 하락에서 요인별 몫 (포인트)</Head>
      <Bar y={64} a={cache} label="프롬프트 캐시" n="33" frac={1} />
      <Bar y={170} a={open} label="오픈 웨이트 모델로 이동" n="28" frac={28 / 33} />
      <Bar y={276} a={mix} label="싼 입력이 많아진 구성" n="16" frac={16 / 33} />
      <Bar y={382} a={list} label="새 모델의 낮은 정가" n="3" frac={3 / 33} color={C.bad} />
      <Say y={520} a={who} size={32}>모델 회사가 깎아 준 게 아니라 쓰는 쪽이 쓰는 방식을 바꿨다</Say>
    </Stage>
  );
};

const Jevons: React.FC<Timing> = ({ marks }) => {
  const [head, tokens, price, spend, verdict] = useMarks(marks, 5);
  return (
    <Stage>
      <Head a={head}>제번스의 역설 — 효율이 좋아지자 석탄을 더 썼다</Head>
      <Row y={80} a={tokens} v="52배" name="유료 토큰" note="1월 첫 주 → 11월 말" h={116} vw={250} nw={250} />
      <Row y={196} a={price} v="−84%" name="토큰당 값" note="88센트 → 14센트" h={116} vw={250} nw={250} />
      <Row y={312} a={spend} v="8.4배" name="지출" note="값이 내렸는데 더 썼다" h={116} vw={250} nw={250} color={C.bad} />
      <Rule y={428} a={spend} />
      <Say y={480} a={verdict} size={34}>한 해 전체로는 역설 그대로</Say>
    </Stage>
  );
};

const Spread: React.FC<Timing> = ({ marks }) => {
  const [head, range, avg, flow] = useMarks(marks, 4, [1]);
  return (
    <Stage>
      <Head a={head}>같은 모델을 50곳이 판다 — 100만 토큰당 값 (11월)</Head>
      <Bar y={72} a={range} label="가장 싼 곳" n="$0.0064" frac={0.0064 / 0.107} />
      <Bar y={184} a={range} label="가장 비싼 곳" n="$0.107" frac={1} color={C.bad} />
      <At x={0} y={292} w={888} a={range} style={{ fontSize: 34, lineHeight: "84px", color: C.gray }}><Num size={64} color={C.bad}>17배</Num> 차이</At>
      <Bar y={400} a={avg} label="토큰으로 가중한 평균" n="$0.019" frac={0.019 / 0.107} />
      <Say y={540} a={flow} size={34}>대부분의 요청이 싼 곳으로 흘러갔다</Say>
    </Stage>
  );
};

const Limit: React.FC<Timing> = ({ marks }) => {
  const [head, under, hit, breaker, zdr, before] = useMarks(marks, 6, [1]);
  return (
    <Stage>
      <Head a={head}>지출 한도가 걸린 열쇠 (10월)</Head>
      <Bar y={64} a={under} label="한도의 80% 아래에 머묾" n="95%" frac={0.95} />
      <Bar y={170} a={hit} label="한도에 닿음" n="2%" frac={0.02} color={C.bad} />
      <Say y={290} a={breaker} size={32}>조이는 장치가 아니라 사고가 났을 때 끊는 차단기</Say>
      <Rule y={420} a={zdr} />
      <Bar y={446} a={zdr} label="요청 내용 저장을 막은 계정 — 지출의" n="22%" frac={0.22} color={C.warn} />
      <Note y={560} a={before}>1년 전에는 9%였다</Note>
    </Stage>
  );
};

export const OpenrouterFolder: React.FC = () => (
  <Episode name="openrouter-state-of-ai-2026" prefix="or" items={[
    ["router", Router, 720, 5], ["agentic", Agentic, 720, 5], ["growth", Growth, 720, 5], ["share", Share, 720, 5],
    ["request", Request, 720, 5], ["ratio", Ratio, 720, 5], ["cachecalc", CacheCalc, 720, 5], ["openclosed", OpenClosed, 720, 5],
    ["frontier", Frontier, 720, 6], ["split", Split, 720, 6], ["age", Age, 720, 5], ["price", Price, 720, 5],
    ["shapley", Shapley, 720, 6], ["jevons", Jevons, 720, 5], ["spread", Spread, 720, 4], ["limit", Limit, 720, 6],
  ]} />
);
