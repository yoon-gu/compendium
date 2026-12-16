// TabDiff 회차 — 그림 화면 스물세 편. 캔버스 888x720(수식이 함께 뜨는 두 편은 560), 세로 슬라이드 본문 폭에 1:1 로 박힌다.
// 소품(At·Num·Row·Code·useMarks)은 CellGemma 회차 것을 그대로 쓴다.
// 색 약속: 숫자 열 = 잉크(초록), 범주 열 = 호박색. 처음부터 끝까지 이 뜻으로만 쓴다. 잉크는 script.md 머리말의 `잉크:` 와 같다.
// 숫자는 전부 논문(arXiv 2410.20626v3)의 표에서 옮겼고, 나타나는 순서는 나레이션이 부르는 순서다(figures/timing.py 의 RULES 와 짝).
import React from "react";
import { Arrow, C, Stage, Timing } from "../lib/ui";
import { Episode } from "../lib/episode";
import { At, Code, MONO, Num, Row, SERIF, useMarks } from "../cellgemma/parts";

const INK = "#8FC7A4";          // 숫자 열, 그리고 이 회차의 잉크
const INK_T = "#212A25";
const CAT = C.warn;             // 범주 열
const CAT_T = C.warnT;
const W = 888;

/** 머리글은 처음부터 떠 있다 — 첫 언급이 늦은 화면에서 클립 자리가 비어 보이지 않게. */
const Head: React.FC<{ a?: number; children: React.ReactNode }> = ({ a = 1, children }) => (
  <At x={0} y={10} w={W} a={a} style={{ fontSize: 32, lineHeight: "44px", color: C.gray }}>{children}</At>
);

const Note: React.FC<{ y: number; a: number; size?: number; color?: string; x?: number; w?: number; children: React.ReactNode }> = ({ y, a, size = 29, color = C.sub, x = 0, w = W, children }) => (
  <At x={x} y={y} w={w} a={a} style={{ fontSize: size, lineHeight: 1.45, color }}>{children}</At>
);

const Rule: React.FC<{ y: number; a: number }> = ({ y, a }) => <At x={0} y={y} w={W} h={2} a={a} style={{ background: C.line }} />;

/** 한 줄 강조. 왼쪽 굵은 괘선 + 평면 바탕. */
const Hi: React.FC<{ y: number; a?: number; size?: number; tone?: "ink" | "cat" | "bad"; children: React.ReactNode }> = ({ y, a = 1, size = 32, tone = "ink", children }) => {
  const col = { ink: INK, cat: CAT, bad: C.bad }[tone];
  const bg = { ink: INK_T, cat: CAT_T, bad: C.badT }[tone];
  return (
    <At x={0} y={y} w={W} a={a} style={{ boxSizing: "border-box", borderLeft: `8px solid ${col}`, background: bg, padding: "20px 24px", fontSize: size, fontWeight: 800, lineHeight: 1.35, color: tone === "ink" ? INK : C.txt }}>
      {children}
    </At>
  );
};

type Kind = "num" | "cat" | "mask" | "plain" | "bad" | "ghost" | "fix" | "catfix";
/** 표의 한 칸. 숫자 열은 잉크, 범주 열은 호박색, 가려진 칸은 어두운 바탕. */
const Cell: React.FC<{ x: number; y: number; w: number; h?: number; a?: number; kind?: Kind; size?: number; children?: React.ReactNode }> = ({ x, y, w, h = 56, a = 1, kind = "plain", size = 28, children }) => {
  const col = { num: INK, cat: CAT, mask: C.gray, plain: C.txt, bad: C.bad, ghost: C.gray, fix: C.paper, catfix: C.paper }[kind];
  const bg = { num: INK_T, cat: CAT_T, mask: C.track, plain: C.soft, bad: C.badT, ghost: "transparent", fix: INK, catfix: CAT }[kind];
  return (
    <At x={x} y={y} w={w} h={h} a={a} style={{ boxSizing: "border-box", border: kind === "ghost" ? "none" : `2px solid ${C.line}`, background: bg, color: col, fontSize: size, lineHeight: `${h - 4}px`, textAlign: "center", fontFamily: kind === "mask" ? MONO : undefined, fontWeight: kind === "fix" || kind === "catfix" ? 800 : 400, whiteSpace: "nowrap", overflow: "hidden" }}>
      {children}
    </At>
  );
};
const M = "[MASK]";

/** 한 행의 칸들. x0 부터 폭 w 씩. */
const Cells: React.FC<{ x0?: number; y: number; w: number; h?: number; a?: number; size?: number; items: [string, Kind][] }> = ({ x0 = 0, y, w, h, a = 1, size, items }) => (
  <>
    {items.map(([t, k], i) => <Cell key={i} x={x0 + i * w} y={y} w={w} h={h} a={a} kind={k} size={k === "mask" && t === M ? 24 : size}>{t}</Cell>)}
  </>
);

/** f(t)(0-1)를 a 만큼 그린 곡선. 그림판 왼쪽 아래가 원점. */
const Curve: React.FC<{ x: number; y: number; w: number; h: number; f: (t: number) => number; a?: number; color?: string; lw?: number; dash?: boolean }> = ({ x, y, w, h, f, a = 1, color = INK, lw = 5, dash }) => {
  const n = 90, k = Math.round(n * a);
  const pts = Array.from({ length: k + 1 }, (_, i) => `${(w * i) / n},${h - h * Math.min(1, Math.max(0, f(i / n)))}`).join(" ");
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible", opacity: k > 0 ? 1 : 0 }} width={w} height={h}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={lw} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ? "10 9" : undefined} />
    </svg>
  );
};

const Axes: React.FC<{ x: number; y: number; w: number; h: number; a?: number }> = ({ x, y, w, h, a = 1 }) => (
  <>
    <At x={x} y={y} w={2} h={h} a={a} style={{ background: C.gray }} />
    <At x={x} y={y + h} w={w} h={2} a={a} style={{ background: C.gray }} />
  </>
);

const Dot: React.FC<{ x: number; y: number; r?: number; a?: number; color?: string }> = ({ x, y, r = 10, a = 1, color = INK }) => (
  <At x={x - r} y={y - r} w={r * 2} h={r * 2} a={a} style={{ background: color, borderRadius: r }} />
);

/** 이름표와 숫자가 한 줄, 띠가 그 아래인 낮은 막대. */
const CBar: React.FC<{ y: number; a: number; label: React.ReactNode; n: string; frac: number; color?: string }> = ({ y, a, label, n, frac, color = INK }) => (
  <>
    <At x={0} y={y} w={640} a={a} style={{ fontSize: 30, lineHeight: "42px" }}>{label}</At>
    <At x={0} y={y} w={W} a={a} style={{ textAlign: "right", fontFamily: SERIF, fontWeight: 700, fontSize: 38, lineHeight: "42px", color: color === C.gray || color === C.sub ? C.txt : color }}>{n}</At>
    <At x={0} y={y + 46} w={W} h={18} a={a} style={{ background: C.track }} />
    <At x={0} y={y + 46} w={Math.max(6, W * frac * a)} h={18} a={a} style={{ background: color }} />
  </>
);

/** 번호가 붙은 항목 머리. */
const Item: React.FC<{ y: number; a: number; i: number; size?: number; children: React.ReactNode }> = ({ y, a, i, size = 34, children }) => (
  <>
    <At x={0} y={y} w={56} a={a} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 48, lineHeight: "56px", color: INK }}>{i}</At>
    <At x={66} y={y} w={W - 66} a={a} style={{ fontSize: size, fontWeight: 800, lineHeight: "56px" }}>{children}</At>
  </>
);

const Sm: React.FC<{ x?: number; y: number; a: number; w?: number; color?: string; align?: "left" | "center" | "right"; size?: number; children: React.ReactNode }> = ({ x = 0, y, a, w = W, color = C.gray, align = "left", size = 27, children }) => (
  <At x={x} y={y} w={w} a={a} style={{ fontSize: size, lineHeight: "38px", color, textAlign: align, whiteSpace: "nowrap" }}>{children}</At>
);

// 논문의 거듭제곱 평균 스케줄. 0-1 로 눌러 그린다.
const SMIN = 0.002, SMAX = 80;
const sigma = (t: number, r: number) => (SMIN ** (1 / r) + t * (SMAX ** (1 / r) - SMIN ** (1 / r))) ** r / SMAX;

// ── 2장 ────────────────────────────────────────────────────────────────────
const SynthWhy: React.FC<Timing> = ({ marks }) => {
  const [name, same, nobody, use, more, fill] = useMarks(marks, 6);
  const cols: [string, Kind][] = [["나이", "ghost"], ["혈압", "ghost"], ["성별", "ghost"], ["진단", "ghost"]];
  const row = (v: string[]): [string, Kind][] => [[v[0], "num"], [v[1], "num"], [v[2], "cat"], [v[3], "cat"]];
  return (
    <Stage>
      <Head>합성 데이터 = 진짜를 닮게 지어낸 표</Head>
      <Sm y={62} a={1}>진짜 표</Sm>
      <Cells y={100} w={100} h={40} items={cols} size={25} />
      <Cells y={140} w={100} h={48} items={row(["42", "118", "남성", "고혈압"])} size={26} />
      <Cells y={188} w={100} h={48} items={row(["67", "141", "여성", "당뇨"])} size={26} />
      <Cells y={236} w={100} h={48} items={row(["35", "109", "여성", "정상"])} size={26} />
      <At x={400} y={178} w={88} a={name} style={{ textAlign: "center", fontSize: 44, color: INK }}>→</At>
      <Sm x={488} y={62} a={name} color={INK}>가짜 표</Sm>
      <Cells x0={488} y={100} w={100} h={40} a={name} items={cols} size={25} />
      <Cells x0={488} y={140} w={100} h={48} a={name} items={row(["44", "121", "남성", "고혈압"])} size={26} />
      <Cells x0={488} y={188} w={100} h={48} a={name} items={row(["63", "138", "여성", "당뇨"])} size={26} />
      <Cells x0={488} y={236} w={100} h={48} a={name} items={row(["31", "112", "남성", "정상"])} size={26} />
      <Row y={310} a={same} v="조건 1" name="통계적 성질은 같게" note="나이↑ 혈압↑" h={72} vw={190} nw={440} />
      <Row y={382} a={nobody} v="조건 2" name="실제 사람은 0명" note="베끼지 않는다" h={72} vw={190} nw={440} />
      <Rule y={456} a={use} />
      <Sm y={468} a={use}>쓸모</Sm>
      <Row y={508} a={use} v="나누기" name="개인정보 걱정 없이 공유" h={66} vw={190} nw={690} />
      <Row y={574} a={more} v="늘리기" name="데이터가 모자랄 때" h={66} vw={190} nw={690} />
      <Row y={640} a={fill} v="채우기" name="표의 빈칸(결측값)" h={66} vw={190} nw={690} />
    </Stage>
  );
};

// ── 3장 ────────────────────────────────────────────────────────────────────
const TableHard: React.FC<Timing> = ({ marks }) => {
  const [pixel, token, mixed, shape, both] = useMarks(marks, 5);
  const grays = ["#2B2B2B", "#4A4A4A", "#707070", "#9A9A9A", "#C4C4C4", "#8A8A8A", "#5C5C5C", "#3A3A3A"];
  return (
    <Stage>
      <Head>한 칸에 들어가는 값이 무엇인가</Head>
      <At x={0} y={70} w={140} a={pixel} style={{ fontSize: 34, fontWeight: 800 }}>사진</At>
      {grays.map((g, i) => <At key={i} x={150 + i * 62} y={66} w={56} h={56} a={pixel} style={{ background: g }} />)}
      <Sm x={150} y={126} a={pixel}>전부 픽셀 · 연속된 숫자</Sm>
      <At x={0} y={184} w={140} a={token} style={{ fontSize: 34, fontWeight: 800 }}>문장</At>
      <Cells x0={150} y={180} w={86} a={token} items={["표", "의", "열", "은", "다", "같지", "않다"].map((t) => [t, "plain"] as [string, Kind])} />
      <Sm x={150} y={240} a={token}>전부 토큰 · 모든 칸이 같은 사전에서</Sm>
      <At x={0} y={298} w={140} a={mixed} style={{ fontSize: 34, fontWeight: 800 }}>표</At>
      <Cells x0={150} y={294} w={123} a={mixed} items={[["42", "num"], ["회사원", "cat"], ["3,800", "num"], ["여성", "cat"], ["118", "num"], ["서울", "cat"]]} />
      <Sm x={150} y={354} a={mixed}><span style={{ color: INK }}>숫자</span>와 <span style={{ color: CAT }}>범주</span>가 한 줄에 섞인다</Sm>
      <Rule y={408} a={shape} />
      <Sm x={0} y={420} a={shape} w={400}>소득 · 한쪽으로 길게 늘어진다</Sm>
      <Axes x={0} y={464} w={400} h={110} a={shape} />
      <Curve x={0} y={464} w={400} h={110} a={shape} f={(x) => 15 * x * Math.exp(-6 * x)} />
      <Sm x={488} y={420} a={shape} w={400}>나이 · 비교적 고르게 퍼진다</Sm>
      <Axes x={488} y={464} w={400} h={110} a={shape} />
      <Curve x={488} y={464} w={400} h={110} a={shape} f={(x) => 0.62 * Math.exp(-(((x - 0.5) / 0.42) ** 6))} />
      <Hi y={610} a={both} size={31}>종류가 섞여 있고, 같은 숫자 열끼리도 분포가 다르다</Hi>
    </Stage>
  );
};

// ── 4장 ────────────────────────────────────────────────────────────────────
const Diffusion: React.FC<Timing> = ({ marks }) => {
  const [v42, v43, v51, lost, back, fresh] = useMarks(marks, 6);
  const arrow = (x: number, y: number, a: number, col = C.gray) => <At x={x} y={y} w={56} a={a} style={{ textAlign: "center", fontSize: 38, lineHeight: "84px", color: col }}>→</At>;
  return (
    <Stage>
      <Head>숫자 하나를 망가뜨렸다가 되살린다</Head>
      <Sm y={62} a={v42}>망가뜨리는 방향 · 잡음을 더한다</Sm>
      <Cell x={0} y={106} w={180} h={84} a={v42} kind="num" size={46}>42</Cell>
      {arrow(180, 106, v43)}
      <Cell x={236} y={106} w={180} h={84} a={v43} kind="num" size={46}>43</Cell>
      {arrow(416, 106, v51)}
      <Cell x={472} y={106} w={180} h={84} a={v51} kind="num" size={46}>51</Cell>
      {arrow(652, 106, lost)}
      <Cell x={708} y={106} w={180} h={84} a={lost} kind="mask" size={46}>?</Cell>
      <Sm x={0} y={196} w={180} a={v42} align="center">나이</Sm>
      <Sm x={236} y={196} w={180} a={v43} align="center">잡음 조금</Sm>
      <Sm x={472} y={196} w={180} a={v51} align="center">잡음 더</Sm>
      <Sm x={708} y={196} w={180} a={lost} align="center">알 수 없다</Sm>
      <Rule y={262} a={back} />
      <Sm y={278} a={back} color={INK}>모델이 배우는 방향 · 잡음을 걷어 낸다</Sm>
      <Cell x={0} y={322} w={180} h={84} a={back} kind="mask" size={46}>?</Cell>
      {arrow(180, 322, back, INK)}
      <Cell x={236} y={322} w={180} h={84} a={back} kind="num" size={46}>51</Cell>
      {arrow(416, 322, back, INK)}
      <Cell x={472} y={322} w={180} h={84} a={back} kind="num" size={46}>43</Cell>
      {arrow(652, 322, back, INK)}
      <Cell x={708} y={322} w={180} h={84} a={back} kind="num" size={46}>42</Cell>
      <Rule y={446} a={fresh} />
      <Sm y={462} a={fresh}>다 배우고 나면</Sm>
      <Cell x={0} y={506} w={300} h={84} a={fresh} kind="mask" size={32}>순수한 잡음</Cell>
      <At x={300} y={506} w={88} a={fresh} style={{ textAlign: "center", fontSize: 38, lineHeight: "84px", color: INK }}>→</At>
      <Cell x={388} y={506} w={300} h={84} a={fresh} kind="fix" size={34}>새 숫자 37</Cell>
      <Note y={622} a={fresh}>그림 모델이 회색 모래알에서 사진을 꺼내는 것과 같은 원리</Note>
    </Stage>
  );
};

const Masking: React.FC<Timing> = ({ marks }) => {
  const [cant, mask, all, guess, name] = useMarks(marks, 5);
  const full: [string, Kind][] = [["남성", "cat"], ["회사원", "cat"], ["서울", "cat"], ["기혼", "cat"], ["대졸", "cat"]];
  const half: [string, Kind][] = [["남성", "cat"], [M, "mask"], ["서울", "cat"], [M, "mask"], ["대졸", "cat"]];
  const lab = (y: number, a: number, t: string) => <At x={0} y={y} w={140} a={a} style={{ fontFamily: MONO, fontSize: 28, lineHeight: "60px", color: C.gray }}>{t}</At>;
  return (
    <Stage>
      <Head>범주에는 잡음을 더할 수 없다</Head>
      <At x={0} y={64} w={W} h={72} a={cant} style={{ boxSizing: "border-box", borderLeft: `8px solid ${C.bad}`, background: C.badT, fontFamily: MONO, fontSize: 34, lineHeight: "72px", paddingLeft: 24, color: C.bad }}>"남성" + 0.3 = ?</At>
      <Sm y={156} a={mask}>그래서 값을 가린다 · 시간이 갈수록 가려진 칸이 는다</Sm>
      {lab(200, mask, "t = 0")}
      <Cells x0={148} y={200} w={148} h={60} a={mask} items={full} />
      {lab(268, mask, "t = 0.5")}
      <Cells x0={148} y={268} w={148} h={60} a={mask} items={half} />
      {lab(336, all, "t = 1")}
      <Cells x0={148} y={336} w={148} h={60} a={all} items={full.map(() => [M, "mask"] as [string, Kind])} />
      <Rule y={430} a={guess} />
      <Sm y={446} a={guess} color={INK}>모델이 배우는 것 · 가려진 칸에 무엇이 있었나</Sm>
      {lab(492, guess, "맞히기")}
      <Cells x0={148} y={492} w={148} h={60} a={guess} items={[["남성", "cat"], ["회사원?", "catfix"], ["서울", "cat"], ["기혼?", "catfix"], ["대졸", "cat"]]} />
      <Hi y={604} a={name} tone="cat">마스킹 확산 = 가리고, 가려진 칸을 맞힌다</Hi>
    </Stage>
  );
};

// ── 5장 ────────────────────────────────────────────────────────────────────
const Schedule: React.FC<Timing> = ({ marks }) => {
  const [axis, curve, name, sig, alp, same] = useMarks(marks, 6, [1]);
  return (
    <Stage>
      <Head>시간 t 는 0 에서 1 까지</Head>
      <Sm x={84} y={62} a={axis}>↑ 망가진 정도</Sm>
      <Axes x={70} y={104} w={540} h={220} a={axis} />
      <Sm x={70} y={330} a={axis}>t = 0 깨끗</Sm>
      <Sm x={70} y={330} w={540} a={axis} align="right">t = 1 완전히 망가짐</Sm>
      <Curve x={70} y={104} w={540} h={220} a={curve} f={(t) => t ** 0.35} color={C.sub} dash />
      <Curve x={70} y={104} w={540} h={220} a={curve} f={(t) => t ** 3} color={C.sub} dash />
      <Sm x={640} y={112} a={curve}>처음부터 빨리</Sm>
      <Sm x={640} y={272} a={curve}>끝에 몰아서</Sm>
      <At x={640} y={170} w={248} a={name} style={{ fontSize: 31, fontWeight: 800, lineHeight: 1.35, color: INK }}>이 곡선이<br />노이즈 스케줄</At>
      <Row y={388} a={sig} v="σ(t)" name="숫자 열 · 잡음의 세기" mono color={INK} h={76} vw={170} nw={718} />
      <Row y={464} a={alp} v="α(t)" name="범주 열 · 안 가려지고 남을 확률" mono color={CAT} h={76} vw={170} nw={718} />
      <Rule y={540} a={alp} />
      <Hi y={570} a={same} tone="bad" size={31}>보통은 사람이 곡선 하나를 골라 모든 열에 똑같이 쓴다</Hi>
    </Stage>
  );
};

// ── 6장 ────────────────────────────────────────────────────────────────────
const Prior: React.FC<Timing> = ({ marks }) => {
  const [two, syn, enc, ddpm, step, same] = useMarks(marks, 6);
  const names = ["나이", "혈압", "소득", "성별", "직업"];
  return (
    <Stage>
      <Head a={Math.max(two, 0.999)}>확산 모델로 표를 만든 앞선 두 갈래</Head>
      <At x={0} y={64} w={424} a={syn} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36 }}>TabSyn</At>
      <Note y={118} a={syn} w={424} size={29}>모든 열을 숫자 공간으로<br />옮긴 뒤 잡음 확산 하나</Note>
      <Cell x={0} y={218} w={110} a={syn}>표</Cell>
      <Sm x={110} y={226} w={36} a={syn} align="center">→</Sm>
      <Cell x={146} y={218} w={130} a={enc} kind="bad">인코더</Cell>
      <Sm x={276} y={226} w={36} a={syn} align="center">→</Sm>
      <Cell x={312} y={218} w={112} a={syn} kind="num">확산</Cell>
      <Sm y={288} a={enc} w={424} color={C.bad}>인코더를 따로 학습 · 두 단계</Sm>
      <At x={464} y={64} w={424} a={ddpm} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36 }}>TabDDPM</At>
      <Note x={464} y={118} a={ddpm} w={424} size={29}>숫자 열과 범주 열에<br />확산을 따로 건다</Note>
      <Cell x={464} y={218} w={206} a={ddpm} kind="num">숫자 · 잡음</Cell>
      <Cell x={682} y={218} w={206} a={ddpm} kind="cat">범주 · 따로</Cell>
      <Sm x={464} y={288} a={step} w={424} color={C.bad}>정해진 스텝에서만 · 이산 시간</Sm>
      <Rule y={352} a={same} />
      <Sm y={368} a={same}>둘이 똑같이 놓친 것 · 열마다 분포가 다르다</Sm>
      {names.map((n, i) => (
        <React.Fragment key={n}>
          <Axes x={i * 184} y={420} w={150} h={90} a={same} />
          <Curve x={i * 184} y={420} w={150} h={90} a={same} f={(t) => t ** 2} color={C.sub} lw={4} />
          <Sm x={i * 184} y={516} w={150} a={same} align="center">{n}</Sm>
        </React.Fragment>
      ))}
      <Hi y={588} a={same} tone="bad">모든 열이 같은 속도로 망가지고 되살아난다</Hi>
    </Stage>
  );
};

// ── 7장 ────────────────────────────────────────────────────────────────────
const Joint: React.FC<Timing> = ({ marks }) => {
  const [three, one, clock, cont, trans, noenc] = useMarks(marks, 6);
  const lab = (y: number, a: number, t: string) => <At x={0} y={y} w={140} a={a} style={{ fontFamily: MONO, fontSize: 28, lineHeight: "60px", color: C.gray }}>{t}</At>;
  return (
    <Stage>
      {["시계 하나", "열마다 스케줄", "고치는 샘플러"].map((t, i) => (
        <At key={t} x={i * 300} y={10} w={290} a={three} style={{ fontSize: 29, lineHeight: "40px", color: i === 0 && one > 0.5 ? INK : C.gray, fontWeight: i === 0 && one > 0.5 ? 800 : 400 }}>
          <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 34 }}>{i + 1}</span> {t}
        </At>
      ))}
      <Rule y={62} a={three} />
      <Sm y={76} a={one}>한 행을 통째로, 같은 시각만큼 망가뜨린다</Sm>
      {lab(120, one, "t = 0")}
      <Cells x0={148} y={120} w={148} h={60} a={one} items={[["42", "num"], ["118", "num"], ["3,800", "num"], ["여성", "cat"], ["회사원", "cat"]]} />
      {lab(188, clock, "t = 0.5")}
      <Cells x0={148} y={188} w={148} h={60} a={clock} items={[["47.3", "num"], ["131.6", "num"], ["2,950", "num"], [M, "mask"], ["회사원", "cat"]]} />
      {lab(256, clock, "t = 1")}
      <Cells x0={148} y={256} w={148} h={60} a={clock} items={[["잡음", "mask"], ["잡음", "mask"], ["잡음", "mask"], [M, "mask"], [M, "mask"]]} />
      <Note y={332} a={clock} size={28}><span style={{ color: INK }}>숫자는 잡음</span>, <span style={{ color: CAT }}>범주는 마스크</span>. 시계는 하나</Note>
      <Rule y={392} a={cont} />
      <Sm x={0} y={406} a={cont} w={400}>이산 시간 · 정해진 스텝만</Sm>
      {Array.from({ length: 7 }, (_, i) => <Dot key={i} x={8 + i * 64} y={464} r={7} a={cont} color={C.gray} />)}
      <Sm x={488} y={406} a={cont} w={400} color={INK}>연속 시간 · 어느 시각이든</Sm>
      <At x={488} y={460} w={400} h={8} a={cont} style={{ background: INK }} />
      <Note y={488} a={cont} size={28}>몇 걸음에 되살릴지를 나중에 고를 수 있다</Note>
      <Row y={552} a={trans} v="1대" name="트랜스포머가 둘을 함께 푼다" h={76} vw={170} nw={718} />
      <Row y={628} a={noenc} v="0개" name="따로 학습하는 인코더" h={76} vw={170} nw={718} />
    </Stage>
  );
};

// ── 8장 ────────────────────────────────────────────────────────────────────
const PerColumn: React.FC<Timing> = ({ marks }) => {
  const [diff, self, rho, big, small, ends] = useMarks(marks, 6, [3, 4]);
  const px = 60, py = 196, pw = 540, ph = 320;
  return (
    <Stage>
      <Head>숫자 열의 잡음 세기 σ(t)</Head>
      {["나이", "혈압", "소득"].map((n, i) => (
        <Cell key={n} x={i * 212} y={62} w={200} h={52} a={diff} kind="num">{n} · ρ<sub>{i + 1}</sub></Cell>
      ))}
      <Sm x={650} y={70} a={rho}>열마다 ρ 하나</Sm>
      <Note y={128} a={self} size={28} color={INK}>ρ 는 사람이 정하지 않는다. 모델이 학습하며 정한다</Note>
      <Axes x={px} y={py} w={pw} h={ph} a={rho} />
      <Sm x={px} y={py + ph + 6} a={rho}>t = 0</Sm>
      <Sm x={px} y={py + ph + 6} w={pw} a={rho} align="right">t = 1</Sm>
      <Curve x={px} y={py} w={pw} h={ph} a={big} f={(t) => sigma(t, 7)} lw={6} />
      <Curve x={px} y={py} w={pw} h={ph} a={small} f={(t) => sigma(t, 1)} color={C.txt} lw={5} />
      <Curve x={px} y={py} w={pw} h={ph} a={small} f={(t) => sigma(t, 3)} color={C.gray} lw={4} dash />
      <At x={624} y={250} w={264} a={small} style={{ fontSize: 28, lineHeight: 1.4 }}><b>ρ = 1</b><br /><span style={{ color: C.sub }}>일찍부터 강하다</span></At>
      <At x={624} y={380} w={264} a={big} style={{ fontSize: 28, lineHeight: 1.4, color: INK }}><b>ρ = 7</b><br />늦게까지 약하다가<br />끝에서 급히 강해진다</At>
      <Dot x={px} y={py + ph} a={ends} color={C.txt} />
      <Dot x={px + pw} y={py} a={ends} color={C.txt} />
      <Hi y={588} a={ends} size={29}>출발점과 도착점은 같다. 사이를 지나는 곡선만 열마다 다르다</Hi>
    </Stage>
  );
};

const SigmaCalc: React.FC<Timing> = ({ marks }) => {
  const [range, half, r1, r3, r7, x16] = useMarks(marks, 6);
  const bar = (y: number, a: number, label: string, n: string, frac: number, col: string) => <CBar y={y} a={a} label={<span style={{ fontFamily: MONO }}>{label}</span>} n={n} frac={frac} color={col} />;
  return (
    <Stage>
      <Head>가장 약한 잡음과 가장 강한 잡음 사이를 굽은 길로 잇는다</Head>
      <At x={0} y={66} w={W} a={range} style={{ fontFamily: MONO, fontSize: 31, color: C.sub }}>σ_min = 0.002</At>
      <At x={0} y={66} w={W} a={range} style={{ fontFamily: MONO, fontSize: 31, color: C.sub, textAlign: "right" }}>σ_max = 80</At>
      <Rule y={118} a={half} />
      <Sm y={132} a={half}>t = 0.5, 시간이 딱 절반일 때 잡음의 세기</Sm>
      {bar(182, r1, "ρ = 1  곧은 직선", "40.0", 0.5, C.sub)}
      {bar(262, r3, "ρ = 3", "10.9", 10.9 / 80, C.sub)}
      {bar(342, r7, "ρ = 7", "2.5", 2.5 / 80, INK)}
      <Rule y={428} a={x16} />
      <At x={0} y={440} w={W} a={x16} style={{ fontSize: 32, lineHeight: "96px", color: C.sub }}>같은 시각인데 잡음의 세기가 <Num size={68} color={INK}>16배</Num> 차이</At>
    </Stage>
  );
};

const MaskCalc: React.FC<Timing> = ({ marks }) => {
  const [k, formula, k1, k3, k05, hold] = useMarks(marks, 6);
  const strip = (y: number, a: number, label: string, n: number, kept: number, frac: string) => (
    <>
      <At x={0} y={y} w={170} a={a} style={{ fontFamily: MONO, fontSize: 31, lineHeight: "52px" }}>{label}</At>
      {Array.from({ length: n }, (_, i) => <At key={i} x={180 + (i * 520) / n} y={y} w={520 / n - 6} h={52} a={a} style={{ boxSizing: "border-box", background: i < kept ? CAT : C.track, border: `2px solid ${i < kept ? CAT : C.line}` }} />)}
      <At x={0} y={y} w={W} a={a} style={{ textAlign: "right", fontFamily: SERIF, fontWeight: 700, fontSize: 40, lineHeight: "52px", color: CAT }}>{frac}</At>
    </>
  );
  return (
    <Stage>
      <Head>t = 0.5 에서 아직 안 가려지고 남은 칸</Head>
      {["성별", "직업", "지역"].map((n, i) => (
        <Cell key={n} x={i * 212} y={62} w={200} h={52} a={k} kind="cat">{n} · k<sub>{i + 1}</sub></Cell>
      ))}
      <Sm x={650} y={70} a={k}>열마다 k 하나</Sm>
      <At x={0} y={132} w={W} a={formula} style={{ fontSize: 30, color: C.sub }}>남을 확률 = 1 − t<sup>k</sup> · 색칠한 칸이 남은 칸</At>
      {strip(198, k1, "k = 1", 8, 4, "1/2")}
      {strip(274, k3, "k = 3", 8, 7, "7/8")}
      {strip(350, k05, "k = 0.5", 10, 3, "약 3/10")}
      <Hi y={440} a={hold} tone="cat" size={29}>k 가 큰 열은 늦게까지 버티고, 작은 열은 일찍 가려진다</Hi>
    </Stage>
  );
};

const WhyHelps: React.FC<Timing> = ({ marks }) => {
  const [two, cap, gen, first, order, job] = useMarks(marks, 6);
  const seg = (y: number, a: number, ws: number[]) => {
    let x = 0;
    return ws.map((w, i) => {
      const el = <At key={i} x={x} y={y} w={W * w - 4} h={30} a={a} style={{ background: [INK, "#6FA588", INK, "#6FA588", INK][i] }} />;
      x += W * w;
      return el;
    });
  };
  return (
    <Stage>
      <Head a={Math.max(two, 0.999)}>열마다 속도가 다르면 좋은 점 둘</Head>
      <Item y={62} a={cap} i={1}>학습할 때 · 힘을 알맞게 나눠 쓴다</Item>
      <Sm y={128} a={cap}>고정 스케줄 · 모든 열에 똑같이</Sm>
      {seg(168, cap, [0.2, 0.2, 0.2, 0.2, 0.2])}
      <Sm y={212} a={cap} color={INK}>배운 스케줄 · 열마다 알맞게</Sm>
      {seg(252, cap, [0.12, 0.3, 0.1, 0.33, 0.15])}
      <Rule y={312} a={gen} />
      <Item y={326} a={gen} i={2}>만들 때 · 되살아나는 순서가 생긴다</Item>
      <Sm y={392} a={first}>늦게 망가진 열이 먼저 돌아온다</Sm>
      <Sm x={0} y={452} a={first}>t = 1</Sm>
      <Sm x={0} y={452} w={W} a={first} align="right">t = 0</Sm>
      <At x={90} y={470} w={700} h={4} a={first} style={{ background: C.line }} />
      <Cell x={110} y={444} w={130} a={first} kind="cat">직업</Cell>
      <Cell x={290} y={444} w={130} a={order} kind="cat">학력</Cell>
      <Cell x={470} y={444} w={130} a={order} kind="num">소득</Cell>
      <Cell x={650} y={444} w={130} a={order} kind="num">지출</Cell>
      <Note y={518} a={order} size={28}>먼저 정해진 열을 보고 나머지 열을 맞힌다</Note>
      <Hi y={588} a={job} size={30}>직업이 먼저 정해지면 소득을 맞히기 쉽다 (비유)</Hi>
    </Stage>
  );
};

const CodeDiff: React.FC<Timing> = ({ marks }) => {
  const [cons, vec, cat, loss, n, fifteen] = useMarks(marks, 6);
  return (
    <Stage>
      <Head>스케줄 코드에서 달라진 두 줄</Head>
      <Sm y={60} a={cons}>보통 방식 · 모든 열이 같은 값</Sm>
      <Code y={100} a={cons} size={28} rule={C.gray}>{`RHO = 7.0                # 숫자 열 전부
p_mask = t               # 범주 열 전부`}</Code>
      <Sm y={246} a={vec} color={INK}>TabDiff · 열마다 하나씩, 학습으로 정한다</Sm>
      <Code y={286} a={vec} size={28} rule={INK}>{`rho = Parameter(n_num)   # 숫자 열마다 하나`}</Code>
      <Code y={368} a={cat} size={28} rule={CAT}>{`k = Parameter(n_cat)     # 범주 열마다 하나
p_mask = t ** k`}</Code>
      <Row y={514} a={loss} v="손실" name="본체와 같은 손실로 함께 배운다" h={66} vw={170} nw={718} />
      <Row y={580} a={n} v="추가" name="매개변수는 열 수만큼" h={66} vw={170} nw={718} />
      <Row y={646} a={fifteen} v="+15" name="열이 15개인 표라면" h={66} vw={170} nw={718} color={INK} />
    </Stage>
  );
};

// ── 9장 ────────────────────────────────────────────────────────────────────
const Sampler: React.FC<Timing> = ({ marks }) => {
  const [weak, lock, spread, back, remask, again, name] = useMarks(marks, 7);
  const lab = (y: number, a: number, t: React.ReactNode) => <At x={0} y={y} w={140} a={a} style={{ fontFamily: MONO, fontSize: 27, lineHeight: "56px", color: C.gray }}>{t}</At>;
  return (
    <Stage>
      <Head>한 번 맞힌 범주 칸은 끝까지 그대로 간다</Head>
      {lab(64, weak, "t")}
      <Cells x0={148} y={64} w={148} a={weak} items={[["44.8", "num"], ["131", "num"], ["여성", "cat"], [M, "mask"], ["의사", "cat"]]} />
      <Cell x={740} y={64} w={148} a={lock} kind="bad">의사 ✕</Cell>
      <Sm y={128} a={lock} color={C.bad}>초반에 잘못 맞혀도 고칠 기회가 없다</Sm>
      <Sm y={170} a={spread}>표는 열끼리 얽혀 있어 한 칸의 실수가 번진다</Sm>
      <Rule y={224} a={back} />
      <Sm y={238} a={back} color={CAT}>① 살짝 물러선다 · 잡음을 다시 더하고 몇 칸을 다시 가린다</Sm>
      <Sm x={0} y={296} a={back}>t = 1</Sm>
      <Sm x={0} y={296} w={W} a={back} align="right">t = 0</Sm>
      <At x={90} y={314} w={700} h={4} a={back} style={{ background: C.line }} />
      <Dot x={520} y={316} a={back} color={C.txt} />
      <Arrow x1={520} y1={292} x2={430} y2={292} a={back} color={CAT} lw={5} />
      <Arrow x1={430} y1={340} x2={650} y2={340} a={again} color={INK} lw={5} />
      <Sm y={362} a={again} color={INK}>② 거기서부터 되살린다 · 가려진 칸은 한 번 더 맞힌다</Sm>
      {lab(416, remask, <>t<sup>+</sup></>)}
      <Cells x0={148} y={416} w={148} a={remask} items={[["46.1", "num"], ["133", "num"], ["여성", "cat"], [M, "mask"], [M, "mask"]]} />
      {lab(484, again, "다음")}
      <Cells x0={148} y={484} w={148} a={again} items={[["45.2", "num"], ["130", "num"], ["여성", "cat"], ["서울", "cat"], ["교사", "catfix"]]} />
      <Hi y={588} a={name} size={30}>확률적 샘플러 · 걸음마다 조금 망가뜨렸다가 되살린다</Hi>
    </Stage>
  );
};

// ── 10장 ───────────────────────────────────────────────────────────────────
const Cfg: React.FC<Timing> = ({ marks }) => {
  const [cond, twice, none, push, name, omega] = useMarks(marks, 6);
  const ly = 330;
  return (
    <Stage>
      <Head>빈칸 하나를 나머지 열로 채운다</Head>
      <Cells y={64} w={177} a={cond} items={[["42", "num"], ["118", "num"], ["여성", "cat"], ["회사원", "cat"]]} />
      <Cell x={708} y={64} w={180} a={cond} kind="fix">소득 ?</Cell>
      <Sm y={130} a={cond}>나머지 열이 조건이다. 비어 있는 칸만 만든다</Sm>
      <Rule y={186} a={twice} />
      <Sm y={200} a={twice}>예측을 두 번 한다</Sm>
      <At x={60} y={ly} w={768} h={4} a={twice} style={{ background: C.line }} />
      <Sm x={90} y={258} w={300} a={none} align="center">아무것도 안 보고</Sm>
      <Dot x={240} y={ly + 2} r={12} a={none} color={C.gray} />
      <Sm x={330} y={258} w={300} a={twice} align="center" color={INK}>나머지 열을 보고</Sm>
      <Dot x={480} y={ly + 2} r={12} a={twice} />
      <Arrow x1={492} y1={ly + 2} x2={612} y2={ly + 2} a={push} lw={6} />
      <Dot x={624} y={ly + 2} r={15} a={push} color={C.txt} />
      <At x={240} y={ly + 22} w={240} h={3} a={push} style={{ background: C.gray }} />
      <Sm x={240} y={ly + 30} w={240} a={push} align="center">차이</Sm>
      <Sm x={500} y={ly + 30} w={388} a={push} color={C.txt}>차이의 ω 배만큼 더 민다</Sm>
      <Rule y={436} a={name} />
      <Row y={450} a={name} v="CFG" name="분류기 없는 유도" mono h={76} vw={170} nw={718} />
      <Note y={534} a={name} size={28}>그림 모델이 글 설명을 더 충실히 따르게 할 때 쓰는 기법</Note>
      <Row y={600} a={omega} v="ω = 0.6" name="논문이 쓴 미는 세기" mono h={76} vw={230} nw={658} color={INK} />
    </Stage>
  );
};

// ── 11장 ───────────────────────────────────────────────────────────────────
const rnd = (i: number) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };
const Metrics: React.FC<Timing> = ({ marks }) => {
  const [seven, eight, shape, trend, low] = useMarks(marks, 5);
  const bell = (m: number, s: number) => (x: number) => 0.9 * Math.exp(-(((x - m) / s) ** 2));
  return (
    <Stage>
      <Head>진짜와 얼마나 닮았는지 재는 지표 둘</Head>
      <Row y={58} a={seven} v="7" name="공개 데이터셋" h={62} vw={120} nw={768} />
      <Row y={120} a={eight} v="8" name="비교 상대 모델" h={62} vw={120} nw={768} />
      <Rule y={182} a={eight} />
      <At x={0} y={200} w={424} a={shape} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, color: INK }}>Shape</At>
      <Sm y={250} a={shape} w={424}>열 하나의 분포</Sm>
      <Axes x={0} y={300} w={400} h={170} a={shape} />
      <Curve x={0} y={300} w={400} h={170} a={shape} f={bell(0.45, 0.2)} color={C.sub} dash lw={4} />
      <Curve x={0} y={300} w={400} h={170} a={shape} f={bell(0.52, 0.22)} />
      <Sm y={478} a={shape} w={400} align="center">나이</Sm>
      <At x={464} y={200} w={424} a={trend} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, color: INK }}>Trend</At>
      <Sm x={464} y={250} a={trend} w={424}>열 두 개가 함께 움직이는 정도</Sm>
      <Axes x={488} y={300} w={400} h={170} a={trend} />
      {Array.from({ length: 16 }, (_, i) => {
        const x = (i + 0.5) / 16, yr = 0.15 + 0.6 * x + (rnd(i) - 0.5) * 0.24, yf = 0.2 + 0.52 * x + (rnd(i + 40) - 0.5) * 0.24;
        return (
          <React.Fragment key={i}>
            <At x={488 + 400 * x - 7} y={300 + 170 * (1 - yr) - 7} w={14} h={14} a={trend} style={{ boxSizing: "border-box", border: `3px solid ${C.sub}`, borderRadius: 7 }} />
            <Dot x={488 + 400 * x + 10} y={300 + 170 * (1 - yf)} r={7} a={trend} />
          </React.Fragment>
        );
      })}
      <Sm x={488} y={478} a={trend} w={400} align="center">나이 × 혈압</Sm>
      <Sm y={530} a={shape}>점선과 빈 점이 진짜, <span style={{ color: INK }}>실선과 찬 점이 가짜</span></Sm>
      <Hi y={596} a={low} size={31}>둘 다 오류율(%)이다. 낮을수록 진짜와 닮았다</Hi>
    </Stage>
  );
};

const Results: React.FC<Timing> = ({ marks }) => {
  const [avg, s1, s2, s3, t1, t2, t3, gain, fail] = useMarks(marks, 9);
  return (
    <Stage>
      <Head a={Math.max(avg, 0.999)}>일곱 데이터셋 평균 오류율(%) · 낮을수록 좋다</Head>
      <Sm y={56} a={s1}>Shape · 열 하나의 분포</Sm>
      <CBar y={92} a={s1} label="TabDDPM" n="16.93" frac={1} color={C.gray} />
      <CBar y={164} a={s2} label="TabSyn" n="1.35" frac={1.35 / 16.93} color={C.sub} />
      <CBar y={236} a={s3} label="TabDiff" n="1.17" frac={1.17 / 16.93} />
      <Sm y={316} a={t1}>Trend · 열 사이 관계</Sm>
      <CBar y={352} a={t1} label="TabDDPM" n="11.95" frac={11.95 / 16.93} color={C.gray} />
      <CBar y={424} a={t2} label="TabSyn" n="2.33" frac={2.33 / 16.93} color={C.sub} />
      <CBar y={496} a={t3} label="TabDiff" n="1.80" frac={1.8 / 16.93} />
      <Rule y={574} a={gain} />
      <At x={0} y={584} w={W} a={gain} style={{ fontSize: 29, lineHeight: "72px", color: C.sub }}>TabSyn 보다 Shape <Num size={44} color={INK}>−13.3%</Num>, Trend <Num size={60} color={INK}>−22.6%</Num></At>
      <Sm y={668} a={fail}>TabDDPM 은 News 와 Diabetes 에서 학습이 무너졌다</Sm>
    </Stage>
  );
};

// ── 12장 ───────────────────────────────────────────────────────────────────
const Mle: React.FC<Timing> = ({ marks }) => {
  const [fake, xgb, real, syn, diff, caveat] = useMarks(marks, 6);
  return (
    <Stage>
      <Head>가짜 표로 가르친 모델이 진짜 시험을 잘 보는가</Head>
      <Cell x={0} y={66} w={210} h={64} a={fake}>가짜 표</Cell>
      <Sm x={210} y={78} w={44} a={xgb} align="center">→</Sm>
      <Cell x={254} y={66} w={270} h={64} a={xgb}>XGBoost 학습</Cell>
      <Sm x={524} y={78} w={44} a={real} align="center">→</Sm>
      <Cell x={568} y={66} w={320} h={64} a={real}>진짜 데이터로 시험</Cell>
      <Sm y={146} a={real}>진짜 표로 가르쳤을 때보다 점수가 얼마나 떨어지나</Sm>
      <Rule y={200} a={syn} />
      <CBar y={222} a={syn} label="TabSyn 의 격차" n="6.78%" frac={0.678} color={C.sub} />
      <CBar y={304} a={diff} label="TabDiff 의 격차" n="5.76%" frac={0.576} />
      <Rule y={400} a={caveat} />
      <Sm y={416} a={caveat}>저자가 스스로 단 단서</Sm>
      <Hi y={462} a={caveat} tone="cat" size={30}>닮은 정도가 꽤 다른 모델도 이 점수는 비슷하게 나온다</Hi>
      <Note y={600} a={caveat} size={28}>이 시험 하나로 품질을 판단하지는 말라는 뜻</Note>
    </Stage>
  );
};

const Dcr: React.FC<Timing> = ({ marks }) => {
  const [half, hide, near, fifty, ours, ddpm] = useMarks(marks, 6);
  const gy = 356;
  return (
    <Stage>
      <Head>가짜 행은 어느 쪽에 더 가까운가</Head>
      <At x={0} y={64} w={436} h={76} a={half} style={{ boxSizing: "border-box", borderLeft: `8px solid ${INK}`, background: INK_T, fontSize: 32, lineHeight: "76px", paddingLeft: 22, fontWeight: 800 }}>학습에 쓴 절반</At>
      <At x={452} y={64} w={436} h={76} a={hide} style={{ boxSizing: "border-box", borderLeft: `8px solid ${C.gray}`, background: C.track, fontSize: 32, lineHeight: "76px", paddingLeft: 22, fontWeight: 800 }}>숨겨 둔 절반</At>
      <Cell x={344} y={170} w={200} a={near}>가짜 행</Cell>
      <Sm x={0} y={178} w={330} a={near} align="right">← 이쪽에 더 가깝나</Sm>
      <Sm x={558} y={178} w={330} a={near}>이쪽에 더 가깝나 →</Sm>
      <Rule y={256} a={fifty} />
      <Sm y={272} a={fifty}>학습 쪽에 더 가까운 가짜 행의 비율</Sm>
      <At x={0} y={gy} w={W} h={40} a={fifty} style={{ background: C.track }} />
      <At x={442} y={gy - 14} w={4} h={68} a={fifty} style={{ background: C.txt }} />
      <Sm x={244} y={gy + 58} w={400} a={fifty} align="center" color={C.txt}>50% 가 이상적 · 반반</Sm>
      <Dot x={449} y={gy + 20} r={13} a={ours} />
      <Dot x={W * 0.801} y={gy + 20} r={13} a={ddpm} color={C.bad} />
      <Sm x={W * 0.801 - 150} y={gy - 50} w={300} a={ddpm} align="center" color={C.bad}>TabDDPM 80.1%</Sm>
      <Row y={496} a={ours} v="50.1-51.1%" name="TabDiff, 여섯 데이터셋 모두" h={72} vw={300} nw={588} color={INK} />
      <Row y={568} a={ddpm} v="5 중 4" name="TabDDPM 의 가짜 행이 학습 쪽에" h={72} vw={300} nw={588} color={C.bad} />
      <Rule y={640} a={ddpm} />
      <Sm y={656} a={fifty}>DCR · Distance to Closest Record</Sm>
    </Stage>
  );
};

// ── 13장 ───────────────────────────────────────────────────────────────────
const Ablation: React.FC<Timing> = ({ marks }) => {
  const [off, base, syn, sto, learn, both, even] = useMarks(marks, 7);
  const cell = (x: number, y: number, w: number, a: number, v: string, best = false) => (
    <At x={x} y={y} w={w} h={104} a={a} style={{ boxSizing: "border-box", border: `2px solid ${best ? INK : C.line}`, background: best ? INK_T : C.soft, textAlign: "center", lineHeight: "100px" }}>
      <Num size={56} color={best ? INK : C.txt}>{v}</Num>
    </At>
  );
  return (
    <Stage>
      <Head>Trend 오류율(%) · 장치를 하나씩 켜고 끈다</Head>
      <Sm x={250} y={62} w={300} a={off} align="center">고정 스케줄</Sm>
      <Sm x={570} y={62} w={318} a={off} align="center" color={INK}>배운 스케줄</Sm>
      <Sm x={0} y={140} w={240} a={off}>무작위 없는 샘플러</Sm>
      <Sm x={0} y={256} w={240} a={off} color={INK}>확률적 샘플러</Sm>
      {cell(250, 106, 300, base, "2.29")}
      {cell(570, 106, 318, learn, "1.92")}
      {cell(250, 222, 300, sto, "1.93")}
      {cell(570, 222, 318, both, "1.80", true)}
      <Row y={346} a={syn} v="2.33" name="TabSyn" note="2.29 와 거의 같다" h={72} vw={250} nw={200} />
      <Rule y={420} a={both} />
      <Note y={436} a={both} size={29}>두 장치가 저마다 효과가 있고, 함께 쓰면 가장 좋다</Note>
      <Rule y={504} a={even} />
      <Sm y={518} a={even}>열별 Shape 오류율의 편차 (Adult)</Sm>
      <At x={0} y={556} w={W} a={even} style={{ fontSize: 30, lineHeight: "84px", color: C.sub }}>고정 <Num size={52}>0.42</Num> → 배운 스케줄 <Num size={60} color={INK}>0.29</Num></At>
      <Sm y={652} a={even} color={C.sub}>열마다의 오차가 더 고르다 · 힘을 알맞게 나눠 썼다는 근거</Sm>
    </Stage>
  );
};

// ── 14장 ───────────────────────────────────────────────────────────────────
const Cost: React.FC<Timing> = ({ marks }) => {
  const [m94, m85, s15, s8, stable, v273, v147] = useMarks(marks, 7);
  const x0 = 250, u = 150;   // 오류율 1 = 150px
  const err = (y: number, a: number, name: string, m: number, s: number, col: string) => (
    <>
      <At x={0} y={y - 22} w={240} a={a} style={{ fontSize: 30, lineHeight: "44px", fontWeight: 800, color: col }}>{name}</At>
      <At x={x0 + (m - s) * u} y={y - 2} w={2 * s * u} h={4} a={a} style={{ background: col }} />
      <At x={x0 + (m - s) * u} y={y - 14} w={4} h={28} a={a} style={{ background: col }} />
      <At x={x0 + (m + s) * u - 4} y={y - 14} w={4} h={28} a={a} style={{ background: col }} />
      <Dot x={x0 + m * u} y={y} r={11} a={a} color={col} />
      <At x={x0 + m * u - 120} y={y + 18} w={240} a={a} style={{ textAlign: "center", fontFamily: MONO, fontSize: 26, color: col }}>{m.toFixed(2)} ± {s.toFixed(2)}</At>
    </>
  );
  return (
    <Stage>
      <Head>속도는 조금 손해, 대신 덜 흔들린다</Head>
      <Sm y={58} a={m94}>학습 시간 (Adult)</Sm>
      <Row y={96} a={m94} v="94분" name="TabDiff" h={66} vw={220} nw={220} color={INK} />
      <Row y={162} a={m85} v="85분" name="TabSyn" note="인코더 45 + 확산 40" h={66} vw={220} nw={220} />
      <Sm y={244} a={s15}>32,561행을 만드는 시간</Sm>
      <Row y={282} a={s15} v="15.2초" name="TabDiff" h={66} vw={220} nw={220} color={INK} />
      <Row y={348} a={s8} v="8.8초" name="TabSyn" h={66} vw={220} nw={220} />
      <Rule y={430} a={stable} />
      <Sm y={444} a={stable}>학습을 10번 돌린 Trend 오류율 (Adult) · 가로 막대가 편차</Sm>
      <At x={x0} y={492} w={2} h={200} a={stable} style={{ background: C.line }} />
      {err(526, v273, "TabSyn", 2.73, 0.98, C.sub)}
      {err(628, v147, "TabDiff", 1.47, 0.18, INK)}
    </Stage>
  );
};

const Steps: React.FC<Timing> = ({ marks }) => {
  const [fifty, tw5, ten, five, syn] = useMarks(marks, 5);
  return (
    <Stage>
      <Head>걸음 수를 줄이면 Shape 오류율(%)은 (Adult)</Head>
      <CBar y={64} a={fifty} label="50걸음 · 기본" n="0.63" frac={0.63 / 34.09} />
      <CBar y={144} a={tw5} label="25걸음 · 품질 그대로" n="0.62" frac={0.62 / 34.09} />
      <CBar y={224} a={ten} label="10걸음" n="1.55" frac={1.55 / 34.09} />
      <CBar y={304} a={five} label="5걸음" n="12.51" frac={12.51 / 34.09} color={CAT} />
      <Rule y={396} a={syn} />
      <Sm y={410} a={syn}>같은 5걸음에서 TabSyn 은</Sm>
      <CBar y={452} a={syn} label="TabSyn · 5걸음" n="34.09" frac={1} color={C.bad} />
      <Hi y={560} a={syn} size={31}>둘 다 무너지지만 TabDiff 가 덜 무너진다</Hi>
    </Stage>
  );
};

// ── 15장 ───────────────────────────────────────────────────────────────────
const Caveats: React.FC<Timing> = ({ marks }) => {
  const [one, best, two, big, three, eight] = useMarks(marks, 6);
  return (
    <Stage>
      <Head>읽으며 짚어 둘 점 세 가지</Head>
      <Item y={70} a={one} i={1}>TabSyn 의 숫자는 저자가 다시 돌린 것</Item>
      <Note y={136} a={best}>본문 표에는 가장 잘 나온 실행을 넣었다고 밝혔다.<br />그래도 남의 모델을 내가 돌린 숫자다</Note>
      <Rule y={240} a={two} />
      <Item y={258} a={two} i={2}>데이터셋은 일곱 개가 전부</Item>
      <Note y={324} a={big}>가장 큰 것이 10만 행이다.<br />열이 수백 개, 행이 수억 건인 표에서는 알 수 없다</Note>
      <Rule y={428} a={three} />
      <Item y={446} a={three} i={3}>논문에 작은 오기가 있다</Item>
      <Note y={512} a={eight}>본문은 일곱 개라면서 이름은 여덟 개를 적었다.<br />결과 표에는 일곱 개만 나온다</Note>
      <Hi y={628} a={eight} size={29}>내용을 흔드는 실수는 아니다</Hi>
    </Stage>
  );
};

// ── 16장 ───────────────────────────────────────────────────────────────────
const Summary: React.FC<Timing> = ({ marks }) => {
  const [same, speed, learn, sampler, n, gain] = useMarks(marks, 6);
  return (
    <Stage>
      <At x={0} y={10} w={W} h={88} a={Math.max(same, 0.999)} style={{ background: C.track, fontSize: 36, fontWeight: 800, lineHeight: "88px", textAlign: "center" }}>표의 열은 다 같지 않다</At>
      <Note y={118} a={speed} size={30}>그렇다면 망가지는 속도도, 되살아나는 순서도<br />같을 이유가 없다</Note>
      <Rule y={222} a={learn} />
      <Item y={238} a={learn} i={1} size={32}>속도를 열마다 따로 두고 모델이 배운다</Item>
      <Item y={308} a={sampler} i={2} size={32}>실수를 고칠 기회를 주는 샘플러를 얹었다</Item>
      <Rule y={390} a={n} />
      <At x={0} y={400} w={W} a={n} style={{ fontSize: 31, lineHeight: "92px", color: C.sub }}>모델에 더한 숫자 <Num size={58}>열 수만큼</Num></At>
      <At x={0} y={492} w={W} a={gain} style={{ fontSize: 31, lineHeight: "104px", color: C.sub }}>열 사이 관계 오차 <Num size={80} color={INK}>−22.6%</Num></At>
      <Note y={618} a={gain} size={28}>모델을 키우지 않고, 데이터의 생김새에 맞춰<br />문제를 다시 짰다</Note>
    </Stage>
  );
};

export const TabdiffFolder: React.FC = () => (
  <Episode name="tabdiff-mixed-type-diffusion" prefix="td" items={[
    ["synth-why", SynthWhy, 720, 6], ["table-hard", TableHard, 720, 5], ["diffusion", Diffusion, 720, 6], ["masking", Masking, 720, 5],
    ["schedule", Schedule, 720, 6], ["prior", Prior, 720, 6], ["joint", Joint, 720, 6], ["per-column", PerColumn, 720, 6],
    ["sigma-calc", SigmaCalc, 560, 6], ["mask-calc", MaskCalc, 560, 6], ["why-helps", WhyHelps, 720, 6], ["code-diff", CodeDiff, 720, 6],
    ["sampler", Sampler, 720, 7], ["cfg", Cfg, 720, 6], ["metrics", Metrics, 720, 5], ["results", Results, 720, 9],
    ["mle", Mle, 720, 6], ["dcr", Dcr, 720, 6], ["ablation", Ablation, 720, 7], ["cost", Cost, 720, 7],
    ["steps", Steps, 720, 5], ["caveats", Caveats, 720, 6], ["summary", Summary, 720, 6],
  ]} />
);
