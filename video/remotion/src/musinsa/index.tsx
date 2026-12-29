// "처음 보는 검색어를 어떻게 알아볼까" 회차(무신사 통합임베딩의 RotatE 전환과 언어모델 공동 학습) — 그림 화면 열다섯 편.
// 캔버스 888x720, 세로 슬라이드 본문 폭에 1:1 로 박힌다. 소품은 CellGemma 회차(At·Num·useMarks)와 불규칙 시계열 회차(Head·Sm·Hi·Item·Chip·PBar) 것을 그대로 쓴다.
// 색 약속: 새 방식(RotatE, 두 번째 방법) = 잉크(숲 초록), 기존 방식 = 회색, 주의·언어모델 쪽 = 호박색, 문제 = 붉은색.
// 원문에 값이 없는 그림(norm 의 화살표와 막대, offline 의 칸 예시, push 의 다섯 무리)은 모양만 그린 것이고 화면에 그렇게 적는다.
// 셔츠와 바지 예시, "열 개 중 세 개" 계산 예시는 이해를 도우려고 덧붙인 것이다.
// 나타나는 순서는 나레이션이 부르는 순서다(figures/timing.py 의 RULES 와 짝).
import React from "react";
import { C, Stage, Timing, mix } from "../lib/ui";
import { Episode } from "../lib/episode";
import { At, MONO, Num, SERIF, useMarks } from "../cellgemma/parts";
import { Chip, Head, Hi, Item, PBar, Rule, Sm } from "../tsirr";

const INK = C.ink;
const WARN = C.warn;
const W = 888;
const H = 720;

/** 전체 캔버스 SVG 한 겹. */
const Svg: React.FC<{ a?: number; children: React.ReactNode }> = ({ a = 1, children }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, opacity: a }} width={W} height={H}>{children}</svg>
);

/** 화살표 선(머리 포함). SVG 안에서 쓴다. */
const Arr: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; lw?: number; dash?: boolean }> = ({ x1, y1, x2, y2, color = INK, lw = 4, dash }) => {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = x2 - 14 * Math.cos(ang), hy = y2 - 14 * Math.sin(ang);
  const p = (s: number) => `${hx + 9 * Math.cos(ang + s)},${hy + 9 * Math.sin(ang + s)}`;
  return (
    <>
      <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={color} strokeWidth={lw} strokeLinecap="round" strokeDasharray={dash ? "10 8" : undefined} />
      <polygon points={`${x2},${y2} ${p(Math.PI / 2)} ${p(-Math.PI / 2)}`} fill={color} />
    </>
  );
};

/** 그래프의 점 하나(원 + 이름). */
const Node: React.FC<{ x: number; y: number; a?: number; r?: number; color?: string; dash?: boolean; children: React.ReactNode }> = ({ x, y, a = 1, r = 44, color = C.sub, dash, children }) => (
  <At x={x - r} y={y - r} w={r * 2} h={r * 2} a={a} style={{ boxSizing: "border-box", borderRadius: r, border: `3px ${dash ? "dashed" : "solid"} ${color}`, background: C.soft, fontSize: 23, lineHeight: `${r * 2 - 6}px`, textAlign: "center", color: C.txt, whiteSpace: "nowrap" }}>{children}</At>
);

/** 가운데 정렬 화살 글자. */
const Go: React.FC<{ x: number; y: number; a: number; w?: number; h?: number; children?: React.ReactNode }> = ({ x, y, a, w = 46, h = 52, children = "→" }) => (
  <At x={x} y={y} w={w} a={a} style={{ fontSize: 28, lineHeight: `${h}px`, textAlign: "center", color: C.gray }}>{children}</At>
);

// ── 2장 ────────────────────────────────────────────────────────────────────
const Shared: React.FC<Timing> = ({ marks }) => {
  const [emb, old, rec, push, coupon, again, once, share, up] = useMarks(marks, 9);
  const row = (y: number, a: number, m: string, d: string) => (
    <>
      <Chip x={0} y={y} w={230} h={48} a={a} size={25} tone="off">{m}</Chip>
      <Sm x={252} y={y + 5} w={636} a={a} size={25} color={C.txt}>{d}</Sm>
    </>
  );
  return (
    <Stage>
      <Head>유저를 배우는 두 가지 구조</Head>
      <Sm y={54} a={emb} size={25} color={C.txt}>임베딩 = 대상을 숫자 여러 개로 적은 좌표 · 가까우면 비슷하다</Sm>
      <Sm y={104} a={old} size={25}>예전 · 결정마다 모델 하나</Sm>
      {row(146, rec, "추천 모델", "상품 반응으로 유저를 배운다")}
      {row(202, push, "푸시 모델", "클릭으로 유저를 배운다")}
      {row(258, coupon, "쿠폰 모델", "구매로 유저를 배운다")}
      <Sm y={316} a={again} size={25} color={C.bad}>같은 유저를 모델 수만큼 다시 배웠다</Sm>
      <Rule y={370} a={once} />
      <Sm y={382} a={once} size={25}>지금 · 한 번 배워 나눠 쓴다</Sm>
      <At x={0} y={426} w={W} h={70} a={once} style={{ boxSizing: "border-box", borderLeft: `8px solid ${INK}`, background: C.inkT, fontSize: 29, fontWeight: 800, lineHeight: "70px", paddingLeft: 24, color: INK, whiteSpace: "nowrap" }}>통합임베딩 · 유저와 상품과 브랜드가 한 공간에</At>
      {[0, 1, 2].map((i) => <Go key={i} x={i * 301 + 120} y={498} a={share} h={44}>↓</Go>)}
      {["푸시", "추천", "배너"].map((t, i) => <Chip key={t} x={i * 301} y={544} w={286} h={54} a={share} size={27}>{t}</Chip>)}
      <Hi y={622} a={up} size={27}>공간이 좋아지면 그 위의 서비스가 함께 좋아진다</Hi>
    </Stage>
  );
};

// ── 3장 ────────────────────────────────────────────────────────────────────
const Graph: React.FC<Timing> = ({ marks }) => {
  const [dots, lines, triple, gname, n12, n23, n150, n128, weak, nospot] = useMarks(marks, 10);
  const stat = (x: number, a: number, n: string, cap: string) => (
    <>
      <At x={x} y={372} w={214} a={a} style={{ textAlign: "center" }}><Num size={50}>{n}</Num></At>
      <Sm x={x} y={434} w={214} a={a} size={23} align="center">{cap}</Sm>
    </>
  );
  const edge = (x1: number, y1: number, x2: number, y2: number, t?: string, tx = 0, ty = 0) => (
    <>
      <Arr x1={x1} y1={y1} x2={x2} y2={y2} color={t ? INK : C.line} lw={t ? 4 : 3} />
      {t && <text x={tx} y={ty} fill={INK} fontSize={23} fontFamily="NanumGothic" fontWeight={800} textAnchor="middle">{t}</text>}
    </>
  );
  return (
    <Stage>
      <Head>행동을 적는 방법</Head>
      <Svg a={lines}>
        {edge(158, 104, 392, 104, "클릭", 275, 92)}
        {edge(152, 126, 396, 224, "좋아요", 250, 200)}
        {edge(158, 248, 392, 248, "구매", 275, 284)}
        {edge(488, 104, 722, 104)}
        {edge(488, 248, 722, 248)}
      </Svg>
      <Node x={110} y={104} a={dots}>유저</Node>
      <Node x={110} y={248} a={dots}>유저</Node>
      <Node x={440} y={104} a={dots}>상품</Node>
      <Node x={440} y={248} a={dots}>상품</Node>
      <Node x={770} y={104} a={dots}>브랜드</Node>
      <Node x={770} y={248} a={dots} r={48}>카테고리</Node>
      <At x={0} y={308} w={420} a={triple} style={{ fontFamily: MONO, fontSize: 28, lineHeight: "44px", color: C.txt }}>(유저, 클릭, 상품)</At>
      <Sm x={330} y={312} w={558} a={gname} size={25} align="right">점과 선으로 적은 것이 그래프</Sm>
      <Rule y={362} a={n12} />
      {stat(0, n12, "12", "점의 종류")}
      {stat(224, n23, "23", "선의 종류")}
      {stat(448, n150, "약 1.5억", "선의 수")}
      {stat(672, n128, "128", "좌표 하나의 숫자 수")}
      <Sm y={476} a={n12} size={21}>앞 편(2026년 8월 글)에 적힌 규모</Sm>
      <Rule y={520} a={weak} />
      <Sm y={534} a={weak} size={26} color={C.txt}>선이 있어야 좌표를 배울 수 있다</Sm>
      <Node x={52} y={640} a={nospot} r={40} color={C.bad} dash>?</Node>
      <At x={112} y={602} w={776} a={nospot} style={{ boxSizing: "border-box", borderLeft: `8px solid ${C.bad}`, background: C.badT, padding: "18px 24px", fontSize: 27, fontWeight: 800, lineHeight: 1.35, color: C.txt }}>행동이 없는 대상은 자리가 없다</At>
    </Stage>
  );
};

// ── 4장 ────────────────────────────────────────────────────────────────────
const TransE: React.FC<Timing> = ({ marks }) => {
  const [q, add, uc, light, weak, sym, fwd, back, zero] = useMarks(marks, 9);
  const pt = (x: number, y: number, a: number, t: string, color: string = C.txt, below = true) => (
    <>
      <At x={x - 9} y={y - 9} w={18} h={18} a={a} style={{ borderRadius: 9, background: color }} />
      <Sm x={x - 90} y={below ? y + 12 : y - 50} w={180} a={a} size={24} align="center" color={color}>{t}</Sm>
    </>
  );
  return (
    <Stage>
      <Head>관계 = 더하는 화살표</Head>
      <Sm y={54} a={q} size={25}>관계를 무엇으로 나타낼 것인가</Sm>
      <At x={0} y={98} w={330} a={add} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 46, lineHeight: "60px", color: C.txt }}>h + r ≈ t</At>
      <Sm x={330} y={110} w={558} a={add} size={25} color={C.txt}>출발점 + 관계 ≈ 도착점</Sm>
      <Svg a={uc}><Arr x1={150} y1={252} x2={520} y2={196} /></Svg>
      {pt(140, 254, uc, "유저")}
      {pt(532, 194, uc, "클릭할 만한 상품")}
      <Sm x={250} y={172} w={200} a={uc} size={24} align="center" color={INK}>클릭</Sm>
      <Sm x={440} y={262} w={448} a={light} size={23} align="right">가벼워서 억 단위 데이터도 감당한다</Sm>
      <Rule y={330} a={weak} />
      <Sm y={342} a={weak} size={26} color={WARN}>약점 · 방향이 없는 관계</Sm>
      <Sm y={384} a={sym} size={24} color={C.txt}>함께 구매 · 셔츠가 바지와 팔리면 바지도 셔츠와 팔린다</Sm>
      <Svg a={fwd}><Arr x1={152} y1={490} x2={408} y2={490} /></Svg>
      <Svg a={back}><Arr x1={432} y1={490} x2={688} y2={490} color={C.bad} /></Svg>
      {pt(140, 490, sym, "셔츠")}
      {pt(420, 490, sym, "바지")}
      <Sm x={180} y={440} w={200} a={fwd} size={23} align="center" color={INK}>+ r</Sm>
      <Sm x={460} y={440} w={200} a={back} size={23} align="center" color={C.bad}>+ r</Sm>
      <At x={682} y={472} w={36} h={36} a={back} style={{ boxSizing: "border-box", borderRadius: 18, border: `3px dashed ${C.bad}` }} />
      <Sm x={610} y={516} w={180} a={back} size={23} align="center" color={C.bad}>셔츠가 아니다</Sm>
      <Hi y={594} a={zero} size={26} tone="bad">제자리로 오려면 r = 0 · 관계에 정보가 남지 않는다</Hi>
    </Stage>
  );
};

// ── 5장 ────────────────────────────────────────────────────────────────────
const Dial: React.FC<{ cx: number; cy: number; r: number; a: number; hand?: number; handColor?: string; hand2?: number | null; pts: [number, string, number][] }> = ({ cx, cy, r, a, hand, handColor = INK, hand2 = null, pts }) => {
  const xy = (deg: number, rr = r) => [cx + rr * Math.cos((deg * Math.PI) / 180), cy - rr * Math.sin((deg * Math.PI) / 180)];
  return (
    <>
      <Svg a={a}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.line} strokeWidth={3} />
        <circle cx={cx} cy={cy} r={5} fill={C.gray} />
        {hand !== undefined && <line x1={cx} y1={cy} x2={xy(hand)[0]} y2={xy(hand)[1]} stroke={handColor} strokeWidth={6} strokeLinecap="round" />}
        {hand !== undefined && <circle cx={xy(hand)[0]} cy={xy(hand)[1]} r={11} fill={handColor} />}
        {hand2 !== null && <line x1={cx} y1={cy} x2={xy(hand2)[0]} y2={xy(hand2)[1]} stroke={WARN} strokeWidth={5} strokeLinecap="round" strokeDasharray="10 8" />}
        {hand2 !== null && <circle cx={xy(hand2)[0]} cy={xy(hand2)[1]} r={9} fill={WARN} />}
      </Svg>
      {pts.map(([deg, t, pa]) => {
        const [x, y] = xy(deg, r + 40);
        return <Sm key={t} x={x - 70} y={y - 19} w={140} a={pa} size={24} align="center" color={C.txt}>{t}</Sm>;
      })}
    </>
  );
};

const RotatE: React.FC<Timing> = ({ marks }) => {
  const [name, angle, sym, s2p, p2s, both, click, rev, len] = useMarks(marks, 9, [3, 4, 6, 7]);
  return (
    <Stage>
      <Head>관계 = 돌리는 각도</Head>
      <At x={0} y={52} w={330} a={name} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 44, lineHeight: "58px", color: C.txt }}>h<span style={{ display: "inline-block", width: 12, height: 12, border: `3px solid ${C.txt}`, borderRadius: 9, margin: "0 14px", verticalAlign: "middle" }} />r ≈ t</At>
      <Sm x={330} y={62} w={558} a={name} size={25} color={C.txt}>출발점을 각도만큼 돌리면 ≈ 도착점</Sm>
      <Dial cx={222} cy={300} r={118} a={angle} hand={sym > 0 ? 25 + 180 * s2p + 180 * p2s : undefined} pts={[[25, "셔츠", sym], [205, "바지", sym]]} />
      <Dial cx={666} cy={300} r={118} a={angle} hand={click > 0 ? mix(150, 55, click) : undefined} hand2={rev > 0 ? mix(55, 150, rev) : null} pts={[[150, "유저", click], [55, "상품", click]]} />
      <Sm x={22} y={470} w={400} a={sym} size={25} align="center" color={INK}>함께 구매 = 180도</Sm>
      <Sm x={466} y={470} w={400} a={click} size={25} align="center" color={INK}>클릭 = 각도 하나</Sm>
      <Sm y={524} a={both} size={25} color={C.txt}>180도를 두 번 돌리면 제자리 · 관계 하나로 양쪽이 풀린다</Sm>
      <Sm y={566} a={rev} size={25} color={WARN}>상품을 반대로 돌리면 유저에 가까워진다</Sm>
      <Hi y={622} a={len} size={27}>돌려도 길이는 그대로다</Hi>
    </Stage>
  );
};

// ── 6장 ────────────────────────────────────────────────────────────────────
const Cells: React.FC<{ x?: number; y: number; a: number; on: number[]; s?: number }> = ({ x = 0, y, a, on, s = 40 }) => (
  <>
    {Array.from({ length: 10 }, (_, i) => (
      <At key={i} x={x + i * (s + 8)} y={y} w={s} h={s} a={a} style={{ boxSizing: "border-box", border: `2px solid ${on.includes(i) ? INK : C.line}`, background: on.includes(i) ? INK : C.soft }} />
    ))}
  </>
);

const Offline: React.FC<Timing> = ({ marks }) => {
  const [three, same, best, p10, ex, p27, ndcg, n42, cos, one] = useMarks(marks, 10);
  return (
    <Stage>
      <Head>세 모델을 같은 조건으로</Head>
      <Chip x={0} y={56} w={200} h={52} a={three} size={26} tone="off">TransE</Chip>
      <Chip x={212} y={56} w={200} h={52} a={three} size={26}>ComplEx</Chip>
      <Chip x={424} y={56} w={200} h={52} a={three} size={26} tone={best > 0.5 ? "on" : "plain"}>RotatE</Chip>
      <Sm x={632} y={62} w={256} a={same} size={21} align="right">같은 데이터 · 같은 평가</Sm>
      <Sm y={116} a={three} size={22}>손실 함수, 네거티브 샘플링, 학습 방향을 조합한 여러 구성</Sm>
      <Rule y={164} a={p10} />
      <Sm y={174} a={p10} size={25} color={C.txt}>precision@10 · 상위 10개 가운데 반응한 비율</Sm>
      <Cells y={220} a={p10} on={[0, 3, 6]} />
      <At x={496} y={218} w={220} a={ex} style={{ fontFamily: MONO, fontSize: 25, lineHeight: "44px", color: C.sub, whiteSpace: "nowrap" }}>예: 3/10 = 0.3</At>
      <At x={688} y={206} w={200} a={p27} style={{ textAlign: "right" }}><Num size={54} color={INK}>+27%</Num></At>
      <Rule y={284} a={ndcg} />
      <Sm y={294} a={ndcg} size={25} color={C.txt}>NDCG@10 · 순서까지 따진다</Sm>
      <Cells y={340} a={ndcg} on={[0, 1, 2]} s={34} />
      <Sm x={430} y={338} w={250} a={ndcg} size={22}>위쪽이면 높다</Sm>
      <Cells y={386} a={ndcg} on={[7, 8, 9]} s={34} />
      <Sm x={430} y={384} w={250} a={ndcg} size={22}>아래쪽이면 낮다</Sm>
      <At x={688} y={342} w={200} a={n42} style={{ textAlign: "right" }}><Num size={54} color={INK}>+42%</Num></At>
      <Sm y={434} a={n42} size={21}>두 값 모두 기존 운영 구성보다 높아진 비율 · 칸은 계산 예시</Sm>
      <Rule y={480} a={cos} />
      <At x={0} y={492} w={230} a={cos}><Num size={60}>0.999</Num></At>
      <Sm x={236} y={496} w={652} a={cos} size={23} color={C.txt}>클릭으로 돌린 결과와</Sm>
      <Sm x={236} y={532} w={652} a={cos} size={23} color={C.txt}>반대 관계를 거꾸로 돌린 결과의 유사도 · 1이면 같은 방향</Sm>
      <Hi y={602} a={one} size={27}>두 방향이 사실상 같아서 한쪽만 저장한다</Hi>
    </Stage>
  );
};

// ── 7장 ────────────────────────────────────────────────────────────────────
const Norm: React.FC<Timing> = ({ marks }) => {
  const [dir, dot, pop, win, unit] = useMarks(marks, 5, [4]);
  const O = [70, 452], U = 150;
  const tip = (deg: number, len: number) => [O[0] + len * Math.cos((deg * Math.PI) / 180), O[1] - len * Math.sin((deg * Math.PI) / 180)];
  const user = tip(40, 300), taste = tip(34, U), hot = tip(8, mix(330, U, unit));
  const bar = (y: number, a: number, t: string, n: string, frac: number, color: string) => (
    <>
      <Sm x={470} y={y} w={418} a={a} size={23} color={C.txt}>{t}</Sm>
      <At x={470} y={y} w={418} a={a} style={{ textAlign: "right", fontFamily: SERIF, fontWeight: 700, fontSize: 30, lineHeight: "38px", color }}>{n}</At>
      <At x={470} y={y + 40} w={418} h={12} a={a} style={{ background: C.track }} />
      <At x={470} y={y + 40} w={418 * frac * a} h={12} a={a} style={{ background: color }} />
    </>
  );
  return (
    <Stage>
      <Head>내적과 방향 점수</Head>
      <Sm y={54} a={dir} size={25} color={C.txt}>회전은 방향만 바꾼다 · 관계 정보는 방향에 담긴다</Sm>
      <At x={0} y={100} w={W} a={dot} style={{ fontSize: 29, fontWeight: 800, lineHeight: "44px", color: C.txt, whiteSpace: "nowrap" }}>내적 = 방향이 비슷한 정도 × 길이</At>
      <Svg a={pop}>
        <path d={`M ${O[0] + U} ${O[1]} A ${U} ${U} 0 0 0 ${tip(60, U)[0]} ${tip(60, U)[1]}`} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="8 8" opacity={unit} />
        <line x1={O[0]} y1={O[1]} x2={user[0]} y2={user[1]} stroke={C.gray} strokeWidth={3} strokeDasharray="10 8" />
        <Arr x1={O[0]} y1={O[1]} x2={taste[0]} y2={taste[1]} color={INK} lw={6} />
        <Arr x1={O[0]} y1={O[1]} x2={hot[0]} y2={hot[1]} color={WARN} lw={6} />
      </Svg>
      <Sm x={user[0] - 40} y={user[1] - 44} w={240} a={pop} size={22}>유저가 향한 쪽</Sm>
      <Sm x={taste[0] - 150} y={taste[1] - 52} w={200} a={pop} size={22} color={INK}>취향에 가까운 상품</Sm>
      <Sm x={70} y={464} w={380} a={pop} size={22} color={WARN}>인기 상품 · 자주 나올수록 길어진다</Sm>
      {bar(168, win, "내적 · 취향에 가까운 상품", "작다", 0.52, INK)}
      {bar(232, win, "내적 · 인기 상품", "크다", 0.98, WARN)}
      {bar(330, unit, "방향만 · 취향에 가까운 상품", "크다", 0.98, INK)}
      {bar(394, unit, "방향만 · 인기 상품", "작다", 0.84, WARN)}
      <Sm y={512} a={win} size={25} color={C.bad}>방향은 덜 비슷한데 길이가 긴 인기 상품이 이긴다</Sm>
      <Hi y={566} a={unit} size={27}>길이를 모두 1로 맞추고 방향만으로 점수를 매긴다</Hi>
      <Sm y={660} a={pop} size={21}>화살표와 막대는 모양만 그린 예시 · 원문에 값은 없다</Sm>
    </Stage>
  );
};

// ── 8장 ────────────────────────────────────────────────────────────────────
const Push: React.FC<Timing> = ({ marks }) => {
  const [ab, half, ctr, sig, thr, eq, five, low] = useMarks(marks, 8);
  const side = (x: number, a: number, t: string, s: string, hot: boolean) => (
    <At x={x} y={98} w={438} h={92} a={a} style={{ boxSizing: "border-box", borderLeft: `8px solid ${hot ? INK : C.gray}`, background: hot ? C.inkT : C.soft, padding: "10px 22px" }}>
      <div style={{ fontSize: 27, fontWeight: 800, lineHeight: "38px", color: hot ? INK : C.txt, whiteSpace: "nowrap" }}>{t}</div>
      <div style={{ fontSize: 23, lineHeight: "32px", color: C.sub, whiteSpace: "nowrap" }}>{s}</div>
    </At>
  );
  return (
    <Stage>
      <Head>앱푸시 A/B 테스트</Head>
      <Sm y={54} a={ab} size={24} color={C.txt}>A/B 테스트 · 무작위로 둘로 나눠 한쪽에만 새 방식을 쓴다</Sm>
      {side(0, half, "기존 임베딩", "TransE · 유저 절반", false)}
      {side(450, half, "새 임베딩", "RotatE · 유저 절반", true)}
      <Sm y={196} a={half} size={23} align="center">개인화 푸시를 받는 전체 유저 · 1주</Sm>
      <At x={0} y={240} w={330} a={ctr}><Num size={84} color={INK}>+15.1%</Num></At>
      <Sm x={344} y={252} w={544} a={ctr} size={25} color={C.txt}>새 임베딩 쪽 클릭률이 높아진 비율</Sm>
      <Sm x={344} y={292} w={544} a={ctr} size={23}>클릭률 = 클릭 수 ÷ 발송 수</Sm>
      <Sm x={344} y={330} w={544} a={sig} size={24} color={INK}>통계적으로 유의했다</Sm>
      <Rule y={384} a={thr} />
      <Sm y={396} a={thr} size={25} color={WARN}>기준 점수도 함께 바뀌어 새 쪽 발송 수가 17% 많았다</Sm>
      <Sm y={438} a={eq} size={25} color={C.txt}>발송 수를 맞추면 27.0%</Sm>
      <Sm x={330} y={440} w={558} a={eq} size={22} align="right">무작위 비교가 아니라서 참고로만 봤다</Sm>
      <Rule y={492} a={five} />
      <Sm y={504} a={five} size={24}>과거 클릭률로 나눈 다섯 무리 · 모두 새 쪽이 높았다</Sm>
      {[0, 1, 2, 3, 4].map((i) => (
        <Chip key={i} x={i * 180} y={550} w={168} h={56} a={five} size={25} tone={i === 0 && low > 0.5 ? "on" : "ink"}>▲</Chip>
      ))}
      <Sm x={0} y={612} w={168} a={five} size={21} align="center">낮음</Sm>
      <Sm x={720} y={612} w={168} a={five} size={21} align="center">높음</Sm>
      <Sm x={180} y={612} w={528} a={low} size={22} color={INK}>← 평소 거의 반응하지 않던 무리가 가장 많이 올랐다</Sm>
      <Sm y={660} a={five} size={20}>무리별 값은 원문에 없다 · 높았다는 사실만 표시</Sm>
    </Stage>
  );
};

// ── 9장 ────────────────────────────────────────────────────────────────────
const Gap: React.FC<Timing> = ({ marks }) => {
  const [weak, kw, only, third, expo, newwk, trend, wait, text, llm] = useMarks(marks, 10);
  return (
    <Stage>
      <Head>공간에 자리가 없는 검색어</Head>
      <Sm y={54} a={weak} size={25}>품질은 좋아졌지만 행동이 없는 대상은 여전히 자리가 없다</Sm>
      <Chip x={0} y={98} w={W} h={58} a={kw} size={26} tone="ink">검색어 · 유저가 직접 적는 가장 또렷한 신호</Chip>
      <Sm y={166} a={only} size={25} color={C.txt}>검색이 충분히 쌓인 낱말만 공간에 들어간다</Sm>
      <At x={0} y={216} w={W * (2 / 3) - 4} h={62} a={third} style={{ background: C.track, fontSize: 25, lineHeight: "62px", textAlign: "center", color: C.sub }}>학습된 낱말</At>
      <At x={W * (2 / 3)} y={216} w={W / 3} h={62} a={third} style={{ background: WARN, fontSize: 25, fontWeight: 800, lineHeight: "62px", textAlign: "center", color: C.paper }}>들지 못한 낱말</At>
      <At x={588} y={284} w={300} a={third} style={{ textAlign: "right" }}><Num size={52} color={WARN}>3분의 1</Num></At>
      <Sm y={292} a={expo} size={23}>검색 화면 노출 기준 · 노출 = 화면에 한 번 보인 것</Sm>
      <Sm y={350} a={newwk} size={25} color={C.txt}>그 가운데 상당수는 그 주에 처음 등장한 낱말</Sm>
      <Rule y={402} a={trend} />
      {["새 브랜드", "새 캐릭터", "새 유행어"].map((t, i) => <Chip key={t} x={i * 301} y={416} w={286} h={54} a={trend} size={26}>{t}</Chip>)}
      <Sm y={482} a={wait} size={25} color={C.bad}>행동이 쌓이기를 기다려서는 따라잡지 못한다</Sm>
      <Hi y={540} a={text} size={27}>글자의 뜻을 이 공간에 들여온다</Hi>
      <Sm y={640} a={llm} size={24}>길게 보면 LLM과 잇기 위한 준비이기도 하다</Sm>
    </Stage>
  );
};

// ── 10장 ───────────────────────────────────────────────────────────────────
const Blk: React.FC<{ x: number; y: number; w?: number; a: number; name: string; state: string; hot?: boolean }> = ({ x, y, w = 260, a, name, state, hot }) => (
  <At x={x} y={y} w={w} h={84} a={a} style={{ boxSizing: "border-box", border: `${hot ? 4 : 2}px solid ${hot ? INK : C.line}`, background: hot ? C.inkT : C.soft, textAlign: "center" }}>
    <div style={{ fontSize: 25, fontWeight: 800, lineHeight: "40px", marginTop: hot ? 2 : 4, color: hot ? INK : C.txt, whiteSpace: "nowrap" }}>{name}</div>
    <div style={{ fontSize: 22, lineHeight: "30px", color: hot ? C.txt : C.gray, whiteSpace: "nowrap" }}>{state}</div>
  </At>
);

const Plans: React.FC<Timing> = ({ marks }) => {
  const [lm, other, p1, frozen, map, pair, cheap, p2, joint, cost] = useMarks(marks, 10);
  return (
    <Stage>
      <Head>두 공간을 잇는 법</Head>
      <Chip x={0} y={56} w={110} h={50} a={lm} size={25}>글</Chip>
      <Go x={114} y={56} a={lm} h={50} />
      <Chip x={164} y={56} w={200} h={50} a={lm} size={25} tone="oth">언어모델</Chip>
      <Go x={368} y={56} a={lm} h={50} />
      <Chip x={418} y={56} w={250} h={50} a={lm} size={25}>뜻을 담은 좌표</Chip>
      <Sm y={114} a={other} size={24} color={WARN}>그런데 이 좌표는 통합임베딩과 다른 공간에 있다</Sm>
      <Rule y={162} a={p1} />
      <Item y={168} a={p1} i={1} size={27}>양쪽을 그대로 두고 변환층만 배운다</Item>
      <Blk x={0} y={234} a={frozen} name="언어모델" state="고정" />
      <Go x={264} y={234} a={map} h={84} />
      <Blk x={314} y={234} a={map} name="변환층" state="이것만 학습" hot />
      <Go x={578} y={234} a={map} h={84} />
      <Blk x={628} y={234} a={frozen} name="통합임베딩" state="고정" />
      <Sm y={328} a={pair} size={23} color={C.txt}>교재 · 검색어와 그 검색어로 클릭한 상품의 짝</Sm>
      <Sm x={588} y={328} w={300} a={cheap} size={23} align="right" color={INK}>비용이 적게 든다</Sm>
      <Rule y={380} a={p2} />
      <Item y={386} a={p2} i={2} size={27}>검색어를 점으로 넣고 언어모델까지 배운다</Item>
      <Blk x={0} y={452} a={p2} name="언어모델" state={joint > 0.5 ? "함께 학습" : "…"} hot={joint > 0.5} />
      <Go x={264} y={452} a={p2} h={84} />
      <Blk x={314} y={452} a={p2} name="검색어" state="그래프의 점" />
      <Go x={578} y={452} a={p2} h={84} />
      <Blk x={628} y={452} a={p2} name="통합임베딩" state={joint > 0.5 ? "함께 학습" : "…"} hot={joint > 0.5} />
      <Sm y={546} a={joint} size={23} color={C.txt}>언어모델이 유저 행동에 맞게 조정된다</Sm>
      <Hi y={602} a={cost} size={27}>비용은 몇 배로 늘지만 표현력은 이쪽이 낫다</Hi>
    </Stage>
  );
};

// ── 11장 ───────────────────────────────────────────────────────────────────
const Banner: React.FC<Timing> = ({ marks }) => {
  const [where, dict, inD, notIn, names, sixty, chara, newway] = useMarks(marks, 8);
  return (
    <Stage>
      <Head>검색 결과 맨 위 배너</Head>
      <At x={0} y={56} w={W} h={50} a={where} style={{ boxSizing: "border-box", border: `2px solid ${C.line}`, background: C.code, fontSize: 24, lineHeight: "46px", paddingLeft: 20, color: C.sub, whiteSpace: "nowrap" }}>검색어 │ 처음 보는 캐릭터 이름</At>
      <At x={0} y={112} w={W} h={62} a={where} style={{ boxSizing: "border-box", border: `3px solid ${INK}`, background: C.inkT, fontSize: 25, fontWeight: 800, lineHeight: "56px", textAlign: "center", color: INK }}>배너 자리 · 여기에 무엇을 보여 줄까</At>
      <Chip x={0} y={194} w={W} h={54} a={dict} size={25}>기존 방식 · 검색어 사전 (브랜드 이름, 카테고리 이름)</Chip>
      <Chip x={0} y={264} w={220} h={52} a={inD} size={25} tone="ink">사전에 있다</Chip>
      <Sm x={240} y={270} w={648} a={inD} size={24} color={C.txt}>그 브랜드나 카테고리의 배너를 글자가 비슷한 순으로</Sm>
      <Sm x={240} y={310} w={648} a={names} size={22} color={INK}>사전 검색어</Sm>
      <Chip x={0} y={356} w={220} h={52} a={notIn} size={25} tone="bad">사전에 없다</Chip>
      <Sm x={240} y={362} w={648} a={notIn} size={24} color={C.txt}>후보가 없다 · 검색어와 상관없는 인기 배너</Sm>
      <Sm x={240} y={402} w={648} a={names} size={22} color={WARN}>자연어 검색어</Sm>
      <Rule y={450} a={sixty} />
      <PBar y={462} a={sixty} label="자연어 검색어가 차지한 노출 · 실험 기간" n="약 60%" frac={0.6} color={WARN} size={24} />
      <Sm y={530} a={chara} size={24}>처음 본 캐릭터 이름이 바로 이쪽이다</Sm>
      <Hi y={580} a={newway} size={25}>새 방식 · 그 검색어를 친 유저들이 클릭한 상품과 가까운 배너를 찾는다</Hi>
    </Stage>
  );
};

// ── 12장 ───────────────────────────────────────────────────────────────────
const Flip: React.FC<Timing> = ({ marks }) => {
  const [past, score, top40, ctrOf, a22, a15, flip, rerank, why, within, online] = useMarks(marks, 11);
  return (
    <Stage>
      <Head>과거 기록으로 견주기</Head>
      <Sm y={54} a={past} size={23} color={C.txt}>실제로 내보내기 전에 과거 노출 기록으로 어림한다</Sm>
      {Array.from({ length: 10 }, (_, i) => (
        <At key={i} x={i * 89} y={98} w={81} h={42} a={score} style={{ boxSizing: "border-box", border: `3px solid ${i < 4 && top40 > 0.5 ? INK : C.line}`, background: i < 4 ? C.inkT : C.soft, opacity: score * (i < 4 || top40 < 0.5 ? 1 : 0.45), fontFamily: MONO, fontSize: 22, lineHeight: "36px", textAlign: "center", color: C.sub }}>{(0.95 - i * 0.09).toFixed(2)}</At>
      ))}
      <Sm y={146} a={top40} size={23} color={INK}>점수가 높은 40%만 남긴다</Sm>
      <Sm x={388} y={146} w={500} a={ctrOf} size={23} align="right">남긴 노출의 실제 클릭률을 본다</Sm>
      <Sm y={194} a={a22} size={24} color={C.txt}>재는 법 하나 · 기존 운영 모델보다 높아진 클릭률 추정치</Sm>
      <PBar y={234} a={a22} label="첫 번째 방법 (변환층만)" n="약 +22%" frac={0.88} size={24} />
      <PBar y={298} a={a15} label="두 번째 방법 (함께 학습)" n="약 +15%" frac={0.6} color={C.gray} size={24} />
      <Rule y={372} a={flip} />
      <Sm y={382} a={flip} size={24} color={WARN}>재는 법 둘 · 검색어마다 다시 줄 세운 맨 위 배너의 클릭률</Sm>
      <Chip x={0} y={426} w={438} h={56} a={rerank} size={25} tone="on">두 번째 방법 · 더 높다</Chip>
      <Chip x={450} y={426} w={438} h={56} a={rerank} size={25} tone="off">첫 번째 방법 · 더 낮다</Chip>
      <Sm y={500} a={why} size={23} color={C.txt}>하나는 서로 다른 검색어의 점수를 한 줄에 놓고 견준다</Sm>
      <Sm y={540} a={within} size={23} color={C.txt}>둘은 한 검색어 안에서 순서만 본다</Sm>
      <Hi y={596} a={online} size={27}>여기서 정하지 않고 실제 실험으로 넘겼다</Hi>
      <Sm y={670} a={score} size={19}>칸의 점수는 모양만 그린 예시</Sm>
    </Stage>
  );
};

// ── 13장 ───────────────────────────────────────────────────────────────────
const Online: React.FC<Timing> = ({ marks }) => {
  const [three, four, cov, order, dictFirst, d1, d2, nat, n1, n2, chara] = useMarks(marks, 11);
  const cell = (x: number, y: number, a: number, t: string, strong: boolean) => (
    <At x={x} y={y} w={240} a={a} style={{ textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: strong ? 46 : 36, lineHeight: "56px", color: strong ? INK : C.sub, whiteSpace: "nowrap" }}>{t}</At>
  );
  return (
    <Stage>
      <Head>검색 배너 실험</Head>
      <Sm y={54} a={three} size={24} color={C.txt}>3주 동안 네 무리를 함께 운영했다</Sm>
      {[["첫 번째 방법", "plain"], ["두 번째 방법", "ink"], ["기존 방식", "off"], ["무작위", "off"]].map(([t, tone], i) => (
        <Chip key={t} x={i * 225} y={96} w={213} h={50} a={four} size={24} tone={tone as "plain" | "ink" | "off"}>{t}</Chip>
      ))}
      <Rule y={164} a={cov} />
      <Sm y={174} a={cov} size={24}>검색어를 보고 배너를 고른 노출</Sm>
      <At x={0} y={216} w={W} h={38} a={cov} style={{ background: C.track }} />
      <At x={0} y={216} w={W * 0.4 * cov} h={38} a={cov} style={{ background: C.gray }} />
      <Sm x={12} y={216} w={400} a={cov} size={23} color={C.paper}>기존 약 40%</Sm>
      <At x={0} y={262} w={W} h={38} a={cov} style={{ background: C.track }} />
      <At x={0} y={262} w={W * 0.92 * cov} h={38} a={cov} style={{ background: INK }} />
      <Sm x={12} y={262} w={400} a={cov} size={23} color={C.paper}>새 방식 90% 이상</Sm>
      <Rule y={320} a={order} />
      <Sm y={330} a={order} size={23} color={WARN}>자연어 검색어에서는 새 방식이 이기는 게 당연하다 · 사전 검색어부터 본다</Sm>
      <Sm x={388} y={376} w={240} a={dictFirst} size={22} align="center">첫 번째 방법</Sm>
      <Sm x={648} y={376} w={240} a={dictFirst} size={22} align="center">두 번째 방법</Sm>
      <Sm y={418} a={dictFirst} size={27} color={C.txt}>사전 검색어</Sm>
      <Sm y={456} a={dictFirst} size={21}>기존 방식보다</Sm>
      {cell(388, 424, d1, "같음", false)}
      {cell(648, 424, d2, "+9.1%", true)}
      <At x={0} y={500} w={W} h={2} a={nat} style={{ background: C.line }} />
      <Sm y={510} a={nat} size={27} color={C.txt}>자연어 검색어</Sm>
      <Sm y={548} a={nat} size={21}>인기 배너보다</Sm>
      {cell(388, 516, n1, "약 +13%", false)}
      {cell(648, 516, n2, "약 +22%", true)}
      <Hi y={606} a={chara} size={25}>캐릭터, IP, 구단 이름 · 두 번째 방법이 기존의 약 2.8배</Hi>
    </Stage>
  );
};

// ── 14장 ───────────────────────────────────────────────────────────────────
const Choice: React.FC<Timing> = ({ marks }) => {
  const [pick, cost, gmv, ops, pipe, skew, hit, joint] = useMarks(marks, 8);
  const lane = (y: number, a: number, t: string, when: string) => (
    <>
      <At x={0} y={y} w={560} h={54} a={a} style={{ boxSizing: "border-box", borderLeft: `8px solid ${C.gray}`, background: C.soft, fontSize: 24, lineHeight: "54px", paddingLeft: 20, color: C.txt, whiteSpace: "nowrap" }}>{t}</At>
      <Chip x={580} y={y} w={308} h={54} a={a} size={24} tone={skew > 0.5 ? "bad" : "plain"}>{when}</Chip>
    </>
  );
  return (
    <Stage>
      <Head>왜 비싼 쪽을 골랐나</Head>
      <Chip x={0} y={56} w={W} h={58} a={pick} size={26} tone="on">두 번째 방법 · 언어모델까지 함께 학습</Chip>
      <Sm y={126} a={cost} size={25} color={C.txt}>학습 비용은 첫 번째 방법의 몇 배</Sm>
      <Sm x={488} y={128} w={400} a={cost} size={21} align="right">몇 배인지는 글에 없다</Sm>
      <Sm y={168} a={gmv} size={24} color={C.txt}>늘어날 거래액 어림값이 추가 비용보다 훨씬 컸다 (팀의 판단)</Sm>
      <Rule y={220} a={ops} />
      <Sm y={230} a={ops} size={26} color={WARN}>운영은 무거운 쪽이 더 쉬웠다</Sm>
      <Sm y={276} a={pipe} size={23}>첫 번째 방법</Sm>
      {lane(314, pipe, "검색어 좌표를 만드는 작업 흐름", "학습 시점 가")}
      {lane(376, pipe, "상품 좌표를 만드는 작업 흐름", "학습 시점 나")}
      <Sm y={440} a={skew} size={24} color={C.bad}>시점이 어긋나면 점수가 뜻을 잃고 성능이 크게 떨어진다</Sm>
      <Sm y={480} a={hit} size={23}>실험 중 실제로 겪어 검사를 여러 개 더 넣었다</Sm>
      <Sm y={536} a={joint} size={23}>두 번째 방법</Sm>
      <At x={0} y={574} w={W} h={58} a={joint} style={{ boxSizing: "border-box", borderLeft: `8px solid ${INK}`, background: C.inkT, fontSize: 25, fontWeight: 800, lineHeight: "58px", paddingLeft: 20, color: INK, whiteSpace: "nowrap" }}>검색어 좌표와 상품 좌표를 함께 학습</At>
      <Sm y={644} a={joint} size={24} color={C.txt}>어긋날 일이 없다</Sm>
    </Stage>
  );
};

// ── 15장 ───────────────────────────────────────────────────────────────────
const Caveats: React.FC<Timing> = ({ marks }) => {
  const [four, c1, c1b, c2, c2b, c3, c3b, c4, c4b, extra] = useMarks(marks, 10);
  const sub = (y: number, a: number, t: string, color: string = C.gray) => <Sm x={66} y={y} w={822} a={a} size={24} color={color}>{t}</Sm>;
  return (
    <Stage>
      <Head>읽을 때 조심할 곳</Head>
      <Sm y={52} a={four} size={25}>한계를 스스로 적은 글 · 그래도 짚을 네 가지</Sm>
      <Item y={92} a={c1} i={1} size={29}>숫자가 모두 비율이다</Item>
      {sub(146, c1b, "클릭률이 얼마에서 얼마가 됐는지는 없다")}
      <Rule y={194} a={c2} />
      <Item y={200} a={c2} i={2} size={29}>22%는 상대가 약하다</Item>
      {sub(254, c2b, "더 공정한 숫자는 사전 검색어의 9.1%", C.txt)}
      <Rule y={302} a={c3} />
      <Item y={308} a={c3} i={3} size={29}>푸시 실험은 두 가지가 함께 바뀌었다</Item>
      {sub(362, c3b, "15.1%에는 임베딩과 기준 점수의 효과가 섞여 있다")}
      <Rule y={410} a={c4} />
      <Item y={416} a={c4} i={4} size={29}>배너 실험은 모델을 주마다 고쳤다</Item>
      {sub(470, c4b, "고정된 모델 하나의 성적이 아니다")}
      <Rule y={528} a={extra} />
      <Sm y={544} a={extra} size={24} color={WARN}>어떤 언어모델인지, 비용이 몇 배인지는 글에 없다</Sm>
      <Hi y={602} a={extra} size={27}>숫자를 쓰기 전에 무엇과 견줬는지 본다</Hi>
    </Stage>
  );
};

// ── 16장 ───────────────────────────────────────────────────────────────────
const Summary: React.FC<Timing> = ({ marks }) => {
  const [only, rot, lm, order, o1, o2, o3, o4, next] = useMarks(marks, 9);
  return (
    <Stage>
      <Head>오늘의 정리</Head>
      <Sm y={54} a={only} size={25} color={C.txt}>행동만으로 만든 공간은 행동이 쌓인 것만 안다</Sm>
      <Chip x={0} y={100} w={310} h={54} a={rot} size={25} tone="ink">더하기 → 돌리기</Chip>
      <Sm x={330} y={107} w={558} a={rot} size={25} color={C.txt}>공간의 품질을 올렸다</Sm>
      <Chip x={0} y={166} w={310} h={54} a={lm} size={25} tone="oth">언어모델 공동 학습</Chip>
      <Sm x={330} y={173} w={558} a={lm} size={25} color={C.txt}>처음 보는 낱말에도 자리를 줬다</Sm>
      <Rule y={240} a={order} />
      <Sm y={250} a={order} size={25}>숫자보다 챙길 판단의 순서</Sm>
      <Item y={292} a={o1} i={1} size={27}>함께 쓰는 것부터 고친다</Item>
      <Item y={356} a={o2} i={2} size={27}>평가가 재는 법에 따라 갈리면 실제 실험으로 정한다</Item>
      <Item y={420} a={o3} i={3} size={27}>이기기 쉬운 비교보다 공정한 비교를 먼저 본다</Item>
      <Item y={484} a={o4} i={4} size={27}>운영하다 깨지는 비용까지 따진다</Item>
      <Rule y={560} a={next} />
      <Sm y={574} a={next} size={24} color={C.txt}>다음 글 예고 · 이 임베딩으로 상품 검색 결과를 다시 정렬한 이야기</Sm>
      <Sm y={616} a={next} size={23}>원문 주소는 설명란에 있다</Sm>
    </Stage>
  );
};

export const MusinsaFolder: React.FC = () => (
  <Episode name="musinsa-embedding-rotate-language-model" prefix="mu" items={[
    ["shared", Shared, 720, 9], ["graph", Graph, 720, 10], ["transe", TransE, 720, 9], ["rotate", RotatE, 720, 9], ["offline", Offline, 720, 10],
    ["norm", Norm, 720, 5], ["push", Push, 720, 8], ["gap", Gap, 720, 10], ["plans", Plans, 720, 10], ["banner", Banner, 720, 8],
    ["flip", Flip, 720, 11], ["online", Online, 720, 11], ["choice", Choice, 720, 8], ["caveats", Caveats, 720, 10], ["summary", Summary, 720, 9],
  ]} />
);
