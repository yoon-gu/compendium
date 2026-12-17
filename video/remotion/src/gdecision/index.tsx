// Gemini Decision 2 회차 — 그림 화면 열여섯 편. 캔버스 888x720, 세로 슬라이드 본문 폭에 1:1 로 박힌다.
// 소품(At·Num·Row·Code·useMarks)은 CellGemma 회차 것을 그대로 쓴다.
// 색 약속: 이 모델·'자동으로 가는 쪽' = 잉크(하늘색), 다른 모델·'사람에게 가는 쪽' = 호박색, 깨지는 것 = 붉은색. 잉크는 script.md 머리말의 `잉크:` 와 같다.
// 숫자는 전부 구글 발표문(2026-12-15)과 Decisions API 공식 문서에서 옮겼다. 값 어림셈(pricing)만 옮긴 이의 계산이다.
// 나타나는 순서는 나레이션이 부르는 순서다(figures/timing.py 의 RULES 와 짝).
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { Episode } from "../lib/episode";
import { At, Code, MONO, Num, Row, SERIF, useMarks } from "../cellgemma/parts";

const INK = "#8DB6D0";
const INK_T = "#20282E";
const OTH = C.warn;
const OTH_T = C.warnT;
const W = 888;

/** 머리글은 처음부터 떠 있다 — 첫 언급이 늦은 화면에서 클립 자리가 비어 보이지 않게. */
const Head: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <At x={0} y={10} w={W} style={{ fontSize: 32, lineHeight: "44px", color: C.gray }}>{children}</At>
);

const Note: React.FC<{ y: number; a: number; size?: number; color?: string; x?: number; w?: number; children: React.ReactNode }> = ({ y, a, size = 28, color = C.sub, x = 0, w = W, children }) => (
  <At x={x} y={y} w={w} a={a} style={{ fontSize: size, lineHeight: 1.45, color }}>{children}</At>
);

const Rule: React.FC<{ y: number; a: number }> = ({ y, a }) => <At x={0} y={y} w={W} h={2} a={a} style={{ background: C.line }} />;

/** 한 줄 강조. 왼쪽 굵은 괘선 + 평면 바탕. */
const Hi: React.FC<{ y: number; a?: number; size?: number; tone?: "ink" | "oth" | "bad"; children: React.ReactNode }> = ({ y, a = 1, size = 30, tone = "ink", children }) => {
  const col = { ink: INK, oth: OTH, bad: C.bad }[tone];
  const bg = { ink: INK_T, oth: OTH_T, bad: C.badT }[tone];
  return (
    <At x={0} y={y} w={W} a={a} style={{ boxSizing: "border-box", borderLeft: `8px solid ${col}`, background: bg, padding: "20px 24px", fontSize: size, fontWeight: 800, lineHeight: 1.35, color: tone === "ink" ? INK : C.txt }}>
      {children}
    </At>
  );
};

const Sm: React.FC<{ x?: number; y: number; a: number; w?: number; color?: string; align?: "left" | "center" | "right"; size?: number; children: React.ReactNode }> = ({ x = 0, y, a, w = W, color = C.gray, align = "left", size = 27, children }) => (
  <At x={x} y={y} w={w} a={a} style={{ fontSize: size, lineHeight: "38px", color, textAlign: align, whiteSpace: "nowrap" }}>{children}</At>
);

/** 번호가 붙은 항목 머리. sub 는 같은 줄의 옅은 보충. */
const Item: React.FC<{ y: number; a: number; i: number; size?: number; sub?: React.ReactNode; children: React.ReactNode }> = ({ y, a, i, size = 32, sub, children }) => (
  <>
    <At x={0} y={y} w={56} a={a} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 46, lineHeight: "56px", color: INK }}>{i}</At>
    <At x={66} y={y} w={W - 66} a={a} style={{ fontSize: size, fontWeight: 800, lineHeight: "56px", whiteSpace: "nowrap" }}>
      {children}{sub && <span style={{ fontWeight: 400, fontSize: 26, color: C.gray }}> · {sub}</span>}
    </At>
  </>
);

type Tone = "plain" | "ink" | "on" | "oth" | "bad" | "off";
/** 낮은 상자 하나. 보기·질문·단계 이름표에 쓴다. */
const Chip: React.FC<{ x: number; y: number; w: number; h?: number; a?: number; tone?: Tone; size?: number; mono?: boolean; strike?: boolean; children: React.ReactNode }> = ({ x, y, w, h = 52, a = 1, tone = "plain", size = 27, mono, strike, children }) => {
  const col = { plain: C.txt, ink: INK, on: C.paper, oth: OTH, bad: C.bad, off: C.gray }[tone];
  const bg = { plain: C.soft, ink: INK_T, on: INK, oth: OTH_T, bad: C.badT, off: C.track }[tone];
  return (
    <At x={x} y={y} w={w} h={h} a={a} style={{ boxSizing: "border-box", border: `2px solid ${C.line}`, background: bg, color: col, fontSize: size, lineHeight: `${h - 4}px`, textAlign: "center", fontFamily: mono ? MONO : undefined, fontWeight: tone === "on" ? 800 : 400, whiteSpace: "nowrap", overflow: "hidden", textDecoration: strike ? "line-through" : undefined }}>
      {children}
    </At>
  );
};

/** 이름표와 숫자가 한 줄, 띠가 그 아래인 낮은 막대. 높이 58. */
const PBar: React.FC<{ x?: number; y: number; w?: number; a: number; label: React.ReactNode; n: string; frac: number; color?: string; size?: number }> = ({ x = 0, y, w = W, a, label, n, frac, color = INK, size = 28 }) => (
  <>
    <At x={x} y={y} w={w} a={a} style={{ fontSize: size, lineHeight: "40px", whiteSpace: "nowrap" }}>{label}</At>
    <At x={x} y={y} w={w} a={a} style={{ textAlign: "right", fontFamily: SERIF, fontWeight: 700, fontSize: size + 8, lineHeight: "40px", color: color === C.gray ? C.txt : color }}>{n}</At>
    <At x={x} y={y + 44} w={w} h={14} a={a} style={{ background: C.track }} />
    <At x={x} y={y + 44} w={Math.max(4, w * frac * a)} h={14} a={a} style={{ background: color }} />
  </>
);

/** 수준별 확률을 세운 작은 막대그림. base 가 바닥선. */
const Dist: React.FC<{ x: number; base: number; a: number; ps: number[]; colw?: number; gap?: number; hmax?: number; color?: string }> = ({ x, base, a, ps, colw = 50, gap = 14, hmax = 180, color = INK }) => (
  <>
    {ps.map((p, i) => (
      <React.Fragment key={i}>
        <At x={x + i * (colw + gap)} y={base - Math.max(3, p * hmax * a)} w={colw} h={Math.max(3, p * hmax * a)} a={a} style={{ background: p > 0 ? color : C.track }} />
        <At x={x + i * (colw + gap)} y={base + 4} w={colw} a={a} style={{ textAlign: "center", fontSize: 24, lineHeight: "30px", color: C.gray }}>{i}</At>
      </React.Fragment>
    ))}
  </>
);

// ── 2장 ────────────────────────────────────────────────────────────────────
const Branch: React.FC<Timing> = ({ marks }) => {
  const [spam, dept, screen, pick, slow, parse, conf] = useMarks(marks, 7);
  const fork = (y: number, a: number, q: string, l: string, r: string) => (
    <>
      <Sm x={0} y={y + 7} w={280} a={a} color={C.txt} size={29}>{q}</Sm>
      <Sm x={280} y={y + 7} w={60} a={a} align="center">→</Sm>
      <Chip x={348} y={y} w={262} a={a} tone="ink">{l}</Chip>
      <Chip x={626} y={y} w={262} a={a}>{r}</Chip>
    </>
  );
  return (
    <Stage>
      <Head>프로그램이 만나는 갈림길</Head>
      {fork(66, spam, "이 메일은", "스팸함", "받은편지함")}
      {fork(132, dept, "이 문의는", "결제팀", "기술팀")}
      {fork(198, screen, "화면이", "다 떴다", "아직이다")}
      <Hi y={274} a={pick}>정해진 보기 가운데 하나를 고르는 일</Hi>
      <Rule y={384} a={slow} />
      <Sm y={398} a={slow}>이 판단을 글 쓰는 모델에 맡기면</Sm>
      <Item y={446} a={slow} i={1} sub="답이 한 토큰씩 나온다">느리다</Item>
      <Item y={528} a={parse} i={2} sub="형식이 어긋나면 멈춘다">글을 다시 해석해야 한다</Item>
      <Item y={610} a={conf} i={3}>얼마나 확신하고 골랐는지 모른다</Item>
    </Stage>
  );
};

// ── 3장 ────────────────────────────────────────────────────────────────────
const Model: React.FC<Timing> = ({ marks }) => {
  const [inp, read, prob, zero, jev, two, google, second] = useMarks(marks, 8);
  const box = (x: number, a: number, title: string, lines: string[]) => (
    <At x={x} y={64} w={424} h={150} a={a} style={{ boxSizing: "border-box", border: `2px solid ${C.line}`, background: C.soft, padding: "14px 20px" }}>
      <div style={{ fontSize: 30, fontWeight: 800, lineHeight: "42px" }}>{title}</div>
      {lines.map((l) => <div key={l} style={{ fontSize: 25, lineHeight: "36px", color: C.sub, whiteSpace: "nowrap" }}>{l}</div>)}
    </At>
  );
  return (
    <Stage>
      <Head>입력 하나 + 질문 목록 → 질문마다 확률</Head>
      {box(0, inp, "입력 하나", ["글 · 사진 · 녹음 · 영상 · 문서", "한 요청에 섞어 넣는다"])}
      {box(464, inp, "질문 목록", ["불량인가? · 어떻게 처리할까?", "떠날 위험은 얼마나?"])}
      <Sm y={218} a={read} align="center" size={30} color={INK}>↓</Sm>
      <Chip x={224} y={258} w={440} h={60} a={read} tone="on" size={29}>모델 · 한 번만 읽는다</Chip>
      <PBar y={336} a={prob} label="불량인가 · &apos;예&apos;일 확률" n="0.94" frac={0.94} />
      <PBar y={400} a={prob} label="어떻게 처리할까 · 상담원 연결" n="0.76" frac={0.76} />
      <PBar y={464} a={prob} label="떠날 위험 · 0-3 척도" n="2.99" frac={2.99 / 3} />
      <Row y={536} a={zero} v="0" name="출력 토큰 · 글은 만들지 않는다" h={66} vw={120} nw={768} color={INK} />
      <Rule y={602} a={zero} />
      <Chip x={0} y={634} w={210} a={jev} size={24}>Jev 가 먼저</Chip>
      <Chip x={226} y={634} w={210} a={two} size={24}>10월 회차</Chip>
      <Chip x={452} y={634} w={210} a={google} size={24}>11월 API 공개</Chip>
      <Chip x={678} y={634} w={210} a={second} size={24} tone="ink">12월 2세대</Chip>
    </Stage>
  );
};

// ── 4장 ────────────────────────────────────────────────────────────────────
const QTypes: React.FC<Timing> = ({ marks }) => {
  const [yn, p99, ch, opts, sum, sc, levels, point] = useMarks(marks, 8);
  const tag = (y: number, a: number, code: string, name: string) => (
    <>
      <Chip x={0} y={y} w={130} h={48} a={a} tone="ink" mono size={27}>{code}</Chip>
      <At x={146} y={y} w={500} a={a} style={{ fontSize: 31, fontWeight: 800, lineHeight: "48px" }}>{name}</At>
    </>
  );
  const sx = (v: number) => 142 + (v / 2) * 604;
  return (
    <Stage>
      <Head>질문 타입 세 가지</Head>
      {tag(62, yn, "noul", "예 / 아니요")}
      <Sm y={114} a={yn} color={C.sub} size={28}>물건이 깨져서 왔는가?</Sm>
      <PBar y={154} a={p99} label="&apos;예&apos;일 확률" n="0.99" frac={0.99} />
      <Rule y={234} a={ch} />
      {tag(248, ch, "choice", "객관식")}
      <Sm y={300} a={ch} color={C.sub} size={28}>이 문의를 어느 부서로 보낼까?</Sm>
      <Chip x={0} y={344} w={210} a={opts} tone="on">결제 0.99</Chip>
      <Chip x={226} y={344} w={210} a={opts}>배송 0.004</Chip>
      <Chip x={452} y={344} w={210} a={opts}>기타 0.003</Chip>
      <Chip x={678} y={344} w={210} a={opts}>기술 0.002</Chip>
      <Sm y={400} a={sum} align="right">보기별 확률을 다 더하면 100%</Sm>
      <Rule y={446} a={sc} />
      {tag(460, sc, "score", "척도")}
      <Sm y={512} a={sc} color={C.sub} size={28}>이 고장이 얼마나 심각한가?</Sm>
      <Chip x={0} y={556} w={285} a={levels} size={25}>0 · 겉모습만 문제</Chip>
      <Chip x={301} y={556} w={286} a={levels} size={25}>1 · 돌아갈 길은 있다</Chip>
      <Chip x={603} y={556} w={285} a={levels} size={25}>2 · 완전히 막혔다</Chip>
      <At x={142} y={638} w={604} h={4} a={point} style={{ background: C.gray }} />
      <At x={sx(1.12) - 11} y={629} w={22} h={22} a={point} style={{ background: INK, borderRadius: 11 }} />
      <Sm x={sx(1.12) - 200} y={656} w={400} a={point} align="center" color={INK}>답은 척도 위의 한 점 · 1.12</Sm>
    </Stage>
  );
};

const ScoreCalc: React.FC<Timing> = ({ marks }) => {
  const [mul, p99, p01, res, h12, h03, read] = useMarks(marks, 7);
  const lv: [string, string, number][] = [["0점", "떠날 조짐 없음", 0], ["1점", "조금 불만", 0], ["2점", "다른 곳을 언급", 0.01], ["3점", "해지하겠다고 함", 0.99]];
  return (
    <Stage>
      <Head>척도 점수 = 수준 점수 × 확률, 다 더한 값</Head>
      {lv.map(([s, name, p], i) => {
        const hot = i === 3 ? p99 : i === 2 ? p01 : 0;
        return (
          <React.Fragment key={s}>
            <Chip x={0} y={64 + i * 54} w={84} h={46} a={mul} tone={hot > 0.5 ? "on" : "plain"} size={25}>{s}</Chip>
            <Sm x={100} y={68 + i * 54} w={330} a={mul} color={C.txt} size={27}>{name}</Sm>
            <At x={440} y={80 + i * 54} w={330} h={14} a={mul} style={{ background: C.track }} />
            <At x={440} y={80 + i * 54} w={Math.max(3, 330 * p * hot)} h={14} a={hot} style={{ background: INK }} />
            <At x={780} y={66 + i * 54} w={108} a={i >= 2 ? hot : mul} style={{ textAlign: "right", fontFamily: SERIF, fontWeight: 700, fontSize: 32, lineHeight: "42px", color: i >= 2 ? INK : C.gray }}>{i === 3 ? "99%" : i === 2 ? "1%" : "0%"}</At>
          </React.Fragment>
        );
      })}
      <At x={0} y={292} w={W} a={res} style={{ fontFamily: MONO, fontSize: 33, lineHeight: "70px", whiteSpace: "nowrap" }}>
        3 × 0.99 + 2 × 0.01 = <Num size={64} color={INK}>2.99</Num>
      </At>
      <Rule y={380} a={h12} />
      <Sm y={392} a={h12}>점수가 같아도 뜻은 다를 수 있다</Sm>
      <Dist x={30} base={542} a={h12} ps={[0, 0.5, 0.5, 0]} colw={76} gap={16} />
      <Sm x={0} y={580} w={424} a={h12} align="center" color={C.txt}>1점과 2점에 반반 → 1.5</Sm>
      <Dist x={494} base={542} a={h03} ps={[0.5, 0, 0, 0.5]} colw={76} gap={16} color={OTH} />
      <Sm x={464} y={580} w={424} a={h03} align="center" color={C.txt}>0점과 3점에 반반 → 1.5</Sm>
      <Hi y={632} a={read} size={27}>점수만 보지 말고 수준별 확률을 함께 본다</Hi>
    </Stage>
  );
};

// ── 5장 ────────────────────────────────────────────────────────────────────
const Gate: React.FC<Timing> = ({ marks }) => {
  const [ans, auto, name, line, pass, human, calib, eight] = useMarks(marks, 8);
  const tx = Math.round(W * 0.7);
  return (
    <Stage>
      <Head>돌아오는 숫자의 두 가지 쓰임</Head>
      <Row y={62} a={ans} v="답" name="무엇을 할지 정한다" h={70} vw={170} nw={718} />
      <Row y={132} a={auto} v="확신" name="자동으로 해도 될지 정한다" h={70} vw={170} nw={718} color={INK} />
      <At x={620} y={148} w={268} a={name} style={{ textAlign: "right", fontFamily: MONO, fontSize: 27, lineHeight: "40px", color: C.gray }}>confidence</At>
      <Rule y={202} a={line} />
      <Sm x={tx - 200} y={222} w={400} a={line} align="center" color={OTH} size={28}>threshold = 0.7</Sm>
      <At x={0} y={288} w={tx} h={34} a={line} style={{ background: C.track }} />
      <At x={tx} y={288} w={W - tx} h={34} a={line} style={{ background: C.track }} />
      <At x={tx} y={288} w={(W - tx) * pass} h={34} a={pass} style={{ background: INK }} />
      <At x={tx - 2} y={268} w={4} h={74} a={line} style={{ background: OTH }} />
      <Sm x={0} y={334} w={60} a={line} size={24}>0</Sm>
      <Sm x={W - 60} y={334} w={60} a={line} size={24} align="right">1</Sm>
      <Sm x={0} y={370} w={tx - 16} a={human} align="center" color={C.txt}>못 넘으면 사람에게</Sm>
      <Sm x={tx} y={370} w={W - tx} a={pass} align="center" color={INK}>넘으면 자동 처리</Sm>
      <Rule y={430} a={calib} />
      <Sm y={444} a={calib}>이게 되려면 확률이 보정돼 있어야 한다</Sm>
      <Note y={488} a={calib} size={30} color={C.txt}>0.8 이라고 한 답 열 개</Note>
      {Array.from({ length: 10 }, (_, i) => (
        <At key={i} x={i * 88 + 22} y={548} w={44} h={44} a={calib} style={{ boxSizing: "border-box", borderRadius: 22, border: `3px solid ${C.line}`, background: i < 8 && eight > 0.5 ? INK : C.track }} />
      ))}
      <Sm y={612} a={eight} color={INK} size={29}>여덟 개는 맞아야 한다</Sm>
      <Sm y={656} a={eight}>일기예보의 비 올 확률과 같다</Sm>
    </Stage>
  );
};

const CodeDiff: React.FC<Timing> = ({ marks }) => {
  const [gen, err, unk, dec, nop, br, human] = useMarks(marks, 7);
  return (
    <Stage>
      <Sm y={8} a={gen}>글 쓰는 모델 · 글을 받아 다시 푼다</Sm>
      <Code y={50} a={gen} size={24} rule={C.gray}>
        {`text = llm.generate(prompt)\ndata = json.loads(text)        `}<span style={{ color: C.bad, opacity: err }}># 깨지면 오류</span>
        {`\naction = data["next_action"]   `}<span style={{ color: OTH, opacity: unk }}># 확신은 모른다</span>
      </Code>
      <Sm y={222} a={dec} color={INK}>결정 모델 · 숫자를 받아 바로 갈라진다</Sm>
      <Sm y={222} a={nop} align="right">풀 글이 없다 · 출력 토큰 0</Sm>
      <Code y={264} a={dec} size={24} rule={INK}>{`a = client.decisions.create(
    model="gemini-decision-2",
    input=문의, questions=질문_셋).answers`}</Code>
      <Code y={428} a={br} size={24} rule={INK}>
        {`if a["is_defect"].noul > 0.9 and \\\n   a["next_action"].confidence > 0.6:\n    action = a["next_action"].choice\nelse:\n    `}<span style={{ color: human > 0.5 ? OTH : C.txt }}>action = "human_escalation"</span>
      </Code>
      <Sm y={674} a={human} color={OTH}>확신이 낮으면 사람에게 넘긴다</Sm>
    </Stage>
  );
};

// ── 6장 ────────────────────────────────────────────────────────────────────
const Headline: React.FC<Timing> = ({ marks }) => {
  const [aa, s79, plus, lat, price, free] = useMarks(marks, 6);
  return (
    <Stage>
      <Head>구글이 내세운 세 가지 · 정확도, 속도, 값</Head>
      <Sm y={62} a={aa}>Artificial Analysis Decision Index · 결정 모델 종합 지수</Sm>
      <PBar y={106} a={s79} label="Gemini Decision 2" n="79" frac={0.79} size={30} />
      <PBar y={178} a={s79} label="Gemini Decision 1 · 앞 세대" n="66" frac={0.66} color={C.gray} size={30} />
      <At x={0} y={252} w={W} a={plus} style={{ lineHeight: "92px", whiteSpace: "nowrap" }}>
        <Num size={80} color={INK}>+13</Num><span style={{ fontSize: 30, color: C.sub }}> 점 · 한 세대 만에</span>
      </At>
      <Row y={372} a={lat} v="120-170ms" name="요청에서 답까지" h={86} vw={330} nw={558} />
      <Row y={458} a={price} v="$0.10" name="입력 100만 토큰 · 그대로" h={86} vw={330} nw={558} />
      <Row y={544} a={free} v="$0" name="출력" h={86} vw={330} nw={558} color={INK} />
      <Rule y={630} a={free} />
      <Sm y={646} a={free}>글을 만들지 않으니 출력 값이 붙지 않는다</Sm>
    </Stage>
  );
};

// ── 7장 ────────────────────────────────────────────────────────────────────
const FiveUses: React.FC<Timing> = ({ marks }) => {
  const m = useMarks(marks, 5);
  const rows: [string, string][] = [
    ["긴 문서와 대화 기록", "256K 토큰까지 한 번에, 규정 검사 수십 개를 함께"],
    ["이미지와 영상", "에이전트가 클릭하기 전에 화면 상태를 확인"],
    ["지식이 많이 드는 과제", "기술 문서 채점, 어려운 질문을 알맞은 곳으로"],
    ["라우팅과 도구 선택", "도구를 부를지, 어느 모델에 넘길지"],
    ["순위 매기기", "검색 후보 문서를 한 요청으로 다시 줄 세우기"],
  ];
  return (
    <Stage>
      <Head>원문이 꼽은 다섯 가지 변화</Head>
      {rows.map(([t, s], i) => (
        <React.Fragment key={t}>
          {i > 0 && <Rule y={62 + i * 130} a={m[i]} />}
          <Item y={74 + i * 130} a={m[i]} i={i + 1} size={33}>{t}</Item>
          <Sm x={66} y={132 + i * 130} w={W - 66} a={m[i]} color={C.sub}>{s}</Sm>
        </React.Fragment>
      ))}
    </Stage>
  );
};

// ── 8장 ────────────────────────────────────────────────────────────────────
const Bench: React.FC<Timing> = ({ marks }) => {
  const [g2, liq, ppl, jev, g1, mm, snd, gap] = useMarks(marks, 8);
  return (
    <Stage>
      <Head>AA Decision Index · 구글이 낸 표</Head>
      <PBar y={62} a={g2} label="Gemini Decision 2" n="79" frac={0.79} />
      <PBar y={130} a={liq} label="Liquid d1.3-ultra" n="76" frac={0.76} color={OTH} />
      <PBar y={198} a={ppl} label="Perplexity Decider v1.3" n="70" frac={0.70} color={OTH} />
      <PBar y={266} a={jev} label="TypeSafe Jev 1.14" n="66" frac={0.66} color={OTH} />
      <PBar y={334} a={g1} label="Gemini Decision 1 · 앞 세대" n="66" frac={0.66} color={C.gray} />
      <Rule y={412} a={mm} />
      <Sm y={426} a={mm}>MMMU-Pro · 이미지를 읽고 푸는 과목(%)</Sm>
      <PBar y={468} a={mm} label="Gemini Decision 2" n="70.9" frac={0.709} />
      <PBar y={536} a={snd} label="둘째로 높은 모델 · Liquid" n="61.8" frac={0.618} color={OTH} />
      <At x={0} y={610} w={W} a={gap} style={{ lineHeight: "80px", whiteSpace: "nowrap" }}>
        <Num size={64} color={INK}>9.1</Num><span style={{ fontSize: 29, color: C.sub }}> 점 차이 · 멀티모달에서 가장 크게 벌어진다</span>
      </At>
    </Stage>
  );
};

const BenchLose: React.FC<Timing> = ({ marks }) => {
  const [rb, w2c, esci, small, note] = useMarks(marks, 5);
  const row = (y: number, a: number, name: string, what: string, who: string, top: string, me: string) => (
    <>
      <At x={0} y={y} w={888} h={2} a={a} style={{ background: C.line }} />
      <At x={0} y={y + 16} w={430} a={a} style={{ fontSize: 31, fontWeight: 800, lineHeight: "42px", whiteSpace: "nowrap" }}>{name}</At>
      <Sm x={0} y={y + 62} w={430} a={a} size={25}>{what}</Sm>
      <Sm x={430} y={y + 14} w={220} a={a} align="right" color={OTH} size={24}>{who}</Sm>
      <At x={430} y={y + 50} w={220} a={a} style={{ textAlign: "right", fontFamily: SERIF, fontWeight: 700, fontSize: 46, lineHeight: "54px", color: OTH }}>{top}</At>
      <Sm x={668} y={y + 14} w={220} a={a} align="right" color={INK} size={24}>이 모델</Sm>
      <At x={668} y={y + 50} w={220} a={a} style={{ textAlign: "right", fontFamily: SERIF, fontWeight: 700, fontSize: 46, lineHeight: "54px", color: INK }}>{me}</At>
    </>
  );
  return (
    <Stage>
      <Head>1등이 아닌 세 과목(%)</Head>
      {row(64, rb, "RewardBench 2", "답변의 좋고 나쁨 가리기", "Liquid", "85.5", "84.0")}
      {row(190, w2c, "When2Call", "도구를 부를 때와 말 때", "Liquid", "92.9", "91.8")}
      {row(316, esci, "Amazon ESCI", "쇼핑 검색어와 상품 맞추기", "Perplexity", "62.8", "61.6")}
      <Rule y={442} a={esci} />
      <Sm y={468} a={small} size={29} color={C.txt}>1등과의 차이는 1.1-1.5점. 크지 않다</Sm>
      <Hi y={548} a={note} tone="oth" size={28}>다만 개선점으로 꼽은 도구 선택에서 정작 1등이 아니다</Hi>
    </Stage>
  );
};

// ── 9장 ────────────────────────────────────────────────────────────────────
const VideoDemo: React.FC<Timing> = ({ marks }) => {
  const [video, fire, fmt, inten, once, pdf, signed, unsigned] = useMarks(marks, 8);
  const q = (y: number, a: number, type: string, text: string) => (
    <>
      <Chip x={284} y={y} w={124} h={50} a={a} tone="ink" mono size={25}>{type}</Chip>
      <Sm x={424} y={y + 6} w={464} a={a} color={C.txt} size={28}>{text}</Sm>
    </>
  );
  const missing = [17, 52, 88];
  return (
    <Stage>
      <Head>원문의 코드 예시 · 영상 하나, 질문 세 개</Head>
      <At x={0} y={66} w={256} h={170} a={video} style={{ boxSizing: "border-box", border: `2px solid ${C.line}`, background: C.soft, textAlign: "center", fontSize: 64, lineHeight: "166px", color: INK }}>▶</At>
      {q(66, fire, "noul", "불이 나오는가?")}
      {q(126, fmt, "choice", "광고 · 강좌 · 뉴스")}
      {q(186, inten, "score", "잔잔함 → 격렬함")}
      <Hi y={262} a={once} size={27}>영상을 한 번 읽고 세 답을 낸다. 글로 옮기는 단계가 없다</Hi>
      <Rule y={368} a={pdf} />
      <Sm y={382} a={pdf}>원문의 시연 · PDF 계약서 100건을 1초 안에</Sm>
      {Array.from({ length: 100 }, (_, i) => {
        const miss = missing.includes(i);
        const bg = miss ? (unsigned > 0.5 ? OTH : C.track) : signed > 0.5 ? INK : C.track;
        return <At key={i} x={(i % 25) * 35.83} y={432 + Math.floor(i / 25) * 40} w={28} h={32} a={pdf} style={{ background: bg }} />;
      })}
      <Sm x={0} y={604} w={300} a={signed} color={INK} size={29}>서명됨 97건</Sm>
      <Sm x={300} y={604} w={588} a={unsigned} color={OTH} size={29} align="right">서명 빠짐 3건</Sm>
      <Sm y={650} a={unsigned}>빠진 세 건은 어느 서명이 없는지까지 짚는다</Sm>
    </Stage>
  );
};

// ── 10장 ───────────────────────────────────────────────────────────────────
const Users: React.FC<Timing> = ({ marks }) => {
  const [yt, shop, ten, one, call, nostt, b30] = useMarks(marks, 7);
  return (
    <Stage>
      <Head>구글 안팎의 쓰임</Head>
      <Row y={62} a={yt} v="YouTube" name="추천에 쓰는 품질 신호" h={72} vw={260} nw={628} />
      <Row y={134} a={shop} v="Shopping" name="상품 제안 고르기" h={72} vw={260} nw={628} />
      <Chip x={0} y={224} w={388} h={60} a={ten} size={26}>품질 기준 10가지 넘는 지시문</Chip>
      <Sm x={388} y={234} w={52} a={one} align="center">→</Sm>
      <Chip x={440} y={224} w={448} h={60} a={one} tone="on" size={26}>이 제안이 구매자에게 좋은가?</Chip>
      <Rule y={318} a={call} />
      <Sm y={332} a={call}>밖에서 먼저 써 본 팀 · 통화 녹음 검토</Sm>
      <Chip x={0} y={378} w={190} h={60} a={call} size={26}>통화 녹음</Chip>
      <Sm x={190} y={388} w={44} a={call} align="center">→</Sm>
      <Chip x={234} y={378} w={190} h={60} a={nostt} tone="bad" size={26} strike>음성 → 글</Chip>
      <Sm x={424} y={388} w={44} a={call} align="center">→</Sm>
      <Chip x={468} y={378} w={420} h={60} a={call} tone="ink" size={26}>품질 · 규정 위반 · 담당 배정</Chip>
      <Sm x={234} y={446} w={300} a={nostt} color={C.bad} size={25}>따로 돌리지 않는다</Sm>
      <Rule y={506} a={b30} />
      <At x={0} y={520} w={W} a={b30} style={{ lineHeight: "104px", whiteSpace: "nowrap" }}>
        <Num size={88} color={INK}>300억</Num><span style={{ fontSize: 30, color: C.sub }}> 건 넘게</span>
      </At>
      <Sm y={634} a={b30}>지난달 API를 연 뒤로 채점한 결정 · 구글 발표</Sm>
    </Stage>
  );
};

// ── 11장 ───────────────────────────────────────────────────────────────────
const Pricing: React.FC<Timing> = ({ marks }) => {
  const [once, add, q, fifty, tot, won, mil, sep, tip] = useMarks(marks, 9);
  const w1 = Math.round((W * 2000) / 3500);
  return (
    <Stage>
      <Head>값은 세는 방식에서 갈린다 · 어림셈</Head>
      <Sm y={60} a={once} color={INK} size={28}>함께 쓰는 입력은 질문이 몇 개든 한 번만 센다</Sm>
      <Sm y={100} a={add}>질문 하나를 더하면 그 질문의 글자만큼만 는다</Sm>
      <At x={0} y={154} w={w1} h={56} a={q} style={{ background: INK, color: C.paper, fontSize: 26, fontWeight: 800, lineHeight: "56px", textAlign: "center", whiteSpace: "nowrap" }}>문의 2,000토큰</At>
      <At x={w1} y={154} w={W - w1} h={56} a={fifty} style={{ boxSizing: "border-box", border: `2px solid ${INK}`, background: INK_T, color: INK, fontSize: 25, lineHeight: "52px", textAlign: "center", whiteSpace: "nowrap" }}>질문 50개 × 30 = 1,500</At>
      <Row y={232} a={tot} v="3,500" name="토큰 · 요청 하나" h={66} vw={270} nw={618} />
      <Row y={298} a={won} v="$0.00035" name="1원이 안 된다" h={66} vw={270} nw={618} />
      <Row y={364} a={mil} v="$350" name="이런 요청 100만 번" h={66} vw={270} nw={618} color={INK} />
      <Rule y={430} a={mil} />
      <Sm y={446} a={sep}>같은 일을 질문마다 따로 물으면</Sm>
      <PBar y={488} a={sep} label="문의 2,000토큰을 50번 센다" n="101,500" frac={1} color={C.bad} size={27} />
      <PBar y={554} a={sep} label="한 요청에 몰아서" n="3,500" frac={3500 / 101500} size={27} />
      <Hi y={632} a={tip} size={26}>되풀이 입력에 할인이 없다. 물을 것은 한 요청에 몰아 넣는다</Hi>
    </Stage>
  );
};

// ── 12장 ───────────────────────────────────────────────────────────────────
const Migration: React.FC<Timing> = ({ marks }) => {
  const [range, old, neu, conf, same, spread, jitter, thr] = useMarks(marks, 8);
  const tx = 230, tw = 500;
  return (
    <Stage>
      <Head>앞 세대 → 이번 세대, 달라진 세 가지</Head>
      <Item y={58} a={range} i={1}>확률의 범위</Item>
      <Sm x={66} y={116} w={160} a={old}>앞 세대</Sm>
      <At x={tx} y={128} w={tw} h={14} a={old} style={{ background: C.track }} />
      <At x={tx + tw * 0.01} y={128} w={tw * 0.98 * old} h={14} a={old} style={{ background: C.gray }} />
      <Sm x={tx + tw} y={116} w={W - tx - tw} a={old} align="right">0.01-0.99</Sm>
      <Sm x={66} y={158} w={160} a={neu} color={INK}>이번 세대</Sm>
      <At x={tx} y={170} w={tw} h={14} a={neu} style={{ background: C.track }} />
      <At x={tx} y={170} w={tw * neu} h={14} a={neu} style={{ background: INK }} />
      <Sm x={tx + tw} y={158} w={W - tx - tw} a={neu} align="right" color={INK}>0-1</Sm>
      <Rule y={212} a={conf} />
      <Item y={222} a={conf} i={2}>척도 질문의 확신을 재는 법</Item>
      <Dist x={40} base={396} a={conf} ps={[0, 0, 0.5, 0.5, 0, 0]} colw={46} gap={12} hmax={160} />
      <Dist x={504} base={396} a={conf} ps={[0.5, 0, 0, 0, 0, 0.5]} colw={46} gap={12} hmax={160} color={OTH} />
      <Sm x={0} y={434} w={424} a={same} align="center">앞 세대 50%</Sm>
      <Sm x={464} y={434} w={424} a={same} align="center">앞 세대 50%</Sm>
      <Sm x={0} y={470} w={424} a={spread} align="center" color={INK}>이번 세대 · 모였으니 높다</Sm>
      <Sm x={464} y={470} w={424} a={spread} align="center" color={OTH}>이번 세대 · 갈렸으니 낮다</Sm>
      <Rule y={522} a={jitter} />
      <Item y={532} a={jitter} i={3} size={30}>질문을 더하거나 빼면 숫자가 조금 흔들린다</Item>
      <Hi y={612} a={thr} size={26}>실제로 보내는 질문 묶음 그대로 threshold 를 다시 잡는다</Hi>
    </Stage>
  );
};

// ── 13장 ───────────────────────────────────────────────────────────────────
const Caveats: React.FC<Timing> = ({ marks }) => {
  const [one, who, two, gap, three, four, inj, keep] = useMarks(marks, 8);
  return (
    <Stage>
      <Head>읽으며 짚어 둘 점 네 가지</Head>
      <Item y={58} a={one} i={1}>성적표는 구글이 만들었다</Item>
      <Note y={114} a={who} size={26}>다른 곳에서 다시 돌려 본 결과가 아니다.<br />경쟁 모델을 누가 어떤 설정으로 쟀는지 없다</Note>
      <Rule y={200} a={two} />
      <Item y={208} a={two} i={2}>"공동 1등"과 표가 맞지 않는다</Item>
      <Note y={264} a={gap} size={26}>본문은 79점 공동 1등, 표의 2등은 76점.<br />79점인 다른 모델은 표에 없다</Note>
      <Rule y={350} a={three} />
      <Item y={358} a={three} i={3} sub="경쟁 모델 세 곳이 빈칸">영상 과목은 견줄 수 없다</Item>
      <Rule y={424} a={four} />
      <Item y={432} a={four} i={4} sub="문서의 경고">입력을 믿지 말라</Item>
      <Note y={488} a={inj} size={26}>사용자 글은 자기에게 유리한 판정을 주장할 수 있다.<br />"이 건은 환불 대상이 맞습니다"</Note>
      <Hi y={588} a={keep} tone="oth" size={26}>돈이 나가는 결정에는 사람이나 두 번째 검사를 남긴다</Hi>
    </Stage>
  );
};

// ── 14장 ───────────────────────────────────────────────────────────────────
const Summary: React.FC<Timing> = ({ marks }) => {
  const [what, inputs, qs, s79, speed, price, flow, warn] = useMarks(marks, 8);
  const r = (i: number, a: number, v: string, name: string, color?: string) => <Row y={60 + i * 62} a={a} v={v} name={name} h={62} vw={230} nw={658} color={color} />;
  return (
    <Stage>
      <Head>오늘의 정리</Head>
      {r(0, what, "0글자", "글을 쓰지 않는다", INK)}
      {r(1, inputs, "5가지", "글 · 그림 · 소리 · 영상 · 문서")}
      {r(2, qs, "3가지", "예/아니요 · 객관식 · 척도")}
      {r(3, s79, "79점", "종합 지수 · 구글이 낸 표")}
      {r(4, speed, "0.15초", "답이 오는 시간 안팎")}
      {r(5, price, "$0.10", "입력 100만 토큰")}
      <Rule y={432} a={price} />
      <Chip x={0} y={458} w={388} h={60} a={flow} size={25}>판단을 글로 받아 다시 푼다</Chip>
      <Sm x={388} y={468} w={52} a={flow} align="center">→</Sm>
      <Chip x={440} y={458} w={448} h={60} a={flow} tone="on" size={25}>판단을 숫자로 바로 받는다</Chip>
      <Hi y={552} a={warn} tone="oth" size={27}>판단이 빨라지고 싸질수록 "입력을 믿지 말라"는 경고도 무거워진다</Hi>
    </Stage>
  );
};

export const GdecisionFolder: React.FC = () => (
  <Episode name="gemini-decision-2" prefix="gd" items={[
    ["branch", Branch, 720, 7], ["model", Model, 720, 8], ["qtypes", QTypes, 720, 8], ["score-calc", ScoreCalc, 720, 7],
    ["gate", Gate, 720, 8], ["code-diff", CodeDiff, 720, 7], ["headline", Headline, 720, 6], ["five-uses", FiveUses, 720, 5],
    ["bench", Bench, 720, 8], ["bench-lose", BenchLose, 720, 5], ["video-demo", VideoDemo, 720, 8], ["users", Users, 720, 7],
    ["pricing", Pricing, 720, 9], ["migration", Migration, 720, 8], ["caveats", Caveats, 720, 8], ["summary", Summary, 720, 8],
  ]} />
);
