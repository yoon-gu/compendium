// 4 사전학습 — 섭동 없는 세포를 '순서만 남긴 문장'으로 바꿔 유전자 토큰부터 익힌다. 캔버스 888x720.
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { At, Code, Say, useMarks } from "./parts";

export const Pretrain: React.FC<Timing> = ({ marks }) => {
  const [scale, table, drop, sent, task] = useMarks(marks, 5);
  return (
    <Stage>
      <Say y={16} a={scale} size={32}>단일세포 5.64억 개 · 토큰 5,000억 개 · 섭동은 없다</Say>
      <At x={0} y={130} w={888} a={table} style={{ fontSize: 32, fontWeight: 800, color: C.gray }}>전처리를 마친 세포 하나</At>
      <Code y={176} a={table} size={28} rule={C.line}>
        {`GAPDH    3.14\nMT-CO1   2.81\nACTB     2.44      … 19,720행`}
      </Code>
      <At x={0} y={366} w={888} a={drop} style={{ fontSize: 34, fontWeight: 800, color: C.warn }}>↓  크기 순으로 세우고 숫자를 버린다</At>
      <At x={0} y={436} w={888} a={sent} style={{ fontSize: 32, fontWeight: 800, color: C.ink }}>cell sentence</At>
      <Code y={482} a={sent} size={28} rule={C.ink}>
        {`GAPDH MT-CO1 ACTB RPS12\nMT-ND4 FTL EEF1A1 …   상위 1,000개`}
      </Code>
      <Say y={626} a={task} tone="ink" size={34}>어느 유전자가 어디서 함께 켜지는지를 먼저 익힌다</Say>
    </Stage>
  );
};
