// "Parquet 파일은 왜 끝부터 읽는가" 회차 — 그림 화면 열네 편. 캔버스 888x720, 세로 슬라이드 본문 폭에 1:1 로 박힌다.
// 소품은 CellGemma 회차(At·Num·useMarks)와 불규칙 시계열 회차(Head·Sm·Hi·Item·Chip·PBar…) 것을 그대로 쓴다.
// 색 약속: 데이터·읽은 것 = 잉크(숲 초록), 메타데이터·"있을 수도" = 호박색, 건너뛴 것 = 회색, 거부·없음 = 붉은색.
// 바이트 숫자는 전부 원문 도구(milescole.dev, Miles Cole)를 2026-12-26 에 기본 설정으로 돌려 얻은 값이다.
// 모양만 그린 그림은 세 곳이다: map 의 조각 높이(크기 비례 아님), pindex 의 페이지 경계 띠, bloom 의 비트 격자. 화면에 그렇게 적는다.
// 나타나는 순서는 나레이션이 부르는 순서다(figures/timing.py 의 RULES 와 짝).
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { Episode } from "../lib/episode";
import { At, MONO, Num, SERIF, useMarks } from "../cellgemma/parts";
import { Chip, Head, Hi, Item, PBar, Rule, Sm } from "../tsirr";

const INK = C.ink;
const META = C.warn;
const W = 888;

const Mono: React.FC<{ x?: number; y: number; w?: number; a: number; size?: number; color?: string; align?: "left" | "center" | "right"; children: React.ReactNode }> = ({ x = 0, y, w = W, a, size = 27, color = C.txt, align = "left", children }) => (
  <At x={x} y={y} w={w} a={a} style={{ fontFamily: MONO, fontSize: size, lineHeight: "38px", color, textAlign: align, whiteSpace: "nowrap" }}>{children}</At>
);

// 지역 값의 알파벳 순서 위치(0-1). 축은 모양만 맞춘 것이다.
const POS: Record<string, number> = { East: 0, Midwest: 0.3, North: 0.45, South: 0.75, West: 1 };
const AX = 190, AW = 500;

/** 행 그룹 하나의 최솟값-최댓값 범위 띠. */
const Range: React.FC<{ y: number; a: number; label: string; lo: string; hi: string; tone?: "ink" | "meta" | "off"; h?: number; ends?: boolean }> = ({ y, a, label, lo, hi, tone = "meta", h = 34, ends = true }) => {
  const col = { ink: INK, meta: META, off: C.gray }[tone];
  const x1 = AX + AW * POS[lo], x2 = AX + AW * POS[hi];
  return (
    <>
      <Sm x={0} y={y - 2} w={AX - 16} a={a} size={25} color={C.sub}>{label}</Sm>
      <At x={AX} y={y} w={AW} h={h} a={a} style={{ background: C.track }} />
      <At x={x1} y={y} w={Math.max(6, (x2 - x1) * a)} h={h} a={a} style={{ background: col, opacity: a * (tone === "off" ? 0.45 : 0.85) }} />
      {ends && <At x={x1 + 8} y={y} w={200} a={a} style={{ fontFamily: MONO, fontSize: 21, lineHeight: `${h}px`, color: C.paper, fontWeight: 700 }}>{lo}</At>}
      {ends && <At x={x2 - 208} y={y} w={200} a={a} style={{ fontFamily: MONO, fontSize: 21, lineHeight: `${h}px`, color: C.paper, fontWeight: 700, textAlign: "right" }}>{hi}</At>}
    </>
  );
};

/** 찾는 값의 자리를 축 위에 세로선으로 긋는다. */
const Probe: React.FC<{ v: string; y: number; h: number; a: number; color?: string }> = ({ v, y, h, a, color = C.txt }) => (
  <At x={AX + AW * POS[v] - 2} y={y} w={4} h={h} a={a} style={{ background: color }} />
);

const Axis: React.FC<{ y: number; a: number; names?: string[] }> = ({ y, a, names = ["East", "North", "South", "West"] }) => (
  <>
    {names.map((n) => <At key={n} x={AX + AW * POS[n] - 60} y={y} w={120} a={a} style={{ fontFamily: MONO, fontSize: 21, lineHeight: "30px", textAlign: "center", color: C.gray }}>{n}</At>)}
  </>
);

// ── 2장 ────────────────────────────────────────────────────────────────────
const CELLS = [["1", "3/1", "N"], ["2", "3/1", "E"], ["3", "3/2", "S"], ["4", "3/2", "N"]];
const COLBG = ["#2F5544", C.track, "#44755E"];
const Cell: React.FC<{ x: number; y: number; w: number; a: number; c: number; h?: number; children: React.ReactNode }> = ({ x, y, w, a, c, h = 44, children }) => (
  <At x={x} y={y} w={w - 4} h={h} a={a} style={{ boxSizing: "border-box", background: COLBG[c], border: `2px solid ${C.line}`, fontFamily: MONO, fontSize: 24, lineHeight: `${h - 4}px`, textAlign: "center" }}>{children}</At>
);

const RowCol: React.FC<Timing> = ({ marks }) => {
  const [table, lake, csv, pq, csvAll, pqTwo, zip] = useMarks(marks, 7);
  return (
    <Stage>
      <Head>같은 표를 적는 두 가지 순서</Head>
      {["번호", "날짜", "지역"].map((t, c) => <At key={t} x={c * 112} y={60} w={108} a={table} style={{ fontSize: 24, lineHeight: "36px", textAlign: "center", color: C.sub }}>{t}</At>)}
      {CELLS.map((r, i) => r.map((v, c) => <Cell key={`${i}${c}`} x={c * 112} y={100 + i * 42} w={112} h={40} a={table} c={c}>{v}</Cell>))}
      <Sm x={380} y={104} w={508} a={table} size={27} color={C.txt}>표 모양 데이터를 저장하는 파일 형식</Sm>
      <Sm x={380} y={156} w={508} a={lake} size={25}>Delta Lake, Iceberg 같은 테이블이</Sm>
      <Sm x={380} y={192} w={508} a={lake} size={25}>바닥에 깔고 있다</Sm>
      <Rule y={286} a={csv} />
      <Sm y={298} a={csv} size={27} color={C.txt}>CSV · 행을 차례로 적는다</Sm>
      {CELLS.flatMap((r, i) => r.map((v, c) => <Cell key={`c${i}${c}`} x={(i * 3 + c) * 74} y={342} w={74} a={csv} c={c}>{v}</Cell>))}
      <At x={0} y={392} w={884 * csvAll} h={6} a={csvAll} style={{ background: META }} />
      <Sm y={402} a={csvAll} size={25} color={META}>번호와 지역만 필요해도 모든 줄을 읽고 나머지를 버린다</Sm>
      <Rule y={456} a={pq} />
      <Sm y={468} a={pq} size={27} color={C.txt}>Parquet · 컬럼을 차례로 적는다</Sm>
      {[0, 1, 2].flatMap((c) => CELLS.map((r, i) => <Cell key={`p${i}${c}`} x={c * 304 + i * 70} y={512} w={70} a={pq * (c === 1 ? 1 - 0.7 * pqTwo : 1)} c={c}>{r[c]}</Cell>))}
      {[0, 2].map((c) => <At key={c} x={c * 304} y={562} w={276} h={6} a={pqTwo} style={{ background: INK }} />)}
      <Sm y={572} a={pqTwo} size={25} color={INK}>그 두 컬럼이 있는 자리로 바로 간다</Sm>
      <Sm y={640} a={zip} size={26}>비슷한 값이 붙어 있어 압축도 잘된다</Sm>
    </Stage>
  );
};

// ── 3장 ────────────────────────────────────────────────────────────────────
const Table: React.FC<Timing> = ({ marks }) => {
  const [rows, cols, split, six, size, share, tiny, point] = useMarks(marks, 8);
  const H = ["order_id", "order_date", "region", "amount", "ship"];
  const K = ["주문 번호", "날짜", "지역", "금액", "배송 정보"];
  const R = [["1", "03-01", "North", "10.00", "{SEA, 1}"], ["2", "03-01", "East", "47.13", "{DEN, 2}"], ["3", "03-02", "South", "84.26", "{null, 3}"]];
  const CW = 172, G = 7;
  return (
    <Stage>
      <Head>도구가 쓰는 표</Head>
      {K.map((t, c) => <At key={t} x={c * (CW + G)} y={56} w={CW} a={cols} style={{ fontSize: 24, lineHeight: "34px", textAlign: "center", color: C.sub }}>{t}</At>)}
      {H.map((t, c) => <Chip key={t} x={c * (CW + G)} y={92} w={CW} h={44} a={rows} size={22} mono>{t}</Chip>)}
      {R.map((r, i) => r.map((v, c) => <At key={`${i}${c}`} x={c * (CW + G)} y={142 + i * 36} w={CW} a={rows} style={{ fontFamily: MONO, fontSize: 22, lineHeight: "36px", textAlign: "center", color: C.gray }}>{v}</At>))}
      <Sm y={252} a={rows} size={25}>⋮ 주문 32건</Sm>
      <Chip x={4 * (CW + G) - 179} y={252} w={172} h={44} a={split} size={22} mono tone="ink">ship.city</Chip>
      <Chip x={4 * (CW + G)} y={252} w={172} h={44} a={split} size={22} mono tone="ink">ship.tier</Chip>
      <Sm y={304} a={six} size={25} align="right" color={C.txt}>파일에 저장되는 컬럼은 6개</Sm>
      <Rule y={352} a={size} />
      <At x={0} y={358} w={W} a={size} style={{ lineHeight: "84px", whiteSpace: "nowrap" }}>
        <Num size={66}>4,588</Num><span style={{ fontSize: 29, color: C.gray }}> 바이트 · 이 표를 쓴 파일의 크기</span>
      </At>
      <At x={0} y={452} w={W * 0.38} h={40} a={share} style={{ background: INK }} />
      <At x={W * 0.38} y={452} w={W * 0.62 * share} h={40} a={share} style={{ background: META }} />
      <Sm y={498} a={share} size={25} color={INK}>데이터 38%</Sm>
      <Sm y={498} a={share} size={25} color={META} align="right">메타데이터(데이터에 대한 정보) 62%</Sm>
      <Sm y={540} a={tiny} size={24}>표가 워낙 작아서 나온 비율</Sm>
      <Hi y={588} a={point} size={27}>빨리 읽는 형식이라기보다<br />읽지 않아도 될 데이터를 빨리 가려내는 형식</Hi>
    </Stage>
  );
};

// ── 4장 ────────────────────────────────────────────────────────────────────
const MapFig: React.FC<Timing> = ({ marks }) => {
  const [head, rg0, rg1, pidx, foot, tail, sum] = useMarks(marks, 7);
  const BX = 112, BW = 560;
  const blk = (y: number, h: number, a: number, off: string, name: string, desc: string, size: string, kind: "data" | "meta" | "mark") => {
    const col = { data: INK, meta: META, mark: C.gray }[kind];
    const bg = { data: C.inkT, meta: C.warnT, mark: C.soft }[kind];
    const one = h < 60;
    return (
      <>
        <At x={0} y={y + (one ? (h - 38) / 2 : 8)} w={BX - 14} a={a} style={{ fontFamily: MONO, fontSize: 23, lineHeight: "38px", textAlign: "right", color: C.gray }}>{off}</At>
        <At x={BX} y={y} w={BW} h={h} a={a} style={{ boxSizing: "border-box", borderLeft: `8px solid ${col}`, background: bg }} />
        <At x={BX + 24} y={y + (one ? (h - 38) / 2 : 8)} w={BW - 150} a={a} style={{ fontSize: 27, fontWeight: 800, lineHeight: "38px", color: kind === "mark" ? C.sub : col, whiteSpace: "nowrap" }}>{name}{one && <span style={{ fontWeight: 400, fontSize: 23, color: C.gray }}>　{desc}</span>}</At>
        {!one && <At x={BX + 24} y={y + 48} w={BW - 40} a={a} style={{ fontSize: 23, lineHeight: "34px", color: C.gray, whiteSpace: "nowrap" }}>{desc}</At>}
        <At x={BX + BW - 150} y={y + (one ? (h - 38) / 2 : 8)} w={132} a={a} style={{ fontFamily: MONO, fontSize: 24, lineHeight: "38px", textAlign: "right", color: C.txt }}>{size}</At>
      </>
    );
  };
  return (
    <Stage>
      <Head>첫 바이트에서 마지막 바이트까지 · 높이는 크기 비례가 아니다</Head>
      {blk(58, 40, head, "0", "PAR1", "Parquet이라는 표시", "4B", "mark")}
      {blk(104, 94, rg0, "4", "행 그룹 0", "0-15행의 여섯 컬럼", "871B", "data")}
      {blk(204, 94, rg1, "875", "행 그룹 1", "16-31행의 여섯 컬럼", "872B", "data")}
      {blk(304, 94, pidx, "1,747", "페이지 인덱스", "페이지별 최솟값, 최댓값, 위치", "704B", "meta")}
      {blk(404, 200, foot, "2,451", "푸터", "파일의 목차", "2,129B", "meta")}
      <At x={BX + 24} y={490} w={BW - 40} a={foot} style={{ fontSize: 23, lineHeight: "36px", color: C.gray }}>스키마<br />행 그룹과 컬럼 청크의 위치<br />최솟값, 최댓값 통계</At>
      {blk(610, 40, tail, "4,580", "꼬리", "푸터 길이 4B + PAR1 4B", "8B", "mark")}
      <At x={692} y={104} w={4} h={194} a={sum} style={{ background: INK }} />
      <At x={708} y={156} w={180} a={sum} style={{ fontSize: 24, lineHeight: "34px", color: INK }}>실제 데이터<br /><span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 30 }}>1,743B</span></At>
      <At x={692} y={304} w={4} h={346} a={sum} style={{ background: META }} />
      <At x={708} y={430} w={180} a={sum} style={{ fontSize: 24, lineHeight: "34px", color: META }}>찾아가는 데<br />쓰는 정보<br /><span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 30 }}>2,841B</span></At>
    </Stage>
  );
};

// ── 5장 ────────────────────────────────────────────────────────────────────
const FileBar: React.FC<{ y: number; a: number; footer?: number; hot?: number; cut?: boolean }> = ({ y, a, footer = 1, hot = 0, cut = false }) => (
  <>
    <At x={0} y={y} w={84} h={56} a={a} style={{ boxSizing: "border-box", border: `2px solid ${C.line}`, background: C.soft, fontFamily: MONO, fontSize: 21, lineHeight: "52px", textAlign: "center", color: C.sub }}>PAR1</At>
    <At x={88} y={y} w={cut ? 380 : 470} h={56} a={a} style={{ boxSizing: "border-box", border: `2px solid ${C.line}`, borderRight: cut ? `4px dashed ${C.bad}` : `2px solid ${C.line}`, background: C.inkT, fontSize: 25, lineHeight: "52px", textAlign: "center", color: INK }}>{cut ? "데이터 …" : "데이터(행 그룹들)"}</At>
    {!cut && <At x={562} y={y} w={216} h={56} a={a * footer} style={{ boxSizing: "border-box", border: `${hot > 0.5 ? 4 : 2}px solid ${hot > 0.5 ? META : C.line}`, background: C.warnT, fontSize: 25, lineHeight: `${hot > 0.5 ? 48 : 52}px`, textAlign: "center", color: META }}>푸터(목차)</At>}
    {!cut && <At x={782} y={y} w={106} h={56} a={a * footer} style={{ boxSizing: "border-box", border: `2px solid ${C.line}`, background: C.soft, fontFamily: MONO, fontSize: 21, lineHeight: "52px", textAlign: "center", color: C.sub }}>8B</At>}
  </>
);

const Tail: React.FC<Timing> = ({ marks }) => {
  const [write, unknown, atEnd, reader, s1, s2, s3, crash, reject] = useMarks(marks, 9);
  const step = (i: number, y: number, a: number, t: string) => (
    <>
      <At x={0} y={y} w={50} a={a} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 40, lineHeight: "50px", color: INK }}>{i}</At>
      <Sm x={60} y={y + 6} w={828} a={a} size={28} color={C.txt}>{t}</Sm>
    </>
  );
  return (
    <Stage>
      <Head>쓰는 순서와 읽는 순서</Head>
      <FileBar y={62} a={write} footer={atEnd} hot={atEnd} />
      <Sm y={124} a={write} size={25} color={INK}>쓰는 방향 → 행을 한 번 훑으며 차례로 내보낸다</Sm>
      <Sm y={172} a={unknown} size={25}>다 쓰고 나서야 아는 것</Sm>
      {["행 수", "조각의 시작 위치", "최솟값, 최댓값"].map((t, i) => <Chip key={t} x={[300, 430, 672][i]} y={166} w={[122, 234, 216][i]} h={48} a={unknown} size={24} tone="oth">{t}</Chip>)}
      <Sm y={226} a={atEnd} size={26} color={META} align="right">그래서 목차를 맨 끝에 쓴다</Sm>
      <Rule y={278} a={reader} />
      <Sm y={290} a={reader} size={26}>읽는 쪽(Spark, DuckDB 같은 엔진)은 끝부터 읽는다</Sm>
      {step(1, 338, s1, "마지막 8바이트를 읽어 푸터의 길이를 안다")}
      {step(2, 392, s2, "푸터를 한 번에 가져온다")}
      {step(3, 446, s3, "어디를 건너뛰고 어디를 가져올지 정한다")}
      <Rule y={516} a={crash} />
      <FileBar y={534} a={crash} cut />
      <Sm x={490} y={542} w={398} a={crash} size={24} color={C.bad}>쓰다가 죽은 파일 · 끝 표시가 없다</Sm>
      <Chip x={0} y={612} w={470} h={56} a={reject} tone="bad" size={27}>읽는 쪽이 이 파일을 거부한다</Chip>
      <Sm x={490} y={620} w={398} a={reject} size={24}>반쯤 쓰인 데이터를 믿지 않는다</Sm>
    </Stage>
  );
};

// ── 6장 ────────────────────────────────────────────────────────────────────
const COLS = ["order_id", "order_date", "region", "amount", "ship.city", "ship.tier"];
const DICT = [false, true, true, false, true, true];

const Nest: React.FC<Timing> = ({ marks }) => {
  const [rg, real, skip, trade, chunk, two, page, whole, count] = useMarks(marks, 9);
  const CW = 136, G = 8, X0 = 16;
  return (
    <Stage>
      <Head>행 그룹 → 컬럼 청크 → 페이지</Head>
      <At x={0} y={58} w={W} h={222} a={rg} style={{ boxSizing: "border-box", border: `3px solid ${INK}`, background: C.inkT }} />
      <Sm x={16} y={62} w={600} a={rg} size={25} color={INK}>행 그룹 0 · 0-15행</Sm>
      {COLS.map((n, i) => {
        const on = i === 2 || i === 3;
        const dim = two > 0.5 && !on;
        return (
          <React.Fragment key={n}>
            <At x={X0 + i * (CW + G)} y={104} w={CW} h={164} a={chunk * (dim ? 0.35 : 1)} style={{ boxSizing: "border-box", border: `${two > 0.5 && on ? 4 : 2}px solid ${two > 0.5 && on ? C.txt : C.line}`, background: C.soft }} />
            <At x={X0 + i * (CW + G)} y={108} w={CW} a={chunk * (dim ? 0.35 : 1)} style={{ fontFamily: MONO, fontSize: 19, lineHeight: "30px", textAlign: "center", color: C.sub }}>{n}</At>
            {(DICT[i] ? ["dict", "p0", "p1"] : ["p0", "p1"]).map((p, k) => (
              <At key={p} x={X0 + i * (CW + G) + 14} y={144 + k * 40} w={CW - 28} h={34} a={page * (dim ? 0.35 : 1)} style={{ boxSizing: "border-box", border: `2px solid ${p === "dict" ? META : INK}`, fontFamily: MONO, fontSize: 20, lineHeight: "30px", textAlign: "center", color: p === "dict" ? META : INK }}>{p}</At>
            ))}
          </React.Fragment>
        );
      })}
      <At x={0} y={290} w={W} h={52} a={rg} style={{ boxSizing: "border-box", border: `3px solid ${INK}`, background: C.inkT }} />
      <Sm x={16} y={297} w={600} a={rg} size={25} color={INK}>행 그룹 1 · 16-31행</Sm>
      <Sm y={356} a={real} size={25}>실제 행 그룹은 128MB쯤에서 자른다</Sm>
      <Sm y={396} a={skip} size={25} color={C.txt}>조건에 해당하는 값이 없으면 통째로 제친다</Sm>
      <Chip x={0} y={442} w={438} h={50} a={trade} size={25}>크게 자르면 압축이 잘된다</Chip>
      <Chip x={450} y={442} w={438} h={50} a={trade} size={25}>작게 자르면 정밀하게 건너뛴다</Chip>
      <Sm y={506} a={two} size={25} color={C.txt}>컬럼 2개만 쓰는 쿼리는 그 두 청크로 바로 간다</Sm>
      <Sm y={546} a={whole} size={25}>페이지 = 압축을 풀고 해석하는 가장 작은 단위</Sm>
      <Rule y={596} a={count} />
      {[["2", "행 그룹"], ["12", "컬럼 청크"], ["24", "데이터 페이지"]].map(([n, t], i) => (
        <At key={t} x={i * 300} y={604} w={290} a={count} style={{ lineHeight: "70px", whiteSpace: "nowrap" }}><Num size={54}>{n}</Num><span style={{ fontSize: 26, color: C.gray }}> {t}</span></At>
      ))}
    </Stage>
  );
};

// ── 7장 ────────────────────────────────────────────────────────────────────
const Dict: React.FC<Timing> = ({ marks }) => {
  const [kinds, four, once, idx, bits, plain, check, again] = useMarks(marks, 8);
  const VALS = ["North", "East", "South", "North", "West", "East", "West", "North"];
  const D = ["North", "East", "South", "West"];
  return (
    <Stage>
      <Head>지역 컬럼을 적는 법</Head>
      <Chip x={0} y={58} w={250} h={46} a={kinds} size={25} tone="ink">데이터 페이지</Chip>
      <Chip x={262} y={58} w={250} h={46} a={kinds} size={25} tone="oth">딕셔너리 페이지</Chip>
      <Sm y={118} a={four} size={24}>행마다 그대로 적으면</Sm>
      {VALS.map((v, i) => <At key={i} x={(i % 2) * 150} y={156 + Math.floor(i / 2) * 40} w={142} h={36} a={four} style={{ boxSizing: "border-box", background: C.soft, border: `2px solid ${C.line}`, fontFamily: MONO, fontSize: 22, lineHeight: "32px", textAlign: "center", color: C.sub }}>{v}</At>)}
      <Sm x={0} y={322} w={300} a={four} size={23}>값은 네 가지뿐</Sm>
      <Sm x={350} y={118} w={538} a={once} size={24} color={META}>딕셔너리 페이지 · 값을 한 번씩만</Sm>
      {D.map((v, i) => (
        <React.Fragment key={v}>
          <At x={350 + i * 134} y={156} w={128} h={76} a={once} style={{ boxSizing: "border-box", border: `2px solid ${META}`, background: C.warnT }} />
          <At x={350 + i * 134} y={158} w={128} a={once} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 28, lineHeight: "36px", textAlign: "center", color: META }}>{i}</At>
          <At x={350 + i * 134} y={194} w={128} a={once} style={{ fontFamily: MONO, fontSize: 22, lineHeight: "32px", textAlign: "center" }}>{v}</At>
        </React.Fragment>
      ))}
      <Sm x={350} y={244} w={538} a={idx} size={24} color={INK}>데이터 페이지 · 몇 번째 값인지 번호만</Sm>
      {VALS.map((v, i) => <At key={i} x={350 + i * 67} y={282} w={61} h={44} a={idx} style={{ boxSizing: "border-box", border: `2px solid ${INK}`, background: C.inkT, fontFamily: SERIF, fontWeight: 700, fontSize: 27, lineHeight: "40px", textAlign: "center", color: INK }}>{D.indexOf(v)}</At>)}
      <Sm x={350} y={334} w={538} a={bits} size={24} color={C.txt}>값이 네 가지면 번호 하나에 2비트</Sm>
      <Rule y={392} a={plain} />
      <Sm y={404} a={plain} size={25}>딕셔너리를 쓰지 않은 컬럼</Sm>
      <Chip x={0} y={448} w={210} h={48} a={plain} size={23} mono>order_id</Chip>
      <Chip x={222} y={448} w={210} h={48} a={plain} size={23} mono>amount</Chip>
      <Sm x={450} y={452} w={438} a={plain} size={24} color={C.txt}>값이 거의 다 달라 줄어들지 않는다</Sm>
      <Sm y={512} a={check} size={24}>첫 페이지를 내보낼 때 어느 쪽이 작은지 확인하고</Sm>
      <Sm y={548} a={check} size={24}>작지 않으면 딕셔너리를 버린다</Sm>
      <Hi y={612} a={again} size={27} tone="oth">이 목록은 건너뛰기에서 한 번 더 쓰인다</Hi>
    </Stage>
  );
};

// ── 8장 ────────────────────────────────────────────────────────────────────
const Steps: React.FC<Timing> = ({ marks }) => {
  const m = useMarks(marks, 11);
  const S: [string, string, string][] = [
    ["마지막 8바이트를 읽는다", "메타데이터", META], ["푸터를 읽는다", "메타데이터", META], ["필요한 컬럼 청크만 고른다", "거르기", C.gray],
    ["최솟값, 최댓값으로 행 그룹을 거른다", "거르기", C.gray], ["딕셔너리나 블룸 필터로 한 번 더 거른다", "거르기", C.gray],
    ["페이지 인덱스로 페이지를 거른다", "거르기", C.gray], ["남은 페이지를 읽고 압축을 푼다", "데이터", INK],
  ];
  return (
    <Stage>
      <Head>읽는 쪽은 언제나 같은 순서로 움직인다</Head>
      {S.map(([t, tag, col], i) => (
        <React.Fragment key={i}>
          <At x={0} y={56 + i * 54} w={W} h={2} a={m[i]} style={{ background: C.line }} />
          <At x={0} y={60 + i * 54} w={44} a={m[i]} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 36, lineHeight: "48px", color: col === C.gray ? C.txt : col }}>{i + 1}</At>
          <Sm x={56} y={66 + i * 54} w={640} a={m[i]} size={27} color={C.txt}>{t}</Sm>
          <Sm x={700} y={66 + i * 54} w={188} a={m[i]} size={23} color={col} align="right">{tag}</Sm>
        </React.Fragment>
      ))}
      <Sm y={440} a={m[7]} size={25} color={INK}>거친 것에서 고운 것으로 내려간다</Sm>
      <Rule y={492} a={m[8]} />
      <Mono y={506} a={m[8]} size={26}>SELECT COUNT(*) FROM orders</Mono>
      <Sm y={506} a={m[8]} size={24} align="right">전체 행 수를 묻는 쿼리</Sm>
      <At x={0} y={552} w={W} a={m[9]} style={{ lineHeight: "84px", whiteSpace: "nowrap" }}>
        <Num size={64} color={INK}>0</Num><span style={{ fontSize: 29, color: C.txt }}> 바이트 · 데이터를 읽지 않는다</span>
      </At>
      <Sm y={644} a={m[10]} size={25}>푸터에 적힌 행 수를 더한다 · 16 + 16 = 32</Sm>
    </Stage>
  );
};

// ── 9장 ────────────────────────────────────────────────────────────────────
const ColRow: React.FC<{ y: number; a: number; on: number[]; pick: number; off: number }> = ({ y, a, on, pick, off }) => (
  <>
    {COLS.map((n, i) => {
      const hot = on.includes(i);
      return <Chip key={n} x={i * 149} y={y} w={143} h={46} a={a * (!hot && off > 0.5 ? 0.4 : 1)} size={20} mono tone={hot && pick > 0.5 ? "on" : "plain"}>{n}</Chip>;
    })}
  </>
);

const West: React.FC<Timing> = ({ marks }) => {
  const [q, pick, four, prune, range, alpha, maybe, read, why] = useMarks(marks, 9);
  return (
    <Stage>
      <Head>지역이 West인 주문의 금액 합</Head>
      <Mono y={58} a={q} size={25}>SELECT SUM(amount) WHERE region = 'West'</Mono>
      <ColRow y={108} a={q} on={[2, 3]} pick={pick} off={four} />
      <Sm y={162} a={four} size={25} color={C.txt}>컬럼 6개 가운데 4개는 열지 않는다</Sm>
      <Rule y={216} a={prune} />
      <Sm y={228} a={prune} size={25}>푸터에 적힌 지역의 최솟값과 최댓값</Sm>
      <Range y={278} a={range} label="행 그룹 0" lo="East" hi="West" />
      <Range y={326} a={range} label="행 그룹 1" lo="East" hi="West" />
      <Axis y={366} a={alpha} />
      <Sm x={0} y={362} w={AX - 16} a={alpha} size={22}>알파벳 순서</Sm>
      <Chip x={AX + AW + 18} y={274} w={180} h={42} a={maybe} tone="oth" size={23}>있을 수도</Chip>
      <Chip x={AX + AW + 18} y={322} w={180} h={42} a={maybe} tone="oth" size={23}>있을 수도</Chip>
      <Sm y={410} a={maybe} size={25} color={META}>West가 두 범위 안에 다 들어 있다 · 하나도 못 거른다</Sm>
      <At x={0} y={456} w={W} a={read} style={{ lineHeight: "84px", whiteSpace: "nowrap" }}>
        <Num size={64}>622</Num><span style={{ fontSize: 29, color: C.gray }}> 바이트를 읽었다</span>
      </At>
      <Hi y={560} a={why} size={27} tone="oth">통계는 값이 한곳에 모여 있을 때만 쓸모가 있다<br />이 표는 지역이 골고루 섞여 있다</Hi>
    </Stage>
  );
};

// ── 10장 ───────────────────────────────────────────────────────────────────
const Midwest: React.FC<Timing> = ({ marks }) => {
  const [q, between, fail, dict, n94, miss, none, zero, reuse] = useMarks(marks, 9);
  const D = ["North", "East", "South", "West"];
  return (
    <Stage>
      <Head>표에 없는 값 Midwest를 찾으면</Head>
      <Mono y={58} a={q} size={25}>SELECT SUM(amount) WHERE region = 'Midwest'</Mono>
      <Range y={116} a={q} label="두 행 그룹" lo="East" hi="West" />
      <Probe v="Midwest" y={106} h={54} a={between} />
      <At x={AX + AW * POS.Midwest - 70} y={162} w={140} a={between} style={{ fontFamily: MONO, fontSize: 21, lineHeight: "30px", textAlign: "center" }}>Midwest</At>
      <Chip x={AX + AW + 18} y={112} w={180} h={42} a={fail} tone="oth" size={23}>있을 수도</Chip>
      <Sm y={200} a={fail} size={25} color={META}>범위 안에 있어 최솟값, 최댓값으로는 못 거른다</Sm>
      <Rule y={254} a={dict} />
      {[0, 1].map((g) => (
        <React.Fragment key={g}>
          <At x={g * 300} y={270} w={284} h={206} a={dict} style={{ boxSizing: "border-box", border: `2px solid ${META}`, background: C.warnT }} />
          <Sm x={g * 300 + 16} y={276} w={260} a={dict} size={22} color={META}>행 그룹 {g}의 딕셔너리 · 47B</Sm>
          {D.map((v, i) => <At key={v} x={g * 300 + 16} y={316 + i * 34} w={252} a={dict} style={{ fontFamily: MONO, fontSize: 23, lineHeight: "34px" }}><span style={{ color: META }}>{i}</span>　{v}</At>)}
          <Sm x={g * 300} y={482} w={284} a={miss} size={23} color={C.bad} align="center">Midwest가 목록에 없다</Sm>
        </React.Fragment>
      ))}
      <At x={612} y={270} w={276} a={n94} style={{ lineHeight: "76px", whiteSpace: "nowrap", textAlign: "right" }}><Num size={60} color={META}>94</Num><span style={{ fontSize: 26, color: C.gray }}> 바이트</span></At>
      <Sm x={612} y={350} w={276} a={n94} size={23} align="right">작은 딕셔너리 페이지</Sm>
      <Sm x={612} y={384} w={276} a={n94} size={23} align="right">두 개만 읽는다</Sm>
      <Chip x={0} y={530} w={284} h={48} a={none} tone="off" size={24}>행 그룹 0 건너뜀</Chip>
      <Chip x={300} y={530} w={284} h={48} a={none} tone="off" size={24}>행 그룹 1 건너뜀</Chip>
      <At x={612} y={516} w={276} a={zero} style={{ lineHeight: "76px", whiteSpace: "nowrap", textAlign: "right" }}><Num size={60} color={INK}>0</Num><span style={{ fontSize: 26, color: C.gray }}> 데이터 페이지</span></At>
      <Hi y={612} a={reuse} size={26}>크기를 줄이려고 만든 목록이 건너뛰기에도 쓰인다</Hi>
    </Stage>
  );
};

// ── 11장 ───────────────────────────────────────────────────────────────────
const PIndex: React.FC<Timing> = ({ marks }) => {
  const [title, ci, oi, why, q, rg0, six, n520, n872] = useMarks(marks, 9);
  const lane = (y: number, a: number, label: string, cuts: number[]) => (
    <>
      <Sm x={0} y={y - 2} w={170} a={a} size={23}>{label}</Sm>
      {[0, ...cuts].map((c, i, arr) => {
        const e = arr[i + 1] ?? 1;
        return <At key={i} x={178 + 710 * c} y={y} w={710 * (e - c) - 4} h={32} a={a} style={{ boxSizing: "border-box", border: `2px solid ${C.line}`, background: C.soft, fontFamily: MONO, fontSize: 19, lineHeight: "28px", textAlign: "center", color: C.gray }}>p{i}</At>;
      })}
    </>
  );
  const date = (y: number, a: number, label: string, parts: [string, number, "off" | "ink"][]) => (
    <>
      <Sm x={0} y={y + 2} w={170} a={a} size={23} color={C.sub}>{label}</Sm>
      {parts.map(([t, on, tone], i) => (
        <At key={i} x={178 + i * 357} y={y} w={parts.length === 1 ? 710 : 351} h={40} a={a} style={{ boxSizing: "border-box", border: `2px solid ${on > 0.5 ? (tone === "ink" ? INK : C.line) : C.line}`, background: on > 0.5 ? (tone === "ink" ? C.inkT : C.track) : C.soft, fontFamily: MONO, fontSize: 20, lineHeight: "36px", textAlign: "center", color: on > 0.5 ? (tone === "ink" ? INK : C.gray) : C.txt, textDecoration: on > 0.5 && tone === "off" ? "line-through" : undefined }}>{t}</At>
      ))}
    </>
  );
  return (
    <Stage>
      <Head>페이지 인덱스 · 두 조각</Head>
      <Sm y={56} a={title} size={25} color={C.txt}>행 그룹을 못 제쳐도 그 안의 페이지는 거른다</Sm>
      <Mono x={0} y={102} w={220} a={ci} size={24} color={META}>ColumnIndex</Mono>
      <Sm x={226} y={102} w={662} a={ci} size={25} color={C.txt}>페이지마다 적어 둔 최솟값, 최댓값</Sm>
      <Mono x={0} y={142} w={220} a={oi} size={24} color={META}>OffsetIndex</Mono>
      <Sm x={226} y={142} w={662} a={oi} size={25} color={C.txt}>페이지가 시작하는 자리와 첫 행 번호</Sm>
      {lane(198, why, "조건 컬럼", [0.5])}
      {lane(238, why, "다른 컬럼", [0.25, 0.62])}
      <At x={178 + 710 * 0.5} y={190} w={710 * 0.5 - 4} h={88} a={why} style={{ boxSizing: "border-box", border: `3px solid ${INK}` }} />
      <Sm y={282} a={why} size={22}>컬럼마다 페이지 경계가 다르다 · 같은 행을 꺼내려면 위치가 필요하다 (모양만 그린 그림)</Sm>
      <Rule y={330} a={q} />
      <Mono y={340} a={q} size={24}>SELECT * WHERE order_date &gt;= '2026-03-13'</Mono>
      {date(388, q, "행 그룹 0", [["03-01 … 03-08", rg0, "off"]])}
      {date(436, q, "행 그룹 1", [["p0 · 03-09 … 03-12", six, "off"], ["p1 · 03-13 … 03-16", six, "ink"]])}
      <Sm x={178} y={480} w={710} a={rg0} size={22}>행 그룹 0은 통계로 빠진다{six > 0.5 ? " · 행 그룹 1에서 페이지 6개를 더 거른다" : ""}</Sm>
      <PBar y={528} a={n520} label="페이지 인덱스를 켜면" n="520B" frac={520 / 872} size={26} />
      <PBar y={600} a={n872} label="끄면" n="872B" frac={1} color={META} size={26} />
    </Stage>
  );
};

// ── 12장 ───────────────────────────────────────────────────────────────────
const Sort: React.FC<Timing> = ({ marks }) => {
  const [mixed, ask, on, r0, r1, skip, n154, same, cost, n188, n557, blunt] = useMarks(marks, 12);
  return (
    <Stage>
      <Head>쓰기 전에 지역으로 정렬하면</Head>
      <Sm y={54} a={mixed} size={23}>정렬 전 · 지역이 섞여 있다</Sm>
      <Range y={90} a={mixed} label="행 그룹 0" lo="East" hi="West" h={26} tone="off" />
      <Range y={120} a={mixed} label="행 그룹 1" lo="East" hi="West" h={26} tone="off" />
      <Sm y={154} a={on} size={23} color={INK}>정렬 후</Sm>
      <Sm x={AX + AW + 18} y={90} w={180} a={ask} size={23}>정렬하면?</Sm>
      <Range y={190} a={r0} label="행 그룹 0" lo="East" hi="North" h={26} tone={skip > 0.5 ? "off" : "meta"} />
      <Range y={220} a={r1} label="행 그룹 1" lo="North" hi="West" h={26} tone="ink" />
      <Probe v="West" y={184} h={68} a={r1} />
      <Axis y={250} a={on} />
      <Chip x={AX + AW + 18} y={184} w={180} h={36} a={skip} tone="off" size={21}>통째로 건너뜀</Chip>
      <PBar y={290} a={n154} label="West 쿼리 · 정렬 전" n="622B" frac={1} color={C.gray} size={25} />
      <PBar y={350} a={n154} label="West 쿼리 · 정렬 후" n="154B" frac={154 / 622} size={25} />
      <Sm y={412} a={same} size={24} color={C.txt}>파일 내용은 같고 행 순서만 바꿨다</Sm>
      <Rule y={456} a={cost} />
      <Sm y={464} a={cost} size={24} color={META}>치르는 값 · 주문 번호가 흩어진다</Sm>
      <PBar y={506} a={n188} label="27번 주문 쿼리 · 정렬 전" n="188B" frac={188 / 557} color={C.gray} size={25} />
      <PBar y={566} a={n557} label="27번 주문 쿼리 · 정렬 후" n="557B" frac={1} color={META} size={25} />
      <Sm y={640} a={blunt} size={24} color={C.txt}>한 컬럼의 통계가 날카로워지면 다른 컬럼은 무뎌진다</Sm>
    </Stage>
  );
};

// ── 13장 ───────────────────────────────────────────────────────────────────
// 격자는 모양만 그린 것이다: 한 줄 = 32비트 워드, 여덟 줄 = 256비트 블록. 값 하나는 줄마다 한 자리씩 여덟 자리를 켠다.
const LIT = [[3, 11, 19, 27], [1, 14, 22, 30], [6, 9, 17, 25], [4, 12, 20, 29], [2, 10, 23, 31], [7, 15, 18, 26], [0, 13, 21, 28], [5, 8, 16, 24]];
const PROBE = [11, 22, 9, 15, 23, 18, 13, 16];   // 넷째 줄(15)만 꺼져 있다

const Bloom: React.FC<Timing> = ({ marks }) => {
  const [title, grid, lit, probe, off, all, never, pct, n88, n363, when] = useMarks(marks, 11);
  const CW = 24, CH = 19, GX = 60, GY = 64;
  return (
    <Stage>
      <Head>블룸 필터 · 값은 없고 비트만 있다 (모양만 그린 그림)</Head>
      {LIT.map((row, r) => Array.from({ length: 32 }, (_, c) => {
        const isLit = row.includes(c), isProbe = PROBE[r] === c, miss = isProbe && !isLit;
        return (
          <At key={`${r}-${c}`} x={GX + c * CW} y={GY + r * CH} w={CW - 3} h={CH - 3} a={Math.max(grid, title * 0.0)} style={{
            boxSizing: "border-box", background: isLit && lit > 0.3 ? INK : C.track, opacity: grid * (isLit ? 0.35 + 0.65 * lit : 1),
            border: isProbe && probe > 0.3 ? `3px solid ${miss && off > 0.3 ? C.bad : META}` : undefined,
          }} />
        );
      }))}
      <Sm y={222} a={lit} size={23}>값 하나를 넣을 때 줄마다 한 자리씩 여덟 자리를 켠다</Sm>
      <Sm y={256} a={probe} size={23} color={META}>27번을 찾을 때는 같은 계산으로 여덟 자리를 본다</Sm>
      <Chip x={0} y={300} w={330} h={50} a={off} tone="bad" size={24}>하나라도 꺼져 있으면</Chip>
      <Sm x={346} y={306} w={542} a={off} size={27} color={C.txt}>→ 여기에는 확실히 없다</Sm>
      <Chip x={0} y={358} w={330} h={50} a={all} tone="oth" size={24}>전부 켜져 있으면</Chip>
      <Sm x={346} y={364} w={542} a={all} size={27} color={C.txt}>→ 있을 수도 있다</Sm>
      <Rule y={424} a={never} />
      <Sm y={434} a={never} size={24} color={C.txt}>없는 것을 있다고 할 수는 있어도 있는 것을 없다고 하지는 않는다</Sm>
      <Sm y={470} a={pct} size={24}>잘못 있다고 하는 비율은 약 1%</Sm>
      <Rule y={518} a={n88} />
      <Sm y={526} a={n88} size={24} color={C.txt}>필터 88바이트를 읽고 첫 행 그룹을 제쳤다</Sm>
      <PBar y={560} a={n363} label="27번 주문 쿼리 · 필터 없이" n="557B" frac={1} color={C.gray} size={24} />
      <PBar y={614} a={n363} label="필터를 켜고" n="363B" frac={363 / 557} size={24} />
      <Sm y={674} a={when} size={22} color={META}>값의 종류가 많은 컬럼을 같다는 조건으로 찾을 때만 값어치를 한다</Sm>
    </Stage>
  );
};

// ── 14장 ───────────────────────────────────────────────────────────────────
const Caveats: React.FC<Timing> = ({ marks }) => {
  const [model, c1, real, c2, bytes, c3, c4, change, take] = useMarks(marks, 9);
  return (
    <Stage>
      <Head>이 도구가 단순하게 그린 것</Head>
      <Sm y={54} a={model} size={25}>일부러 단순하게 그린 모형 · 저자가 도구 아래에 적어 둔 것</Sm>
      <Item y={98} a={c1} i={1} size={29}>크기 감각이 다르다</Item>
      <Sm x={66} y={152} w={822} a={c1} size={24}>메타데이터 62%는 표가 32행이라서 나온 비율</Sm>
      <Sm x={66} y={188} w={822} a={real} size={24} color={C.txt}>실제 파일은 데이터가 대부분이다</Sm>
      <Rule y={234} a={c2} />
      <Item y={240} a={c2} i={2} size={29}>행 그룹과 페이지를 행 수로 잘랐다</Item>
      <Sm x={66} y={294} w={822} a={bytes} size={24} color={C.txt}>실제로는 바이트로 자른다 · 128MB, 약 1MB</Sm>
      <Rule y={340} a={c3} />
      <Item y={346} a={c3} i={3} size={29}>압축률과 푸터 크기는 어림값</Item>
      <Sm x={66} y={400} w={822} a={c3} size={24}>직접 측정한 값이 아니다</Sm>
      <Rule y={446} a={c4} />
      <Item y={452} a={c4} i={4} size={29}>바이트 숫자는 한 번 돌려 본 값</Item>
      <Sm x={66} y={506} w={822} a={c4} size={24}>2026-12-26, 기본 설정</Sm>
      <Sm x={66} y={542} w={822} a={change} size={24} color={META}>도구가 바뀌면 달라질 수 있다</Sm>
      <Hi y={610} a={take} size={27}>숫자가 아니라 순서와 방향을 가져간다</Hi>
    </Stage>
  );
};

// ── 15장 ───────────────────────────────────────────────────────────────────
const Summary: React.FC<Timing> = ({ marks }) => {
  const [less, end, foot, col, rg, page, three, k1, k2, k3, tool] = useMarks(marks, 11);
  const flow: [string, number][] = [["끝 8바이트", end], ["푸터", foot], ["컬럼", col], ["행 그룹", rg], ["페이지", page]];
  return (
    <Stage>
      <Head>오늘의 정리</Head>
      <Hi y={56} a={less} size={29}>빠르다는 말은 덜 읽는다는 말</Hi>
      {flow.map(([t, a], i) => (
        <React.Fragment key={t}>
          <Chip x={i * 180} y={166} w={148} h={56} a={a} size={24} tone={i < 2 ? "oth" : "ink"}>{t}</Chip>
          {i > 0 && <At x={i * 180 - 32} y={172} w={32} a={a} style={{ fontSize: 26, lineHeight: "44px", textAlign: "center", color: C.gray }}>→</At>}
        </React.Fragment>
      ))}
      <Sm y={236} a={page} size={24}>거친 통계에서 고운 통계로 내려간다</Sm>
      <Rule y={292} a={three} />
      <Sm y={304} a={three} size={26}>쓰는 사람이 정할 수 있는 세 가지</Sm>
      {[["무엇으로 정렬할지", k1], ["행 그룹을 얼마나 크게 자를지", k2], ["어느 컬럼에 블룸 필터를 켤지", k3]].map(([t, a], i) => (
        <React.Fragment key={i}>
          <At x={0} y={352 + i * 64} w={W} h={2} a={a as number} style={{ background: C.line }} />
          <At x={0} y={358 + i * 64} w={50} a={a as number} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 42, lineHeight: "54px", color: INK }}>{i + 1}</At>
          <Sm x={64} y={366 + i * 64} w={824} a={a as number} size={30} color={C.txt}>{t}</Sm>
        </React.Fragment>
      ))}
      <Rule y={548} a={tool} />
      <At x={0} y={566} w={W} a={tool} style={{ fontSize: 28, lineHeight: 1.45, color: META }}>도구를 10분만 눌러 보면 손에 잡힌다<br /><span style={{ fontFamily: MONO, fontSize: 24, color: C.gray }}>milescole.dev/playground/parquet-file-anatomy</span></At>
    </Stage>
  );
};

export const ParquetFolder: React.FC = () => (
  <Episode name="parquet-file-anatomy" prefix="pq" items={[
    ["rowcol", RowCol, 720, 7], ["table", Table, 720, 8], ["map", MapFig, 720, 7], ["tail", Tail, 720, 9], ["nest", Nest, 720, 9],
    ["dict", Dict, 720, 8], ["steps", Steps, 720, 11], ["west", West, 720, 9], ["midwest", Midwest, 720, 9], ["pindex", PIndex, 720, 9],
    ["sort", Sort, 720, 12], ["bloom", Bloom, 720, 11], ["caveats", Caveats, 720, 9], ["summary", Summary, 720, 11],
  ]} />
);
