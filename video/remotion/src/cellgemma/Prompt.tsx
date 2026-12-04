// 장면 4: 프롬프트 — 네 조각(지시문·섭동·Source·Mean Global)과 실측 토큰 수. 조각마다 왼쪽 띠가 켜진다. 캔버스 888x720.
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { At, Dbar, Head, MONO, Pill, useMarks } from "./parts";

type Seg = { tone: string; label: string; note: React.ReactNode; lines: string[]; h: number };

const SEGS: Seg[] = [
  {
    tone: C.gray, label: "지시문", note: "글자 하나도 바꾸면 안 된다", h: 76,
    lines: ["Examine how the single-cell sample, captured in", "'Source:', responds transcriptionally … (고정 5줄)"],
  },
  {
    tone: C.warn, label: "섭동", note: "약물은 이름·SMILES·농도 / 유전자는 kg 문장", h: 100,
    lines: ["Drug name: Panobinostat", "Drug SMILES: Cc1[nH]c2ccccc2c1CCNCc1ccc(/C=C/…", "Concentration: 0.5 uM"],
  },
  {
    tone: C.ink, label: "Source", note: "대조 세포 상위 1,000개 · 발현량 숫자는 없다", h: 76,
    lines: ["Source: SERPINE1 FNDC3B NDRG1 GAPDH MDM2", "        MT-ND4 ANXA2 SPTBN1 … (1,000개)"],
  },
  {
    tone: C.ok, label: "Mean Global", note: <>max(0, ctrl + <Dbar />) 의 상위 1,000개</>, h: 76,
    lines: ["Mean Global prediction: SERPINE1 FNDC3B NDRG1", "        MDM2 GAPDH ANXA2 … (1,000개)"],
  },
];

export const Prompt: React.FC<Timing> = ({ marks }) => {
  const [head, s0, s1, s2, s3, target, same, tok] = useMarks(marks, 8);
  const alpha = [s0, s1, s2, s3];
  let y = 156;
  return (
    <Stage>
      <Head a={head} step="4 — 프롬프트" title="네 조각, 4,128토큰" sub="숫자는 하나도 안 들어간다 — 전부 평문 텍스트다" />

      {SEGS.map((s, i) => {
        const top = y;
        y += s.h + 12;
        return (
          <React.Fragment key={s.label}>
            <At x={40} y={top} w={6} h={s.h} a={alpha[i]} style={{ background: s.tone, borderRadius: 3 }} />
            <At x={58} y={top} w={790} h={s.h} a={alpha[i]} style={{ boxSizing: "border-box", borderTop: `1px solid ${C.soft}`, paddingTop: 4 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                <span style={{ fontSize: 22, fontWeight: 800, color: s.tone }}>{s.label}</span>
                <span style={{ fontSize: 19, color: C.gray }}>{s.note}</span>
              </div>
              <div style={{ fontFamily: MONO, fontSize: 18, lineHeight: 1.5, color: C.txt, whiteSpace: "pre" }}>{s.lines.join("\n")}</div>
            </At>
          </React.Fragment>
        );
      })}

      <At x={58} y={y} w={790} a={target} style={{ fontFamily: MONO, fontSize: 20, fontWeight: 700, color: C.txt }}>Target: <span style={{ color: C.bad }}>▮</span><span style={{ fontFamily: "NanumGothic", fontSize: 19, fontWeight: 400, color: C.gray }}>   여기서부터 모델이 쓴다</span></At>

      <Pill x={40} y={560} w={808} h={52} a={same} tone="bad" size={23}>
        두 유전자 목록은 상위 20개 중 19개가 겹친다 — 모델이 보는 건 순위 차이뿐
      </Pill>
      <At x={40} y={624} w={808} a={tok} style={{ fontSize: 21, fontWeight: 800, color: C.gray }}>토큰 실측</At>
      <At x={40} y={654} w={808} a={tok} style={{ fontFamily: MONO, fontSize: 19, lineHeight: 1.6, color: C.txt, whiteSpace: "pre" }}>
        {`"RPS12 MT-ND1 RPS3" → [RPS12][공백][MT-ND1][공백][RPS3]  5토큰
유전자 1개 = 2토큰(공백 포함) · 목록 2,000개 → 프롬프트 4,128토큰 / 16K`}
      </At>
    </Stage>
  );
};
