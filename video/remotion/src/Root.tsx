// 회차마다 src/<회차>/index.tsx 에 컴포지션 목록을 두고 여기서 모은다(회차끼리 이 파일을 함께 고치지 않게).
import React from "react";
import { AgentFolder } from "./agent";
import { CellgemmaFolder } from "./cellgemma";
import { ContextmodeFolder } from "./contextmode";
import { GdecisionFolder } from "./gdecision";
import { TsirrFolder } from "./tsirr";
import { TrainOwnFolder } from "./trainown";
import { DrainFolder } from "./drain";
import { ParquetFolder } from "./parquet";
import { OpenWFolder } from "./openw";
import { MusinsaFolder } from "./musinsa";
import { OpenrouterFolder } from "./openrouter";
import { TabdiffFolder } from "./tabdiff";
import { TargetingFolder } from "./targeting";
import { TossFolder } from "./toss";

export const RemotionRoot: React.FC = () => (
  <>
    <TossFolder />
    <AgentFolder />
    <TargetingFolder />
    <CellgemmaFolder />
    <OpenrouterFolder />
    <ContextmodeFolder />
    <TabdiffFolder />
    <GdecisionFolder />
    <TsirrFolder />
    <TrainOwnFolder />
    <DrainFolder />
    <ParquetFolder />
    <OpenWFolder />
    <MusinsaFolder />
  </>
);
