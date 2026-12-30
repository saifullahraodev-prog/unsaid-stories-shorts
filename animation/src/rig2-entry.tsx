// Separate entry for the Rig 2 test (keeps src/Root.tsx untouched): node tools/run.mjs render src/rig2-entry.tsx Rig2Test out.mp4
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Rig2Look, Rig2SideBySide } from "../engine/quiet/rig2-test";
import { Rig2Gait } from "../engine/quiet/rig2-gait-test";
registerRoot(() => <>
  <Composition id="Rig2Test" component={Rig2SideBySide} width={1920} height={1080} fps={60} durationInFrames={180} />
  <Composition id="Rig2Slow" component={Rig2SideBySide} width={1920} height={1080} fps={60} durationInFrames={540} defaultProps={{ slow: 3, bones: true }} />
  <Composition id="Rig2Look" component={Rig2Look} width={1200} height={1080} fps={60} durationInFrames={1} />
  <Composition id="Rig2Gait" component={Rig2Gait} width={1920} height={1080} fps={60} durationInFrames={360} />
  <Composition id="Rig2GaitSlow" component={Rig2Gait} width={1920} height={1080} fps={60} durationInFrames={384} defaultProps={{ slow: 3, bones: true, part: 1.1, from: 1.9 }} />
</>);
