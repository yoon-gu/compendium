// 7a 1단계가 내놓는 것(이름과 순서뿐), 7b 2단계 디코더와 나머지 94%. 캔버스 888x720.
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { At, Code, Dbar, MJ, MONO, Say, useMarks } from "./parts";

export const OutputText: React.FC<Timing> = ({ marks }) => {
  const [head, text, count, rank, note] = useMarks(marks, 5);
  return (
    <Stage>
      <At x={0} y={16} w={888} a={head} style={{ fontSize: 38, fontWeight: 800, color: C.gray }}>1단계가 내놓는 것</At>
      <Code y={88} a={text} size={32} rule={C.ink}>{`+H1-0  -MDM2  +H3-3B  -LRP1\n+CALR  -IGFBP3  +HSPA5  …`}</Code>
      <At x={0} y={262} w={888} a={count} style={{ fontSize: 34 }}>
        <span>방향마다 약 </span>
        <span style={{ fontFamily: MJ, fontWeight: 800, fontSize: 56, color: C.ink }}>550</span>
        <span> 개 — 부호 1토큰 + 유전자 1토큰</span>
      </At>
      <At x={0} y={352} w={888} h={2} style={{ background: "#CFD2CB" }} />
      <Say y={392} a={rank} tone="warn" size={36}>크기를 적는 자리가 아예 없다. 앞에 나올수록 크게 변한다 — 순서가 곧 크기다</Say>
      <At x={0} y={560} w={888} a={note} style={{ fontSize: 32, color: C.gray, lineHeight: 1.5 }}>
        <span style={{ fontFamily: MONO, color: C.txt }}>+</span> 는 올라가는 유전자,{" "}
        <span style={{ fontFamily: MONO, color: C.txt }}>−</span> 는 내려가는 유전자.
        <br />모델이 아는 생물학은 전부 이 목록의 순서에 들어 있다.
      </At>
    </Stage>
  );
};

export const OutputDecoder: React.FC<Timing> = ({ marks }) => {
  const [head, shape, params, feat, noGene, rest] = useMarks(marks, 6);
  return (
    <Stage>
      <At x={0} y={16} w={888} a={head} style={{ fontSize: 38, fontWeight: 800, color: C.gray }}>2단계 — 순위에 크기를 붙이는 작은 MLP</At>
      <Code y={88} a={shape} size={30} rule={C.ok}>{`BatchNorm(13) → 13 → 32 → 32 → 32 → 1`}</Code>
      <At x={0} y={212} w={888} a={params} style={{ fontSize: 34 }}>
        <span style={{ fontFamily: MJ, fontWeight: 800, fontSize: 72, color: C.ok }}>2,699</span>
        <span style={{ color: C.gray }}> 개 — 데이터셋마다 따로 단다</span>
      </At>
      <Code y={316} a={feat} size={28} rule={C.line}>{`피처 13개\n[방향, 순위, 상향 수, 하향 수]\n  + 과제 one-hot 8 + 대조군 발현량`}</Code>
      <Say y={470} a={noGene} tone="bad" size={34}>이 목록에 유전자 이름이 없다 — 디코더는 어느 유전자인지 모른다</Say>
      <At x={0} y={610} w={888} h={56} a={rest} style={{ boxSizing: "border-box", display: "flex" }}>
        <div style={{ width: "5.6%", background: C.ink, color: "#FFFFFF", fontSize: 20, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>5.6</div>
        <div style={{ flex: 1, background: "#DCDED8", color: C.txt, fontSize: 30, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span>나머지 94% 는 <Dbar /> 그대로 나간다</span>
        </div>
      </At>
      <At x={0} y={682} w={888} a={rest} style={{ fontSize: 28, color: C.gray }}>19,720칸 중 모델이 손대는 건 1,100칸뿐이다</At>
    </Stage>
  );
};
