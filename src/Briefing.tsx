import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Texto, COL, NOMBRE, pop} from './Comun';
import {PERSONAJES, INFO, etiqueta} from './datos';
import {Escenario, Motivo} from './Intro';

const easeOut = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/**
 * 19-dic (v3): el vídeo entero eran 16 min seguidos de SOLO tablero, nunca un corte a otra cosa --
 * el motivo real de la queja ("solo la partida y ya esta"), mas alla del panel. Esta ficha a pantalla
 * completa (sin tablero, reusando el lenguaje visual de la intro: foco de color, motivo por heroe)
 * se planta al empezar cada ronda: 6 escenas de verdad distintas repartidas por el vídeo, no un
 * retoque cosmetico del HUD.
 */
export const Briefing: React.FC<{r: number; t: number; dur: number}> = ({r, t, dur}) => {
	const heroes = PERSONAJES[r];
	const esFinal = heroes.length > 1;
	const h = heroes[0];
	const col = esFinal ? '#ffd34d' : COL[h][0];
	const entra = easeOut(t / 0.6);
	const [cogidos, total] = INFO[r].marcador;
	const op = (desde: number) => Math.max(0, Math.min(1, (t - desde) * 2.2));
	return (
		<AbsoluteFill style={{background: '#06070b'}}>
			<Escenario t={t} col={col} />
			{!esFinal && <Motivo h={h} col={col} />}
			<div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 42%, ${col}30, transparent 65%)`}} />
			{esFinal ? (
				<div style={{position: 'absolute', left: 960, top: 460, display: 'flex', gap: 22, transform: 'translate(-50%,-50%)'}}>
					{heroes.map((hh, i) => {
						const k = pop(t, 0.1 + i * 0.08, 0.3);
						return (
							<Img key={hh} src={staticFile(`images/atraco/${hh}_fal.png`)} style={{width: 260, height: 260, objectFit: 'contain', transform: `scale(${k})`, filter: `drop-shadow(0 0 26px ${COL[hh][0]})`}} />
						);
					})}
				</div>
			) : (
				<Img
					src={staticFile(`images/atraco/${h}_fal.png`)}
					style={{
						position: 'absolute', left: '50%', top: 430, width: 520, height: 520, objectFit: 'contain',
						transform: `translate(calc(-50% + ${(1 - entra) * -500}px), -50%) scale(${0.85 + entra * 0.15})`,
						filter: `drop-shadow(0 0 40px ${col})`,
					}}
				/>
			)}
			<Texto x={960} y={840} s={42} c="#ffd34d" centro st={{opacity: op(0.3), fontFamily: 'Anton, sans-serif', WebkitTextStroke: '4px #000', paintOrder: 'stroke fill'}}>
				{etiqueta(r)}{!esFinal ? `: ${NOMBRE[h]}` : ''}
			</Texto>
			<Texto x={960} y={900} s={24} c="#e8ecf2" centro st={{opacity: op(0.6), whiteSpace: 'normal', width: 1200, lineHeight: 1.3, textAlign: 'center'}}>
				{INFO[r].poder}
			</Texto>
			<div style={{position: 'absolute', left: 960, top: 970, display: 'flex', gap: 10, transform: 'translateX(-50%)', opacity: op(0.9)}}>
				{Array.from({length: total}).map((_, i) => (
					<div key={i} style={{width: 26, height: 26, borderRadius: '50%', background: i < cogidos ? '#ffd34d' : '#2a2e3a', border: '3px solid #000'}} />
				))}
			</div>
		</AbsoluteFill>
	);
};
