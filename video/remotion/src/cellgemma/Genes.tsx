// 3a 유전자 심볼의 큰 계열, 3b 심볼이 생긴 모양. 캔버스 888x720.
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { At, Lane, MJ, MONO, Row, Say, useMarks } from "./parts";

// [개수, 접두, 한국어 이름]
const FAM: [number, string, string][] = [
  [517, "ZNF", "징크핑거 전사인자"],
  [419, "OR", "후각 수용체"],
  [373, "SLC", "막 수송체"],
  [237, "TMEM", "막단백질"],
  [217, "IG", "면역글로불린"],
  [186, "TR", "T세포 수용체"],
];

export const GenesFamily: React.FC<Timing> = ({ marks }) => {
  const a = useMarks(marks, 7);
  return (
    <Stage>
      {FAM.map(([n, p, ko], i) => (
        <Lane key={p} y={30 + i * 86} a={a[i]} tag={p} label={ko} n={String(n)} frac={n / 560} i={i} />
      ))}
      <Say y={580} a={a[6]} tone="warn" size={34}>TMEM · FAM · CCDC 529개는 기능을 모를 때 붙이는 이름이다</Say>
    </Stage>
  );
};

const SHAPE: [string, string, string][] = [
  ["17,244", "숫자가 섞인다", "SLC25A36 · CD274"],
  ["2,637", "글자만", "GAPDH · MYC"],
  ["547", "하이픈", "MT-ND1 · HLA-A"],
  ["2", "밑줄", "C4B_2 · GTF2H2C_2"],
];

export const GenesShape: React.FC<Timing> = ({ marks }) => {
  const [s0, s1, s2, s3, longest, words] = useMarks(marks, 6);
  const sa = [s0, s1, s2, s3];
  return (
    <Stage>
      {SHAPE.map(([v, name, ex], i) => (
        <Row key={name} y={30 + i * 92} a={sa[i]} v={v} name={name} note={ex} h={92} vw={230} nw={280} />
      ))}
      <At x={0} y={398} w={888} h={2} style={{ background: "#CFD2CB" }} />
      <At x={0} y={430} w={888} a={longest} style={{ fontSize: 32, color: C.gray }}>가장 긴 심볼도 1토큰</At>
      <At x={0} y={474} w={888} a={longest} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.txt }}>XNDC1N-ZNF705EP-ALG1L9P</At>
      <At x={0} y={522} w={888} a={longest} style={{ fontSize: 30, color: C.gray }}>23자, 두 유전자가 이어 읽힌 전사체</At>
      <At x={0} y={588} w={888} h={2} style={{ background: "#CFD2CB" }} />
      <At x={0} y={616} w={888} a={words} style={{ fontSize: 32, color: C.gray }}>
        <span style={{ fontFamily: MJ, fontWeight: 800, fontSize: 44, color: C.bad }}>160</span>개는 영어 단어와 글자가 겹친다
      </At>
      <At x={0} y={672} w={888} a={words} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.bad }}>CLOCK  CHAT  GPT  OMG  SELL  TANK  BAD  KIT</At>
    </Stage>
  );
};
