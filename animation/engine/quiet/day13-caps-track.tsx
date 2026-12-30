// Day 13 remake: captions only (transparent), film time 7.5 s to 26.475 s. GODDAMMIT!! is already inside montage bar 1.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caps13 } from "./day13-motion";
const S: [string, number, number, string][] = [["speech", 7.5, 16.875, "-45.5%"], ["charge", 16.875, 20.625, "11.4%"], ["hit", 20.625, 25.545, "11.4%"], ["said", 25.545, 26.475, "3%"]];
export const CapsTrack: React.FC = () => { const t = 7.5 + useCurrentFrame() / 60 + 1e-4, s = S.find(([, a, b]) => t >= a && t < b); return s ? <AbsoluteFill style={{ transform: `translateY(${s[3]})` }}><Caps13 id={s[0]} t={t - s[1]} /></AbsoluteFill> : null; };
