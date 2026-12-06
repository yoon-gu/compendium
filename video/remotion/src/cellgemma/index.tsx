// CellGemma 회차 컴포지션. 장면마다 따로 쓸 수 있고(cg-vocab-sum …), 전부 이어 붙인 cg-reel 로 한 편을 뽑는다.
// 장면이 제목을 달지 않는 이유는 parts.tsx 머리말 참조 — 슬라이드가 명조 84px 제목을 이미 이고 있다.
// 나레이션이 아직 없으므로 marks(각 요소가 나타나는 시각, 초)는 읽는 속도에 맞춰 직접 적었다. 대본이 생기면 timing.py 값으로 바꾼다.
import React from "react";
import { CalculateMetadataFunction, Composition, Folder, Series } from "remotion";
import { FPS, H, Timing, W } from "../lib/ui";
import { BaseKinds, BaseSpecial } from "./Base";
import { FinetuneDelta, FinetuneTarget } from "./Finetune";
import { GenesFamily, GenesShape } from "./Genes";
import { OutputDecoder, OutputText } from "./Output";
import { Pretrain } from "./Pretrain";
import { PromptCost, PromptParts } from "./Prompt";
import { Breadth, Mapping, Pairing, Scores, Screen } from "./Story";
import { VocabSum, VocabWhy } from "./Vocab";

type Scene = { id: string; component: React.FC<Timing>; duration: number; marks: number[] };

const SCENES: Scene[] = [
  { id: "vocab-sum", component: VocabSum, duration: 13, marks: [0.3, 2.0, 3.8, 5.6, 8.4] },
  { id: "vocab-why", component: VocabWhy, duration: 14, marks: [0.3, 1.8, 4.0, 6.4, 9.4] },
  { id: "base-kinds", component: BaseKinds, duration: 15, marks: [0.3, 2.2, 4.0, 5.8, 7.6, 10.4] },
  { id: "base-special", component: BaseSpecial, duration: 14, marks: [0.3, 1.8, 4.2, 5.8, 7.4, 9.8] },
  { id: "genes-family", component: GenesFamily, duration: 15, marks: [0.3, 1.8, 3.2, 4.6, 6.0, 7.4, 10.0] },
  { id: "genes-shape", component: GenesShape, duration: 15, marks: [0.3, 1.8, 3.2, 4.6, 6.6, 10.0] },
  { id: "pretrain", component: Pretrain, duration: 14, marks: [0.3, 2.4, 5.0, 7.0, 10.2] },
  { id: "finetune-target", component: FinetuneTarget, duration: 16, marks: [0.3, 1.6, 2.8, 4.0, 5.6, 8.0, 11.2] },
  { id: "finetune-delta", component: FinetuneDelta, duration: 15, marks: [0.3, 2.0, 4.6, 7.0, 10.2] },
  { id: "prompt-parts", component: PromptParts, duration: 15, marks: [0.3, 2.6, 5.6, 8.4, 11.2] },
  { id: "prompt-cost", component: PromptCost, duration: 14, marks: [0.3, 1.8, 4.2, 6.4, 9.4] },
  { id: "output-text", component: OutputText, duration: 14, marks: [0.3, 1.8, 4.0, 6.2, 9.6] },
  { id: "output-decoder", component: OutputDecoder, duration: 16, marks: [0.3, 1.8, 3.8, 5.8, 8.2, 11.4] },
  { id: "scores", component: Scores, duration: 16, marks: [0.3, 2.0, 4.0, 5.8, 7.6, 10.4] },
  { id: "pairing", component: Pairing, duration: 16, marks: [0.3, 2.2, 5.0, 7.4, 10.4] },
  { id: "breadth", component: Breadth, duration: 16, marks: [0.3, 2.0, 4.4, 6.8, 9.4, 12.0] },
  { id: "screen", component: Screen, duration: 17, marks: [0.3, 2.2, 5.6, 8.6, 11.4] },
  { id: "mapping", component: Mapping, duration: 17, marks: [0.3, 1.8, 3.4, 5.2, 7.0, 8.8, 11.6] },
];

const frames = (seconds: number) => Math.ceil(seconds * FPS);
const byDuration: CalculateMetadataFunction<Timing> = ({ props }) => ({ durationInFrames: frames(props.duration) });

const Reel: React.FC = () => (
  <Series>
    {SCENES.map(({ id, component: Scene_, duration, marks }) => (
      <Series.Sequence key={id} durationInFrames={frames(duration)}>
        <Scene_ duration={duration} marks={marks} />
      </Series.Sequence>
    ))}
  </Series>
);

export const CellgemmaFolder: React.FC = () => (
  <Folder name="cellgemma-perturbation-response">
    {SCENES.map(({ id, component, duration, marks }) => (
      <Composition key={id} id={`cg-${id}`} component={component} fps={FPS} width={W} height={H}
        durationInFrames={frames(duration)} defaultProps={{ duration, marks }} calculateMetadata={byDuration} />
    ))}
    <Composition id="cg-reel" component={Reel} fps={FPS} width={W} height={H}
      durationInFrames={frames(SCENES.reduce((s, x) => s + x.duration, 0))} />
  </Folder>
);
