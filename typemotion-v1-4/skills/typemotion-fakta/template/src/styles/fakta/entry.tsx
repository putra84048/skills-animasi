import React from "react";
import { Composition, registerRoot, Still } from "remotion";
import { KERIPIK_FRAMES, KeripikAngin } from "./stories/keripik-angin";
import { LIFT_FRAMES, LiftCermin } from "./stories/lift-cermin";
import { LihatSet } from "./stories/lihat-set";
import { LihatTokoh } from "./stories/lihat-tokoh";
import { Sampul } from "./stories/sampul";
import { UJI_FRAMES, UjiJendela } from "./stories/uji-jendela";

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={LiftCermin} durationInFrames={LIFT_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
    <Composition id="Uji" component={UjiJendela} durationInFrames={UJI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Cerita" component={LiftCermin} durationInFrames={LIFT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Keripik" component={KeripikAngin} durationInFrames={KERIPIK_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LihatSet" component={LihatSet} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{ set: "lobi" as const }} />
    <Composition id="LihatTokoh" component={LihatTokoh} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{ nama: ["pilot", "koki", "ilmuwan", "kasir"] }} />
  </>
);

registerRoot(Root);
