// CellGemma 회차 공용 소품 — '트랙' 방향.
// 규격 근거: 이 캔버스(888px)는 세로 슬라이드(1080x1920) 본문 폭에 1:1 로 박힌다.
// 그래서 글자 크기를 build.py 슬라이드와 같은 자로 재야 한다 — 본문 42px, 최소(출처) 30px.
// 이 파일의 기본값은 전부 그 자를 따른다. 상자·둥근 모서리·그림자는 쓰지 않고, 전체 폭 띠와 가는 괘선으로만 위계를 만든다.
// 장면은 제목을 달지 않는다. 슬라이드가 이미 명조 84px 제목을 이고 있어서 두 번 나온다.
import { loadFont } from "@remotion/fonts";
import React from "react";
import { staticFile } from "remotion";
import { C, useAt } from "../lib/ui";

for (const [fam, file, w] of [
  ["NanumMyeongjo", "NanumMyeongjo-Regular", "400"],
  ["NanumMyeongjo", "NanumMyeongjo-ExtraBold", "800"],
] as const) loadFont({ family: fam, url: staticFile(`fonts/${file}.ttf`), weight: w });

export const MONO = "Menlo, monospace";
export const MJ = "NanumMyeongjo, serif";

/** 크기가 큰 쪽이 진한 띠. 여섯 단계를 넘기면 색이 비슷해져 못 가린다. */
export const RAMP = ["#1C4A3C", "#2A6250", "#387A64", "#5A9A84", "#8ABAA8", "#B7D3C8"];
export const TRACK = "#DCDED8";

/** marks 앞 n 개의 등장 값(0-1). long 에 든 번호는 1.2초에 걸쳐 나타난다. */
export const useMarks = (marks: number[], n: number, long: number[] = []) =>
  Array.from({ length: n }, (_, i) => useAt(marks, i, long.includes(i) ? 1.2 : 0.6));

/** 절대 위치 div. */
export const At: React.FC<{ x: number; y: number; w?: number; h?: number; a?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, a = 1, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: a, ...style }}>{children}</div>
);

/** 평균 이동 기호. 나눔고딕에 결합 매크론 글리프가 없어서 윗줄은 CSS 로 긋는다. */
export const Dbar: React.FC = () => <span style={{ textDecoration: "overline" }}>Δ</span>;

/** 명조 숫자. 그 화면에서 숫자가 주인공일 때만 쓴다. */
export const Num: React.FC<{ size?: number; color?: string; children: React.ReactNode }> = ({ size = 84, color = C.txt, children }) => (
  <span style={{ fontFamily: MJ, fontWeight: 800, fontSize: size, color, letterSpacing: "-0.01em" }}>{children}</span>
);

/**
 * 트랙 레인 — 크기 비교용 행. 막대가 곧 행이라 눈금이 따로 필요 없다.
 * frac 이 0.72 를 넘으면 숫자를 띠 안쪽에 넣는다(바깥에 두면 막대 끝과 겹친다).
 */
export const Lane: React.FC<{ y: number; a?: number; tag: string; label: string; n: string; frac: number; i: number; h?: number; w?: number }> = ({ y, a = 1, tag, label, n, frac, i, h = 76, w = 888 }) => {
  const fill = RAMP[Math.min(i, RAMP.length - 1)];
  const inside = frac > 0.72;
  const light = i < 3;
  return (
    <>
      <At x={0} y={y} w={w} h={h} a={a} style={{ background: TRACK }} />
      <At x={0} y={y} w={w * frac} h={h} a={a} style={{ background: fill }} />
      <At x={24} y={y + (h - 42) / 2} a={a} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, lineHeight: "42px", color: light ? "#FFFFFF" : C.txt }}>{tag}</At>
      <At x={196} y={y + (h - 42) / 2} a={a} style={{ fontSize: 36, lineHeight: "42px", color: light ? "#FFFFFF" : C.txt }}>{label}</At>
      <At x={0} y={y + (h - 48) / 2} w={inside ? w * frac - 24 : w - 24} a={a} style={{ textAlign: "right", fontFamily: MJ, fontWeight: 800, fontSize: 44, lineHeight: "48px", color: inside ? "#FFFFFF" : C.txt }}>{n}</At>
    </>
  );
};

/** 괘선 행 — 크기 비교가 아닌 목록. 왼쪽 값, 가운데 이름, 오른쪽 설명. */
export const Row: React.FC<{ y: number; a?: number; v: string; name: string; note?: string; mono?: boolean; color?: string; h?: number; vw?: number; nw?: number }> = ({ y, a = 1, v, name, note, mono, color = C.txt, h = 72, vw = 196, nw = 300 }) => (
  <>
    <At x={0} y={y} w={888} h={2} a={a} style={{ background: "#CFD2CB" }} />
    {/* 숫자는 자릿수를 맞춰야 비교가 되니 오른쪽 정렬, 토큰 이름은 왼쪽 정렬이 맞다. */}
    <At x={0} y={y + (h - 46) / 2 + 2} w={vw - 28} a={a} style={{ textAlign: mono ? "left" : "right", fontFamily: mono ? MONO : MJ, fontWeight: mono ? 700 : 800, fontSize: mono ? 34 : 44, lineHeight: "46px", color }}>{v}</At>
    <At x={vw} y={y + (h - 44) / 2 + 2} w={nw} a={a} style={{ fontSize: 36, lineHeight: "44px", fontWeight: 800, color }}>{name}</At>
    {note && <At x={vw + nw} y={y + (h - 40) / 2 + 3} w={888 - vw - nw} a={a} style={{ fontSize: 32, lineHeight: "40px", color: C.gray }}>{note}</At>}
  </>
);

/** 고정폭 글 덩이. 상자 대신 왼쪽 굵은 괘선 하나로 묶는다. */
export const Code: React.FC<{ x?: number; y: number; w?: number; a?: number; size?: number; rule?: string; children: React.ReactNode }> = ({ x = 0, y, w = 888, a = 1, size = 28, rule = C.ink, children }) => (
  <At x={x} y={y} w={w} a={a} style={{ boxSizing: "border-box", borderLeft: `8px solid ${rule}`, background: "#EAEBE6", padding: "18px 24px", fontFamily: MONO, fontSize: size, lineHeight: 1.65, whiteSpace: "pre-wrap", wordBreak: "keep-all", color: C.txt }}>
    {children}
  </At>
);

/** 한 줄 강조. 알약 대신 왼쪽 괘선 + 평면 바탕. */
export const Say: React.FC<{ y: number; a?: number; tone?: "ink" | "warn" | "bad"; size?: number; x?: number; w?: number; children: React.ReactNode }> = ({ y, a = 1, tone = "ink", size = 36, x = 0, w = 888, children }) => {
  const col = { ink: C.ink, warn: C.warn, bad: C.bad }[tone];
  const bg = { ink: C.inkT, warn: C.warnT, bad: C.badT }[tone];
  return (
    <At x={x} y={y} w={w} a={a} style={{ boxSizing: "border-box", borderLeft: `8px solid ${col}`, background: bg, padding: "20px 24px", fontSize: size, fontWeight: 800, lineHeight: 1.35, color: tone === "warn" ? C.txt : col }}>
      {children}
    </At>
  );
};
