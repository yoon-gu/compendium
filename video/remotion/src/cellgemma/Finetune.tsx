// 5a 파인튜닝 데이터와 목표 바꾸기, 5b 평균 이동 Δ̄ 의 실제 크기. 캔버스 888x720.
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { At, Code, Dbar, SERIF, Say, useMarks } from "./parts";

const SETS: [string, string][] = [
  ["소분자", "Tahoe · L1000 · SciPlex · EmeraldBay"],
  ["CRISPR", "Replogle · VCC · Norman"],
  ["사이토카인", "Parse · Dong"],
  ["임상", "TISCH2"],
];

export const FinetuneTarget: React.FC<Timing> = ({ marks }) => {
  const [s0, s1, s2, s3, scale, shift, formula] = useMarks(marks, 7);
  const sa = [s0, s1, s2, s3];
  return (
    <Stage>
      {SETS.map(([k, v], i) => (
        <React.Fragment key={k}>
          <At x={0} y={20 + i * 80} w={888} h={2} a={sa[i]} style={{ background: C.line }} />
          <At x={0} y={40 + i * 80} w={250} a={sa[i]} style={{ fontSize: 36, fontWeight: 800 }}>{k}</At>
          <At x={260} y={42 + i * 80} w={628} a={sa[i]} style={{ fontSize: 32, color: C.gray }}>{v}</At>
        </React.Fragment>
      ))}
      <At x={0} y={344} w={888} a={scale} style={{ fontSize: 32, color: C.gray }}>데이터셋 10개 · 섭동 15,905가지 · 세포주 235개</At>
      <Say y={404} a={shift} tone="bad" size={34}>보통은 처치 후 전체 벡터를 맞힌다</Say>
      <Say y={506} a={formula} tone="ink" size={34}>
        <span>CellGemma 는 평균 <Dbar /> 에서 벗어난 몫만 생성한다</span>
      </Say>
      <At x={0} y={636} w={888} a={formula} style={{ textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 48, color: C.txt }}>
        <span>y = max(0, x<span style={{ fontSize: 32 }}>ctrl</span> + <Dbar />) + δ<span style={{ fontSize: 32 }}>res</span></span>
      </At>
    </Stage>
  );
};

export const FinetuneDelta: React.FC<Timing> = ({ marks }) => {
  const [head, few, down, up, why] = useMarks(marks, 5);
  return (
    <Stage>
      <At x={0} y={20} w={888} a={head} style={{ fontSize: 38, fontWeight: 800, color: C.gray }}>
        <span>그 <Dbar /> 는 실제로 얼마나 큰가 (tahoe)</span>
      </At>
      <At x={0} y={104} w={888} a={few} style={{ fontSize: 34 }}>
        <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 56, color: C.ink }}>1,890</span>
        <span style={{ color: C.gray }}> / 19,720 만 |<Dbar />| 가 0.01 을 넘는다</span>
      </At>
      <At x={0} y={196} w={888} a={few} style={{ fontSize: 30, color: C.gray }}>나머지는 평균적으로 거의 움직이지 않는다는 뜻이다</At>
      <At x={0} y={282} w={888} a={down} style={{ fontSize: 32, fontWeight: 800, color: C.bad }}>가장 많이 내려가는 쪽</At>
      <Code y={328} a={down} size={33} rule={C.bad}>{`MT-CO3 -0.20    MT-ND1 -0.17    GAPDH -0.12`}</Code>
      <At x={0} y={446} w={888} a={up} style={{ fontSize: 32, fontWeight: 800, color: C.ok }}>가장 많이 올라가는 쪽</At>
      <Code y={492} a={up} size={33} rule={C.ok}>{`PPP1R15A +0.14   MYH9 +0.14   HSP90AB1 +0.14`}</Code>
      <Say y={600} a={why} tone="warn" size={32}>미토콘드리아 유전자가 내려가는 건 약 때문이 아니라 세포를 건드리면 늘 그렇다</Say>
    </Stage>
  );
};
