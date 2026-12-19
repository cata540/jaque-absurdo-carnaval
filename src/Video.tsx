import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, Audio, Sequence, staticFile} from 'remotion';
import {Intro} from './Intro';
import {Partida} from './Juego';
import {Briefing} from './Briefing';
import {ORDEN} from './datos';
import data from './data.json';

/** 19-dic: antes cada ronda entraba directa al tablero -- 16 min seguidos sin un solo corte a otra
 * cosa. Los primeros BRIEF segundos de cada ronda son la ficha a pantalla completa (Briefing.tsx);
 * el resto de la ronda sigue siendo la partida, con su mismo "dur" de siempre (el audio no cambia). */
const BRIEF = 5.2;

export const Legion: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const d = data as any;
	const introDur: number = d.intro_dur;

	const offsets: Record<number, number> = {};
	let acc = introDur;
	for (const r of ORDEN) {
		offsets[r] = acc;
		acc += d.rondas[r].dur;
	}

	let visual: React.ReactNode;
	if (t < introDur) {
		visual = <Intro t={t} dur={introDur} />;
	} else {
		visual = <AbsoluteFill style={{background: '#000'}} />;
		for (const r of ORDEN) {
			const ronda = d.rondas[r];
			if (t < offsets[r] + ronda.dur) {
				const lt = t - offsets[r];
				visual = lt < BRIEF
					? <Briefing r={r} t={lt} dur={BRIEF} />
					: <Partida r={r} t={lt - BRIEF} dur={ronda.dur - BRIEF} plies={ronda.jugadas} resultado={ronda.resultado} />;
				break;
			}
		}
	}

	return (
		<AbsoluteFill>
			{visual}
			<Audio src={staticFile('audio/ambiente.mp3')} volume={0.13} loop />
			<Sequence from={0} durationInFrames={Math.ceil(introDur * fps)}>
				<Audio src={staticFile('audio/voz_intro.mp3')} />
			</Sequence>
			{ORDEN.map((r) => (
				<Sequence key={r} from={Math.ceil(offsets[r] * fps)} durationInFrames={Math.ceil(d.rondas[r].dur * fps)}>
					<Audio src={staticFile(`audio/voz_r${r}.mp3`)} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
