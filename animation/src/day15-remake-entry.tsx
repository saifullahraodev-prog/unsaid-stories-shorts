// Day 15 remake (owner 2026-12-30): separate entry, Root.tsx untouched. Order of the film: HOME, P1-P3, the approved fight (TA-TE), R..J, AFTER.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Board15 } from "../engine/quiet/day15r-board";
import { FR15 } from "../engine/quiet/day15r-fight-scene";
import { STREET2 } from "../engine/quiet/day15r-street2";
import { AFTER, HOME } from "../engine/quiet/day15r-home";
import { END4 } from "../engine/quiet/day15r-end4";
import { HOOK4 } from "../engine/quiet/day15r-hook4";
import { HOOK3 } from "../engine/quiet/day15r-hook3";
import { FAMILY } from "../engine/quiet/day15r-family";
const V = { fps: 60, width: 1080, height: 1920 };
const Root: React.FC = () => <><Composition id="Gear" component={Board15} defaultProps={{ i: 0 }} durationInFrames={2} fps={60} width={2700} height={1500} />
  {FR15.map(({ n, C, a, b }) => <Composition key={n} id={`T${n}`} component={C} defaultProps={{ t0: a / 60 }} durationInFrames={b - a} {...V} />)}
  {[...END4, ...HOOK4, ...HOOK3, ...FAMILY, ...HOME, ...STREET2, ...AFTER].map(([n, C, d]) => <Composition key={n} id={`S${n}`} component={C} durationInFrames={Math.round(d * 60)} {...V} />)}</>;
registerRoot(Root);
