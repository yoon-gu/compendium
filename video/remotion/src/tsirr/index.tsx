// 불규칙 시계열 × 시계열 파운데이션 모델 회차 — 그림 화면 열다섯 편. 캔버스 888x720, 세로 슬라이드 본문 폭에 1:1 로 박힌다.
// 소품(At·Num·Row·useMarks)은 CellGemma 회차 것을 그대로 쓴다.
// 색 약속: 진짜 관측·이벤트 방식·파운데이션 모델 = 잉크(숲 초록), 지어낸 값·격자 방식·견주는 상대 = 호박색, 진 곳 = 붉은색.
// 숫자는 전부 논문(arXiv 2612.29573) 본문과 부록 표에서 옮겼다. 혈압 값(120·124·131·118)과 예측 예(126, 20분)는 설명용으로 지어낸 것이다.
// 나타나는 순서는 나레이션이 부르는 순서다(figures/timing.py 의 RULES 와 짝).
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { Episode } from "../lib/episode";
import { At, MONO, Num, Row, SERIF, useMarks } from "../cellgemma/parts";

const INK = C.ink;
const INK_T = C.inkT;
const OTH = C.warn;
const OTH_T = C.warnT;
const W = 888;

/** 머리글은 처음부터 떠 있다 — 첫 언급이 늦은 화면에서 클립 자리가 비어 보이지 않게. */
export const Head: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <At x={0} y={10} w={W} style={{ fontSize: 32, lineHeight: "44px", color: C.gray }}>{children}</At>
);

export const Note: React.FC<{ y: number; a: number; size?: number; color?: string; x?: number; w?: number; children: React.ReactNode }> = ({ y, a, size = 28, color = C.sub, x = 0, w = W, children }) => (
  <At x={x} y={y} w={w} a={a} style={{ fontSize: size, lineHeight: 1.45, color }}>{children}</At>
);

export const Rule: React.FC<{ y: number; a: number }> = ({ y, a }) => <At x={0} y={y} w={W} h={2} a={a} style={{ background: C.line }} />;

/** 한 줄 강조. 왼쪽 굵은 괘선 + 평면 바탕. */
export const Hi: React.FC<{ y: number; a?: number; size?: number; tone?: "ink" | "oth" | "bad"; children: React.ReactNode }> = ({ y, a = 1, size = 30, tone = "ink", children }) => {
  const col = { ink: INK, oth: OTH, bad: C.bad }[tone];
  const bg = { ink: INK_T, oth: OTH_T, bad: C.badT }[tone];
  return (
    <At x={0} y={y} w={W} a={a} style={{ boxSizing: "border-box", borderLeft: `8px solid ${col}`, background: bg, padding: "20px 24px", fontSize: size, fontWeight: 800, lineHeight: 1.35, color: tone === "ink" ? INK : C.txt }}>
      {children}
    </At>
  );
};

export const Sm: React.FC<{ x?: number; y: number; a: number; w?: number; color?: string; align?: "left" | "center" | "right"; size?: number; children: React.ReactNode }> = ({ x = 0, y, a, w = W, color = C.gray, align = "left", size = 27, children }) => (
  <At x={x} y={y} w={w} a={a} style={{ fontSize: size, lineHeight: "38px", color, textAlign: align, whiteSpace: "nowrap" }}>{children}</At>
);

/** 번호가 붙은 항목 머리. */
export const Item: React.FC<{ y: number; a: number; i: number; size?: number; children: React.ReactNode }> = ({ y, a, i, size = 32, children }) => (
  <>
    <At x={0} y={y} w={56} a={a} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 46, lineHeight: "56px", color: INK }}>{i}</At>
    <At x={66} y={y} w={W - 66} a={a} style={{ fontSize: size, fontWeight: 800, lineHeight: "56px", whiteSpace: "nowrap" }}>{children}</At>
  </>
);

type Tone = "plain" | "ink" | "on" | "oth" | "bad" | "off";
/** 낮은 상자 하나. 이름표·칸에 쓴다. */
export const Chip: React.FC<{ x: number; y: number; w: number; h?: number; a?: number; tone?: Tone; size?: number; mono?: boolean; children?: React.ReactNode }> = ({ x, y, w, h = 52, a = 1, tone = "plain", size = 27, mono, children }) => {
  const col = { plain: C.txt, ink: INK, on: C.paper, oth: OTH, bad: C.bad, off: C.gray }[tone];
  const bg = { plain: C.soft, ink: INK_T, on: INK, oth: OTH_T, bad: C.badT, off: C.track }[tone];
  return (
    <At x={x} y={y} w={w} h={h} a={a} style={{ boxSizing: "border-box", border: `2px solid ${C.line}`, background: bg, color: col, fontSize: size, lineHeight: `${h - 4}px`, textAlign: "center", fontFamily: mono ? MONO : undefined, fontWeight: tone === "on" ? 800 : 400, whiteSpace: "nowrap", overflow: "hidden" }}>
      {children}
    </At>
  );
};

/** 이름표와 숫자가 한 줄, 띠가 그 아래인 낮은 막대. 높이 58. lo 가 있으면 lo-frac 구간은 옅게(범위 표시). */
export const PBar: React.FC<{ x?: number; y: number; w?: number; a: number; label: React.ReactNode; n: string; frac: number; lo?: number; color?: string; size?: number }> = ({ x = 0, y, w = W, a, label, n, frac, lo, color = INK, size = 28 }) => (
  <>
    <At x={x} y={y} w={w} a={a} style={{ fontSize: size, lineHeight: "40px", whiteSpace: "nowrap" }}>{label}</At>
    <At x={x} y={y} w={w} a={a} style={{ textAlign: "right", fontFamily: SERIF, fontWeight: 700, fontSize: size + 8, lineHeight: "40px", color: color === C.gray ? C.txt : color }}>{n}</At>
    <At x={x} y={y + 44} w={w} h={14} a={a} style={{ background: C.track }} />
    <At x={x} y={y + 44} w={Math.max(4, w * frac * a)} h={14} a={a * (lo === undefined ? 1 : 0.4)} style={{ background: color }} />
    {lo !== undefined && <At x={x} y={y + 44} w={Math.max(4, w * lo * a)} h={14} a={a} style={{ background: color }} />}
  </>
);

/** 시간축 위의 점들. xs 는 0-1 위치. */
const Dots: React.FC<{ y: number; a: number; xs: number[]; x0?: number; w?: number; color?: string }> = ({ y, a, xs, x0 = 0, w = W, color = INK }) => (
  <>
    <At x={x0} y={y + 11} w={w} h={2} a={a} style={{ background: C.line }} />
    {xs.map((f, i) => <At key={i} x={x0 + f * (w - 24)} y={y} w={24} h={24} a={a} style={{ background: color, borderRadius: 12 }} />)}
  </>
);

// 4장 예시: 관측 4개(9:00, 9:05, 9:50, 10:00)를 5분 눈금 13칸에 올린다.
const OBS = [0, 1, 10, 12];
const VAL = [120, 124, 131, 118];
const TIMES = ["9:00", "9:05", "9:50", "10:00"];
const CW = 60, CG = 8;                       // 눈금 칸 폭·틈 → 13칸이 876px
const cx = (i: number) => 6 + i * (CW + CG);  // i 번째 칸의 왼쪽
/** 13칸 눈금 줄. 관측 칸은 잉크, 빈칸은 fill(0-1)만큼 호박색. */
const GridRow: React.FC<{ y: number; a: number; fill?: number; h?: number }> = ({ y, a, fill = 0, h = 44 }) => (
  <>
    {Array.from({ length: 13 }, (_, i) => OBS.includes(i)
      ? <At key={i} x={cx(i)} y={y} w={CW} h={h} a={a} style={{ background: INK }} />
      : <React.Fragment key={i}>
          <At x={cx(i)} y={y} w={CW} h={h} a={a} style={{ boxSizing: "border-box", border: `2px solid ${C.line}`, background: C.track }} />
          <At x={cx(i)} y={y} w={CW} h={h} a={a * fill} style={{ background: OTH }} />
        </React.Fragment>)}
  </>
);

// ── 2장 ────────────────────────────────────────────────────────────────────
const Irregular: React.FC<Timing> = ({ marks }) => {
  const [reg, bp, log, news, name] = useMarks(marks, 5);
  const row = (i: number, a: number, label: string, sub: string, xs: number[], color = INK) => (
    <>
      <Sm y={64 + i * 118} a={a} color={C.txt} size={30}>{label}<span style={{ color: C.gray, fontSize: 26 }}> · {sub}</span></Sm>
      <Dots y={114 + i * 118} a={a} xs={xs} color={color} />
    </>
  );
  return (
    <Stage>
      <Head>기록이 찍히는 시각</Head>
      {row(0, reg, "기온", "한 시간마다", [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1], C.gray)}
      {row(1, bp, "혈압", "잴 때만", [0, 0.07, 0.42, 0.5, 0.93])}
      {row(2, log, "서버 기록", "일이 터질 때만", [0.11, 0.14, 0.17, 0.2, 0.66, 0.69, 0.98])}
      {row(3, news, "뉴스", "사건이 날 때만", [0.05, 0.31, 0.36, 0.8])}
      <Hi y={560} a={name}>찍힌 시각이 들쭉날쭉한 기록 = 불규칙 시계열</Hi>
    </Stage>
  );
};

// ── 3장 ────────────────────────────────────────────────────────────────────
const Tsfm: React.FC<Timing> = ({ marks }) => {
  const [pre, inout, zero, frozen, cells, gap, q] = useMarks(marks, 7);
  const nums = ["21", "23", "22", "25", "24"];
  return (
    <Stage>
      <Head>시계열 파운데이션 모델</Head>
      <Sm y={58} a={pre}>온갖 분야의 시계열을 미리 읽어 둔 예측 모델</Sm>
      {nums.map((n, i) => <Chip key={i} x={i * 122} y={108} w={110} h={64} a={inout} size={32}>{n}</Chip>)}
      <Sm x={610} y={120} w={56} a={inout} align="center" size={32}>→</Sm>
      <Chip x={672} y={108} w={110} h={64} a={inout} tone="on" size={32}>?</Chip>
      <Sm x={790} y={120} w={98} a={inout} color={INK}>다음</Sm>
      <Row y={196} a={zero} v="제로샷" name="처음 보는 데이터도 학습 없이 바로" h={66} vw={190} nw={698} color={INK} />
      <Row y={262} a={frozen} v="고정" name="학습된 숫자를 건드리지 않는다" h={66} vw={190} nw={698} />
      <Rule y={344} a={cells} />
      <Sm y={358} a={cells} color={C.txt} size={29}>모델이 보는 것은 칸의 순서뿐</Sm>
      {nums.map((n, i) => <Chip key={i} x={i * 180} y={410} w={110} h={64} a={cells} size={32}>{n}</Chip>)}
      {[0, 1, 2, 3].map((i) => <Sm key={i} x={110 + i * 180} y={422} w={70} a={gap} align="center" color={OTH}>?분</Sm>)}
      <Note y={492} a={gap}>칸과 칸 사이가 몇 분인지는 모른다. 모두 같은 간격이라고 믿는다.</Note>
      <Hi y={596} a={q} tone="oth">그럼 들쭉날쭉한 기록은 어떻게 넣을까?</Hi>
    </Stage>
  );
};

// ── 4장 ────────────────────────────────────────────────────────────────────
/** 13점짜리 작은 꺾은선. ys 는 값, lo-hi 가 세로 범위. 관측 점은 잉크, 채운 점은 호박색. */
const Mini: React.FC<{ y: number; a: number; label: string; ys: number[]; lo: number; hi: number }> = ({ y, a, label, ys, lo, hi }) => {
  const H = 70, X0 = 250, DX = (W - X0 - 16) / 12;
  const py = (v: number) => 8 + (H - 16) * (1 - (v - lo) / (hi - lo));
  return (
    <>
      <Sm y={y + 16} a={a} color={C.txt} size={28}>{label}</Sm>
      <svg style={{ position: "absolute", left: 0, top: y, opacity: a }} width={W} height={H}>
        <polyline points={ys.map((v, i) => `${X0 + i * DX},${py(v)}`).join(" ")} fill="none" stroke={C.line} strokeWidth={3} />
        {ys.map((v, i) => <circle key={i} cx={X0 + i * DX} cy={py(v)} r={OBS.includes(i) ? 9 : 7} fill={OBS.includes(i) ? INK : OTH} />)}
      </svg>
    </>
  );
};

const Grid: React.FC<Timing> = ({ marks }) => {
  const [obs, ticks, empty, hold, lin, zero] = useMarks(marks, 6);
  const held = [120, 124, 124, 124, 124, 124, 124, 124, 124, 124, 131, 131, 118];
  const line = held.map((_, i) => (i <= 1 ? VAL[i] : i < 10 ? 124 + (7 * (i - 1)) / 9 : i === 10 ? 131 : i === 11 ? 124.5 : 118));
  const zeros = held.map((v, i) => (OBS.includes(i) ? v : 0));
  return (
    <Stage>
      <Head>관측 4개를 5분 눈금에 올리면</Head>
      {OBS.map((i, k) => (
        <React.Fragment key={i}>
          <At x={cx(i)} y={62} w={CW} a={obs} style={{ textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 30, lineHeight: "38px", color: INK }}>{VAL[k]}</At>
          <At x={cx(i) + 18} y={104} w={24} h={24} a={obs} style={{ background: INK, borderRadius: 12 }} />
          <At x={cx(i) - 14} y={134} w={CW + 28} a={obs} style={{ textAlign: "center", fontSize: 24, lineHeight: "32px", color: C.gray }}>{TIMES[k]}</At>
        </React.Fragment>
      ))}
      <GridRow y={188} a={ticks} fill={empty * 0.35} />
      <Sm y={242} a={ticks}>5분 눈금 13칸</Sm>
      <Sm y={242} a={empty} align="right" color={OTH}>관측은 4칸, 빈칸이 9칸</Sm>
      <Rule y={296} a={hold} />
      <Sm y={306} a={hold}>빈칸을 채우는 법</Sm>
      <Mini y={356} a={hold} label="직전 값 그대로" ys={held} lo={114} hi={134} />
      <Mini y={456} a={lin} label="직선으로 잇기" ys={line} lo={114} hi={134} />
      <Mini y={556} a={zero} label="0을 넣기" ys={zeros} lo={0} hi={134} />
      <Sm y={648} a={zero} align="right" size={24}><span style={{ color: INK }}>●</span> 진짜 관측 　<span style={{ color: OTH }}>●</span> 지어낸 값</Sm>
    </Stage>
  );
};

const GridCost: React.FC<Timing> = ({ marks }) => {
  const [mix, dil, fine, coarse, more, twelve, frozen, key] = useMarks(marks, 8);
  return (
    <Stage>
      <Head>빈칸을 메우면 생기는 일</Head>
      <Item y={56} a={mix} i={1}>진짜 관측과 지어낸 값이 섞인다</Item>
      <GridRow y={118} a={mix} fill={1} h={30} />
      <Item y={170} a={dil} i={2}>눈금을 어떻게 잡아도 손해다</Item>
      <Chip x={0} y={232} w={436} h={56} a={fine} size={26}>촘촘하면 줄이 길어진다</Chip>
      <Chip x={452} y={232} w={436} h={56} a={coarse} size={26}>성기면 관측이 한 칸에 뭉개진다</Chip>
      <Item y={310} a={more} i={3}>예측할 양이 늘어난다</Item>
      {Array.from({ length: 12 }, (_, i) => (
        <At key={i} x={6 + i * 62} y={374} w={54} h={30} a={twelve} style={{ boxSizing: "border-box", border: `2px solid ${C.line}`, background: i === 11 ? INK : C.track }} />
      ))}
      <Sm x={756} y={370} w={132} a={twelve} color={INK} align="right" size={24}>다음 관측</Sm>
      <Sm y={414} a={twelve}>한 시간 뒤의 관측까지 12칸, 그 가운데 11칸은 빈 자리</Sm>
      <Rule y={474} a={frozen} />
      <Note y={492} a={frozen}>고정된 모델은 이런 전처리에 맞춰 가지 못한다</Note>
      <Hi y={566} a={key}>그래서 무엇을 어떻게 넣느냐가 성능을 좌우한다</Hi>
    </Stage>
  );
};

// ── 5장 ────────────────────────────────────────────────────────────────────
const GAPS = ["0분", "5분", "45분", "10분"];
/** 관측 한 칸: 위는 값, 아래는 간격. */
const Cell: React.FC<{ x: number; y: number; w?: number; a: number; ga: number; v: string; g: string; tone?: "plain" | "ink"; time?: string }> = ({ x, y, w = 200, a, ga, v, g, tone = "plain", time }) => (
  <>
    {time && <At x={x} y={y - 38} w={w} a={a} style={{ textAlign: "center", fontSize: 25, lineHeight: "34px", color: C.gray }}>{time}</At>}
    <At x={x} y={y} w={w} h={150} a={a} style={{ boxSizing: "border-box", border: `2px solid ${tone === "ink" ? INK : C.line}`, background: tone === "ink" ? INK_T : C.soft }} />
    <At x={x} y={y + 12} w={w} a={a} style={{ textAlign: "center", fontSize: 24, lineHeight: "28px", color: C.gray }}>값</At>
    <At x={x} y={y + 38} w={w} a={a} style={{ textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 38, lineHeight: "42px", color: tone === "ink" ? INK : C.txt }}>{v}</At>
    <At x={x + 16} y={y + 86} w={w - 32} h={2} a={ga} style={{ background: C.line }} />
    <At x={x} y={y + 96} w={w} a={ga} style={{ textAlign: "center", fontSize: 30, lineHeight: "42px", color: OTH }}><span style={{ fontSize: 24, color: C.gray }}>간격 </span>{g}</At>
  </>
);

const Event: React.FC<Timing> = ({ marks }) => {
  const [cell, four, nofake, gap, nums, first] = useMarks(marks, 6);
  return (
    <Stage>
      <Head>눈금 대신 관측을 센다</Head>
      <GridRow y={62} a={0.5} fill={0.35} h={26} />
      <Sm y={94} a={1} size={24}>격자 방식: 13칸</Sm>
      <Sm y={150} a={cell} color={C.txt} size={30}>이벤트 방식: 한 칸이 관측 하나</Sm>
      {VAL.map((v, i) => <Cell key={i} x={i * 229} y={244} a={four} ga={nums} v={String(v)} g={GAPS[i]} time={TIMES[i]} />)}
      <Sm y={408} a={nofake} color={INK} size={29}>칸 4개 · 지어낸 값 0개</Sm>
      <Hi y={470} a={gap}>칸마다 숫자를 하나 더: 직전 관측과의 간격</Hi>
      <Note y={590} a={first}>첫 관측은 앞이 없으니 간격을 0으로 둔다</Note>
    </Stage>
  );
};

const Decode: React.FC<Timing> = ({ marks }) => {
  const [next, both, twenty, time, gridonly, two] = useMarks(marks, 6);
  return (
    <Stage>
      <Head>모델이 내놓는 다음 칸</Head>
      {VAL.map((v, i) => (
        <At key={i} x={i * 150} y={84} w={138} h={110} a={1} style={{ boxSizing: "border-box", border: `2px solid ${C.line}`, background: C.soft, textAlign: "center", paddingTop: 10 }}>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 32, lineHeight: "42px" }}>{v}</div>
          <div style={{ fontSize: 25, lineHeight: "38px", color: OTH }}>{GAPS[i]}</div>
        </At>
      ))}
      <Sm x={600} y={118} w={56} a={next} align="center" size={34}>→</Sm>
      <At x={664} y={64} w={224} h={150} a={next} style={{ boxSizing: "border-box", border: `2px solid ${INK}`, background: INK_T }} />
      <At x={664} y={74} w={224} a={next} style={{ textAlign: "center", fontSize: 24, lineHeight: "30px", color: C.gray }}>다음 관측(예측)</At>
      <At x={664} y={108} w={224} a={both} style={{ textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 38, lineHeight: "44px", color: INK }}>126</At>
      <At x={664} y={156} w={224} a={both} style={{ textAlign: "center", fontSize: 30, lineHeight: "42px", color: twenty > 0 ? OTH : C.gray }}><span style={{ fontSize: 24, color: C.gray }}>간격 </span>20분</At>
      <Sm y={228} a={both} size={24}>값 126과 간격 20분은 설명하려고 지어낸 예</Sm>
      <Rule y={282} a={twenty} />
      <At x={0} y={304} w={W} a={twenty} style={{ textAlign: "center", lineHeight: "92px", whiteSpace: "nowrap" }}>
        <Num size={64}>10:00</Num><span style={{ fontSize: 44, color: C.gray }}> + </span><Num size={64} color={OTH}>20분</Num>
        <span style={{ opacity: time }}><span style={{ fontSize: 44, color: C.gray }}> = </span><Num size={72} color={INK}>10:20</Num></span>
      </At>
      <Sm x={0} y={400} w={300} a={twenty} align="center" size={24}>마지막 관측</Sm>
      <Sm x={300} y={400} w={260} a={twenty} align="center" size={24}>예측한 간격</Sm>
      <Sm x={560} y={400} w={328} a={time} align="center" size={24} color={INK}>다음 관측이 오는 시각</Sm>
      <Row y={474} a={gridonly} v="격자 방식" name="값만 예측한다" h={72} vw={250} nw={638} color={OTH} />
      <Row y={546} a={two} v="이벤트 방식" name="값과 시각을 둘 다 예측한다" h={72} vw={250} nw={638} color={INK} />
      <Rule y={618} a={two} />
    </Stage>
  );
};

// ── 6장 ────────────────────────────────────────────────────────────────────
const Compare: React.FC<Timing> = ({ marks }) => {
  const [g1, g2, e1, e2, e3, tpp, borrow, same] = useMarks(marks, 8);
  const line = (y: number, label: string, ga: number, g: string, ea: number, e: string) => (
    <>
      <Sm x={0} y={y + 10} w={190} a={Math.max(ga, ea)} color={C.txt} size={28}>{label}</Sm>
      <Chip x={196} y={y} w={338} h={58} a={ga} tone="oth" size={26}>{g}</Chip>
      <Chip x={550} y={y} w={338} h={58} a={ea} tone="ink" size={26}>{e}</Chip>
    </>
  );
  return (
    <Stage>
      <Head>두 방식을 나란히</Head>
      <Sm x={196} y={58} w={338} a={1} align="center" color={OTH} size={28}>격자 방식</Sm>
      <Sm x={550} y={58} w={338} a={1} align="center" color={INK} size={28}>이벤트 방식</Sm>
      {line(104, "한 칸의 뜻", g1, "시계 눈금 하나", e1, "관측 하나")}
      {line(176, "빈 시간", g2, "값을 지어내 채운다", e2, "칸을 만들지 않는다")}
      {line(248, "시간 정보", e3, "칸의 위치", e3, "간격이라는 숫자")}
      <Rule y={330} a={tpp} />
      <Sm y={344} a={tpp} color={C.txt} size={29}>점 과정: 사건이 언제 일어날지를 확률로 다루는 모델</Sm>
      <Note y={394} a={borrow}>거기서는 사건 사이의 간격이 기본 재료다. 그 표현을 빌려 왔다.</Note>
      <Chip x={0} y={506} w={436} h={60} a={same} size={27}>모델 구조는 그대로</Chip>
      <Chip x={452} y={506} w={436} h={60} a={same} size={27}>추가 학습 없음</Chip>
      <Hi y={596} a={same}>바뀐 것은 넣는 숫자 줄뿐</Hi>
    </Stage>
  );
};

// ── 7장 ────────────────────────────────────────────────────────────────────
const Bench: React.FC<Timing> = ({ marks }) => {
  const [name, fam, n85, models, task, mae, norm] = useMarks(marks, 7);
  const fams = ["네트워크 트래픽", "클러스터 작업", "대기질", "주식", "세계 뉴스", "독감 통계", "중환자 기록", "저장소 활동", "학생 생활"];
  const ms: [string, string][] = [["Chronos-2", "Amazon"], ["CTSM 1.0", "Cisco"], ["TimesFM 2.5", "Google"], ["Toto 1.0", "Datadog"], ["Toto 2.0", "Datadog"]];
  return (
    <Stage>
      <Head>Time-IMM · 불규칙 시계열 예측 벤치마크</Head>
      <Sm y={56} a={name} size={25}>실제 데이터 모음</Sm>
      {fams.map((f, i) => <Chip key={f} x={(i % 3) * 301} y={98 + Math.floor(i / 3) * 56} w={286} h={46} a={fam} size={25}>{f}</Chip>)}
      <At x={0} y={268} w={W} a={n85} style={{ lineHeight: "60px", whiteSpace: "nowrap" }}>
        <Num size={48} color={INK}>9</Num><span style={{ fontSize: 30 }}> 계열 · 시계열 </span><Num size={48} color={INK}>85</Num><span style={{ fontSize: 30 }}> 개</span>
      </At>
      <Rule y={340} a={models} />
      {ms.map(([m, who], i) => (
        <React.Fragment key={m}>
          <Chip x={i * 180} y={356} w={168} h={50} a={models} size={24}>{m}</Chip>
          <Sm x={i * 180} y={408} w={168} a={models} align="center" size={23}>{who}</Sm>
        </React.Fragment>
      ))}
      <Row y={462} a={task} v="과제" name="다음 관측의 값과 시각 맞히기" h={64} vw={170} nw={718} />
      <Row y={526} a={mae} v="MAE" name="평균 절대 오차 · 낮을수록 좋다" h={64} vw={170} nw={718} color={INK} />
      <Rule y={590} a={mae} />
      <Sm y={600} a={mae} color={INK} size={26}>예: 예측 126, 정답 130이면 오차 4</Sm>
      <Note y={646} a={norm} size={26}>계열마다 단위가 달라 값의 퍼진 정도로 나눠 눈높이를 맞춘다</Note>
    </Stage>
  );
};

// ── 8장 ────────────────────────────────────────────────────────────────────
const ResultBars: React.FC<Timing> = ({ marks }) => {
  const [same, toto, chronos, all, fam, favor, lost] = useMarks(marks, 7);
  const rows: [string, number, number, number][] = [
    ["Toto 2.0", 0.42, 0.353, toto], ["Chronos-2", 0.402, 0.363, chronos], ["TimesFM 2.5", 0.408, 0.363, all], ["CTSM 1.0", 0.395, 0.37, all], ["Toto 1.0", 0.437, 0.368, all],
  ];
  const X0 = 214, BW = W - X0 - 96, S = 0.5;
  return (
    <Stage>
      <Head>값 오차(MAE) · 낮을수록 좋다</Head>
      <Sm y={56} a={same} size={25}><span style={{ color: OTH }}>■</span> 격자 방식 　<span style={{ color: INK }}>■</span> 이벤트 방식 　같은 모델, 입력만 다르다</Sm>
      {rows.map(([m, g, e, a], i) => {
        const y = 104 + i * 72;
        return (
          <React.Fragment key={m}>
            <Sm x={0} y={y + 10} w={206} a={a} color={C.txt} size={27}>{m}</Sm>
            <At x={X0} y={y + 4} w={BW * (g / S) * a} h={22} a={a} style={{ background: OTH }} />
            <At x={X0 + BW * (g / S) + 10} y={y - 2} w={90} a={a} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 26, lineHeight: "34px", color: OTH }}>{g.toFixed(3)}</At>
            <At x={X0} y={y + 34} w={BW * (e / S) * a} h={22} a={a} style={{ background: INK }} />
            <At x={X0 + BW * (e / S) + 10} y={y + 28} w={90} a={a} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 26, lineHeight: "34px", color: INK }}>{e.toFixed(3)}</At>
          </React.Fragment>
        );
      })}
      <Rule y={472} a={fam} />
      <At x={0} y={484} w={W} a={fam} style={{ lineHeight: "60px", whiteSpace: "nowrap" }}>
        <Num size={48} color={INK}>8</Num><span style={{ fontSize: 30, color: C.gray }}> / 9 </span><span style={{ fontSize: 30 }}>계열에서 이벤트 방식이 낮았다</span>
      </At>
      <Note y={556} a={favor} size={26}>격자 쪽에는 정답 시각을 알려 주고 그 눈금의 예측값으로 채점했다</Note>
      <Hi y={616} a={lost} size={28}>그러고도 다섯 모델 모두 이벤트 방식이 낮았다</Hi>
    </Stage>
  );
};

// ── 9장 ────────────────────────────────────────────────────────────────────
const VsTrained: React.FC<Timing> = ({ marks }) => {
  const [four, best, fm, oracle, timing] = useMarks(marks, 5);
  return (
    <Stage>
      <Head>데이터셋마다 따로 학습한 모델 넷</Head>
      {["CRU", "Latent ODE", "Neural Flow", "tPatchGNN"].map((m, i) => <Chip key={m} x={i * 225} y={62} w={213} h={48} a={four} size={25}>{m}</Chip>)}
      <Sm y={126} a={best}>값 오차(MAE)</Sm>
      <PBar y={166} a={best} label="학습한 모델 가운데 가장 좋은 것" n="0.560" frac={0.56 / 0.7} color={OTH} />
      <PBar y={238} a={fm} label="파운데이션 모델 가운데 가장 좋은 것 · 학습 없음" n="0.353" frac={0.353 / 0.7} />
      <PBar y={310} a={oracle} label="학습한 모델에 정답 시각을 알려 줘도" n="0.606" frac={0.606 / 0.7} color={OTH} />
      <Rule y={392} a={timing} />
      <Sm y={404} a={timing}>시각 오차(MAE) · 다음 관측이 언제 올지</Sm>
      <PBar y={444} a={timing} label="학습한 모델 가운데 가장 좋은 것" n="1.988" frac={1.988 / 2.2} color={OTH} />
      <PBar y={516} a={timing} label="파운데이션 모델 가운데 가장 좋은 것" n="1.334" frac={1.334 / 2.2} />
      <Hi y={600} a={timing} size={28}>시각 오차도 3분의 1쯤 낮다</Hi>
    </Stage>
  );
};

// ── 10장 ───────────────────────────────────────────────────────────────────
const EasyTpp: React.FC<Timing> = ({ marks }) => {
  const [name, only, seven, when, rival, type, why, admit] = useMarks(marks, 8);
  const ds = ["리뷰", "지진", "리트윗", "질문답변", "쇼핑", "택시", "화산"];
  const winT = [true, true, false, true, false, true, false];      // 시각 오차: Amazon·Earthquake·StackOverflow·Taxi
  const winK = [false, false, false, true, false, false, null];    // 종류 오류: StackOverflow 만. Volcano 는 종류가 하나라 제외
  const chips = (y: number, a: number, tone: (i: number) => Tone, text = (i: number) => ds[i]) =>
    ds.map((d, i) => <Chip key={d} x={i * 127.7} y={y} w={120} h={48} a={a} tone={tone(i)} size={24}>{text(i)}</Chip>);
  return (
    <Stage>
      <Head>EasyTPP · 점 과정 모델의 벤치마크</Head>
      <Sm y={56} a={Math.max(name, only)} color={C.txt} size={28}>데이터에 있는 것: 사건의 시각과 종류 <span style={{ color: C.gray, opacity: only }}>(숫자 값은 없다)</span></Sm>
      {chips(104, seven, () => "plain")}
      <Rule y={170} a={when} />
      <At x={0} y={180} w={W} a={when} style={{ lineHeight: "56px", whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 29 }}>언제 올까 · </span><Num size={44} color={INK}>4</Num><span style={{ fontSize: 29, color: C.gray }}> / 7 </span><span style={{ fontSize: 29 }}>곳에서 앞섰다</span>
      </At>
      {chips(240, when, (i) => (winT[i] ? "on" : "off"))}
      <Sm y={296} a={rival} size={25}>상대: 데이터셋마다 학습한 점 과정 모델</Sm>
      <Rule y={346} a={type} />
      <At x={0} y={356} w={W} a={type} style={{ lineHeight: "56px", whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 29 }}>무슨 종류일까 · </span><Num size={44} color={OTH}>1</Num><span style={{ fontSize: 29, color: C.gray }}> / 6 </span><span style={{ fontSize: 29 }}>곳에서만 앞섰다</span>
      </At>
      {chips(416, type, (i) => (winK[i] === null ? "plain" : winK[i] ? "on" : "off"), (i) => (winK[i] === null ? "제외" : ds[i]))}
      <Note y={478} a={why} size={26}>종류를 숫자로 바꿔 넣고, 나온 숫자를 다시 종류로 되돌려야 한다</Note>
      <Hi y={596} a={admit} tone="oth" size={28}>종류 예측은 학습한 점 과정 모델이 낫다 · 논문도 인정</Hi>
    </Stage>
  );
};

// ── 11장 ───────────────────────────────────────────────────────────────────
const Where: React.FC<Timing> = ({ marks }) => {
  const [net, icu, big, one, none, lost, moral] = useMarks(marks, 7);
  const row = (i: number, a: number, label: string, steps: number, ga: number, gain: string, color: string) => (
    <>
      <Sm y={104 + i * 112} a={a} color={C.txt} size={29}>{label}<span style={{ color: C.gray, fontSize: 25 }}> · 눈금 {steps}칸</span></Sm>
      <At x={0} y={148 + i * 112} w={Math.max(6, steps * 29 * a)} h={24} a={a} style={{ background: OTH }} />
      <At x={700} y={100 + i * 112} w={188} a={ga} style={{ textAlign: "right", fontFamily: SERIF, fontWeight: 700, fontSize: 40, lineHeight: "48px", color }}>{gain}</At>
    </>
  );
  return (
    <Stage>
      <Head>다음 관측까지 건너야 하는 눈금 수</Head>
      <Sm y={56} a={1} align="right" size={24}>이벤트 방식의 이득(MAE 차)</Sm>
      {row(0, net, "네트워크 트래픽", 17.7, big, "+0.112", INK)}
      {row(1, icu, "중환자 기록", 22.5, big, "+0.069", INK)}
      {row(2, one, "주식", 1.4, none, "+0.001", C.gray)}
      {row(3, one, "학생 생활 기록", 1.0, lost, "-0.003", C.bad)}
      <Hi y={588} a={moral} size={28}>격자가 이미 관측과 겹치면 바꿔서 얻을 것이 없다</Hi>
    </Stage>
  );
};

// ── 12장 ───────────────────────────────────────────────────────────────────
const Baselines: React.FC<Timing> = ({ marks }) => {
  const [first, copy, ridge, trained, worse, rival, pct, note] = useMarks(marks, 8);
  const S = 1.1;
  return (
    <Stage>
      <Head>값 오차(MAE)를 한 줄에 세우면</Head>
      <PBar y={60} a={first} label="파운데이션 모델 다섯" n="0.353-0.370" frac={0.37 / S} lo={0.353 / S} />
      <PBar y={132} a={ridge} label="릿지 회귀 · 지난 값 몇 개의 가중합" n="0.416" frac={0.416 / S} color={C.gray} />
      <PBar y={204} a={copy} label="직전 값을 그대로 베끼기" n="0.467" frac={0.467 / S} color={C.gray} />
      <PBar y={276} a={trained} label="따로 학습한 모델 넷" n="0.560-1.043" frac={1.043 / S} lo={0.56 / S} color={OTH} />
      <Hi y={356} a={worse} tone="oth" size={28}>따로 학습한 모델이 '그대로 베끼기'보다 못했다</Hi>
      <Row y={462} a={rival} v="맞수" name="릿지 회귀" h={62} vw={190} nw={698} />
      <Row y={524} a={pct} v="11-15%" name="파운데이션 모델이 그보다 낮은 정도" h={62} vw={190} nw={698} color={INK} />
      <Rule y={586} a={pct} />
      <Note y={604} a={note} size={26}>좋은 결과지만 0.353 대 0.560이 주는 인상만큼은 아니다</Note>
    </Stage>
  );
};

const Caveats: React.FC<Timing> = ({ marks }) => {
  const [second, sep, won, half, cause, timing, third, two, point, self] = useMarks(marks, 10);
  return (
    <Stage>
      <Head>간격 정보는 어디에 쓰였나</Head>
      <Item y={52} a={second} i={2} size={30}>간격은 값 예측을 거의 돕지 않았다</Item>
      <Chip x={0} y={116} w={180} h={46} a={sep} size={24}>CTSM 1.0</Chip>
      <Chip x={192} y={116} w={200} h={46} a={sep} size={24}>TimesFM 2.5</Chip>
      <Sm x={408} y={120} w={480} a={sep} size={25}>값을 예측할 때 간격을 보지 않는다</Sm>
      <Sm y={170} a={won} color={INK} size={27}>그런데도 이벤트 방식이 이겼다</Sm>
      <Row y={214} a={half} v="0.5%" name="미만 · 간격을 함께 볼 때와 뗄 때의 차이" h={62} vw={220} nw={668} />
      <Hi y={288} a={cause} size={27}>값 예측의 이득은 지어낸 눈금이 사라져서 생겼다</Hi>
      <Sm y={384} a={timing} size={26}>간격 정보가 일하는 곳: 다음 관측이 언제 올지</Sm>
      <Rule y={434} a={third} />
      <Item y={444} a={third} i={3} size={30}>확인한 범위가 좁다</Item>
      <Row y={508} a={two} v="2 / 9" name="격차를 통계로 확인한 계열" h={60} vw={220} nw={668} />
      <Row y={568} a={point} v="점 예측" name="불확실성은 재지 않았다" h={60} vw={220} nw={668} />
      <Rule y={628} a={point} />
      <Sm y={642} a={self} size={25}>논문이 스스로 한계로 적은 내용이다</Sm>
    </Stage>
  );
};

// ── 13장 ───────────────────────────────────────────────────────────────────
const Summary: React.FC<Timing> = ({ marks }) => {
  const [input, nofill, gap, five, free, tryIt, cost, but1, but2] = useMarks(marks, 9);
  const r = (i: number, a: number, v: string, name: string, color?: string) => <Row y={60 + i * 62} a={a} v={v} name={name} h={62} vw={230} nw={658} color={color} />;
  return (
    <Stage>
      <Head>오늘의 정리</Head>
      {r(0, input, "입력", "새 모델이 아니라 넣는 것을 바꿨다", INK)}
      {r(1, nofill, "빈칸 0개", "관측을 차례대로 넣는다")}
      {r(2, gap, "+ 간격", "값 옆에 직전 관측과의 간격")}
      {r(3, five, "5 / 5", "다섯 모델 모두 값 오차가 줄었다")}
      {r(4, free, "학습 0회", "구조 변경도 없다")}
      <Rule y={370} a={free} />
      <Hi y={392} a={tryIt} size={27}>관측이 드문드문한 데이터라면 관측 순서대로 먼저 넣어 보자</Hi>
      <Sm y={496} a={cost} size={26}>드는 것: 입력을 바꾸는 코드 몇 줄</Sm>
      <Rule y={552} a={but1} />
      <Sm y={568} a={but1} color={OTH} size={26}>관측이 눈금과 겹치는 데이터에서는 기대할 것이 없다</Sm>
      <Sm y={616} a={but2} color={OTH} size={26}>사건의 종류를 맞히는 일은 학습한 점 과정 모델이 낫다</Sm>
    </Stage>
  );
};

export const TsirrFolder: React.FC = () => (
  <Episode name="tsfm-irregular-time-series" prefix="ti" items={[
    ["irregular", Irregular, 720, 5], ["tsfm", Tsfm, 720, 7], ["grid", Grid, 720, 6], ["grid-cost", GridCost, 720, 8],
    ["event", Event, 720, 6], ["decode", Decode, 720, 6], ["compare", Compare, 720, 8], ["bench", Bench, 720, 7],
    ["result-bars", ResultBars, 720, 7], ["vs-trained", VsTrained, 720, 5], ["easytpp", EasyTpp, 720, 8], ["where", Where, 720, 7],
    ["baselines", Baselines, 720, 8], ["caveats", Caveats, 720, 10], ["summary", Summary, 720, 9],
  ]} />
);
