// CellGemma 회차 컴포지션. 장면마다 따로 쓸 수 있고(cg-vocab …), 다섯 장면을 이어 붙인 cg-reel 로 한 편을 뽑는다.
// 나레이션이 아직 없으므로 marks(각 요소가 나타나는 시각, 초)는 읽는 속도에 맞춰 직접 적었다. 대본이 생기면 timing.py 값으로 바꾼다.
import React from "react";
import { CalculateMetadataFunction, Composition, Folder, Series } from "remotion";
import { FPS, H, Timing, W } from "../lib/ui";
import { Base } from "./Base";
import { Finetune } from "./Finetune";
import { Genes } from "./Genes";
import { Output } from "./Output";
import { Pretrain } from "./Pretrain";
import { Prompt } from "./Prompt";
import { Vocab } from "./Vocab";

type Scene = { id: string; component: React.FC<Timing>; duration: number; marks: number[] };

const SCENES: Scene[] = [
  { id: "vocab", component: Vocab, duration: 17, marks: [0.3, 1.8, 3.4, 4.8, 6.2, 8.2, 10.0, 11.6, 13.2] },
  { id: "base", component: Base, duration: 18, marks: [0.3, 1.8, 3.8, 5.6, 7.4, 9.0, 11.0, 13.6] },
  { id: "genes", component: Genes, duration: 19, marks: [0.3, 1.8, 4.6, 6.6, 9.0, 11.0, 13.0, 14.4] },
  { id: "pretrain", component: Pretrain, duration: 16, marks: [0.3, 1.8, 3.6, 5.2, 7.0, 8.6, 10.0, 12.4] },
  { id: "finetune", component: Finetune, duration: 16, marks: [0.3, 1.8, 3.4, 5.0, 6.8, 8.6, 10.4, 12.2] },
  { id: "prompt", component: Prompt, duration: 17, marks: [0.3, 1.8, 3.8, 5.8, 7.8, 9.4, 11.2, 13.2] },
  { id: "output", component: Output, duration: 17, marks: [0.3, 1.8, 3.6, 5.2, 7.2, 9.0, 11.2, 13.2] },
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
