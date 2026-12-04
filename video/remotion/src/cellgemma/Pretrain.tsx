// 장면 2: 사전학습 — 섭동 없는 단일세포 데이터 → 전처리 사슬 → cell sentence(숫자를 버리고 순위만 남긴다). 캔버스 888x720.
import React from "react";
import { Arrow, C, Card, Stage, Timing } from "../lib/ui";
import { At, Code, Head, Pill, useMarks } from "./parts";

const SOURCES: [string, string[]][] = [
  ["CZ CELLxGENE · HCA", ["사람 조직·발달·질환", "큐레이션된 공개 데이터"]],
  ["scBaseCount", ["24종 생물 전사체", "대규모 코퍼스"]],
  ["WikiCrow", ["유전자 기능 요약문", "경로·기능 설명"]],
];

const CHAIN = ["원시 카운트", "pseudobulk", "단백질코딩만", "라이브러리\n정규화", "log1p"];

export const Pretrain: React.FC<Timing> = ({ marks }) => {
  const [head, src, scale, chain, table, sort, sent, task] = useMarks(marks, 8);
  return (
    <Stage>
      <Head a={head} step="2 — 사전학습" title="세포 하나를 문장 하나로" sub="섭동이 없는 데이터로 유전자 토큰부터 익힌다" />

      {SOURCES.map(([h, s], i) => (
        <Card key={h} x={40 + i * 272} y={152} w={256} h={112} a={src} head={<span style={{ fontSize: 24 }}>{h}</span>} sub={s.map((t) => <span key={t} style={{ fontSize: 19 }}>{t}</span>)} ec={C.ink} />
      ))}
      <Pill x={40} y={278} w={808} h={48} a={scale} tone="ink" size={24}>단일세포 프로파일 5.64억 개 · 토큰 5,000억 개 · 섭동 없음</Pill>

      {CHAIN.map((t, i) => {
        const x = 40 + i * 164;
        return (
          <React.Fragment key={t}>
            <At x={x} y={338} w={148} h={56} a={chain} style={{ boxSizing: "border-box", border: `3px solid ${C.line}`, background: "#FFFFFF", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19, fontWeight: 800, textAlign: "center", lineHeight: 1.2, padding: "0 4px", whiteSpace: "pre-line" }}>{t}</At>
            {i > 0 && <Arrow x1={x - 14} y1={366} x2={x - 2} y2={366} a={chain} color={C.gray} lw={3} />}
          </React.Fragment>
        );
      })}

      <At x={40} y={410} w={386} a={table} style={{ fontSize: 20, fontWeight: 800, color: C.gray }}>전처리를 마친 세포 하나</At>
      <Code x={40} y={436} w={386} a={table} size={19} ec={C.line}>
        {`유전자      발현량
GAPDH       3.14
MT-CO1      2.81
ACTB        2.44
  …     …   (19,720행)`}
      </Code>
      <Arrow x1={440} y1={508} x2={494} y2={508} a={sort} color={C.ink} lw={5} />
      <At x={436} y={528} w={66} a={sort} style={{ fontSize: 18, fontWeight: 800, color: C.ink, textAlign: "center", lineHeight: 1.3 }}>정렬</At>

      <At x={510} y={410} w={338} a={sent} style={{ fontSize: 20, fontWeight: 800, color: C.ink }}>cell sentence</At>
      <Code x={510} y={436} w={338} a={sent} size={19} ec={C.ink} fc={C.inkT}>
        {`GAPDH MT-CO1 ACTB
RPS12 MT-ND4 FTL
EEF1A1 RPLP1 …

상위 1,000개 · 숫자 없음`}
      </Code>

      <Pill x={40} y={628} w={808} h={56} a={task} tone="ok" size={23}>
        과제는 세포 유형 주석 등 — 어느 유전자가 어디서 함께 켜지는지를 배운다
      </Pill>
    </Stage>
  );
};
