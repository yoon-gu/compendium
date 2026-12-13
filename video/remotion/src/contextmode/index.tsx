// Context Mode 회차 — 그림 화면 열일곱 편. 캔버스 888x720, 세로 슬라이드 본문 폭에 1:1 로 박힌다.
// 소품(At·Num·Row·Code·useMarks)은 CellGemma 회차 것을 그대로 쓴다. 상자 대신 전체 폭 띠와 가는 괘선으로만 위계를 만든다.
// 잉크만 이 회차 값(#6FB2A8)으로 따로 둔다 — script.md 머리말의 `잉크:` 와 같아야 슬라이드 밑줄과 클립이 한 색으로 이어진다.
// 숫자는 전부 README 의 것이고, 나타나는 순서는 나레이션이 부르는 순서다(figures/timing.py 의 RULES 와 짝).
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { Episode } from "../lib/episode";
import { At, Code, MONO, Num, Row, SERIF, useMarks } from "../cellgemma/parts";

const INK = "#6FB2A8";          // 이 회차 잉크
const INK_T = "#1E2726";        // 그 틴트. 바탕(#181B1A)보다 아주 조금 밝다
const W = 888;

/** 머리글은 처음부터 떠 있다 — 첫 언급이 늦은 화면에서 클립 자리가 비어 보이지 않게. */
const Head: React.FC<{ a?: number; children: React.ReactNode }> = ({ a = 1, children }) => (
  <At x={0} y={10} w={W} a={a} style={{ fontSize: 32, lineHeight: "44px", color: C.gray }}>{children}</At>
);

/** 이름표가 위, 띠가 아래인 막대. 값이 아주 작아도 이름표가 띠에 묻히지 않는다. */
const Bar: React.FC<{ y: number; a: number; label: React.ReactNode; n: string; frac: number; color?: string }> = ({ y, a, label, n, frac, color = INK }) => (
  <>
    <At x={0} y={y} w={620} a={a} style={{ fontSize: 32, lineHeight: "46px" }}>{label}</At>
    <At x={0} y={y} w={W} a={a} style={{ textAlign: "right", fontFamily: SERIF, fontWeight: 700, fontSize: 42, lineHeight: "46px", color: color === C.gray ? C.txt : color }}>{n}</At>
    <At x={0} y={y + 54} w={W} h={34} a={a} style={{ background: C.track }} />
    <At x={0} y={y + 54} w={Math.max(6, W * frac * a)} h={34} a={a} style={{ background: color }} />
  </>
);

const Note: React.FC<{ y: number; a: number; children: React.ReactNode }> = ({ y, a, children }) => (
  <At x={0} y={y} w={W} a={a} style={{ fontSize: 31, lineHeight: 1.45, color: C.sub }}>{children}</At>
);

const Rule: React.FC<{ y: number; a: number }> = ({ y, a }) => <At x={0} y={y} w={W} h={2} a={a} style={{ background: C.line }} />;

/** 한 줄 강조. 왼쪽 굵은 괘선 + 평면 바탕. 이 회차 잉크를 쓴다. */
const Hi: React.FC<{ y: number; a?: number; size?: number; warn?: boolean; children: React.ReactNode }> = ({ y, a = 1, size = 34, warn = false, children }) => (
  <At x={0} y={y} w={W} a={a} style={{ boxSizing: "border-box", borderLeft: `8px solid ${warn ? C.warn : INK}`, background: warn ? C.warnT : INK_T, padding: "20px 24px", fontSize: size, fontWeight: 800, lineHeight: 1.35, color: warn ? C.txt : INK }}>
    {children}
  </At>
);

/** 차례가 있는 단계. 검사 순서처럼 실제로 순서가 있는 목록에만 쓴다. */
const Step: React.FC<{ y: number; a: number; i: number; children: React.ReactNode; tail?: React.ReactNode }> = ({ y, a, i, children, tail }) => (
  <>
    <At x={0} y={y} w={56} a={a} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 36, lineHeight: "50px", color: INK }}>{i}</At>
    <At x={60} y={y} w={600} a={a} style={{ fontSize: 33, lineHeight: "50px" }}>{children}</At>
    {tail && <At x={0} y={y} w={W - 22} a={a} style={{ textAlign: "right", fontFamily: MONO, fontSize: 28, lineHeight: "50px", color: C.gray }}>{tail}</At>}
  </>
);

// ── 2장 ────────────────────────────────────────────────────────────────────
const WindowFill: React.FC<Timing> = ({ marks }) => {
  const [win, tools, stack, fill, why] = useMarks(marks, 5, [3]);
  return (
    <Stage>
      <Head a={win}>컨텍스트 윈도우 = 모델이 한 번에 읽는 양</Head>
      <At x={0} y={76} w={W} a={win} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 64, color: C.txt }}>약 20만 토큰</At>
      <At x={0} y={168} w={W} h={44} a={win} style={{ background: C.track }} />
      <At x={0} y={168} w={W * 0.92 * fill} h={44} a={1} style={{ background: INK }} />
      <Note y={236} a={tools}>에이전트는 생각만 하지 않는다. 도구를 부른다</Note>
      <Row y={290} a={tools} v="read" name="파일을 읽는다" mono h={78} vw={230} nw={330} />
      <Row y={368} a={tools} v="test" name="테스트를 돌린다" mono h={78} vw={230} nw={330} />
      <Row y={446} a={stack} v="fetch" name="웹페이지를 가져온다" mono h={78} vw={230} nw={330} />
      <Rule y={524} a={stack} />
      <Hi y={556} a={why} size={32}>돌려준 결과는 전부 대화에 붙는다. 모델이 다음 말을 할 때 봐야 하니까</Hi>
    </Stage>
  );
};

// ── 3장 ────────────────────────────────────────────────────────────────────
const CodemodeRecap: React.FC<Timing> = ({ marks }) => {
  const [task, trips, pile, send, back] = useMarks(marks, 5);
  return (
    <Stage>
      <Head a={task}>깃허브 이슈 100개를 분류한다</Head>
      <At x={0} y={62} w={W} a={trips} style={{ fontSize: 30, color: C.gray }}>보통의 에이전트</At>
      <Note y={108} a={trips}>이슈 하나 보고 → 모델에게 묻고 → 다음 하나</Note>
      <Row y={166} a={trips} v="100+" name="모델과 왕복한 횟수" h={84} vw={230} nw={420} />
      <Row y={250} a={pile} v="100개" name="컨텍스트에 쌓인 결과" h={84} vw={230} nw={420} />
      <Rule y={350} a={send} />
      <At x={0} y={366} w={W} a={send} style={{ fontSize: 30, color: INK }}>코드 모드</At>
      <Code y={416} a={send} size={29} rule={INK}>{`issues = fetch_issues()          # 내 컴퓨터에서 돈다
angry = [i for i in issues if ...]
print(len(angry))                # 이것만 모델에게`}</Code>
      <Hi y={612} a={back} size={32}>중간 결과가 컨텍스트를 거치지 않는다</Hi>
    </Stage>
  );
};

const PhotosCompare: React.FC<Timing> = ({ marks }) => {
  const [job, plain, tok, code, save] = useMarks(marks, 5, [1]);
  return (
    <Stage>
      <Head a={job}>사진 메타데이터 5,000건에서 제목이 가장 긴 것 찾기</Head>
      <Bar y={76} a={plain} label="보통 방식, 컨텍스트에 실린 양" n="1,039,898 B" frac={1} color={C.bad} />
      <At x={0} y={190} w={W} a={tok} style={{ fontSize: 32, lineHeight: "52px", color: C.gray }}>토큰으로 <Num size={48} color={C.bad}>약 26만</Num> · 20만짜리 윈도우를 한 번에 넘긴다</At>
      <Note y={262} a={tok}>4바이트에 1토큰으로 잡은 어림이라고 저자가 밝혀 뒀다</Note>
      <Bar y={330} a={code} label="코드 모드, 컨텍스트에 실린 양" n="393 B" frac={0.0004} />
      <At x={0} y={444} w={W} a={code} style={{ fontSize: 32, lineHeight: "52px", color: C.gray }}>토큰으로 <Num size={48} color={INK}>약 100</Num></At>
      <Rule y={512} a={save} />
      <At x={0} y={536} w={W} a={save} style={{ fontSize: 34, lineHeight: "92px", color: C.gray }}>왕복은 양쪽 다 한 번. <Num size={68} color={INK}>−99.96%</Num></At>
      <Note y={660} a={save}>다른 것은 그 한 번에 무엇이 실려 오느냐다</Note>
    </Stage>
  );
};

// ── 4장 ────────────────────────────────────────────────────────────────────
const TwoGaps: React.FC<Timing> = ({ marks }) => {
  const [head, one, log, two, lost] = useMarks(marks, 5);
  return (
    <Stage>
      <Head a={head}>코드 모드에 남은 구멍</Head>
      <At x={0} y={76} w={56} a={one} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 52, color: INK }}>1</At>
      <At x={70} y={76} w={818} a={one} style={{ fontSize: 38, fontWeight: 800, lineHeight: "56px" }}>모델이 마음먹어야 돈다</At>
      <Note y={156} a={one}>"이건 코드로 묶어야겠다"고 판단해야 코드 모드가 쓰인다</Note>
      <At x={0} y={210} w={W} h={82} a={log} style={{ background: C.badT, borderLeft: `8px solid ${C.bad}`, boxSizing: "border-box", fontFamily: MONO, fontSize: 30, lineHeight: "82px", paddingLeft: 24 }}>read("app.log") → 45 KB 통째로 컨텍스트에</At>
      <Note y={322} a={log}>파일이 큰지는 열어 보기 전에 모른다. 모델을 탓할 수도 없다</Note>
      <Rule y={372} a={two} />
      <At x={0} y={396} w={56} a={two} style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 52, color: INK }}>2</At>
      <At x={70} y={396} w={818} a={two} style={{ fontSize: 38, fontWeight: 800, lineHeight: "56px" }}>출력하지 않은 것을 버린다</At>
      <Note y={476} a={two}>스크립트가 출력한 것만 컨텍스트로 간다. 나머지 100만 바이트는?</Note>
      <Hi y={534} a={lost} size={34} warn>사라진다. 10분 뒤에 다시 궁금해지면 처음부터 다시 받아야 한다</Hi>
    </Stage>
  );
};

// ── 5장 ────────────────────────────────────────────────────────────────────
const HookIntercept: React.FC<Timing> = ({ marks }) => {
  const [what, s1, s2, s3, s4, s5] = useMarks(marks, 6);
  return (
    <Stage>
      <Head a={what}>PreToolUse 훅 · 도구를 부르기 직전에 호출을 들여다본다</Head>
      <Note y={78} a={what}>설치하면 그대로 붙는다. 사용자가 따로 할 일은 없다</Note>
      <At x={0} y={126} w={W} a={s1} style={{ fontSize: 29, color: C.gray }}>보는 순서</At>
      <Step y={170} a={s1} i={1} tail="blocklist">사용자가 적어 둔 차단 목록</Step>
      <Step y={232} a={s2} i={2} tail="WebFetch">웹 가져오기</Step>
      <Step y={294} a={s3} i={3} tail="curl · wget">바깥에서 받아 오는 명령</Step>
      <Step y={356} a={s4} i={4} tail="build">코드에 박힌 네트워크 호출과 빌드</Step>
      <Step y={418} a={s5} i={5} tail="cat · tail">16,384 B 넘는 통파일 읽기</Step>
      <Rule y={492} a={s5} />
      <Hi y={524} a={s5} size={33}>여기 걸리면 그 호출을 막는다</Hi>
    </Stage>
  );
};

const HookReply: React.FC<Timing> = ({ marks }) => {
  const [lost, tell, small, harness, many] = useMarks(marks, 5);
  return (
    <Stage>
      <Head a={lost}>막기만 하면 에이전트가 길을 잃는다</Head>
      <At x={0} y={72} w={W} a={tell} style={{ fontSize: 30, color: C.gray }}>그래서 거부 응답에 다음에 부를 호출을 적어 준다</At>
      <Code y={124} a={tell} size={27} rule={INK}>{`거부: tail -5000 app.log 는 출력이 너무 큽니다
대신 이렇게 부르세요

ctx_execute({
  "language": "shell",
  "code": "tail -200 app.log | grep ERROR"
})`}</Code>
      <Note y={458} a={small}>줄 범위를 지정한 읽기는 원래 작으니까 막지 않는다</Note>
      <Rule y={516} a={harness} />
      <Note y={536} a={harness}>앞 편의 코드 모드는 Pi 라는 하니스에 들어간 기능이었다</Note>
      <Hi y={596} a={many} size={32}>훅으로 하면 에이전트 11종에 바깥에서 얹힌다</Hi>
    </Stage>
  );
};

// ── 6장 ────────────────────────────────────────────────────────────────────
const IndexChunks: React.FC<Timing> = ({ marks }) => {
  const [post, over, give, split, t1, t2] = useMarks(marks, 6);
  return (
    <Stage>
      <Head a={post}>PostToolUse 훅 · 호스트가 도구를 먼저 실행해 버린 경우</Head>
      <Row y={80} a={over} v="4,096 B" name="이걸 넘으면" note="출력을 통째로 색인" mono h={84} vw={250} nw={290} />
      <Row y={164} a={give} v="조각 1" name="에이전트에게는" note="질의에 가장 잘 맞는 것만" h={84} vw={250} nw={290} />
      <Note y={258} a={give}>나머지는 ctx_search 로 찾으라는 한 줄을 함께 준다</Note>
      <Rule y={310} a={split} />
      <At x={0} y={334} w={W} a={split} style={{ fontSize: 30, color: C.gray }}>쪼개는 규칙 · 아무 데서나 자르지 않는다</At>
      <Note y={384} a={split}>마크다운은 제목 구역 안에서 자른다<br />코드 블록은 들어가면 통째로 둔다<br />반 토막 난 코드는 꺼내도 쓸 수 없으니까</Note>
      <At x={0} y={528} w={430} h={120} a={t1} style={{ background: INK_T, borderLeft: `8px solid ${INK}`, boxSizing: "border-box", padding: "18px 20px" }}>
        <div style={{ fontFamily: MONO, fontSize: 28, color: INK }}>FTS5 · porter</div>
        <div style={{ fontSize: 29, color: C.sub, marginTop: 8 }}>단어로 찾는다</div>
      </At>
      <At x={458} y={528} w={430} h={120} a={t2} style={{ background: INK_T, borderLeft: `8px solid ${INK}`, boxSizing: "border-box", padding: "18px 20px" }}>
        <div style={{ fontFamily: MONO, fontSize: 28, color: INK }}>FTS5 · trigram</div>
        <div style={{ fontSize: 29, color: C.sub, marginTop: 8 }}>경로·함수 이름으로</div>
      </At>
    </Stage>
  );
};

// ── 7장 ────────────────────────────────────────────────────────────────────
const Rrf: React.FC<Timing> = ({ marks }) => {
  const [two, bm, what, cant, fuse] = useMarks(marks, 5);
  return (
    <Stage>
      <Head a={two}>찾기는 두 단계로 돈다</Head>
      <At x={0} y={80} w={430} h={104} a={bm} style={{ background: C.track, boxSizing: "border-box", padding: "16px 20px" }}>
        <div style={{ fontFamily: MONO, fontSize: 28, color: C.sub }}>porter</div>
        <div style={{ fontSize: 31, marginTop: 6 }}>BM25 점수</div>
      </At>
      <At x={458} y={80} w={430} h={104} a={bm} style={{ background: C.track, boxSizing: "border-box", padding: "16px 20px" }}>
        <div style={{ fontFamily: MONO, fontSize: 28, color: C.sub }}>trigram</div>
        <div style={{ fontSize: 31, marginTop: 6 }}>BM25 점수</div>
      </At>
      <Note y={208} a={what}>BM25 는 검색어와 문서가 얼마나 맞는지 점수를 낸다<br />단어가 몇 번 나왔는지와 얼마나 흔한지를 함께 본다</Note>
      <Hi y={310} a={cant} size={33} warn>점수 체계가 서로 다르니 그냥 더할 수 없다</Hi>
      <At x={0} y={424} w={W} a={fuse} style={{ fontSize: 40, textAlign: "center", color: INK }}>↓</At>
      <At x={0} y={486} w={W} h={104} a={fuse} style={{ background: INK_T, borderLeft: `8px solid ${INK}`, boxSizing: "border-box", padding: "16px 24px" }}>
        <div style={{ fontFamily: MONO, fontSize: 28, color: INK }}>RRF</div>
        <div style={{ fontSize: 33, marginTop: 6, fontWeight: 800 }}>점수 말고 순위의 역수를 더한다</div>
      </At>
    </Stage>
  );
};

const RrfCalc: React.FC<Timing> = ({ marks }) => {
  const [f, r1, rest, why, both] = useMarks(marks, 5);
  return (
    <Stage>
      <Head a={f}>한 건의 점수 = 1 / (60 + 순위)</Head>
      <Row y={76} a={r1} v="1위" name="1 / 61" note="0.0164" mono h={76} vw={200} nw={280} />
      <Row y={152} a={rest} v="2위" name="1 / 62" note="0.0161" mono h={76} vw={200} nw={280} />
      <Row y={228} a={rest} v="10위" name="1 / 70" note="0.0143" mono h={76} vw={200} nw={280} />
      <Rule y={318} a={why} />
      <At x={0} y={342} w={W} a={why} style={{ fontSize: 30, color: C.gray }}>60 을 빼면</At>
      <Row y={386} a={why} v="1위" name="1 / 1" note="1.0" mono color={C.bad} h={76} vw={200} nw={280} />
      <Row y={462} a={why} v="2위" name="1 / 2" note="0.5" mono color={C.bad} h={76} vw={200} nw={280} />
      <Note y={562} a={why}>맨 윗줄 하나가 결과를 독식한다</Note>
      <Hi y={610} a={both} size={32}>두 테이블에서 모두 상위에 오른 조각이 위로 올라온다</Hi>
    </Stage>
  );
};

// ── 8장 ────────────────────────────────────────────────────────────────────
const Compaction: React.FC<Timing> = ({ marks }) => {
  const [forget, block, ptr, resume, search] = useMarks(marks, 5);
  return (
    <Stage>
      <Head a={forget}>윈도우가 차면 호스트가 대화를 압축한다</Head>
      <Hi y={74} a={forget} size={33} warn>보통은 에이전트가 자기가 뭘 봤는지 잊는다</Hi>
      <Rule y={182} a={block} />
      <Row y={202} a={block} v="2,048 B" name="상태 블록" note="압축에 대비해 미리 만든다" mono h={84} vw={250} nw={230} />
      <At x={0} y={300} w={W} a={ptr} style={{ fontSize: 29, color: C.gray }}>긴 줄은 포인터로 바꿔 둔다 · 내용 대신 "몇 번 줄"이라는 번호만</At>
      <Code y={348} a={ptr} size={28} rule={INK}>{`[seq 17] git log --stat 300 커밋 → ctx_resume(17)
[seq 23] vitest 1,106개 결과      → ctx_resume(23)`}</Code>
      <Row y={492} a={resume} v="ctx_resume" name="압축 뒤 블록을 읽는다" mono h={74} vw={300} nw={560} />
      <Row y={566} a={search} v="ctx_search" name="과거 출력을 키워드로 찾는다" mono h={74} vw={300} nw={560} />
      <Note y={652} a={search}>원본이 디스크에 남아 있으니 잊어도 다시 찾을 수 있다</Note>
    </Stage>
  );
};

// ── 9장 ────────────────────────────────────────────────────────────────────
const NineTools: React.FC<Timing> = ({ marks }) => {
  const [head, exec, batch, idx, resume, house] = useMarks(marks, 6);
  return (
    <Stage>
      <Head a={head}>에이전트에게 주는 도구 아홉 개</Head>
      <Row y={68} a={exec} v="ctx_execute" name="돌리고 출력된 것만" mono h={62} vw={300} nw={560} />
      <Row y={130} a={batch} v="ctx_batch" name="여러 명령·색인·검색 한 번에" mono h={62} vw={300} nw={560} />
      <Row y={192} a={idx} v="ctx_index" name="파일·텍스트·주소 색인" mono h={62} vw={300} nw={560} />
      <Row y={254} a={idx} v="ctx_search" name="색인에서 맞는 부분만" mono h={62} vw={300} nw={560} />
      <Row y={316} a={resume} v="ctx_resume" name="압축을 넘긴다" mono h={62} vw={300} nw={560} />
      <Rule y={392} a={house} />
      <At x={0} y={406} w={W} a={house} style={{ fontSize: 29, color: C.gray }}>나머지 넷은 살림살이</At>
      <Row y={448} a={house} v="ctx_stats" name="얼마나 밖에 뒀나" mono h={60} vw={300} nw={560} />
      <Row y={508} a={house} v="ctx_doctor" name="설치 점검 · 고칠 명령" mono h={60} vw={300} nw={560} />
      <Row y={568} a={house} v="ctx_upgrade" name="설치·업그레이드·제거" mono h={60} vw={300} nw={560} />
      <Row y={628} a={house} v="ctx_purge" name="색인한 데이터 삭제" mono h={60} vw={300} nw={560} />
    </Stage>
  );
};

// ── 10장 ───────────────────────────────────────────────────────────────────
const SavingsBars: React.FC<Timing> = ({ marks }) => {
  const [med, rows, head, sand, hook] = useMarks(marks, 5);
  return (
    <Stage>
      <Head a={med}>2026-11-01 · macOS arm64 · 5회 실행의 중앙값</Head>
      <Note y={76} a={med}>중앙값은 다섯 번을 크기순으로 줄 세웠을 때 가운데 값<br />평균과 달리 한 번 크게 튄 값에 끌려가지 않는다</Note>
      <Rule y={180} a={rows} />
      <Row y={204} a={rows} v="36행" name="원본 출력 10KB 이상" note="헤드라인 수치의 기준" h={84} vw={220} nw={330} />
      <Bar y={306} a={head} label="그 36행의 중앙값" n="99.4%" frac={0.994} />
      <Bar y={418} a={sand} label="샌드박스 실행 (19행)" n="99.5%" frac={0.995} />
      <Bar y={530} a={hook} label="훅 우회 (7행)" n="99.8%" frac={0.998} />
      <Note y={660} a={hook}>저자 벤치마크. bench 폴더에서 네트워크 없이 다시 돌려 볼 수 있다</Note>
    </Stage>
  );
};

const RealTasks: React.FC<Timing> = ({ marks }) => {
  const [what, lint, git, test, doc] = useMarks(marks, 5);
  return (
    <Stage>
      <Head a={what}>실제 작업 네 가지 · 원본 → 컨텍스트에 들어간 양</Head>
      <Note y={78} a={what}>린트는 코드에서 문법 오류나 나쁜 습관을 찾아 주는 검사다</Note>
      <Rule y={140} a={lint} />
      <Row y={164} a={lint} v="288,523 → 577" name="Biome 린트" note="−99.8%" mono h={96} vw={360} nw={340} />
      <Row y={260} a={git} v="164,385 → 268" name="git log --stat" note="−99.8%" mono h={96} vw={360} nw={340} />
      <Row y={356} a={test} v="62,909 → 429" name="Vitest 1,106개" note="−99.3%" mono h={96} vw={360} nw={340} />
      <Row y={452} a={doc} v="271,731 → 439" name="265KB 문서" note="−99.8%" mono h={96} vw={360} nw={340} />
      <Rule y={548} a={doc} />
      <Note y={576} a={doc}>Vitest 는 자바스크립트 쪽 테스트 도구. 단위는 모두 바이트</Note>
    </Stage>
  );
};

// ── 11장 ───────────────────────────────────────────────────────────────────
const LongSession: React.FC<Timing> = ({ marks }) => {
  const [what, forty, raw, block, tok, speed] = useMarks(marks, 6);
  return (
    <Stage>
      <Head a={what}>각본 세션 · 어떤 도구를 어떤 순서로 부를지 미리 적어 두고 돌린다</Head>
      <Note y={78} a={what}>사람이 즉흥으로 시키지 않는다. 같은 조건으로 다시 재 보려고</Note>
      <Row y={140} a={forty} v="40개 + 1회" name="도구 출력과 압축" h={84} vw={300} nw={320} />
      <Bar y={244} a={raw} label="세션 기록 전체" n="442,893 B" frac={1} color={C.gray} />
      <Bar y={356} a={block} label="압축 뒤 에이전트를 되돌린 블록" n="2,019 B" frac={0.0046} />
      <At x={0} y={470} w={W} a={tok} style={{ fontSize: 34, lineHeight: "92px", color: C.gray }}>토큰으로 <Num size={60} color={C.gray}>11만</Num> 이 <Num size={60} color={INK}>505</Num></At>
      <Rule y={578} a={speed} />
      <Note y={606} a={speed}>훅이 맨 node 시작보다 더 쓰는 시간 7.5-12.3 ms<br />질의 20번 중앙값 1.62 ms · 색인 1MB 에 150 ms</Note>
    </Stage>
  );
};

// ── 12장 ───────────────────────────────────────────────────────────────────
const SandboxMyth: React.FC<Timing> = ({ marks }) => {
  const [readme, acct, mine, only, perm] = useMarks(marks, 5);
  return (
    <Stage>
      <Head a={readme}>README 가 직접 밝혀 둔 대목</Head>
      <Note y={74} a={readme}>README 는 저장소 첫 화면에 붙는 설명 문서</Note>
      <At x={0} y={128} w={W} h={92} a={acct} style={{ background: C.badT, borderLeft: `8px solid ${C.bad}`, boxSizing: "border-box", fontSize: 34, fontWeight: 800, lineHeight: "92px", paddingLeft: 24, color: C.txt }}>내 컴퓨터에서 내 계정으로 돈다</At>
      <Row y={246} a={mine} v="내 파일" name="그대로 쓴다" h={72} vw={250} nw={300} />
      <Row y={318} a={mine} v="내 네트워크" name="그대로 쓴다" h={72} vw={250} nw={300} />
      <Row y={390} a={mine} v="내 환경변수" name="그대로 쓴다" h={72} vw={250} nw={300} />
      <Rule y={476} a={only} />
      <Hi y={504} a={only} size={34}>'샌드박스'는 출력이 컨텍스트 밖에 머문다는 뜻이다<br />코드가 갇힌다는 말이 아니다</Hi>
      <Note y={652} a={perm}>에이전트 자체의 권한 승인 프롬프트는 켜 두어야 한다</Note>
    </Stage>
  );
};

// ── 13장 ───────────────────────────────────────────────────────────────────
const PluginGateway: React.FC<Timing> = ({ marks }) => {
  const [two, local, free, server, all] = useMarks(marks, 5);
  return (
    <Stage>
      <Head a={two}>물건이 둘이다</Head>
      <At x={0} y={70} w={430} a={local} style={{ fontSize: 33, fontWeight: 800, color: INK }}>플러그인</At>
      <At x={458} y={70} w={430} a={server} style={{ fontSize: 33, fontWeight: 800, color: C.warn }}>Gateway</At>
      {[
        ["내 컴퓨터", "호스팅 서버", "어디서 도나"],
        ["프로젝트 하나", "모든 세션·에이전트", "범위"],
        ["무료 · 영구", "별도 계정·구독", "돈"],
        ["도구 출력", "모든 요청", "다루는 것"],
      ].map(([l, r, k], i) => (
        <React.Fragment key={k}>
          <At x={0} y={126 + i * 116} w={W} h={2} a={i < 3 ? local : all} style={{ background: C.line }} />
          <At x={0} y={140 + i * 116} w={W} a={i < 3 ? local : all} style={{ fontSize: 27, color: C.gray }}>{k}</At>
          <At x={0} y={176 + i * 116} w={430} a={i === 2 ? free : local} style={{ fontSize: 32, color: C.txt }}>{l}</At>
          <At x={458} y={176 + i * 116} w={430} a={i === 2 ? free : i === 3 ? all : server} style={{ fontSize: 32, color: C.txt }}>{r}</At>
        </React.Fragment>
      ))}
      <Rule y={590} a={all} />
      <Note y={620} a={all}>Gateway 에는 세션을 잇는 기억, 지난 세션을 되살리는 회상,<br />요청별 비용 리포트가 붙는다. 대신 내 요청이 그 서버를 거쳐 간다</Note>
    </Stage>
  );
};

// ── 15장 ───────────────────────────────────────────────────────────────────
const Summary: React.FC<Timing> = ({ marks }) => {
  const [was, force, keep, points] = useMarks(marks, 4);
  return (
    <Stage>
      <Head a={was}>코드 모드</Head>
      <At x={0} y={64} w={W} h={92} a={was} style={{ background: C.track, fontSize: 36, lineHeight: "92px", textAlign: "center" }}>데이터 대신 코드를 보내라</At>
      <At x={0} y={180} w={W} a={force} style={{ fontSize: 40, textAlign: "center", color: INK }}>↓</At>
      <At x={0} y={240} w={W} h={92} a={force} style={{ background: INK_T, borderLeft: `8px solid ${INK}`, boxSizing: "border-box", fontSize: 36, fontWeight: 800, lineHeight: "92px", paddingLeft: 24, color: INK }}>그걸 훅으로 강제한다</At>
      <At x={0} y={356} w={W} h={92} a={keep} style={{ background: INK_T, borderLeft: `8px solid ${INK}`, boxSizing: "border-box", fontSize: 36, fontWeight: 800, lineHeight: "92px", paddingLeft: 24, color: INK }}>버린 원본은 디스크에 색인한다</At>
      <Rule y={492} a={points} />
      <Note y={524} a={points}>모델이 협조하기를 기다리지 않는다<br />치운 것을 다시 꺼낼 수 있게 해 뒀다</Note>
    </Stage>
  );
};

export const ContextmodeFolder: React.FC = () => (
  <Episode name="context-mode" prefix="cm" items={[
    ["window-fill", WindowFill, 720, 5], ["codemode-recap", CodemodeRecap, 720, 5], ["photos-compare", PhotosCompare, 720, 5],
    ["two-gaps", TwoGaps, 720, 5], ["hook-intercept", HookIntercept, 720, 6], ["hook-reply", HookReply, 720, 5],
    ["index-chunks", IndexChunks, 720, 6], ["rrf", Rrf, 720, 5], ["rrf-calc", RrfCalc, 720, 5],
    ["compaction", Compaction, 720, 5], ["nine-tools", NineTools, 720, 6], ["savings-bars", SavingsBars, 720, 5],
    ["real-tasks", RealTasks, 720, 5], ["long-session", LongSession, 720, 6], ["sandbox-myth", SandboxMyth, 720, 5],
    ["plugin-gateway", PluginGateway, 720, 5], ["summary", Summary, 720, 4],
  ]} />
);
