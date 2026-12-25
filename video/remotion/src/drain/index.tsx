// "코드는 에이전트가 짜는데 왜 내가 더 지치나" 회차 — 그림 화면 열다섯 편. 캔버스 888x720, 세로 슬라이드 본문 폭에 1:1 로 박힌다.
// 소품은 CellGemma 회차(At·Num·Row·useMarks)와 불규칙 시계열 회차(Head·Sm·Hi·Item·Chip…) 것을 그대로 쓴다.
// 색 약속: 손 코딩·몰입·지키는 습관 = 잉크(숲 초록), 에이전트 코딩·주의할 단서 = 호박색, 끼어들기·무너지는 것 = 붉은색.
// 숫자는 전부 원문(Google Research 출판물, Bryan Bonnet, 2026-12-03)에서 옮겼다.
// 모양만 그린 그림은 세 곳이다: arousal 의 곡선, sleep 의 막대와 두 선, review 의 값 막대. 화면에 '모양만 그린 그림'이라고 적는다.
// 나타나는 순서는 나레이션이 부르는 순서다(figures/timing.py 의 RULES 와 짝).
import React from "react";
import { useCurrentFrame } from "remotion";
import { C, Stage, Timing, mix } from "../lib/ui";
import { Episode } from "../lib/episode";
import { At, Num, Row, SERIF, useMarks } from "../cellgemma/parts";
import { Chip, Head, Hi, Item, Rule, Sm } from "../tsirr";

const INK = C.ink;
const OTH = C.warn;
const W = 888;

const Arr: React.FC<{ x: number; y: number; a: number; color?: string }> = ({ x, y, a, color = C.gray }) => (
  <At x={x} y={y} w={40} a={a} style={{ fontSize: 32, lineHeight: "44px", textAlign: "center", color }}>→</At>
);

// ── 2장 ────────────────────────────────────────────────────────────────────
const Roles: React.FC<Timing> = ({ marks }) => {
  const [intro, h1, a1, h2, a2, h3, a3, h4, a4, mgr] = useMarks(marks, 10);
  const LX = 138, CW = 368, RH = 132;
  const cell = (col: number, row: number, a: number, lines: string[]) => {
    const x = LX + col * (CW + 14), y = 118 + row * RH;
    return (
      <>
        <At x={x} y={y} w={CW} h={RH - 14} a={a} style={{ boxSizing: "border-box", borderTop: `4px solid ${col ? OTH : INK}`, background: C.soft }} />
        {lines.map((l, i) => <At key={i} x={x + 18} y={y + (lines.length === 1 ? 38 : 17) + i * 42} w={CW - 24} a={a} style={{ fontSize: 27, lineHeight: "42px", whiteSpace: "nowrap" }}>{l}</At>)}
      </>
    );
  };
  const lab = (row: number, a: number, t: string) => <At x={4} y={118 + row * RH + 36} w={130} a={a} style={{ fontSize: 28, fontWeight: 800, lineHeight: "44px", color: C.sub }}>{t}</At>;
  return (
    <Stage>
      <Head>두 방식을 나란히</Head>
      <At x={LX} y={62} w={CW} a={intro} style={{ fontSize: 31, fontWeight: 800, lineHeight: "44px", color: INK }}>손 코딩</At>
      <At x={LX + CW + 14} y={62} w={CW} a={intro} style={{ fontSize: 31, fontWeight: 800, lineHeight: "44px", color: OTH }}>에이전트 코딩</At>
      {lab(0, h1, "하는 일")}{cell(0, 0, h1, ["고치고, 컴파일하고,", "테스트한다"])}{cell(1, 0, a1, ["적어 주고, 기다리고,", "남의 코드를 검사한다"])}
      {lab(1, h2, "결과")}{cell(0, 1, h2, ["작고 예측할 수 있다"])}{cell(1, 1, a2, ["맞을지 빗나갈지", "미리 알 수 없다"])}
      {lab(2, h3, "주의")}{cell(0, 2, h3, ["문제 하나에 좁혀진다"])}{cell(1, 2, a3, ["여러 작업 사이를", "오간다"])}
      {lab(3, h4, "통제")}{cell(0, 3, h4, ["과정을 내가 쥔다"])}{cell(1, 3, a4, ["과정은 넘겨주고", "결과의 책임만 진다"])}
      <Sm y={654} a={mgr} color={C.txt} size={28}>이 자리는 개발자보다 관리자에 가깝다</Sm>
    </Stage>
  );
};

// ── 3장 ────────────────────────────────────────────────────────────────────
const Chem: React.FC<Timing> = ({ marks }) => {
  const [da, ne, co, known, none] = useMarks(marks, 5);
  const blk = (i: number, a: number, name: string, role: string, where: string) => (
    <>
      <At x={0} y={62 + i * 128} w={W} h={112} a={a} style={{ boxSizing: "border-box", borderLeft: `8px solid ${INK}`, background: C.soft }} />
      <At x={28} y={74 + i * 128} w={420} a={a} style={{ fontSize: 36, fontWeight: 800, lineHeight: "48px" }}>{name}</At>
      <At x={28} y={122 + i * 128} w={500} a={a} style={{ fontSize: 25, lineHeight: "36px", color: C.gray, whiteSpace: "nowrap" }}>{where}</At>
      <At x={440} y={92 + i * 128} w={424} a={a} style={{ fontSize: 34, lineHeight: "48px", textAlign: "right", color: INK, fontWeight: 800 }}>{role}</At>
    </>
  );
  return (
    <Stage>
      <Head>글쓴이가 틀로 삼은 것</Head>
      {blk(0, da, "도파민", "보상과 기대", "6장 슬롯머신에서")}
      {blk(1, ne, "노르에피네프린", "각성", "9장 봉우리에서")}
      {blk(2, co, "코르티솔", "스트레스", "5장 감독 자리에서")}
      <Sm y={462} a={known} size={28}>세 물질이 어떻게 움직이는지는 잘 알려져 있다</Sm>
      <Hi y={516} a={none} size={29} tone="oth">코딩 에이전트를 쓰는 엔지니어에게서<br />직접 잰 연구는 없다</Hi>
    </Stage>
  );
};

// ── 4장 ────────────────────────────────────────────────────────────────────
const Flow: React.FC<Timing> = ({ marks }) => {
  const [edit, comp, test, loop, flow, quiet, caveat] = useMarks(marks, 7);
  const k = Math.floor(useCurrentFrame() / 14) % 3;
  const tone = (i: number) => (loop > 0.9 && k === i ? "on" : "ink") as "on" | "ink";
  return (
    <Stage>
      <Head>손 코딩의 고리</Head>
      <Chip x={0} y={66} w={260} h={64} a={edit} tone={tone(0)} size={29}>한 줄 고친다</Chip>
      <Arr x={266} y={76} a={comp} color={INK} />
      <Chip x={312} y={66} w={260} h={64} a={comp} tone={tone(1)} size={29}>컴파일</Chip>
      <Arr x={578} y={76} a={test} color={INK} />
      <Chip x={624} y={66} w={264} h={64} a={test} tone={tone(2)} size={29}>테스트 통과</Chip>
      <At x={130} y={130} w={626} h={34} a={loop} style={{ boxSizing: "border-box", border: `3px solid ${INK}`, borderTop: "none" }} />
      <At x={112} y={126} w={40} a={loop} style={{ fontSize: 22, lineHeight: "24px", textAlign: "center", color: INK }}>▲</At>
      <Sm y={176} a={loop} align="center" color={C.txt} size={28}>작고 예측할 수 있는 결과가 바로 돌아온다</Sm>
      <Hi y={236} a={flow} size={29}>주의가 좁아지고 나를 살피는 마음이 잦아든다<br />이 상태가 몰입</Hi>
      <Rule y={372} a={quiet} />
      <Sm y={388} a={quiet} size={27}>글쓴이가 끌어온 가설</Sm>
      <Sm y={432} a={quiet} color={C.txt} size={28}>몰입할 때는 뇌 앞쪽의 감시 기능이 조용해진다</Sm>
      <Sm x={0} y={492} w={170} a={quiet} size={26}>나를 감시</Sm>
      <At x={170} y={496} w={718} h={30} a={quiet} style={{ background: C.track }} />
      <At x={170} y={496} w={718 * mix(0.9, 0.22, quiet)} h={30} a={quiet} style={{ background: C.gray }} />
      <Sm y={560} a={caveat} color={OTH} size={26}>원래 몸에 밴 기술을 두고 나온 가설</Sm>
      <Sm y={602} a={caveat} color={OTH} size={26}>코딩에는 일부만 들어맞고 뇌 영상 증거도 엇갈린다</Sm>
      <Sm y={646} a={caveat} size={23}>글쓴이가 각주에 직접 적은 단서</Sm>
    </Stage>
  );
};

// ── 5장 ────────────────────────────────────────────────────────────────────
const Supervise: React.FC<Timing> = ({ marks }) => {
  const [spec, wait, check, decide, evalAll, proc, resp, n208, cond, weak] = useMarks(marks, 10);
  return (
    <Stage>
      <Head>에이전트 코딩의 하루</Head>
      <Chip x={0} y={62} w={186} h={58} a={spec} tone="oth" size={28}>명세를 쓴다</Chip>
      <Arr x={190} y={70} a={wait} />
      <Chip x={234} y={62} w={186} h={58} a={wait} tone="oth" size={28}>기다린다</Chip>
      <Arr x={424} y={70} a={check} />
      <Chip x={468} y={62} w={186} h={58} a={check} tone="oth" size={28}>검사한다</Chip>
      <Arr x={658} y={70} a={decide} />
      <Chip x={702} y={62} w={186} h={58} a={decide} tone="oth" size={28}>정한다</Chip>
      {["받아들인다", "다시 시킨다", "직접 한다"].map((t, i) => <Chip key={t} x={354 + i * 180} y={134} w={172} h={48} a={decide} size={25}>{t}</Chip>)}
      <Hi y={200} a={evalAll} size={28} tone="oth">처음부터 끝까지 평가<br />감시 기능이 내내 켜져 있다</Hi>
      <Row y={338} a={proc} v="과정" name="내 손을 떠났다" h={60} vw={170} nw={718} color={C.gray} />
      <Row y={398} a={resp} v="책임" name="그대로 내가 진다" h={60} vw={170} nw={718} color={OTH} />
      <Rule y={458} a={resp} />
      <At x={0} y={470} w={W} a={n208} style={{ lineHeight: "72px", whiteSpace: "nowrap" }}>
        <Num size={56} color={C.txt}>208편</Num><span style={{ fontSize: 27, color: C.gray }}> 　실험실 스트레스 연구를 모은 분석</span>
      </At>
      <Sm y={548} a={cond} size={27}>코르티솔이 가장 크게 오른 조건</Sm>
      <Chip x={0} y={592} w={300} h={56} a={cond} tone="bad" size={27}>통제할 수 없다</Chip>
      <Sm x={300} y={600} w={50} a={cond} align="center" size={32}>+</Sm>
      <Chip x={350} y={592} w={300} h={56} a={cond} tone="bad" size={27}>남이 평가한다</Chip>
      <Sm y={664} a={weak} size={24}>책상 앞의 압박은 실험실보다 약하다 · 글쓴이의 단서</Sm>
    </Stage>
  );
};

const Hidden: React.FC<Timing> = ({ marks }) => {
  const [one, mine, theirs, two, rest, gone, breaks, mech] = useMarks(marks, 8);
  const lane = (y: number, a: number, label: string, parts: [string, number, string][]) => {
    let x = 150;
    return (
      <>
        <Sm x={0} y={y + 4} w={150} a={a} size={25}>{label}</Sm>
        {parts.map(([t, w, col], i) => {
          const el = <At key={i} x={x} y={y} w={w - 4} h={46} a={a} style={{ boxSizing: "border-box", background: col === "rest" ? C.track : col === "ink" ? C.inkT : C.warnT, border: `2px solid ${col === "rest" ? C.line : col === "ink" ? INK : OTH}`, fontSize: 23, lineHeight: "42px", textAlign: "center", color: col === "rest" ? C.gray : C.txt, whiteSpace: "nowrap" }}>{t}</At>;
          x += w;
          return el;
        })}
      </>
    );
  };
  return (
    <Stage>
      <Head>물질과 상관없는 이유</Head>
      <Item y={52} a={one} i={1} size={30}>쓰지 않고 이해해야 한다</Item>
      <Sm x={66} y={110} w={822} a={mine} size={26}>내가 한 줄씩 쌓은 코드를 잇기는 쉽다</Sm>
      <Sm x={66} y={150} w={822} a={theirs} color={OTH} size={26}>남의 머릿속을 되짚어 미묘한 흠을 찾기는 어렵다</Sm>
      <Rule y={206} a={two} />
      <Item y={216} a={two} i={2} size={30}>숨 돌릴 틈이 사라진다</Item>
      {lane(286, rest, "손 코딩", [["집중", 170, "ink"], ["뻔한 코드", 150, "rest"], ["집중", 170, "ink"], ["파일 찾기", 150, "rest"], ["집중", 98, "ink"]])}
      {lane(346, gone, "에이전트", [["명세", 148, "oth"], ["검토", 148, "oth"], ["분류", 148, "oth"], ["명세", 148, "oth"], ["검토", 146, "oth"]])}
      <Sm x={150} y={400} w={738} a={rest} size={24}>회색 칸이 주의가 잠깐 쉬던 시간</Sm>
      <Rule y={456} a={breaks} />
      <Sm y={470} a={breaks} size={27}>늘 이렇지는 않다</Sm>
      <Sm y={516} a={breaks} color={C.txt} size={26}>손 코딩도 몰입이 깨진다 · 가끔만 실패하는 테스트</Sm>
      <Sm y={560} a={mech} color={C.txt} size={26}>기계적인 옮기기 작업은 에이전트 쪽이 덜 지친다</Sm>
      <Sm y={602} a={mech} size={24}>단, 빠르고 확실한 검사가 받쳐 줄 때</Sm>
    </Stage>
  );
};

// ── 6장 ────────────────────────────────────────────────────────────────────
const Slot: React.FC<Timing> = ({ marks }) => {
  const [send, ok, near, broke, unknown, slot, clear, circuit, n90, again, myth] = useMarks(marks, 11);
  const f = useCurrentFrame();
  const spin = [1, 0, 2, 1, 1, 2, 0, 1][Math.floor(f / 9) % 8];
  const out = (i: number, a: number, t: string, col: string, bg: string) => (
    <At x={300 + i * 200} y={62} w={188} h={84} a={a} style={{ boxSizing: "border-box", border: `3px solid ${slot > 0.9 && unknown > 0.9 && spin === i ? col : C.line}`, background: bg, fontSize: 27, fontWeight: 800, lineHeight: "78px", textAlign: "center", color: col, whiteSpace: "nowrap" }}>{t}</At>
  );
  return (
    <Stage>
      <Head>지시를 보내면 돌아오는 것</Head>
      <Chip x={0} y={74} w={220} h={60} a={send} size={28}>프롬프트</Chip>
      <Arr x={238} y={82} a={send} />
      {out(0, ok, "정답", INK, C.inkT)}
      {out(1, near, "아깝게 빗나감", OTH, C.warnT)}
      {out(2, broke, "망가뜨림", C.bad, C.badT)}
      <Sm x={300} y={156} w={588} a={unknown} size={26}>어느 쪽일지 미리 알 수 없다</Sm>
      <Hi y={210} a={slot} size={28} tone="oth">보상이 들쭉날쭉 나오는 구조<br />슬롯머신, 소셜 미디어와 같다</Hi>
      <Sm y={332} a={clear} size={25}>지시를 또렷하게 쓰면 확률은 오른다 · 장담은 못 한다</Sm>
      <Rule y={384} a={circuit} />
      <Sm y={398} a={circuit} size={26}>도박 연구 · 아깝게 놓친 판</Sm>
      <Sm y={440} a={circuit} color={C.txt} size={27}>기분은 나쁜데 이겼을 때의 보상 회로가 켜진다</Sm>
      <At x={0} y={490} w={W} a={n90} style={{ lineHeight: "84px", whiteSpace: "nowrap" }}>
        <Num size={68} color={OTH}>90%</Num><span style={{ fontSize: 29, color: C.txt }}> 만 맞은 답 = 아깝게 놓친 판</span>
      </At>
      <Chip x={0} y={584} w={420} h={56} a={again} tone="oth" size={27}>한 번만 더 시키면 될 것 같다</Chip>
      <Arr x={428} y={590} a={again} color={OTH} />
      <Chip x={476} y={584} w={200} h={56} a={again} tone="oth" size={27}>또 보낸다</Chip>
      <Sm y={660} a={myth} size={24}>"도파민을 바닥낸다"는 말에는 탄탄한 근거가 없다</Sm>
    </Stage>
  );
};

// ── 7장 ────────────────────────────────────────────────────────────────────
const Metr: React.FC<Timing> = ({ marks }) => {
  const [who, exp, real, felt, gap, opt, typing, one] = useMarks(marks, 8);
  const CX = 444, SC = 14;
  const bar = (y: number, a: number, pct: number, fast: boolean, label: string, color: string) => (
    <>
      <At x={fast ? CX - pct * SC * a : CX} y={y} w={Math.max(2, pct * SC * a)} h={46} a={a} style={{ background: color }} />
      <At x={fast ? 0 : CX + pct * SC + 14} y={y - 4} w={fast ? CX - pct * SC - 14 : 160} a={a} style={{ textAlign: fast ? "right" : "left", fontFamily: SERIF, fontWeight: 700, fontSize: 42, lineHeight: "54px", color }}>{pct}%</At>
      <At x={fast ? CX + 18 : 0} y={y + 2} w={fast ? 420 : CX - 18} a={a} style={{ textAlign: fast ? "left" : "right", fontSize: 28, lineHeight: "42px", color: C.txt, whiteSpace: "nowrap" }}>{label}</At>
    </>
  );
  return (
    <Stage>
      <Head>METR의 2025년 무작위 실험</Head>
      <Sm y={56} a={who} size={26}>숙련된 오픈소스 개발자에게 AI 도구를 쓰게 했다</Sm>
      <Sm x={0} y={108} w={CX - 18} a={who} align="right" color={INK} size={25}>← 더 빠르다</Sm>
      <Sm x={CX + 18} y={108} w={420} a={who} color={C.bad} size={25}>더 오래 걸린다 →</Sm>
      <At x={CX - 1} y={150} w={2} h={236} a={who} style={{ background: C.line }} />
      {bar(160, exp, 24, true, "시작 전 예상", INK)}
      {bar(244, real, 19, false, "실제로 걸린 시간", C.bad)}
      {bar(328, felt, 20, true, "끝난 뒤 느낌", "#5E9A7C")}
      <Hi y={404} a={gap} size={29} tone="bad">느려졌는데 빨라졌다고 느꼈다</Hi>
      <Sm y={500} a={opt} color={C.txt} size={27}>처음 품은 낙관은 잘 바뀌지 않는다</Sm>
      <Sm y={544} a={typing} color={C.txt} size={27}>자판을 치는 수고가 줄면 일이 빠르게 느껴진다</Sm>
      <Rule y={600} a={one} />
      <Sm y={614} a={one} color={OTH} size={26}>2025년 초 도구로 한 실험 하나 · 일반화는 어렵다</Sm>
    </Stage>
  );
};

// ── 8장 ────────────────────────────────────────────────────────────────────
const ENDS = [[190, 470, 760], [300, 610], [230, 400, 690, 850]];
const Switch: React.FC<Timing> = ({ marks }) => {
  const [two, cost, follow, residue, many, bell, cut] = useMarks(marks, 7);
  const blk = (x: number, w: number, t: string, b: boolean) => (
    <At x={x} y={106} w={w} h={60} a={two} style={{ boxSizing: "border-box", border: `2px solid ${b ? OTH : INK}`, background: b ? C.warnT : C.inkT, fontSize: 27, lineHeight: "56px", textAlign: "center", color: b ? OTH : INK, fontWeight: 800 }}>{t}</At>
  );
  return (
    <Stage>
      <Head>주의는 하나씩만</Head>
      <Sm y={56} a={two} size={26}>주의가 필요한 일 두 가지는 동시에 못 한다 · 오가며 한다</Sm>
      {blk(0, 250, "일 A", false)}{blk(284, 250, "일 B", true)}{blk(568, 320, "일 A", false)}
      <At x={252} y={106} w={30} h={60} a={cost} style={{ background: C.gray }} />
      <At x={536} y={106} w={30} h={60} a={cost} style={{ background: C.gray }} />
      <Sm x={0} y={172} w={W} a={cost} size={24}>회색 띠 = 다시 자리를 잡는 시간</Sm>
      <At x={286} y={108} w={150 * follow} h={56} a={follow} style={{ background: `linear-gradient(90deg, ${INK}, rgba(127,189,158,0))` }} />
      <Sm x={0} y={212} w={W} a={follow} color={C.txt} size={26}>끝내지 못한 일 A의 생각이 일 B로 따라온다</Sm>
      <Sm x={0} y={256} w={W} a={residue} color={INK} size={29}>주의 잔여물 · attention residue (르로이)</Sm>
      <Rule y={312} a={many} />
      <Sm y={324} a={many} size={26}>에이전트를 여럿 동시에 돌리면</Sm>
      <Sm x={0} y={540} w={130} a={many} color={C.txt} size={23}>내 주의</Sm>
      <At x={132} y={536} w={756} h={48} a={many} style={{ background: C.inkT, boxSizing: "border-box", border: `2px solid ${INK}` }} />
      <Sm x={440} y={326} w={448} a={bell} align="right" color={OTH} size={23}>● 끝났다는 알림</Sm>
      {ENDS.map((es, l) => (
        <React.Fragment key={l}>
          <Sm x={0} y={372 + l * 46} w={130} a={many} size={23}>에이전트 {l + 1}</Sm>
          {es.map((e, i) => {
            const s = i ? es[i - 1] + 8 : 132;
            return (
              <React.Fragment key={i}>
                <At x={s} y={380 + l * 46} w={(e - s) * many} h={22} a={many} style={{ background: C.warnT, boxSizing: "border-box", border: `2px solid ${C.line}` }} />
                <At x={e - 9} y={382 + l * 46} w={18} h={18} a={bell} style={{ background: OTH, borderRadius: 9 }} />
                <At x={e - 2} y={400 + l * 46} w={4} h={(596 - 400 - l * 46) * cut} a={cut} style={{ background: C.bad }} />
              </React.Fragment>
            );
          })}
        </React.Fragment>
      ))}
      <Hi y={612} a={cut} size={28} tone="bad">알림 하나하나가 내가 고르지 않은 끼어들기</Hi>
    </Stage>
  );
};

// ── 9장 ────────────────────────────────────────────────────────────────────
const cy = (x: number) => 300 - 220 * (1 - ((x - 444) / 384) ** 2);
const CURVE = Array.from({ length: 65 }, (_, i) => 60 + i * 12).map((x) => `${x},${cy(x).toFixed(1)}`).join(" ");
const Arousal: React.FC<Timing> = ({ marks }) => {
  const [ne, curve, sharp, harm, focus, load, over, state] = useMarks(marks, 8, [1, 6]);
  const dx = mix(444, 722, over);
  return (
    <Stage>
      <Head>각성과 성과 · 뒤집힌 U자</Head>
      <Sm y={54} a={ne} size={26}>노르에피네프린 = 얼마나 깨어 있는가(각성)</Sm>
      <At x={0} y={96} w={W} h={340}>
        <svg width={W} height={340}>
          <rect x={600} y={20} width={228} height={280} fill={C.badT} opacity={harm} />
          <line x1={60} y1={300} x2={828} y2={300} stroke={C.line} strokeWidth={3} opacity={curve} />
          <line x1={60} y1={20} x2={60} y2={300} stroke={C.line} strokeWidth={3} opacity={curve} />
          <polyline points={CURVE} fill="none" stroke={C.sub} strokeWidth={5} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - curve} strokeLinecap="round" />
          <line x1={444} y1={80} x2={444} y2={300} stroke={INK} strokeWidth={2} strokeDasharray="6 8" opacity={sharp} />
          <circle cx={dx} cy={cy(dx)} r={16} fill={over > 0.5 ? C.bad : INK} opacity={focus} />
        </svg>
      </At>
      <Sm x={72} y={104} w={200} a={curve} size={23}>성과 ↑</Sm>
      <Sm x={600} y={402} w={228} a={curve} align="right" size={23}>각성 →</Sm>
      <Sm x={294} y={120} w={300} a={sharp} align="center" color={INK} size={25}>집중이 날카롭다</Sm>
      <Sm x={600} y={124} w={228} a={harm} align="center" color={C.bad} size={24}>집중을 해친다</Sm>
      <Sm x={0} y={448} w={W} a={focus} color={C.txt} size={26}>한 가지 일에 집중하면 봉우리 근처에 머문다</Sm>
      {["불확실한 작업 여러 개", "알림", "깨진 빌드"].map((t, i) => <Chip key={t} x={[0, 292, 424][i]} y={498} w={[280, 120, 170][i]} h={52} a={load} tone="oth" size={25}>{t}</Chip>)}
      <Sm x={606} y={506} w={282} a={over} align="right" color={C.bad} size={25}>→ 봉우리를 넘는다</Sm>
      <Hi y={572} a={state} size={28} tone="bad">들떠 있고 흩어진 상태<br />과하게 깨어 있다</Hi>
      <Sm x={0} y={408} w={400} a={curve} size={20}>　　곡선은 모양만 그린 그림</Sm>
    </Stage>
  );
};

// ── 10장 ───────────────────────────────────────────────────────────────────
const Sleep: React.FC<Timing> = ({ marks }) => {
  const [rum, runs, vig, reason, six, hole, first, guess, myth, n5, pay] = useMarks(marks, 11, [5]);
  const lv = (y: number, a: number, label: string, frac: number, tail: string, color: string) => (
    <>
      <Sm x={0} y={y} w={190} a={a} color={C.txt} size={26}>{label}</Sm>
      <At x={190} y={y + 6} w={440} h={26} a={a} style={{ background: C.track }} />
      <At x={190} y={y + 6} w={440 * frac} h={26} a={a} style={{ background: color }} />
      <Sm x={646} y={y} w={242} a={a} color={color} size={25}>{tail}</Sm>
    </>
  );
  return (
    <Stage>
      <Head>잠이 모자라면</Head>
      <Sm y={52} a={rum} size={25}>하다 만 일은 곱씹게 되고 잠의 질이 떨어진다</Sm>
      <Sm y={90} a={runs} color={OTH} size={25}>에이전트는 내가 없어도 돌아간다 · 밤에 들여다보게 된다</Sm>
      <Rule y={138} a={vig} />
      {lv(150, vig, "지속 주의", mix(0.95, 0.3, vig), "먼저 무너진다", C.bad)}
      {lv(194, reason, "복잡한 추론", 0.88, "비교적 멀쩡하다", INK)}
      <At x={0} y={242} w={W} h={150} a={six}>
        <svg width={W} height={150}>
          <line x1={20} y1={136} x2={640} y2={136} stroke={C.line} strokeWidth={2} />
          <polyline points="20,130 200,62 400,54 640,52" fill="none" stroke={C.gray} strokeWidth={4} />
          <polyline points="20,130 640,14" fill="none" stroke={C.bad} strokeWidth={5} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - hole} />
        </svg>
      </At>
      <Sm x={652} y={280} w={236} a={six} size={24}>졸린 느낌 · 멈춘다</Sm>
      <Sm x={652} y={242} w={236} a={hole} color={C.bad} size={24}>주의의 구멍 · 쌓인다</Sm>
      <Sm x={20} y={384} w={620} a={six} size={21}>하루 6시간만 자는 날이 이어질 때 · 모양만 그린 그림</Sm>
      <Hi y={428} a={first} size={27} tone="bad">미묘한 버그를 잡아낼 경계심부터 잃는다</Hi>
      <Sm y={518} a={guess} color={OTH} size={24}>글쓴이의 추측 · 에이전트 코딩에서 잠을 직접 잰 연구는 없다</Sm>
      <Rule y={566} a={myth} />
      <Sm y={576} a={myth} size={24}>속설: 일을 자주 바꾸면 뇌가 포도당을 많이 태운다</Sm>
      <At x={0} y={610} w={W} a={n5} style={{ lineHeight: "60px", whiteSpace: "nowrap" }}>
        <Num size={46} color={C.txt}>5% 미만</Num><span style={{ fontSize: 25, color: C.gray }}> 　일 때문에 늘어나는 뇌의 에너지</span>
      </At>
      <Sm y={672} a={pay} color={C.txt} size={25}>전환의 값은 주의와 스트레스로 치른다</Sm>
    </Stage>
  );
};

// ── 11장 ───────────────────────────────────────────────────────────────────
const Review: React.FC<Timing> = ({ marks }) => {
  const [, make, verify, neck, notMine, resp, theirs, vigil, less, faros, n98, n91, obs] = useMarks(marks, 13);
  const cost = (y: number, a: number, label: string, frac: number, color: string) => (
    <>
      <Sm x={0} y={y} w={250} a={a} color={C.txt} size={27}>{label}</Sm>
      <At x={250} y={y + 4} w={638} h={30} a={a} style={{ background: C.track }} />
      <At x={250} y={y + 4} w={638 * frac} h={30} a={a} style={{ background: color }} />
    </>
  );
  return (
    <Stage>
      <Head>코드 리뷰 · 합치기 전에 읽고 확인하는 일</Head>
      {cost(62, make, "만드는 값", mix(0.9, 0.18, make), INK)}
      {cost(108, verify, "검증하는 값", 0.82, OTH)}
      <Sm x={250} y={146} w={638} a={make} size={20}>막대는 모양만 그린 그림</Sm>
      <Hi y={186} a={neck} size={28} tone="oth">사람의 리뷰가 팀의 병목이 된다</Hi>
      {[["내가 쓰지 않았다", notMine], ["책임은 내가 진다", resp], ["남의 일정에 온다", theirs]].map(([t, a], i) => <Chip key={i} x={i * 300} y={282} w={288} h={54} a={a as number} size={26}>{t}</Chip>)}
      <Sm y={352} a={vigil} color={C.txt} size={26}>경계 과제 · 드문 결함을 오래 지켜보면 주의가 닳는다</Sm>
      <Sm y={394} a={less} size={26}>대부분 그럴듯해 보이면 덜 의심하게 된다</Sm>
      <Rule y={448} a={faros} />
      <Sm y={460} a={faros} size={25}>Faros AI 2025 · 1,255개 팀 · AI를 많이 쓰는 팀은</Sm>
      <At x={0} y={504} w={430} a={n98} style={{ lineHeight: "92px", whiteSpace: "nowrap" }}>
        <Num size={72} color={INK}>+98%</Num><span style={{ fontSize: 27, color: C.gray }}> 　합친 PR</span>
      </At>
      <At x={456} y={504} w={432} a={n91} style={{ lineHeight: "92px", whiteSpace: "nowrap" }}>
        <Num size={72} color={C.bad}>+91%</Num><span style={{ fontSize: 27, color: C.gray }}> 　리뷰 시간</span>
      </At>
      <Rule y={610} a={obs} />
      <Sm y={624} a={obs} color={OTH} size={26}>관찰 자료 · 무엇이 원인인지는 가려내지 못한다</Sm>
    </Stage>
  );
};

// ── 12장 ───────────────────────────────────────────────────────────────────
const Habits1: React.FC<Timing> = ({ marks }) => {
  const [h1, one, h2, batch, h3, stop, h4, note, night] = useMarks(marks, 9);
  return (
    <Stage>
      <Head>습관 1-4 · 내가 바꿀 수 있는 것</Head>
      <Item y={50} a={h1} i={1} size={30}>동시에 돌리는 에이전트를 줄인다</Item>
      <Chip x={66} y={110} w={250} h={50} a={one} tone="on" size={25}>집중하는 작업 1</Chip>
      <Sm x={316} y={116} w={40} a={one} align="center" size={28}>+</Sm>
      <Chip x={356} y={110} w={250} h={50} a={one} size={25}>뒤에서 도는 작업 1</Chip>
      <Rule y={178} a={h2} />
      <Item y={186} a={h2} i={2} size={30}>결과를 몰아서 본다</Item>
      <Sm x={66} y={244} w={822} a={batch} size={26}>완료 알림을 끈다 · 언제 전환할지를 내가 정한다</Sm>
      <Rule y={300} a={h3} />
      <Item y={308} a={h3} i={3} size={30}>버그마다 지시 횟수를 정한다</Item>
      <Sm x={66} y={366} w={822} a={stop} size={26}>2-3번에 안 좁혀지면 멈추고, 읽고, 직접 고친다</Sm>
      <Sm x={66} y={406} w={822} a={stop} color={INK} size={25}>아깝게 놓친 판의 고리를 끊는다</Sm>
      <Rule y={460} a={h4} />
      <Item y={468} a={h4} i={4} size={30}>열린 작업을 닫는다</Item>
      <Sm x={66} y={526} w={822} a={note} size={26}>넘어갈 때 어디까지 했는지 짧게 적는다</Sm>
      <Sm x={66} y={566} w={822} a={night} size={26}>저녁에는 에이전트를 확인하지 않는 시각을 정한다</Sm>
    </Stage>
  );
};

const Habits2: React.FC<Timing> = ({ marks }) => {
  const [h5, twice, small, h6, tools, free, h7, spec, scope] = useMarks(marks, 9);
  return (
    <Stage>
      <Head>습관 5-7 · 팀과 도구에 기댄다</Head>
      <Item y={50} a={h5} i={5} size={30}>동료 리뷰는 몰아서 한다</Item>
      <Sm x={66} y={108} w={822} a={twice} size={26}>알림마다 반응하지 않는다 · 하루 한두 번 정한 시간에</Sm>
      <Sm x={66} y={148} w={822} a={small} size={26}>팀: 에이전트가 만든 변경을 작게 유지한다</Sm>
      <Rule y={204} a={h6} />
      <Item y={212} a={h6} i={6} size={30}>기계가 하는 검증에 기댄다</Item>
      {["타입 검사", "린터", "빠른 테스트"].map((t, i) => <Chip key={t} x={66 + i * 214} y={274} w={202} h={52} a={tools} tone="ink" size={26}>{t}</Chip>)}
      <Sm x={66} y={340} w={822} a={tools} size={25}>기계적인 오류를 코드를 열기 전에 잡는다</Sm>
      <Sm x={66} y={380} w={822} a={free} color={INK} size={25}>규칙 하나가 자동이면 내 주의를 쓸 곳이 하나 준다</Sm>
      <Rule y={436} a={h7} />
      <Item y={444} a={h7} i={7} size={30}>지시는 또렷하게, 범위는 좁게</Item>
      <Sm x={66} y={502} w={822} a={spec} size={26}>제약과 통과 기준을 먼저 적는다 · 결과가 덜 흔들린다</Sm>
      <Sm x={66} y={542} w={822} a={scope} size={26}>작업이 작으면 다시 시키는 일이 끝없이 이어지지 않는다</Sm>
    </Stage>
  );
};

// ── 13장 ───────────────────────────────────────────────────────────────────
const Caveats: React.FC<Timing> = ({ marks }) => {
  const [c1, none, c2, others, meta, c3, metr, faros, c4, still] = useMarks(marks, 10);
  return (
    <Stage>
      <Head>걸러 읽을 곳 네 가지</Head>
      <Item y={48} a={c1} i={1} size={29}>실험이 아니다</Item>
      <Sm x={66} y={102} w={822} a={none} size={25}>참가자도 측정도 없다 · 글쓴이 스스로 "근거 있는 가설"</Sm>
      <Rule y={152} a={c2} />
      <Item y={158} a={c2} i={2} size={29}>인용한 연구는 다른 상황에서 나왔다</Item>
      {["도박하는 사람", "잠 못 잔 피험자", "방해받는 사무직"].map((t, i) => <Chip key={t} x={66 + i * 274} y={216} w={262} h={46} a={others} size={24}>{t}</Chip>)}
      <Sm x={66} y={272} w={822} a={meta} color={OTH} size={25}>"도파민 때문에 지친다"는 설명보다 비유에 가깝다</Sm>
      <Rule y={322} a={c3} />
      <Item y={328} a={c3} i={3} size={29}>숫자의 무게가 다르다</Item>
      <Row y={388} a={metr} v="19%" name="METR · 무작위 실험" h={56} vw={170} nw={718} color={INK} />
      <Row y={444} a={faros} v="98%" name="Faros AI · 도구 회사의 관찰 보고서" h={56} vw={170} nw={718} color={OTH} />
      <Rule y={500} a={c4} />
      <Item y={506} a={c4} i={4} size={29}>습관 일곱 가지는 시험을 거치지 않았다</Item>
      <Sm x={66} y={560} w={822} a={c4} size={25}>원인에서 거꾸로 끌어낸 권고</Sm>
      <Hi y={612} a={still} size={26}>그래도 권고는 대부분 그 자체로 말이 된다</Hi>
    </Stage>
  );
};

// ── 14장 ───────────────────────────────────────────────────────────────────
const Summary: React.FC<Timing> = ({ marks }) => {
  const [kind, shift, wear, r1, r2, r3, scarce, list, ask] = useMarks(marks, 9);
  return (
    <Stage>
      <Head>오늘의 정리</Head>
      <Sm y={56} a={kind} color={C.txt} size={29}>에이전트 코딩은 일을 줄이지 않고 종류를 바꾼다</Sm>
      <Chip x={0} y={112} w={260} h={56} a={shift} size={27}>치는 일 ↓</Chip>
      <Chip x={272} y={112} w={260} h={56} a={shift} tone="oth" size={27}>판단하는 일 ↑</Chip>
      <Sm x={548} y={120} w={340} a={wear} size={26}>판단이 더 빨리 닳는다</Sm>
      <Rule y={192} a={r1} />
      <Row y={194} a={r1} v="1" name="내가 감독 자리에 서 있어서" h={60} vw={90} nw={798} />
      <Row y={254} a={r2} v="2" name="아깝게 빗나간 답이 나를 붙들어서" h={60} vw={90} nw={798} />
      <Row y={314} a={r3} v="3" name="고르지 않은 끼어들기가 쌓여서" h={60} vw={90} nw={798} />
      <Rule y={374} a={r3} />
      <Hi y={398} a={scarce} size={29}>모자란 자원은 타이핑 속도가 아니라 주의</Hi>
      <Sm y={494} a={list} size={26}>증명된 이론이 아니라 나를 점검하는 목록으로 읽는다</Sm>
      <Rule y={548} a={ask} />
      <At x={0} y={564} w={W} a={ask} style={{ fontSize: 28, lineHeight: 1.45, color: OTH }}>에이전트를 몇 개까지 돌릴 수 있는가보다<br />내 주의가 몇 개까지 버티는가를 먼저 묻는다</At>
    </Stage>
  );
};

export const DrainFolder: React.FC = () => (
  <Episode name="agentic-coding-more-draining" prefix="dr" items={[
    ["roles", Roles, 720, 10], ["chem", Chem, 720, 5], ["flow", Flow, 720, 7], ["supervise", Supervise, 720, 10], ["hidden", Hidden, 720, 8],
    ["slot", Slot, 720, 11], ["metr", Metr, 720, 8], ["switch", Switch, 720, 7], ["arousal", Arousal, 720, 8], ["sleep", Sleep, 720, 11],
    ["review", Review, 720, 13], ["habits1", Habits1, 720, 9], ["habits2", Habits2, 720, 9], ["caveats", Caveats, 720, 10], ["summary", Summary, 720, 9],
  ]} />
);
