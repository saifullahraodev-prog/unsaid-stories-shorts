// Separate entry for the Day 13 wide-shot redraw (Root.tsx untouched). Old = the finished film's hook shot.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Day13Motion } from "../engine/quiet/day13-motion";
import { OldEmpty, Wide2Shot } from "../engine/quiet/day13-wide2";
registerRoot(() => <>
  <Composition id="WideOld" component={Day13Motion} width={1080} height={1920} fps={60} durationInFrames={112} defaultProps={{ i: 0 }} />
  <Composition id="WideNew" component={Wide2Shot} width={1080} height={1920} fps={60} durationInFrames={113} defaultProps={{}} />
  <Composition id="WideNewEmpty" component={Wide2Shot} width={1080} height={1920} fps={60} durationInFrames={112} defaultProps={{ men: false }} />
  <Composition id="WideOldEmpty" component={OldEmpty} width={1080} height={1920} fps={60} durationInFrames={112} />
</>);
