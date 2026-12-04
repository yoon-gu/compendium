// 장면 1b: 베이스 262,144칸의 유형 — 일반 서브워드·제어 예약·꺾쇠 토큰·바이트 폴백·특수 토큰, 그리고 CellGemma 가 실제로 쓰는 넷. 캔버스 888x720.
import React from "react";
import { C, Stage, Timing } from "../lib/ui";
import { At, Code, Head, MONO, Pill, useMarks } from "./parts";

// [개수, 비율, 이름, 설명, 예시, 색]
const KINDS: [string, string, string, string, string, string][] = [
  ["255,563", "97.5%", "일반 서브워드", "다국어 텍스트 조각. 지시문도 SMILES 도 여기로 간다", "▁the   \\n\\n   ration   CCNC   ccc", C.ink],
  ["3,344", "1.3%", "제어 예약", "나중에 쓰려고 비워 둔 자리", "<ctrl1> … <ctrl3360>", C.gray],
  ["2,980", "1.1%", "꺾쇠 토큰", "미사용 예약 + 이미지·영상·오디오 자리", "<unused0>   <start_of_video>", C.gray],
  ["256", "0.10%", "바이트 폴백", "어떤 글자가 와도 쪼개서 반드시 표현한다", "<0x00> … <0xFF>", C.warn],
  ["23", "0.01%", "특수 토큰", "문서·차례·도구·멀티모달 경계", "<bos>   <|turn>   <tool|>   <|image|>", C.ok],
];

export const Base: React.FC<Timing> = ({ marks }) => {
  const [head, k0, k1, k2, k3, k4, used, think] = useMarks(marks, 8);
  const ka = [k0, k1, k2, k3, k4];
  return (
    <Stage>
      <Head a={head} step="1b — 베이스 어휘" title="262,144칸은 전부 글자가 아니다" sub="유전자 칸을 더하기 전, Gemma 4 가 들고 온 어휘의 속" />

      {KINDS.map(([n, pct, name, desc, ex, col], i) => {
        const y = 156 + i * 74;
        return (
          <React.Fragment key={name}>
            <At x={40} y={y} w={168} a={ka[i]} style={{ fontFamily: MONO, fontSize: 25, fontWeight: 800, color: col, textAlign: "right" }}>{n}</At>
            <At x={40} y={y + 30} w={168} a={ka[i]} style={{ fontFamily: MONO, fontSize: 18, color: C.gray, textAlign: "right" }}>{pct}</At>
            <At x={228} y={y - 2} w={620} a={ka[i]} style={{ fontSize: 25, fontWeight: 800, color: col }}>{name}</At>
            <At x={228} y={y + 26} w={620} a={ka[i]} style={{ fontSize: 19, color: C.gray }}>{desc}</At>
            <At x={228} y={y + 50} w={620} a={ka[i]} style={{ fontFamily: MONO, fontSize: 17, color: C.txt }}>{ex}</At>
            <At x={208} y={y + 2} w={4} h={62} a={ka[i]} style={{ background: col, borderRadius: 2 }} />
          </React.Fragment>
        );
      })}

      <At x={40} y={540} w={808} a={used} style={{ fontSize: 23, fontWeight: 800, color: C.ok }}>이 중 CellGemma 가 실제로 쓰는 특수 토큰은 넷뿐이다</At>
      <Code x={40} y={572} w={808} h={92} a={used} size={19} ec={C.ok} fc={C.okT}>
        {`<bos>(2)      <|turn>(105)    … 프롬프트를 감싼다
<turn|>(106)  <eos>(1)        … 여기서 생성을 멈춘다`}
      </Code>

      <Pill x={40} y={674} w={808} h={44} a={think} tone="bad" size={21}>
        <span>{"<|think|>(98) 은 어휘에 있지만 쓰면 안 된다 — 비대화형 모델이다"}</span>
      </Pill>
    </Stage>
  );
};
