// 장면 5: 출력 — 1단계 부호 붙은 유전자 목록 → 2단계 ExpressionDecoder(2,699 파라미터) → 나머지 94%는 Δ̄ 그대로. 캔버스 888x720.
import React from "react";
import { Arrow, Box, C, Stage, Timing } from "../lib/ui";
import { At, Code, Dbar, Head, Pill, useMarks } from "./parts";

export const Output: React.FC<Timing> = ({ marks }) => {
  const [head, text, rank, dec, feat, noGene, rest, final] = useMarks(marks, 8);
  return (
    <Stage>
      <Head a={head} step="5 — 출력" title="유전자 1,100개, 디코더 2,699개" sub="1단계는 이름만 쓰고, 크기는 작은 MLP 가 붙인다" />

      <Code x={40} y={152} w={808} a={text} size={21} ec={C.ink} fc={C.inkT}>
        {`+H1-0  -MDM2  +H3-3B  -LRP1  +CALR  -IGFBP3  …
방향별 약 550개 · 부호 1토큰 + 유전자 1토큰`}
      </Code>
      <At x={40} y={252} w={808} a={rank} style={{ fontSize: 22, fontWeight: 800, color: C.warn }}>앞에 나온 유전자일수록 크게 변한다 — 순서가 곧 크기다</At>

      <Arrow x1={444} y1={288} x2={444} y2={322} a={dec} color={C.ink} lw={5} />

      <Box x={40} y={330} w={808} h={120} a={dec} ec={C.ok} fc="#FFFFFF" lw={4} r={14} size={24} bold color={C.ok}>
        2단계 ExpressionDecoder
        <span style={{ fontFamily: "Menlo, monospace", fontSize: 21, fontWeight: 400, color: C.txt, marginTop: 10 }}>
          BatchNorm(13) → 13 → 32 → 32 → 32 → 1
        </span>
        <span style={{ fontSize: 20, fontWeight: 800, color: C.ok, marginTop: 6 }}>파라미터 2,699개 · 데이터셋마다 따로</span>
      </Box>

      <Code x={40} y={458} w={494} h={132} a={feat} size={18} ec={C.line} fc={C.soft}>
        {`피처 12 + 1차원
[방향, 순위, 상향수, 하향수]
 + task one-hot 8
 + 대조군 발현량`}
      </Code>
      <Box x={554} y={458} w={294} h={132} a={noGene} ec={C.bad} fc={C.badT} lw={3} r={14} size={22} bold color={C.bad}>
        유전자 정체성이
        <span style={{ fontSize: 22, fontWeight: 800 }}>피처에 없다</span>
        <span style={{ fontSize: 18, fontWeight: 400, color: C.txt, marginTop: 6, lineHeight: 1.3 }}>생물학은 전부 1단계가<br />고른 순서에 들어 있다</span>
      </Box>

      <At x={40} y={602} w={808} h={44} a={rest} style={{ boxSizing: "border-box", display: "flex", borderRadius: 10, overflow: "hidden", border: `3px solid ${C.line}` }}>
        <div style={{ width: "5.6%", background: C.ink, color: "#FFFFFF", fontSize: 15, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>5.6%</div>
        <div style={{ flex: 1, background: C.soft, color: C.gray, fontSize: 20, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}><span>나머지 94% 는 <Dbar /> 그대로 나간다</span></div>
      </At>

      <Pill x={40} y={658} w={808} h={50} a={final} tone="ink" size={23}>
        <span>예측 = max(0, 대조군 + <Dbar />) + 언급된 유전자의 residual</span>
      </Pill>
    </Stage>
  );
};
