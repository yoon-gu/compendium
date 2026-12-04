// 장면 3: 파인튜닝 — 10개 섭동 데이터셋, 목표를 전체 벡터에서 residual 로 바꾼다, Δ̄ 실측값. 캔버스 888x720.
import React from "react";
import { Box, C, Stage, Timing } from "../lib/ui";
import { At, Code, Dbar, Head, Pill, useMarks } from "./parts";

const SETS: [string, string, "ink" | "ok" | "warn" | "bad"][] = [
  ["소분자", "Tahoe · L1000 · SciPlex · EmeraldBay", "ink"],
  ["CRISPR", "Replogle · VCC · Norman", "ok"],
  ["사이토카인", "Parse · Dong", "warn"],
  ["임상", "TISCH2", "bad"],
];

export const Finetune: React.FC<Timing> = ({ marks }) => {
  const [head, sets, scale, usual, ours, formula, delta, nums] = useMarks(marks, 8);
  return (
    <Stage>
      <Head a={head} step="3 — 파인튜닝" title="평균을 빼고 남은 몫만 맞힌다" sub="목표를 바꾼 것이 이 모델의 전부다" />

      {SETS.map(([k, v, tone], i) => (
        <React.Fragment key={k}>
          <Pill x={40} y={148 + i * 48} w={140} h={40} a={sets} tone={tone} size={21}>{k}</Pill>
          <At x={196} y={158 + i * 48} w={660} a={sets} style={{ fontSize: 22, color: C.gray }}>{v}</At>
        </React.Fragment>
      ))}
      <Pill x={40} y={348} w={808} h={44} a={scale} tone="gray" size={22}>데이터셋 10개 · 섭동 15,905가지 · 세포주 235개 — 체크포인트는 하나</Pill>

      <Box x={40} y={406} w={386} h={124} a={usual} ec={C.bad} fc={C.badT} lw={3} r={14} size={23} bold color={C.bad}>
        보통 방식
        <span style={{ fontSize: 20, fontWeight: 400, color: C.txt, marginTop: 8, lineHeight: 1.4 }}>
          목표 = 처치 후 전체 벡터<br />손실의 대부분이 처치와<br />무관한 배경에 쓰인다
        </span>
      </Box>
      <Box x={462} y={406} w={386} h={124} a={ours} ec={C.ok} fc={C.okT} lw={3} r={14} size={23} bold color={C.ok}>
        CellGemma
        <span style={{ fontSize: 20, fontWeight: 400, color: C.txt, marginTop: 8, lineHeight: 1.4 }}>
          평균 몫은 프롬프트에 글로<br />적어 넣고, 거기서 벗어난<br />몫만 생성한다
        </span>
      </Box>

      <Box x={40} y={542} w={808} h={54} a={formula} ec={C.ink} fc="#FFFFFF" lw={4} r={12} size={28} bold color={C.ink} rise={false}>
        <span>y = max(0, x_ctrl + <Dbar />) + δ_res</span>
      </Box>

      <At x={40} y={608} w={808} a={delta} style={{ fontSize: 21, fontWeight: 800, color: C.gray }}><Dbar /> 실측 (tahoe) — 19,720개 중 |<Dbar />| &gt; 0.01 은 1,890개뿐</At>
      <Code x={40} y={636} w={808} a={nums} size={19} ec={C.line} fc={C.soft}>
        {`내려가는 쪽  MT-CO3 -0.20   MT-ND1 -0.17   GAPDH -0.12
올라가는 쪽  PPP1R15A +0.14  MYH9 +0.14   HSP90AB1 +0.14`}
      </Code>
    </Stage>
  );
};
