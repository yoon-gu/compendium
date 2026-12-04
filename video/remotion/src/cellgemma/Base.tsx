// 2a 베이스 262,144칸의 속, 2b CellGemma 가 실제로 쓰는 특수 토큰. 캔버스 888x720.
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { At, Code, Row, Say, useMarks } from "./parts";

const KINDS: [string, string, string][] = [
  ["255,563", "일반 서브워드", "▁the   ration   CCNC"],
  ["3,344", "제어 예약", "<ctrl1> … <ctrl3360>"],
  ["2,980", "꺾쇠 토큰", "<unused0>  <start_of_video>"],
  ["256", "바이트 폴백", "<0x00> … <0xFF>"],
  ["23", "특수 토큰", "<bos>  <|turn>  <|image|>"],
];

export const BaseKinds: React.FC<Timing> = ({ marks }) => {
  const [k0, k1, k2, k3, k4, note] = useMarks(marks, 6);
  const ka = [k0, k1, k2, k3, k4];
  return (
    <Stage>
      {KINDS.map(([v, name, ex], i) => (
        <Row key={name} y={40 + i * 96} a={ka[i]} v={v} name={name} note={ex} h={96} vw={240} nw={280}
          color={i >= 3 ? C.ink : C.txt} />
      ))}
      <At x={0} y={520} w={888} h={2} style={{ background: "#CFD2CB" }} />
      <Say y={560} a={note}>글자가 아닌 칸이 6,603개 — 어휘의 2.5%는 자리 표시자다</Say>
    </Stage>
  );
};

const JOBS: [string, string][] = [
  ["<bos>", "문서 시작"],
  ["<|turn> … <turn|>", "차례 하나를 감싼다"],
  ["<eos>", "여기서 생성을 멈춘다"],
];

export const BaseSpecial: React.FC<Timing> = ({ marks }) => {
  const [head, code, j0, j1, j2, think] = useMarks(marks, 6);
  const ja = [j0, j1, j2];
  return (
    <Stage>
      <At x={0} y={20} w={888} a={head} style={{ fontSize: 38, fontWeight: 800, color: C.gray }}>23개 중 CellGemma 가 쓰는 건 넷뿐이다</At>
      <Code y={92} a={code} size={30}>{"<bos><|turn>user\n{프롬프트}<turn|>\n<|turn>model\n"}</Code>
      {JOBS.map(([t, job], i) => (
        <Row key={t} y={320 + i * 88} a={ja[i]} v={t} name={job} mono h={88} vw={420} nw={460} />
      ))}
      <Say y={578} a={think} tone="bad" size={32}>
        {"<|think|> 는 어휘에 있지만 쓰면 안 된다 — 대화형 모델이 아니다"}
      </Say>
    </Stage>
  );
};
