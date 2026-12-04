// 장면 1: 어휘 282,240칸 — 베이스 BPE + 유전자 전용 토큰 + 예비 슬롯, 새 id 없이 재활용한 160개, 압축 효과. 캔버스 888x720.
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { At, Code, Head, MONO, Pill, useMarks } from "./parts";

const ROWS: [string, string, string, string][] = [
  ["", "262,144", "베이스 Gemma 4 BPE", "일반 서브워드 + 특수 토큰 23개"],
  ["+", "19,721", "유전자 전용 신규 토큰", "OXSM · KBTBD7 · MT-ND1 · CD274 …"],
  ["+", "375", "예비 슬롯", "<unused_extra_0> … <unused_extra_374>"],
];

export const Vocab: React.FC<Timing> = ({ marks }) => {
  const [head, base, gene, spare, total, reuse, sum, comp] = useMarks(marks, 8);
  return (
    <Stage>
      <Head a={head} step="1 — 어휘" title="유전자 이름을 쪼개지 않는다" sub="config.json 의 vocab_size 를 더해 보면 세 층이다" />

      {ROWS.map(([op, n, name, ex], i) => {
        const a = [base, gene, spare][i];
        return (
          <React.Fragment key={name}>
            <At x={40} y={168 + i * 62} w={34} a={a} style={{ fontFamily: "Menlo, monospace", fontSize: 32, fontWeight: 800, color: C.gray, textAlign: "right" }}>{op}</At>
            <At x={84} y={166 + i * 62} w={176} a={a} style={{ fontFamily: "Menlo, monospace", fontSize: 34, fontWeight: 800, color: i === 1 ? C.ink : C.txt, textAlign: "right" }}>{n}</At>
            <At x={280} y={162 + i * 62} w={570} a={a} style={{ fontSize: 27, fontWeight: 800, color: i === 1 ? C.ink : C.txt }}>{name}</At>
            <At x={280} y={194 + i * 62} w={570} a={a} style={{ fontSize: 21, color: C.gray, fontFamily: i === 2 ? "Menlo, monospace" : undefined }}>{ex}</At>
          </React.Fragment>
        );
      })}

      <At x={84} y={356} w={766} h={4} a={total} style={{ borderTop: `4px solid ${C.txt}` }} />
      <At x={84} y={366} w={176} a={total} style={{ fontFamily: "Menlo, monospace", fontSize: 38, fontWeight: 800, textAlign: "right", color: C.txt }}>282,240</At>
      <At x={280} y={376} w={570} a={total} style={{ fontSize: 27, fontWeight: 800 }}>어휘 전체</At>

      <At x={40} y={432} w={810} a={reuse} style={{ fontSize: 24, fontWeight: 800, color: C.warn }}>그런데 유전자 심볼은 160개가 더 있다 — 새 id 없이 베이스 토큰을 재활용</At>
      <Code x={40} y={464} w={808} h={82} a={reuse} size={20} ec={C.warn} fc={C.warnT}>
        AR 1425    TH 4989    SET 10108    MAX 13740    INS 27412   …
        <div style={{ fontFamily: "NanumGothic", fontSize: 19, color: C.gray }}>영어 단어와 글자가 겹쳐 이미 1토큰이던 심볼들</div>
      </Code>

      <Pill x={40} y={560} w={808} h={52} a={sum} tone="ink" size={24}>
        유전자 심볼 합계 19,721 + 160 = 19,881 = kg_sentences.json 수록 수
      </Pill>

      <At x={40} y={632} w={396} a={comp} style={{ fontFamily: MONO, fontSize: 20, lineHeight: 1.7, color: C.ok, fontWeight: 700, whiteSpace: "pre" }}>
        {`SLC25A36 → [SLC25A36]
실제 유전자 · 1토큰`}
      </At>
      <At x={452} y={632} w={396} a={comp} style={{ fontFamily: MONO, fontSize: 20, lineHeight: 1.7, color: C.bad, fontWeight: 700, whiteSpace: "pre" }}>
        {`SLC25A99 → [SL][C2][5][A][9][9]
가짜 심볼 · 6토큰`}
      </At>
    </Stage>
  );
};
