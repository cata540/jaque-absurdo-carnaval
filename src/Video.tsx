import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, Audio, Sequence, staticFile} from 'remotion';
import {Intro} from './Intro';
import {Partida} from './Juego';
import {ORDEN} from './datos';
import data from './data.json';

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
				visual = <Partida r={r} t={t - offsets[r]} dur={ronda.dur} plies={ronda.jugadas} resultado={ronda.resultado} />;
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
