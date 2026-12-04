// 1a 어휘 세 층, 1b 왜 유전자에 칸을 따로 냈나. 캔버스 888x720, 제목은 슬라이드가 단다.
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { At, Code, SERIF, MONO, Num, Row, Say, useMarks } from "./parts";

const ROWS: [string, string, string][] = [
  ["262,144", "베이스 BPE", "다국어 서브워드"],
  ["+ 19,721", "유전자 전용", "OXSM · MT-ND1 · CD274 …"],
  ["+ 375", "예비 슬롯", "<unused_extra_*>"],
];

export const VocabSum: React.FC<Timing> = ({ marks }) => {
  const [r0, r1, r2, total, why] = useMarks(marks, 5);
  const ra = [r0, r1, r2];
  return (
    <Stage>
      {ROWS.map(([v, name, note], i) => (
        <Row key={name} y={60 + i * 92} a={ra[i]} v={v} name={name} note={note} h={92} vw={260} nw={280}
          color={i === 1 ? C.ink : C.txt} />
      ))}
      <At x={0} y={344} w={888} h={6} a={total} style={{ background: C.txt }} />
      <At x={0} y={376} w={420} a={total} style={{ textAlign: "right" }}><Num>282,240</Num></At>
      <At x={452} y={408} a={total} style={{ fontSize: 40, fontWeight: 800 }}>어휘 전체</At>
      <Say y={520} a={why}>유전자 19,881개가 어휘에 통째로 들어가 있다</Say>
    </Stage>
  );
};

// [심볼, 쪼개진 모양, 토큰 수, 한 줄 설명]
const SPLIT: [string, string, number, string][] = [
  ["SLC25A36", "[SLC25A36]", 1, "실제 유전자"],
  ["SLC25A99", "[SL][C2][5][A][9][9]", 6, "있을 법한 가짜 심볼"],
  ["ENSG00000141510", "[ENS][G][0][0] … [1][0]", 13, "Ensembl 유전자 id"],
];

export const VocabWhy: React.FC<Timing> = ({ marks }) => {
  const [head, s0, s1, s2, cost] = useMarks(marks, 5);
  const sa = [s0, s1, s2];
  return (
    <Stage>
      <At x={0} y={24} w={888} a={head} style={{ fontSize: 38, fontWeight: 800, color: C.gray }}>칸을 안 내주면 이렇게 쪼개진다</At>
      {SPLIT.map(([sym, out, n, note], i) => {
        const y = 100 + i * 170;
        const col = i === 0 ? C.ink : C.bad;
        return (
          <React.Fragment key={sym}>
            <At x={0} y={y} w={888} h={2} a={sa[i]} style={{ background: C.line }} />
            <At x={0} y={y + 22} a={sa[i]} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 41, color: C.txt }}>{sym}</At>
            <At x={0} y={y + 78} w={720} a={sa[i]} style={{ fontFamily: MONO, fontSize: 33, color: col }}>{out}</At>
            <At x={560} y={y + 14} w={300} a={sa[i]} style={{ textAlign: "right" }}>
              <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 54, color: col }}>{n}</span>
              <span style={{ fontSize: 32, color: C.gray }}> 토큰</span>
            </At>
            <At x={560} y={y + 96} w={300} a={sa[i]} style={{ textAlign: "right", fontSize: 28, color: C.gray }}>{note}</At>
          </React.Fragment>
        );
      })}
      <Code y={590} a={cost} rule={C.ink} size={31}>{"유전자 이름 한 개 = 토큰 한 개\n목록을 길게 넣어도 값이 안 뛴다"}</Code>
    </Stage>
  );
};
