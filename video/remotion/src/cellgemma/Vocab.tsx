// 장면 1: 어휘 282,240칸의 세 층 — 베이스 BPE + 유전자 전용 토큰 + 예비 슬롯, 그리고 압축 효과. 캔버스 888x720.
// 층 안쪽 유형은 다음 두 장면(Base·Genes)에서 쪼갠다.
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { At, Head, MONO, Pill, useMarks } from "./parts";

const ROWS: [string, string, string, string][] = [
  ["", "262,144", "베이스 Gemma 4 BPE", "다국어 서브워드 + 제어·특수 토큰"],
  ["+", "19,721", "유전자 전용 신규 토큰", "OXSM · KBTBD7 · MT-ND1 · CD274 …"],
  ["+", "375", "예비 슬롯", "<unused_extra_0> … <unused_extra_374>"],
];

const COMP: [string, string, string][] = [
  ["SLC25A36", "[SLC25A36]", "실제 유전자 · 1토큰"],
  ["SLC25A99", "[SL][C2][5][A][9][9]", "가짜 심볼 · 6토큰"],
  ["ENSG00000141510", "[ENS][G][0][0]…[1][0]", "Ensembl id · 13토큰"],
];

export const Vocab: React.FC<Timing> = ({ marks }) => {
  const [head, base, gene, spare, total, why, c0, c1, c2] = useMarks(marks, 9);
  const ca = [c0, c1, c2];
  return (
    <Stage>
      <Head a={head} step="1 — 어휘" title="282,240칸, 세 층으로 쌓았다" sub="config.json 의 vocab_size 를 더해 보면 이렇게 나뉜다" />

      {ROWS.map(([op, n, name, ex], i) => {
        const a = [base, gene, spare][i];
        return (
          <React.Fragment key={name}>
            <At x={40} y={168 + i * 62} w={34} a={a} style={{ fontFamily: MONO, fontSize: 32, fontWeight: 800, color: C.gray, textAlign: "right" }}>{op}</At>
            <At x={84} y={166 + i * 62} w={176} a={a} style={{ fontFamily: MONO, fontSize: 34, fontWeight: 800, color: i === 1 ? C.ink : C.txt, textAlign: "right" }}>{n}</At>
            <At x={280} y={162 + i * 62} w={570} a={a} style={{ fontSize: 27, fontWeight: 800, color: i === 1 ? C.ink : C.txt }}>{name}</At>
            <At x={280} y={194 + i * 62} w={570} a={a} style={{ fontSize: 21, color: C.gray, fontFamily: i === 2 ? MONO : undefined }}>{ex}</At>
          </React.Fragment>
        );
      })}

      <At x={84} y={356} w={766} h={4} a={total} style={{ borderTop: `4px solid ${C.txt}` }} />
      <At x={84} y={366} w={176} a={total} style={{ fontFamily: MONO, fontSize: 38, fontWeight: 800, textAlign: "right", color: C.txt }}>282,240</At>
      <At x={280} y={376} w={570} a={total} style={{ fontSize: 27, fontWeight: 800 }}>어휘 전체</At>

      <Pill x={40} y={442} w={808} h={52} a={why} tone="ink" size={24}>왜 유전자에 칸을 따로 내줬나 — 쪼개지면 토큰이 몇 배로 분다</Pill>

      {COMP.map(([src, out, note], i) => {
        const tone = [C.ok, C.bad, C.bad][i];
        return (
          <React.Fragment key={src}>
            <At x={40} y={516 + i * 66} w={290} a={ca[i]} style={{ fontFamily: MONO, fontSize: 21, fontWeight: 700, color: C.txt }}>{src}</At>
            <At x={330} y={516 + i * 66} w={30} a={ca[i]} style={{ fontSize: 21, color: C.gray }}>→</At>
            <At x={368} y={516 + i * 66} w={480} a={ca[i]} style={{ fontFamily: MONO, fontSize: 21, fontWeight: 700, color: tone }}>{out}</At>
            <At x={40} y={544 + i * 66} w={808} a={ca[i]} style={{ fontSize: 19, color: tone === C.ok ? C.ok : C.gray }}>{note}</At>
          </React.Fragment>
        );
      })}
    </Stage>
  );
};
