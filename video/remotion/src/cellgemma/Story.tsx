// 노트 뒷부분용 다섯 장면: 성적 · 학습 목표를 어디서 구하나 · 넓이와 깊이 · 실험실 검증 · 고객 대응. 캔버스 888x720.
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { At, Lane, Row, Say, SERIF, useMarks } from "./parts";

// [회수율, 이름, 꼬리말]
const SCORE: [number, string, string][] = [
  [48.9, "CellGemma", "32개 설정 전부"],
  [43.0, "Rhaister", "돌 수 있는 13개에서만"],
  [32.7, "평균 이동", "세포를 보지 않는다"],
  [30.8, "TxPert", "최고 공개 모델"],
];

/** SCORE 행 i 가 쓸 mark 번호. 나레이션이 48.9 → 32.7 → 30.8 → 43% 순으로 부르므로 Rhaister 가 가장 늦다. */
const LANE_MARK = [0, 4, 1, 2];

export const Scores: React.FC<Timing> = ({ marks }) => {
  const a = useMarks(marks, 6);
  return (
    <Stage>
      <At x={0} y={16} w={888} a={a[0]} style={{ fontSize: 34, color: C.gray }}>달성 가능한 신호 중 몇 %를 건졌나</At>
      {SCORE.map(([n, name], i) => (
        <Lane key={name} y={80 + i * 104} h={72} a={a[LANE_MARK[i]]} tag="" label={name} n={n.toFixed(1)} frac={n / 55} i={i === 0 ? 0 : i + 1} />
      ))}
      {SCORE.map(([, name, note], i) => (
        <At key={name} x={24} y={80 + i * 104 + 74} w={840} a={a[LANE_MARK[i]]} style={{ fontSize: 25, color: C.gray }}>{note}</At>
      ))}
      <Say y={498} a={a[3]} tone="bad" size={34}>공개 딥러닝·파운데이션 모델 일곱 개 중 평균을 넘은 건 하나도 없었다</Say>
      <At x={0} y={636} w={888} a={a[5]} style={{ fontSize: 30, color: C.gray }}>CellGemma 는 32개 설정 전부에서 넘은 유일한 모델이다</At>
    </Stage>
  );
};

export const Pairing: React.FC<Timing> = ({ marks }) => {
  const [problem, why, bulk, ot, random] = useMarks(marks, 5);
  return (
    <Stage>
      <At x={0} y={16} w={888} a={problem} style={{ fontSize: 38, fontWeight: 800 }}>학습 목표를 어디서 구하나</At>
      <Say y={84} a={why} tone="bad" size={34}>
        같은 세포의 처치 전과 후는 원리적으로 못 본다 — 측정이 세포를 터뜨린다
      </Say>
      <Row y={210} a={bulk} v="1" name="세포를 묶는다" note="조건마다 비슷한 세포 3-20개로 유사벌크" h={100} vw={120} nw={320} />
      <Row y={320} a={ot} v="2" name="짝을 맺는다" note="50차원 PCA 에서 최적 수송으로 일대일" h={100} vw={120} nw={320} />
      <At x={0} y={436} w={888} h={2} a={ot} style={{ background: C.line }} />
      <Say y={470} a={random} tone="warn" size={34}>그런데 무작위로 짝지어도 홀드아웃 성적이 거의 같았다</Say>
      <At x={0} y={600} w={888} a={random} style={{ fontSize: 30, color: C.gray, lineHeight: 1.5 }}>
        배운 것이 세포 쌍 수준이 아니라 조건 수준이었다는 뜻이다.<br />공들인 짝짓기가 성적을 만들지 않았다.
      </At>
    </Stage>
  );
};

// [회수율, 어떻게 줄였나, 설명]
const CUT: [string, string, string][] = [
  ["0.489", "전체 데이터", "기준"],
  ["0.453", "무작위로 5%", "조건당 관측만 덜 본다"],
  ["0.416", "섭동 종류를 5%", "못 본 섭동이 늘어난다"],
];

export const Breadth: React.FC<Timing> = ({ marks }) => {
  const [head, m5pct, mFull, mCut, gene, lesson] = useMarks(marks, 6);
  // 행 순서는 0.489 · 0.453 · 0.416 인데 나레이션은 0.453 → 0.489 → 0.416 순으로 부른다.
  const ca = [mFull, m5pct, mCut];
  return (
    <Stage>
      <At x={0} y={16} w={888} a={head} style={{ fontSize: 34, color: C.gray }}>학습 데이터를 줄이는 방법을 셋으로 갈랐다</At>
      {CUT.map(([v, name, note], i) => (
        <Row key={name} y={80 + i * 104} a={ca[i]} v={v} name={name} note={note} h={104} vw={230} nw={300}
          color={i === 2 ? C.bad : C.txt} />
      ))}
      <At x={0} y={400} w={888} h={2} a={gene} style={{ background: C.line }} />
      <At x={0} y={428} w={888} a={gene} style={{ fontSize: 32, fontWeight: 800, color: C.warn }}>유전 섭동에서 가장 심했다</At>
      <At x={0} y={472} w={888} a={gene} style={{ fontSize: 32, lineHeight: "58px", color: C.gray }}>
        같은 5% 인데 <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 42, color: C.txt }}>0.519</span> 대{" "}
        <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 42, color: C.bad }}>0.441</span>
      </At>
      <Say y={570} a={lesson} size={34}>조건당 관측을 더 쌓는 것보다 섭동-문맥 조합의 가짓수를 늘리는 쪽이 낫다</Say>
    </Stage>
  );
};

export const Screen: React.FC<Timing> = ({ marks }) => {
  const [head, sim, filt, pick, result] = useMarks(marks, 5);
  return (
    <Stage>
      <At x={0} y={16} w={888} a={head} style={{ fontSize: 34, color: C.gray }}>갑상샘암 세포주 세 개에서 가상 스크린을 돌렸다</At>
      <Row y={72} a={sim} v="19,880" name="유전자 끄기" note="10번씩 반복" h={96} vw={280} nw={290} />
      <Row y={168} a={sim} v="15,000" name="화합물 투여" note="10번씩 반복" h={96} vw={280} nw={290} />
      <At x={0} y={276} w={888} a={sim} style={{ fontSize: 34, lineHeight: "76px" }}>
        <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 60, color: C.ink }}>100만</span>
        <span style={{ color: C.gray }}> 개가 넘는 예측 — 실험으로는 못 하는 규모다</span>
      </At>
      <At x={0} y={368} w={888} h={2} a={filt} style={{ background: C.line }} />
      {/* 줄바꿈을 직접 넣는다 — 자동으로 접히면 세 줄이 되어 아래 줄과 겹친다 */}
      <At x={0} y={392} w={888} a={filt} style={{ fontSize: 29, lineHeight: 1.45, color: C.gray }}>
        반복 간 일관성 → 두 스크린 교차 → 세포 독성 제거<br />→ 필수 유전자 제거 → 표적이 실제로 발현되는지<br />→ 세 세포주 일치 점수
      </At>
      <At x={0} y={530} w={888} a={pick} style={{ fontSize: 34, lineHeight: "56px" }}>
        걸러서 <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 48, color: C.txt }}>5</span>
        <span style={{ color: C.gray }}> 개를 실험했고</span>
      </At>
      <Say y={600} a={result} tone="warn" size={30}>셋이 GPNMB 를 올렸고, 세 세포주 모두에서 든 건 하나</Say>
    </Stage>
  );
};

// [CellGemma 쪽, 고객 쪽]
const MAP: [string, string][] = [
  ["집단 평균 이동", "평균 처치 효과 ATE"],
  ["세포별 residual", "개인별 uplift"],
  ["세포를 묶은 유사벌크", "비슷한 사용자 코호트"],
  ["발현 순서로 적은 세포", "최근 이벤트 순서열"],
  ["크게 움직인 유전자만 출력", "유의하게 움직인 지표만 출력"],
];

export const Mapping: React.FC<Timing> = ({ marks }) => {
  const a = useMarks(marks, 7);
  return (
    <Stage>
      <At x={0} y={18} w={420} a={a[0]} style={{ fontSize: 32, fontWeight: 800, color: C.ink }}>CellGemma</At>
      <At x={470} y={18} w={418} a={a[0]} style={{ fontSize: 32, fontWeight: 800, color: C.warn }}>고객 행동</At>
      {MAP.map(([l, r], i) => {
        const y = 76 + i * 104;
        return (
          <React.Fragment key={l}>
            <At x={0} y={y} w={888} h={2} a={a[i + 1]} style={{ background: C.line }} />
            <At x={0} y={y + 26} w={420} a={a[i + 1]} style={{ fontSize: 32, lineHeight: 1.3 }}>{l}</At>
            <At x={424} y={y + 30} w={40} a={a[i + 1]} style={{ fontSize: 30, color: C.gray }}>↔</At>
            <At x={470} y={y + 26} w={418} a={a[i + 1]} style={{ fontSize: 32, lineHeight: 1.3, color: C.sub }}>{r}</At>
          </React.Fragment>
        );
      })}
      <Say y={616} a={a[6]} size={30}>같은 개체의 두 세계를 비교해야 하는데 하나만 관측된다</Say>
    </Stage>
  );
};
