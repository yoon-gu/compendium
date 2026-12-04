// 장면 1c: 유전자 심볼 19,881개의 유형 — 큰 계열 막대, 이름이 '모른다'는 뜻인 계열, 글자 구성, 영어 단어와 겹치는 160개. 캔버스 888x720.
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { At, Head, MONO, Pill, useMarks } from "./parts";

// [개수, 접두, 한국어 이름]
const FAM: [number, string, string][] = [
  [517, "ZNF", "징크핑거 전사인자"],
  [419, "OR", "후각 수용체"],
  [373, "SLC", "막 수송체"],
  [237, "TMEM", "막단백질"],
  [217, "IG", "면역글로불린"],
  [186, "TR", "T세포 수용체"],
  [158, "FAM", "서열 유사군"],
  [152, "KRT", "케라틴"],
  [134, "CCDC", "코일코일"],
  [97, "RPL/RPS", "리보솜"],
];

const SHAPE: [string, string, string][] = [
  ["17,244", "숫자가 섞인 심볼", "SLC25A36 · ZNF101 · CD274"],
  ["2,637", "글자만", "AAAS · GAPDH · MYC"],
  ["547", "하이픈", "MT-ND1 · IGHV1-24 · HLA-A · H1-0"],
  ["2", "밑줄", "C4B_2 · GTF2H2C_2"],
];

export const Genes: React.FC<Timing> = ({ marks }) => {
  const [head, fam, placeholder, shape, hyphen, longest, reuse, words] = useMarks(marks, 8);
  return (
    <Stage>
      <Head a={head} step="1c — 유전자 어휘" title="19,881개는 어떻게 생겼나" sub="사람 단백질코딩 유전자를 통째로 담았다" />

      {FAM.map(([n, p, ko], i) => {
        const y = 152 + i * 30;
        return (
          <React.Fragment key={p}>
            <At x={40} y={y} w={94} a={fam} style={{ fontFamily: MONO, fontSize: 18, fontWeight: 800, color: C.txt, textAlign: "right" }}>{p}</At>
            <At x={146} y={y + 4} w={(n / 517) * 190} h={16} a={fam} style={{ background: C.ink, borderRadius: 4 }} />
            <At x={348} y={y} w={56} a={fam} style={{ fontFamily: MONO, fontSize: 18, fontWeight: 800, color: C.ink, textAlign: "right" }}>{n}</At>
            <At x={418} y={y} w={430} a={fam} style={{ fontSize: 18, color: C.gray }}>{ko}</At>
          </React.Fragment>
        );
      })}

      <Pill x={40} y={466} w={808} h={48} a={placeholder} tone="warn" size={21}>
        TMEM · FAM · CCDC 529개는 기능을 모를 때 붙이는 이름이다
      </Pill>

      {SHAPE.map(([n, k, ex], i) => {
        const y = 534 + i * 28;
        return (
          <React.Fragment key={k}>
            <At x={40} y={y} w={94} a={shape} style={{ fontFamily: MONO, fontSize: 18, fontWeight: 800, color: C.txt, textAlign: "right" }}>{n}</At>
            <At x={146} y={y} w={180} a={i === 2 ? hyphen : shape} style={{ fontSize: 18, fontWeight: 800, color: i === 2 ? C.warn : C.txt }}>{k}</At>
            <At x={330} y={y} w={518} a={i === 2 ? hyphen : shape} style={{ fontFamily: MONO, fontSize: 17, color: C.gray }}>{ex}</At>
          </React.Fragment>
        );
      })}

      <At x={40} y={652} w={808} a={longest} style={{ fontSize: 18, color: C.gray }}>
        가장 긴 심볼은 <span style={{ fontFamily: MONO, fontWeight: 700, color: C.txt }}>XNDC1N-ZNF705EP-ALG1L9P</span> (23자, readthrough 전사체) — 이것도 1토큰
      </At>

      <At x={40} y={684} w={240} a={reuse} style={{ fontSize: 19, fontWeight: 800, color: C.bad }}>영어와 겹치는 160개</At>
      <At x={280} y={684} w={568} a={words} style={{ fontFamily: MONO, fontSize: 18, fontWeight: 700, color: C.bad }}>CLOCK CHAT GPT ESPN OMG SELL TANK BAD KIT</At>
    </Stage>
  );
};
