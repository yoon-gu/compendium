// "결정 모델은 직접 학습하라" 회차 — 그림 화면 열다섯 편. 캔버스 888x720(확신 화면만 560), 세로 슬라이드 본문 폭에 1:1 로 박힌다.
// 소품은 CellGemma 회차(At·Num·Row·useMarks)와 불규칙 시계열 회차(Head·Sm·Hi·Item·Chip·PBar…) 것을 그대로 쓴다.
// 색 약속: 결정 모델·linden-1·헤드 = 잉크(숲 초록), 글 쓰는 모델·견주는 상대·주의 = 호박색, 건너뛰는 것·과적합 = 붉은색.
// 숫자는 원문(gradiated.com/library/train-your-own-decision-model)과 그 글이 링크한 모델 카드·학습 문서에서 옮겼다.
// 지어낸 값은 두 곳뿐이다: renorm 의 '다시 나누기 전' 막대 높이(RAW), head 의 답·고침 막대(ORIG·FIX). 화면에 '설명용'이라고 적는다.
// 나타나는 순서는 나레이션이 부르는 순서다(figures/timing.py 의 RULES 와 짝).
import React from "react";
import { C, Stage, Timing, mix } from "../lib/ui";
import { Episode } from "../lib/episode";
import { At, MONO, Num, Row, SERIF, useMarks } from "../cellgemma/parts";
import { Chip, Head, Hi, Item, Note, PBar, Rule, Sm } from "../tsirr";

const INK = C.ink;
const OTH = C.warn;
const W = 888;

/** 세로 막대 하나. 바닥(y0)에서 위로 h 만큼. */
const VBar: React.FC<{ x: number; y0: number; w: number; h: number; a?: number; color?: string }> = ({ x, y0, w, h, a = 1, color = INK }) => (
  <At x={x} y={y0 - h} w={w} h={Math.max(2, h)} a={a} style={{ background: color }} />
);

/** 가로 화살표 글자. */
const Arr: React.FC<{ x: number; y: number; a: number; down?: boolean; color?: string }> = ({ x, y, a, down, color = C.gray }) => (
  <At x={x} y={y} w={48} a={a} style={{ fontSize: 34, lineHeight: "44px", textAlign: "center", color }}>{down ? "↓" : "→"}</At>
);

// ── 2장 ────────────────────────────────────────────────────────────────────
const Recap: React.FC<Timing> = ({ marks }) => {
  const [text, prog, need, inout, zero, types, jev, gemini] = useMarks(marks, 8);
  return (
    <Stage>
      <Head>결정 모델 되짚기</Head>
      <Chip x={0} y={62} w={250} h={60} a={text} tone="oth" size={29}>글 쓰는 모델</Chip>
      <Arr x={258} y={70} a={text} />
      <Chip x={314} y={62} w={250} h={60} a={text} size={29}>글로 답한다</Chip>
      <Sm y={136} a={prog} size={28}>받는 쪽이 프로그램이면 글은 짐이 된다</Sm>
      <Hi y={186} a={need} size={29}>필요한 것: 결과 + 그 결과가 맞을 확률</Hi>
      <Rule y={290} a={inout} />
      <Chip x={0} y={312} w={150} h={64} a={inout} size={30}>입력</Chip>
      <Sm x={150} y={324} w={50} a={inout} align="center" size={32}>+</Sm>
      <Chip x={200} y={312} w={150} h={64} a={inout} size={30}>질문</Chip>
      <Arr x={356} y={322} a={inout} />
      <Chip x={410} y={312} w={300} h={64} a={inout} tone="on" size={30}>보기마다 확률</Chip>
      <Row y={398} a={zero} v="0" name="만드는 글자 수" h={62} vw={120} nw={768} color={INK} />
      <Rule y={460} a={zero} />
      <Sm y={476} a={types} size={27}>질문은 세 가지</Sm>
      {["예 / 아니요", "객관식", "척도"].map((t, i) => <Chip key={t} x={i * 300} y={520} w={288} h={60} a={types} tone="ink" size={29}>{t}</Chip>)}
      <Sm y={598} a={jev} size={26}>형식을 처음 낸 곳: TypeSafe의 Jev</Sm>
      <Sm y={642} a={gemini} size={26}>Google의 Gemini Decision 2도 같은 형식</Sm>
    </Stage>
  );
};

// ── 3장 ────────────────────────────────────────────────────────────────────
const Trend: React.FC<Timing> = ({ marks }) => {
  const [or, weeks, pct, one5, clf, spam] = useMarks(marks, 6);
  return (
    <Stage>
      <Head>OpenRouter에서 본 결정 모델</Head>
      <Sm y={58} a={or} size={27}>여러 회사의 모델을 한 창구로 부르는 서비스</Sm>
      <Rule y={112} a={weeks} />
      <At x={0} y={126} w={W} a={weeks} style={{ lineHeight: "92px", whiteSpace: "nowrap" }}>
        <Num size={78} color={C.txt}>13</Num><span style={{ fontSize: 34 }}> 주 전</span><span style={{ fontSize: 28, color: C.gray }}> 　첫 결정 모델 Jev가 올라왔다</span>
      </At>
      <Rule y={228} a={pct} />
      <At x={0} y={242} w={W} a={pct} style={{ lineHeight: "92px", whiteSpace: "nowrap" }}>
        <Num size={78} color={INK}>21</Num><span style={{ fontSize: 34, color: INK }}> %</span><span style={{ fontSize: 28, color: C.gray }}> 　전체 요청 가운데 결정 모델로 가는 몫</span>
      </At>
      <At x={0} y={346} w={W} h={18} a={pct} style={{ background: C.track }} />
      <At x={0} y={346} w={W * 0.21 * pct} h={18} a={pct} style={{ background: INK }} />
      {[0, 1, 2, 3, 4].map((i) => <At key={i} x={i * 84} y={388} w={72} h={48} a={one5} style={{ background: i === 0 ? INK : C.track, boxSizing: "border-box", border: `2px solid ${C.line}` }} />)}
      <Sm x={440} y={394} w={448} a={one5} size={28} color={C.txt}>석 달 만에 다섯 건 중 한 건</Sm>
      <Hi y={470} a={clf} size={30}>새 범주가 아니라 분류기의 진화</Hi>
      <Note y={574} a={spam} size={27}>분류기: 가능한 결과의 목록과 결과마다 확률을 돌려준다.<br />예) 스팸 메일 거르기</Note>
    </Stage>
  );
};

// ── 4장 ────────────────────────────────────────────────────────────────────
const Small: React.FC<Timing> = ({ marks }) => {
  const [big, dec, ex, best, linden, day] = useMarks(marks, 6);
  const col = (x: number, a: number, title: string, lines: string[], color: string) => (
    <>
      <At x={x} y={62} w={432} h={170} a={a} style={{ boxSizing: "border-box", borderTop: `6px solid ${color}`, background: C.soft }} />
      <At x={x + 22} y={82} w={390} a={a} style={{ fontSize: 32, fontWeight: 800, lineHeight: "44px", color }}>{title}</At>
      {lines.map((l, i) => <At key={i} x={x + 22} y={134 + i * 40} w={400} a={a} style={{ fontSize: 27, lineHeight: "40px", color: C.sub, whiteSpace: "nowrap" }}>{l}</At>)}
    </>
  );
  return (
    <Stage>
      <Head>모델은 얼마나 커야 하나</Head>
      {col(0, big, "큰 모델", ["넓은 분야를", "두루 잘하려고 크다"], OTH)}
      {col(456, dec, "결정 모델", ["한자리에서", "같은 종류의 일만 한다"], INK)}
      <Chip x={456} y={250} w={206} h={54} a={ex} size={27}>게시글 검수</Chip>
      <Chip x={674} y={250} w={214} h={54} a={ex} size={27}>보안 검사</Chip>
      <Sm x={0} y={258} w={440} a={ex} size={26}>같은 판단을 대량으로 되풀이</Sm>
      <Hi y={330} a={best} size={28}>이런 일에는 작고 잘 학습된 모델이<br />가장 빠르고 가장 정확하다</Hi>
      <Row y={480} a={linden} v="linden-1" name="Gradiated가 실험 삼아 학습한 모델" mono h={66} vw={220} nw={668} color={INK} />
      <Rule y={546} a={linden} />
      <Sm y={566} a={day} color={OTH} size={27}>"하루 학습으로 Jev를 앞섰다" → 끝에서 다시 따져 본다</Sm>
    </Stage>
  );
};

// ── 5장 ────────────────────────────────────────────────────────────────────
const PROB = [0.115, 0.295, 0.59];
const TwoAnswers: React.FC<Timing> = ({ marks }) => {
  const [q, a, b, c, gemma, n171, linden, zero] = useMarks(marks, 8);
  const opt = (i: number, al: number, l: string, t: string) => (
    <>
      <Chip x={0} y={104 + i * 58} w={56} h={50} a={al} tone="ink" size={28} mono>{l}</Chip>
      <Sm x={70} y={110 + i * 58} w={800} a={al} color={C.txt} size={28}>{t}</Sm>
    </>
  );
  return (
    <Stage>
      <Head>같은 질문을 두 모델에게</Head>
      <Sm y={58} a={q} color={C.txt} size={31}>개를 위한 우버를 만들어야 할까?</Sm>
      {opt(0, a, "A", "만든다, 개가 운전한다면")}
      {opt(1, b, "B", "만든다, 개가 운전하지 않는다면")}
      {opt(2, c, "C", "만들지 않는다")}
      <Rule y={290} a={gemma} />
      <Sm x={0} y={302} w={430} a={gemma} color={OTH} size={27}>Gemma 4 31B · 글 쓰는 모델</Sm>
      <At x={0} y={346} w={430} h={262} a={gemma} style={{ boxSizing: "border-box", borderLeft: `8px solid ${OTH}`, background: C.code, padding: "16px 20px", fontSize: 25, lineHeight: 1.5, color: C.sub }}>
        C. 만들지 않는다.<br />운전면허를 따려면 엄지손가락이 있어야 하고, 다람쥐가 지나가면 경로를 벗어나고, 털 청소비가 매번 붙고 …
      </At>
      <At x={0} y={622} w={430} a={n171} style={{ lineHeight: "60px", whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 27, color: C.gray }}>출력 </span><Num size={52} color={OTH}>171</Num><span style={{ fontSize: 27, color: C.gray }}> 토큰</span>
      </At>
      <Sm x={458} y={302} w={430} a={linden} color={INK} size={27}>linden-1 · 결정 모델</Sm>
      {["A", "B", "C"].map((l, i) => (
        <React.Fragment key={l}>
          <At x={458} y={356 + i * 84} w={40} a={linden} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 31, lineHeight: "40px", color: C.txt }}>{l}</At>
          <At x={504} y={362 + i * 84} w={260} h={28} a={linden} style={{ background: C.track }} />
          <At x={504} y={362 + i * 84} w={260 * (PROB[i] / 0.6) * linden} h={28} a={linden} style={{ background: i === 2 ? INK : "#5E9A7C" }} />
          <At x={766} y={352 + i * 84} w={114} a={linden} style={{ textAlign: "right", fontFamily: SERIF, fontWeight: 700, fontSize: 32, lineHeight: "46px", color: i === 2 ? INK : C.txt }}>{(PROB[i] * 100).toFixed(1)}%</At>
        </React.Fragment>
      ))}
      <At x={458} y={622} w={430} a={zero} style={{ lineHeight: "60px", whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 27, color: C.gray }}>출력 </span><Num size={52} color={INK}>0</Num><span style={{ fontSize: 27, color: C.gray }}> 토큰</span>
      </At>
    </Stage>
  );
};

// ── 6장 ────────────────────────────────────────────────────────────────────
const Phases: React.FC<Timing> = ({ marks }) => {
  const [two, read, par, prefill, write, one, decode, skip, unused] = useMarks(marks, 9);
  const ins = ["개를", "위한", "우버를", "…", "A", "B", "C"];
  const outs = ["C", ".", "만들지", "않는다", "…"];
  const dim = 1 - 0.75 * skip;
  return (
    <Stage>
      <Head>모델이 답하는 두 단계</Head>
      <At x={0} y={58} w={60} a={two} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 52, lineHeight: "60px", color: INK }}>1</At>
      <Sm x={66} y={68} w={300} a={read} color={C.txt} size={32}>읽기</Sm>
      <Sm x={170} y={72} w={718} a={prefill} color={INK} size={27}>프리필(prefill)</Sm>
      {ins.map((t, i) => <Chip key={i} x={i * 126} y={130} w={116} h={56} a={read} tone={i > 3 ? "ink" : "plain"} size={26}>{t}</Chip>)}
      {ins.map((_, i) => <Arr key={i} x={i * 126 + 34} y={190} a={par} down color={INK} />)}
      <At x={0} y={240} w={W - 10} h={64} a={par} style={{ boxSizing: "border-box", border: `3px solid ${INK}`, background: C.inkT, fontSize: 28, lineHeight: "58px", textAlign: "center", color: INK, fontWeight: 800 }}>모델 · 입력 전부를 한꺼번에 나란히</At>
      <Sm x={0} y={314} w={W} a={prefill} size={26}>무엇을 물었는지 파악한다 → 첫 토큰이 나온다</Sm>
      <Rule y={368} a={write} />
      <At x={0} y={384} w={60} a={two} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 52, lineHeight: "60px", color: skip > 0.5 ? C.gray : OTH, opacity: two * dim }}>2</At>
      <Sm x={66} y={394} w={300} a={write * dim} color={C.txt} size={32}>쓰기</Sm>
      <Sm x={170} y={398} w={718} a={decode * dim} color={OTH} size={27}>디코드(decode)</Sm>
      {outs.map((t, i) => {
        const al = Math.max(0, Math.min(1, one * outs.length - i)) * (i === 0 ? Math.max(write, one) : 1);
        return <Chip key={i} x={i * 152} y={456} w={140} h={56} a={(i === 0 ? write : al) * dim} tone={i === 0 ? "oth" : "plain"} size={26}>{t}</Chip>;
      })}
      <Sm x={0} y={524} w={W} a={one * dim} size={26}>앞 토큰을 다시 넣어 다음 토큰을 하나씩 만든다</Sm>
      <At x={0} y={484} w={(outs.length * 152 - 12) * skip} h={4} a={skip} style={{ background: C.bad }} />
      <Hi y={576} a={skip} size={28}>결정 모델은 쓰기 단계를 통째로 건너뛴다</Hi>
      <Sm y={668} a={unused} size={25}>읽기 끝의 첫 토큰은 쓰지 않는다 → 출력 0 토큰</Sm>
    </Stage>
  );
};

// ── 7장 ────────────────────────────────────────────────────────────────────
// 다시 나누기 전의 막대 높이는 설명용으로 지어낸 값이다. A·B·C 는 합 0.40 이고 나누면 0.115·0.295·0.590 이 된다.
const TOK = ["The", "A", "I", "No", "B", "While", "C", "Building"];
const RAW = [0.05, 0.046, 0.03, 0.09, 0.118, 0.06, 0.236, 0.03];
const FIN: Record<string, number> = { A: 0.115, B: 0.295, C: 0.59 };
const Renorm: React.FC<Timing> = ({ marks }) => {
  const [all, n26, top, three, cap, only, renorm, result, train] = useMarks(marks, 9);
  const Y0 = 388, SC = 410, BW = 78, GAP = 32;
  return (
    <Stage>
      <Head>첫 토큰을 고르기 직전</Head>
      <Sm y={54} a={all} size={27}>아는 모든 토큰에 '다음에 올 확률'을 매긴다</Sm>
      <At x={0} y={50} w={W - 10} a={n26} style={{ textAlign: "right", lineHeight: "44px", whiteSpace: "nowrap" }}>
        <Num size={36} color={C.txt}>262,144</Num><span style={{ fontSize: 25, color: C.gray }}> 개</span>
      </At>
      {TOK.map((t, i) => {
        const abc = t in FIN;
        const h = SC * mix(RAW[i], abc ? FIN[t] : RAW[i], renorm);
        const al = all * (abc ? 1 : 1 - 0.8 * only);
        const x = 10 + i * (BW + GAP);
        return (
          <React.Fragment key={t}>
            <VBar x={x} y0={Y0} w={BW} h={h * all} a={al} color={abc && only > 0.5 ? INK : t === "C" && top > 0.5 ? OTH : C.gray} />
            <At x={x - 16} y={Y0 + 8} w={BW + 32} a={al} style={{ textAlign: "center", fontFamily: MONO, fontSize: abc ? 30 : 23, fontWeight: abc ? 700 : 400, lineHeight: "36px", color: abc && only > 0.5 ? INK : C.sub }}>{t}</At>
            {abc && <At x={x - 30} y={Y0 - h - 42} w={BW + 60} a={result} style={{ textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 30, lineHeight: "38px", color: INK }}>{(FIN[t] * 100).toFixed(1)}%</At>}
          </React.Fragment>
        );
      })}
      <At x={0} y={Y0} w={W} h={2} a={all} style={{ background: C.line }} />
      <Sm x={520} y={104} w={368} a={top * (1 - renorm)} align="right" color={OTH} size={25}>가장 그럴듯한 토큰 → 글의 시작</Sm>
      <Sm x={0} y={104} w={420} a={all * (1 - only)} size={22}>막대 높이는 설명용</Sm>
      <Sm y={444} a={three} color={C.txt} size={28}>필요한 것은 보기 세 개의 확률</Sm>
      <Sm y={490} a={cap} size={26}>대문자 한 글자 = 토큰 하나 · 모델이 글자와 보기를 짝지어 둔다</Sm>
      <Hi y={540} a={only} size={28}>A, B, C만 남기고 합이 100%가 되게 다시 나눈다</Hi>
      <Sm y={640} a={train} size={26}>이 방식이 몸에 배도록 결정 질문으로 학습을 더 시킨다</Sm>
    </Stage>
  );
};

// ── 8장(캔버스 560) ───────────────────────────────────────────────────────
const Confidence: React.FC<Timing> = ({ marks }) => {
  const [conf, spread, one, zero, now, role, caveat] = useMarks(marks, 7);
  const row = (y: number, a: number, ps: number[], v: string, label: string, color: string) => (
    <>
      <Sm x={0} y={y + 12} w={230} a={a} color={C.txt} size={26}>{label}</Sm>
      {ps.map((p, i) => (
        <React.Fragment key={i}>
          <At x={240 + i * 150} y={y + 14} w={138} h={32} a={a} style={{ background: C.track }} />
          <At x={240 + i * 150} y={y + 14} w={138 * p * a} h={32} a={a} style={{ background: color }} />
        </React.Fragment>
      ))}
      <At x={700} y={y + 4} w={188} a={a} style={{ textAlign: "right", fontFamily: SERIF, fontWeight: 700, fontSize: 40, lineHeight: "52px", color }}>{v}</At>
    </>
  );
  return (
    <Stage>
      <At x={0} y={6} w={W} a={conf} style={{ lineHeight: "56px", whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 28, color: C.gray }}>C를 </span><Num size={44} color={C.txt}>59.0%</Num><span style={{ fontSize: 28, color: C.gray }}>로 골랐다 　확신은 </span><Num size={44} color={INK}>0.162</Num>
      </At>
      <Sm y={70} a={spread} size={25}>H(p) 확률이 흩어진 정도 　k 보기의 수 　(옮긴 이가 맞춰 본 식)</Sm>
      <Rule y={120} a={one} />
      {row(126, one, [1, 0, 0], "1.00", "한 보기에 몰림", C.gray)}
      {row(190, zero, [1 / 3, 1 / 3, 1 / 3], "0.00", "똑같이 나뉨", C.gray)}
      {row(254, now, PROB, "0.162", "이번 답", INK)}
      <Rule y={322} a={now} />
      <Hi y={340} a={role} size={27}>답은 무엇을 할지, 확신은 맡겨도 될지</Hi>
      <Sm y={440} a={caveat} color={OTH} size={25}>숫자가 들어맞을 뿐, 회사가 밝힌 정의는 아니다</Sm>
    </Stage>
  );
};

// ── 9장 ────────────────────────────────────────────────────────────────────
const Lineage: React.FC<Timing> = ({ marks }) => {
  const [gemma, know, beat, more, rows, hours, modest] = useMarks(marks, 7);
  const blk = (y: number, a: number, name: string, by: string, what: string, color: string) => (
    <>
      <At x={0} y={y} w={W} h={84} a={a} style={{ boxSizing: "border-box", borderLeft: `8px solid ${color}`, background: C.soft }} />
      <At x={28} y={y + 8} w={420} a={a} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, lineHeight: "40px", color }}>{name}</At>
      <At x={28} y={y + 46} w={420} a={a} style={{ fontSize: 24, lineHeight: "32px", color: C.gray }}>{by}</At>
      <At x={400} y={y + 22} w={470} a={a} style={{ fontSize: 27, lineHeight: "40px", color: C.txt, textAlign: "right", whiteSpace: "nowrap" }}>{what}</At>
    </>
  );
  return (
    <Stage>
      <Head>linden-1이 나온 길</Head>
      {blk(58, gemma, "Gemma 4 31B", "Google", "글 쓰는 공개 모델", OTH)}
      <Arr x={20} y={144} a={know} down />
      {blk(190, know, "KnowLine-31B", "PelaAI", "결정 모델로 고쳐 공개", C.sub)}
      <Sm x={80} y={278} w={808} a={beat} color={INK} size={26}>손대기 전부터 Jev보다 성적이 좋았다</Sm>
      <Arr x={20} y={276} a={more} down />
      {blk(322, more, "linden-1", "Gradiated", "공개 데이터로 학습을 더", INK)}
      <Row y={428} a={rows} v="150만 건" name="학습 데이터" h={62} vw={250} nw={638} />
      <Row y={490} a={hours} v="101시간" name="학습 장비를 돌린 시간의 합" h={62} vw={250} nw={638} />
      <Rule y={552} a={hours} />
      <Hi y={574} a={modest} size={28}>결과는 "소폭 개선" · 글쓴이가 직접 쓴 말</Hi>
    </Stage>
  );
};

// ── 10장 ───────────────────────────────────────────────────────────────────
const Bench: React.FC<Timing> = ({ marks }) => {
  const [self, l1, jev, luna, ece, eL, eJ, sL, sJ, price, fifth] = useMarks(marks, 11);
  return (
    <Stage>
      <Head>Gradiated가 직접 잰 숫자</Head>
      <Sm y={52} a={self} size={25}>종합 지수(Decision Index 0.3) · 높을수록 좋다</Sm>
      <PBar y={90} a={l1} label="linden-1" n="71.3" frac={0.713} size={26} />
      <PBar y={150} a={jev} label="TypeSafe Jev 1.14" n="60.5" frac={0.605} color={OTH} size={26} />
      <PBar y={210} a={luna} label="GPT-6 Luna" n="47.3" frac={0.473} color={C.gray} size={26} />
      <Rule y={278} a={ece} />
      <Sm y={284} a={ece} size={25}>보정 오차 · 확률과 실제가 어긋난 정도 · 낮을수록 좋다</Sm>
      <PBar y={322} a={eL} label="linden-1" n="0.030" frac={0.3} size={26} />
      <PBar y={382} a={eJ} label="TypeSafe Jev 1.14" n="0.067" frac={0.67} color={OTH} size={26} />
      <Rule y={450} a={sL} />
      <Sm y={456} a={sL} size={25}>짧은 댓글에 예/아니요 질문 하나 · 걸린 시간</Sm>
      <PBar y={494} a={sL} label="linden-1" n="53ms" frac={53 / 200} size={26} />
      <PBar y={554} a={sJ} label="TypeSafe Jev 1.14" n="165ms" frac={165 / 200} color={OTH} size={26} />
      <Rule y={622} a={price} />
      <At x={0} y={632} w={W} a={price} style={{ lineHeight: "60px", whiteSpace: "nowrap" }}>
        <Num size={44} color={INK}>2센트</Num><span style={{ fontSize: 26, color: C.gray }}> 　입력 100만 토큰</span>
        <span style={{ fontSize: 26, color: C.txt, opacity: fifth }}> 　Gemini Decision 2의 1/5</span>
      </At>
    </Stage>
  );
};

// ── 11장 ───────────────────────────────────────────────────────────────────
// 아래 막대(ORIG·FIX)는 설명용으로 지어낸 값이다.
const ORIG = [0.2, 0.5, 0.3];
const FIX = [-0.1, 0.25, -0.15];
const HeadFig: React.FC<Timing> = ({ marks }) => {
  const [main, freeze, notouch, head, only, sees, learn, sum] = useMarks(marks, 8);
  const tri = (x: number, a: number, vs: number[], color: string, title: string, signed = false) => (
    <>
      <Sm x={x} y={452} w={250} a={a} size={24} color={C.txt}>{title}</Sm>
      <At x={x} y={610} w={236} h={2} a={a} style={{ background: C.line }} />
      {vs.map((v, i) => (
        <React.Fragment key={i}>
          {signed
            ? <At x={x + 8 + i * 78} y={v >= 0 ? 610 - v * 150 * a : 610} w={62} h={Math.max(2, Math.abs(v) * 150 * a)} a={a} style={{ background: v >= 0 ? INK : C.bad }} />
            : <VBar x={x + 8 + i * 78} y0={610} w={62} h={v * 150 * a} a={a} color={color} />}
          <At x={x + 8 + i * 78} y={650} w={62} a={a} style={{ textAlign: "center", fontFamily: MONO, fontSize: 24, lineHeight: "30px", color: C.sub }}>{"ABC"[i]}</At>
        </React.Fragment>
      ))}
    </>
  );
  return (
    <Stage>
      <Head>기반은 그대로, 헤드만 학습</Head>
      <Sm y={54} a={main} size={26}>두루 쓰는 linden-1을 내 일에 맞추는 가장 단순한 방법</Sm>
      <At x={0} y={110} w={520} h={190} a={freeze} style={{ boxSizing: "border-box", border: `3px solid ${C.line}`, background: C.track }} />
      <At x={28} y={128} w={470} a={freeze} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 38, lineHeight: "48px", color: C.txt }}>linden-1</At>
      <At x={28} y={184} w={470} a={freeze} style={{ fontSize: 28, fontWeight: 800, lineHeight: "40px", color: C.sub }}>얼려 둔다(고정)</At>
      <At x={28} y={232} w={470} a={notouch} style={{ fontSize: 25, lineHeight: "38px", color: C.gray }}>안의 숫자를 하나도 건드리지 않는다</At>
      <Arr x={530} y={182} a={sees} color={INK} />
      <At x={588} y={110} w={300} h={190} a={head} style={{ boxSizing: "border-box", border: `3px solid ${INK}`, background: C.inkT }} />
      <At x={610} y={128} w={260} a={head} style={{ fontWeight: 800, fontSize: 38, lineHeight: "48px", color: INK }}>헤드</At>
      <At x={610} y={184} w={260} a={head} style={{ fontSize: 25, lineHeight: "36px", color: C.sub }}>뒤에 붙인 작은 층</At>
      <At x={610} y={232} w={270} a={only} style={{ fontSize: 26, fontWeight: 800, lineHeight: "38px", color: INK }}>학습은 여기만</At>
      <Sm y={316} a={sees} size={26}>헤드는 linden-1이 원래 냈을 답을 그대로 본다</Sm>
      <Sm y={360} a={learn} size={26} color={C.txt}>그리고 그 답을 얼마나 고칠지만 배운다</Sm>
      <Rule y={420} a={sees} />
      {tri(0, sees, ORIG, C.gray, "linden-1의 답")}
      <Sm x={244} y={540} w={60} a={learn} align="center" size={40} color={C.txt}>+</Sm>
      {tri(312, learn, FIX, INK, "헤드가 고친 만큼", true)}
      <Sm x={556} y={540} w={60} a={sum} align="center" size={40} color={C.txt}>=</Sm>
      {tri(624, sum, ORIG.map((v, i) => v + FIX[i]), INK, "최종 답")}
      <Sm x={0} y={682} w={W} a={sees} align="right" size={21}>막대 값은 설명용</Sm>
    </Stage>
  );
};

// ── 11장 둘째 화면 ─────────────────────────────────────────────────────────
const Data: React.FC<Timing> = ({ marks }) => {
  const [params, few, memo, overfit, small, n500, thousands, teams] = useMarks(marks, 8);
  return (
    <Stage>
      <Head>데이터가 적을 때</Head>
      <Sm y={56} a={params} color={OTH} size={27}>모델 전체를 학습하면</Sm>
      <At x={0} y={96} w={W} a={params} style={{ lineHeight: "76px", whiteSpace: "nowrap" }}>
        <Num size={60} color={C.txt}>310억 개</Num><span style={{ fontSize: 27, color: C.gray }}> 　바꿀 수 있는 숫자</span>
      </At>
      <At x={0} y={176} w={W} a={few} style={{ lineHeight: "60px", whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 27, color: C.gray }}>가르칠 예시는 </span><Num size={44} color={C.txt}>몇백 개</Num>
      </At>
      <Hi y={246} a={memo} size={28} tone="bad">예시를 통째로 외운다<span style={{ opacity: overfit, color: C.txt }}> 　= 과적합</span></Hi>
      <Sm y={336} a={overfit} size={25}>외운 문제는 맞히고 새 문제는 틀린다</Sm>
      <Rule y={386} a={small} />
      <Sm y={398} a={small} color={INK} size={27}>헤드만 학습하면 · 배울 숫자가 적어 외우지 않고 배운다</Sm>
      <Row y={452} a={n500} v="500개 +" name="정답 달린 사례 · 시작할 수 있다" h={64} vw={230} nw={658} color={INK} />
      <Row y={516} a={thousands} v="수천 개" name="훨씬 좋다" h={64} vw={230} nw={658} />
      <Rule y={580} a={thousands} />
      <Note y={596} a={teams} size={26}>학습 설비를 다 갖춘 팀은 드물다.<br />정답 달린 데이터가 있는 팀은 훨씬 많다.</Note>
    </Stage>
  );
};

// ── 12장 ───────────────────────────────────────────────────────────────────
const GradSteps: React.FC<Timing> = ({ marks }) => {
  const [grad, data, st, qs, exp, push, train, deploy, call, ex, hold, cap] = useMarks(marks, 12);
  const step = (i: number, a: number, name: string, cmd: string) => (
    <>
      <At x={0} y={196 + i * 58} w={W} h={2} a={a} style={{ background: C.line }} />
      <At x={0} y={202 + i * 58} w={50} a={a} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 40, lineHeight: "48px", color: INK }}>{i + 1}</At>
      <At x={58} y={206 + i * 58} w={190} a={a} style={{ fontSize: 30, fontWeight: 800, lineHeight: "42px" }}>{name}</At>
      <At x={250} y={208 + i * 58} w={638} a={a} style={{ fontFamily: MONO, fontSize: 25, lineHeight: "40px", color: C.sub, whiteSpace: "nowrap" }}>{cmd}</At>
    </>
  );
  return (
    <Stage>
      <Head>grad · Gradiated가 공개한 학습 도구</Head>
      <Sm y={54} a={grad} size={25}>MIT 라이선스 · linden-1에 헤드를 붙이는 레시피가 들어 있다</Sm>
      <Sm x={0} y={118} w={200} a={data} color={C.txt} size={27}>한 건에 세 가지</Sm>
      <Chip x={214} y={108} w={200} h={56} a={st} tone="ink" size={27}>입력</Chip>
      <Chip x={426} y={108} w={200} h={56} a={qs} tone="ink" size={27}>질문</Chip>
      <Chip x={638} y={108} w={250} h={56} a={exp} tone="on" size={27}>정답</Chip>
      {step(0, push, "올린다", "grad datasets push")}
      {step(1, train, "학습한다", "grad train --recipe decision-model")}
      {step(2, deploy, "배포한다", "grad deploy")}
      {step(3, call, "부른다", "detector.decide(…)")}
      <At x={0} y={428} w={W} h={2} a={call} style={{ background: C.line }} />
      <Sm y={444} a={ex} size={26}>문서 예제: 프롬프트 인젝션 가려내기 · 정답 달린 글 1,733건</Sm>
      <Row y={500} a={hold} v="15%" name="시험용으로 떼어 둔다 · 학습에 쓰지 않는다" h={64} vw={170} nw={718} />
      <Row y={564} a={cap} v="1달러" name="비용 상한 · 닿으면 멈추고 저장" h={64} vw={170} nw={718} color={INK} />
      <Rule y={628} a={cap} />
    </Stage>
  );
};

// ── 13장 ───────────────────────────────────────────────────────────────────
const Caveats: React.FC<Timing> = ({ marks }) => {
  const [c1, base, light, c2, three, nonen, c3, cond, long] = useMarks(marks, 9);
  return (
    <Stage>
      <Head>걸러 읽을 곳 · 1-3</Head>
      <Item y={50} a={c1} i={1} size={29}>"하루 학습으로 Jev를 앞섰다"</Item>
      <Sm x={66} y={106} w={822} a={base} size={25}>출발점 KnowLine이 이미 Jev를 앞서 있었다</Sm>
      <Sm x={66} y={146} w={822} a={light} color={OTH} size={25}>'하루'는 가볍게 듣는다 · 카드에는 150만 건, 101시간</Sm>
      <Rule y={200} a={c2} />
      <Item y={208} a={c2} i={2} size={29}>성적표는 회사가 직접 돌렸다</Item>
      <Sm x={66} y={264} w={822} a={three} size={25}>격차가 가장 큰 세 시험은 그 시험의 연습 문제로 가르쳤다</Sm>
      {["Amazon ESCI", "When2Call", "New Yorker"].map((t, i) => <Chip key={t} x={66 + i * 232} y={308} w={220} h={46} a={three} size={23}>{t}</Chip>)}
      <Sm x={66} y={366} w={822} a={nonen} color={OTH} size={25}>영어가 아닌 언어 시험: Jev 84.7 · linden-1 84.2</Sm>
      <Rule y={420} a={c3} />
      <Item y={428} a={c3} i={3} size={29}>속도는 잰 조건이 다르다</Item>
      <Sm x={66} y={484} w={822} a={cond} size={25}>linden-1은 같은 기계 안에서, Jev는 공개 창구로 불렀다</Sm>
      <Sm x={66} y={536} w={822} a={long} color={C.txt} size={25}>8,500토큰 문서에서는 뒤집힌다</Sm>
      <PBar x={66} y={580} w={810} a={long} label="linden-1" n="367ms" frac={367 / 400} size={24} />
      <PBar x={66} y={636} w={810} a={long} label="Jev 1.14" n="219ms" frac={219 / 400} color={OTH} size={24} />
    </Stage>
  );
};

const Caveats2: React.FC<Timing> = ({ marks }) => {
  const [c4, none, word, n500, week, c5, text, eng, yes] = useMarks(marks, 9);
  return (
    <Stage>
      <Head>걸러 읽을 곳 · 4-5</Head>
      <Item y={50} a={c4} i={4} size={29}>헤드 학습의 효과를 보여 주는 숫자</Item>
      <At x={66} y={110} w={822} a={none} style={{ lineHeight: "64px", whiteSpace: "nowrap" }}>
        <Num size={52} color={C.bad}>없다</Num><span style={{ fontSize: 26, color: C.gray }}> 　글에도, 문서에도</span>
      </At>
      <Sm x={66} y={182} w={822} a={word} size={25}>"놀랄 만큼 효과가 크다"는 말뿐</Sm>
      <Row y={234} a={n500} v="500개" name="실험 결과가 아니라 어림값" h={60} vw={200} nw={688} color={OTH} />
      <Row y={294} a={week} v="1주" name="grad가 나온 지" h={60} vw={200} nw={688} />
      <Rule y={354} a={week} />
      <Item y={372} a={c5} i={5} size={29}>linden-1의 한계</Item>
      <Row y={436} a={text} v="글만" name="그림과 소리는 받지 못한다" h={60} vw={200} nw={688} />
      <Row y={496} a={eng} v="영어" name="다른 언어 성능은 재지 않았다" h={60} vw={200} nw={688} />
      <Row y={556} a={yes} v="'예' 쏠림" name="근거가 없으면 예 쪽으로 기운다" h={60} vw={200} nw={688} />
      <Rule y={616} a={yes} />
      <Sm y={632} a={eng} color={INK} size={25}>한국어 문의에 쓰려면 직접 재 봐야 한다</Sm>
    </Stage>
  );
};

// ── 14장 ───────────────────────────────────────────────────────────────────
const Summary: React.FC<Timing> = ({ marks }) => {
  const [how, head, n, flow, borrow, own, clf, start, tryIt] = useMarks(marks, 9);
  const r = (i: number, a: number, v: string, name: string, color?: string) => <Row y={56 + i * 62} a={a} v={v} name={name} h={62} vw={200} nw={688} color={color} />;
  return (
    <Stage>
      <Head>오늘의 정리</Head>
      {r(0, how, "읽기만", "보기 글자의 확률만 남기면 결정 모델", INK)}
      {r(1, head, "헤드만", "기반은 얼려 두고 작은 헤드만 학습")}
      {r(2, n, "500개 +", "정답 달린 사례, 되도록 수천 개")}
      <Rule y={242} a={n} />
      <Chip x={0} y={266} w={260} h={54} a={flow} size={25}>TypeSafe가 형식을</Chip>
      <Arr x={264} y={270} a={flow} />
      <Chip x={316} y={266} w={220} h={54} a={flow} size={25}>Google 참여</Chip>
      <Sm x={552} y={274} w={336} a={borrow} size={25}>여기까지는 빌려 쓰기</Sm>
      <Hi y={340} a={own} size={28}>이 글: 공개 모델을 받아 내 데이터로 고쳐 쓰기</Hi>
      <Sm y={440} a={clf} size={26}>분류기는 원래 자기 데이터로 가르쳐 쓰던 물건</Sm>
      <Sm y={484} a={start} size={26} color={C.txt}>달라진 것은 출발점: 세상 지식을 이미 읽은 모델</Sm>
      <Rule y={540} a={tryIt} />
      <Note y={556} a={tryIt} size={26} color={OTH}>500개로 정말 되는지는 글이 보여 주지 않았다.<br />1달러 상한을 걸고 직접 돌려 보면 확인할 수 있다.</Note>
    </Stage>
  );
};

export const TrainOwnFolder: React.FC = () => (
  <Episode name="train-your-own-decision-model" prefix="to" items={[
    ["recap", Recap, 720, 8], ["trend", Trend, 720, 6], ["small", Small, 720, 6], ["two-answers", TwoAnswers, 720, 8],
    ["phases", Phases, 720, 9], ["renorm", Renorm, 720, 9], ["confidence", Confidence, 500, 7], ["lineage", Lineage, 720, 7],
    ["bench", Bench, 720, 11], ["head", HeadFig, 720, 8], ["data", Data, 720, 8], ["grad-steps", GradSteps, 720, 12],
    ["caveats", Caveats, 720, 9], ["caveats2", Caveats2, 720, 9], ["summary", Summary, 720, 9],
  ]} />
);
