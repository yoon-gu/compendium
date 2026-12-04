// CellGemma 회차 공용 소품. lib/ui 위에 이 회차에서만 쓰는 것만 둔다.
import React from "react";
import { C, useAt } from "../lib/ui";

export const MONO = "Menlo, monospace";

/** marks 앞 n 개의 등장 값(0-1). long 에 든 번호는 1.2초에 걸쳐 나타난다. */
export const useMarks = (marks: number[], n: number, long: number[] = []) =>
  Array.from({ length: n }, (_, i) => useAt(marks, i, long.includes(i) ? 1.2 : 0.6));

/** 절대 위치 div. */
export const At: React.FC<{ x: number; y: number; w?: number; h?: number; a?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, a = 1, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: a, ...style }}>{children}</div>
);

/** 알약 모양 라벨. */
export const Pill: React.FC<{ x: number; y: number; w: number; h?: number; a?: number; tone?: "ink" | "ok" | "warn" | "bad" | "gray"; size?: number; children: React.ReactNode }> = ({ x, y, w, h = 56, a = 1, tone = "ink", size = 24, children }) => {
  const ec = { ink: C.ink, ok: C.ok, warn: C.warn, bad: C.bad, gray: C.line }[tone];
  const fc = { ink: C.inkT, ok: C.okT, warn: C.warnT, bad: C.badT, gray: "#FFFFFF" }[tone];
  const tc = { ink: C.ink, ok: C.ok, warn: C.txt, bad: C.bad, gray: C.gray }[tone];
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: h / 2, boxSizing: "border-box", border: `3px solid ${ec}`, background: fc, color: tc, opacity: a, translate: `0px ${(1 - a) * 14}px`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size, fontWeight: 800, textAlign: "center", lineHeight: 1.2 }}>
      {children}
    </div>
  );
};

/** 평균 이동 기호. 나눔고딕에 결합 매크론 글리프가 없어서 윗줄은 CSS 로 긋는다. */
export const Dbar: React.FC = () => <span style={{ textDecoration: "overline" }}>Δ</span>;

/** 장면 제목 + 부제. 모든 장면이 같은 자리에 둔다. */
export const Head: React.FC<{ a?: number; step: string; title: string; sub: string }> = ({ a = 1, step, title, sub }) => (
  <>
    <At x={40} y={20} a={a} style={{ fontSize: 24, fontWeight: 800, color: C.gray, letterSpacing: 2 }}>{step}</At>
    <At x={40} y={52} a={a} style={{ fontSize: 44, fontWeight: 800, color: C.ink }}>{title}</At>
    <At x={40} y={108} a={a} style={{ fontSize: 26, color: C.gray }}>{sub}</At>
  </>
);

/** 왼쪽 정렬 고정폭 글 덩이. 코드·프롬프트·토큰 목록용. */
export const Code: React.FC<{ x: number; y: number; w: number; h?: number; a?: number; size?: number; ec?: string; fc?: string; children: React.ReactNode }> = ({ x, y, w, h, a = 1, size = 22, ec = C.line, fc = "#FFFFFF", children }) => (
  <At x={x} y={y} w={w} h={h} a={a} style={{ boxSizing: "border-box", border: `3px solid ${ec}`, background: fc, borderRadius: 14, padding: "14px 18px", fontFamily: MONO, fontSize: size, lineHeight: 1.6, whiteSpace: "pre", color: C.txt, translate: `0px ${(1 - a) * 14}px` }}>
    {children}
  </At>
);
