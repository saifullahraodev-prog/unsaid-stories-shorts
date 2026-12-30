import React from "react";
import { AbsoluteFill } from "remotion";
import { W, H } from "./kit";
import { DuDefs } from "./day13-duel-scene";
import { AK, Barrier, DadR, Defs15, FoeR, FriendR, gunAt, Knife, Lit, M4, Street, Tank04, Tube, Wreck } from "./day15r-kit";
import { Q_AIM, Q_RPG, rig15 } from "./day15hl-cast";
export const Board15: React.FC<{ i: number }> = ({ i }) => i === 0 ? <AbsoluteFill style={{ background: "#b9a79c" }}><svg viewBox="0 0 2700 1500" width="100%" height="100%"><Defs15 /><DuDefs />
  <g transform="translate(200 620)"><DadR rig={rig15({ ...Q_AIM })} face="grit" item={gunAt(-4, <M4 />)} /></g><g transform="translate(700 620)"><FriendR rig={rig15({ ...Q_AIM })} item={gunAt(-4, <M4 />)} /></g><g transform="translate(1240 620)"><FriendR rig={rig15({ ...Q_RPG, hB: [116, 0], hF: [40, 6] })} item={<Tube />} /></g><g transform="translate(1720 620)"><FoeR rig={rig15({ ...Q_AIM })} item={gunAt(-4, <AK />)} /></g><g transform="translate(2200 620)"><FoeR rig={rig15({ hF: [90, -40], hB: [40, 60] })} item={gunAt(-30, <Knife />)} /></g>
  <g transform="translate(700 1420) scale(0.62)"><Tank04 f={10} /></g><g transform="translate(1900 1420) scale(0.62)"><Wreck f={10} fire /></g><g transform="translate(2380 1420) scale(0.62)"><Barrier x={0} w={440} seed={3} chips={[[200, 26]]} /></g></svg></AbsoluteFill>
  : <AbsoluteFill><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%"><DuDefs /><Street id="b" cam={{ s: 1.12, cx: 40 }} f={20} sets={i - 1} fg={i as 1 | 2} back={<g transform="translate(560 -168) scale(0.5)"><Tank04 f={20} burn={i - 1} aim={4} /></g>} cast={<g><Lit id="bf" s={1.12}><g transform="translate(-250 0)"><FriendR rig={rig15({ ...Q_AIM })} item={gunAt(-4, <M4 />)} /></g></Lit><g transform="translate(0 10)"><Barrier x={-150} w={420} seed={3} chips={[[60, 24]]} /></g></g>} /></svg></AbsoluteFill>;
