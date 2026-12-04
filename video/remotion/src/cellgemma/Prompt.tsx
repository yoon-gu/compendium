// 6a 프롬프트 네 조각, 6b 토큰값과 두 목록이 거의 같다는 사실. 캔버스 888x720.
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { At, Code, Dbar, SERIF, MONO, Say, useMarks } from "./parts";

type Seg = { tone: string; label: string; note: React.ReactNode; lines: string; h: number };

const SEGS: Seg[] = [
  { tone: C.gray, label: "지시문", note: "고정 5줄, 한 글자도 못 바꾼다", h: 130, lines: "Examine how the single-cell sample,\ncaptured in 'Source:', responds …" },
  { tone: C.warn, label: "섭동", note: "약 이름 · SMILES · 농도", h: 178, lines: "Drug name: Panobinostat\nDrug SMILES: Cc1[nH]c2ccccc2c1CCNCc…\nConcentration: 0.5 uM" },
  { tone: C.ink, label: "Source", note: "대조 세포 상위 1,000개, 숫자 없음", h: 130, lines: "Source: SERPINE1 FNDC3B NDRG1 GAPDH\n        MDM2 MT-ND4 ANXA2 …" },
  { tone: C.ok, label: "Mean Global", note: <>max(0, ctrl + <Dbar />) 의 상위 1,000개</>, h: 130, lines: "Mean Global prediction: SERPINE1\n        FNDC3B NDRG1 MDM2 GAPDH …" },
];

export const PromptParts: React.FC<Timing> = ({ marks }) => {
  const a = useMarks(marks, 5);
  let y = 10;
  return (
    <Stage>
      {SEGS.map((s, i) => {
        const top = y;
        y += s.h + 14;
        return (
          <React.Fragment key={s.label}>
            <At x={0} y={top} w={10} h={s.h} a={a[i]} style={{ background: s.tone }} />
            <At x={26} y={top} w={862} a={a[i]}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
                <span style={{ fontSize: 34, fontWeight: 800, color: s.tone }}>{s.label}</span>
                <span style={{ fontSize: 28, color: C.gray }}>{s.note}</span>
              </div>
              <div style={{ fontFamily: MONO, fontSize: 30, lineHeight: 1.5, color: C.txt, whiteSpace: "pre", marginTop: 6 }}>{s.lines}</div>
            </At>
          </React.Fragment>
        );
      })}
      <At x={26} y={y + 8} w={862} a={a[4]} style={{ fontFamily: MONO, fontSize: 35, fontWeight: 700 }}>
        Target: <span style={{ color: C.bad }}>▮</span>
        <span style={{ fontFamily: "NanumGothic", fontSize: 28, fontWeight: 400, color: C.gray }}>   여기서부터 모델이 쓴다</span>
      </At>
    </Stage>
  );
};

export const PromptCost: React.FC<Timing> = ({ marks }) => {
  const [head, tok, per, total, same] = useMarks(marks, 5);
  return (
    <Stage>
      <At x={0} y={16} w={888} a={head} style={{ fontSize: 38, fontWeight: 800, color: C.gray }}>이 프롬프트는 얼마나 긴가</At>
      <Code y={92} a={tok} size={31} rule={C.ink}>{`"RPS12 MT-ND1 RPS3"\n  → [RPS12][공백][MT-ND1][공백][RPS3]   5토큰`}</Code>
      <At x={0} y={262} w={888} a={per} style={{ fontSize: 34 }}>
        <span>유전자 한 개가 </span>
        <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 52, color: C.ink }}>2</span>
        <span> 토큰 — 이름 하나에 공백 하나</span>
      </At>
      <At x={0} y={352} w={888} h={2} style={{ background: C.line }} />
      <At x={0} y={392} w={888} a={total} style={{ fontSize: 34 }}>
        <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 84, color: C.txt }}>4,128</span>
        <span style={{ color: C.gray }}> 토큰 / 16,384</span>
      </At>
      <At x={0} y={492} w={888} a={total} style={{ fontSize: 32, color: C.gray }}>유전자 목록 2,000개를 넣고도 창의 4분의 1이다</At>
      <Say y={560} a={same} tone="bad" size={34}>
        두 목록은 상위 20개 중 19개가 같다 — 모델이 보는 건 순위가 어긋난 자리뿐이다
      </Say>
    </Stage>
  );
};
