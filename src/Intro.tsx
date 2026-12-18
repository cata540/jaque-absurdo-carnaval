import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Chapa, Texto, TituloKinetico, COL, NOMBRE, PODER_NOMBRE, ramp, pop} from './Comun';

const HEROES = ['cerebro', 'musculo', 'conductora', 'hacker', 'cerrajero'];

const easeOut = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/** escenario de focos tipo presentacion de jugador (estilo NBA/ESPN): nunca negro vacio, focos y niebla en movimiento continuo, charco de luz en el suelo bajo el heroe */
const Escenario: React.FC<{t: number; col: string}> = ({t, col}) => {
	const focos = [0, 1, 2, 3].map((i) => ({
		ang: -35 + i * 24 + Math.sin(t * 0.4 + i) * 6,
		op: 0.16 + 0.07 * (0.5 + 0.5 * Math.sin(t * 0.9 + i * 2)),
	}));
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 100%, #10182c, #020409 75%)'}} />
			{focos.map((f, i) => (
				<div key={i} style={{position: 'absolute', left: '50%', top: -200, width: 420, height: 1400, background: `linear-gradient(180deg, ${col}00, ${col}${Math.round(f.op * 255).toString(16).padStart(2, '0')} 40%, ${col}00 100%)`, transform: `translateX(-50%) rotate(${f.ang}deg)`, transformOrigin: 'top center'}} />
			))}
			<div style={{position: 'absolute', left: '50%', bottom: 60, width: 900, height: 160, borderRadius: '50%', background: `radial-gradient(ellipse, ${col}55, transparent 70%)`, transform: `translateX(-50%) scale(${1 + Math.sin(t * 2.4) * 0.06})`}} />
			{Array.from({length: 22}).map((_, i) => {
				const bx = (i * 173) % 1920, by = 1080 - ((i * 97 + t * 34) % 1080);
				return <div key={i} style={{position: 'absolute', left: bx, top: by, width: 6, height: 6, borderRadius: '50%', background: col, opacity: 0.25}} />;
			})}
			<div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', height: 70, background: 'linear-gradient(0deg, #020409, transparent)'}} />
		</div>
	);
};

/** una entrada de 2s: el heroe SIEMPRE en movimiento (entra deslizando/cayendo/girando y luego sigue flotando, nunca se para en seco) */
const Entrada: React.FC<{t: number; h: string; estilo: number}> = ({t, h, estilo}) => {
	const col = COL[h][0];
	const entra = easeOut(t / 0.55); // 0->1 en los primeros 0.55s
	const flota = Math.sin(t * 3.4) * 14; // bamboleo continuo todo el plano, nunca queda quieto
	const giroFlota = Math.sin(t * 2.1) * 4;
	let tx = 0, ty = 0, rot = 0, scl = 1;
	if (estilo === 0) { tx = (1 - entra) * -1400; ty = flota; }
	else if (estilo === 1) { tx = (1 - entra) * 1400; ty = flota; }
	else if (estilo === 2) { ty = (1 - entra) * -900 + flota; scl = 0.8 + entra * 0.2; }
	else { scl = 0.6 + entra * 0.55; rot = (1 - entra) * 25 + giroFlota; ty = flota; }
	return (
		<AbsoluteFill style={{background: '#06070b'}}>
			<Escenario t={t + estilo * 7} col={col} />
			<div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 45%, ${col}2a, transparent 65%)`}} />
			<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}}>
				<Img src={staticFile(`images/atraco/${h}_fal.png`)} style={{position: 'absolute', left: '50%', top: '46%', width: 680, height: 680, objectFit: 'contain', transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) rotate(${rot}deg) scale(${scl})`, filter: `drop-shadow(0 0 50px ${col})`}} />
			</div>
			<Texto x={960} y={920} s={58} c="#fff" centro st={{opacity: ramp(t, 0.45, 0.7, 0, 1), transform: `translate(-50%, calc(-50% + ${(1 - ramp(t, 0.45, 0.7, 0, 1)) * 30}px))`}}>{NOMBRE[h]}</Texto>
			<Texto x={960} y={1005} s={28} c={col} centro st={{opacity: ramp(t, 0.6, 0.85, 0, 1)}}>{PODER_NOMBRE[h]}</Texto>
		</AbsoluteFill>
	);
};

/** cadena de entradas de ~2s en bucle por los 5 heroes, pantalla nueva constantemente, nunca una quieta */
const Entradas: React.FC<{t: number; dur: number}> = ({t, dur}) => {
	const SLOT = 2.0;
	const n = Math.max(1, Math.round(dur / SLOT));
	const seg = dur / n;
	const i = Math.min(n - 1, Math.floor(t / seg));
	const h = HEROES[i % HEROES.length];
	const estilo = i % 4;
	return <Entrada t={t - i * seg} h={h} estilo={estilo} />;
};

/** cold open: billboard breve, con parpadeo de luces (nunca una imagen parada) */
const ColdOpen: React.FC<{t: number; dur: number}> = ({t}) => (
	<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 20%, #142036, #04060c 75%)'}}>
		{Array.from({length: 40}).map((_, i) => <div key={i} style={{position: 'absolute', left: (i * 97) % 1920, top: (i * 53) % 1080, width: 3, height: 3, borderRadius: '50%', background: '#fff', opacity: 0.1 + 0.15 * (0.5 + 0.5 * Math.sin(t * 2 + i))}} />)}
		<div style={{position: 'absolute', left: 560, top: 340, width: 800, height: 340, background: '#0c1422', border: '14px solid #1c2740', borderRadius: 10, boxShadow: '0 0 90px rgba(80,140,255,.5)', transform: `scale(${pop(t, 0.2)}) translateY(${Math.sin(t * 2.6) * 6}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			<div style={{fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: 72, color: '#fff', textAlign: 'center', textShadow: '0 0 30px #5ab0ff'}}>SE BUSCA<br />UNA BANDA</div>
		</div>
	</AbsoluteFill>
);

/** suspense final: el dial 0/5 antes del titulo, con giro continuo */
const Suspense: React.FC<{t: number}> = ({t}) => (
	<AbsoluteFill style={{background: '#06070b', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
		<Escenario t={t} col="#5ab0ff" />
		<div style={{position: 'relative', width: 420, height: 420, borderRadius: '50%', border: '16px solid #1c2740', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(t, 0.1)}) rotate(${t * 40}deg)`, boxShadow: '0 0 60px rgba(90,150,255,.4)'}}>
			<div style={{transform: `rotate(${-t * 40}deg)`}}>
				<Texto x={0} y={-30} s={64} c="#fff" centro>0/5</Texto>
				<Texto x={0} y={40} s={24} c="#8fb8ff" centro>EN POSICIÓN</Texto>
			</div>
		</div>
		<Chapa x={1280} y={420} w={420} h={160} col="#7a0e0e" r={14} st={{transform: `scale(${pop(t, 1.0)}) translateY(${Math.sin(t * 3) * 6}px)`}}>
			<Texto x={210} y={80} s={28} c="#fff" centro>⚠ ALARMA SILENCIOSA</Texto>
		</Chapa>
	</AbsoluteFill>
);

const TituloFinal: React.FC<{t: number}> = ({t}) => (
	<AbsoluteFill style={{background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
		<TituloKinetico t={t} at={0.2} palabras={['AJEDREZ,', 'PERO', 'MIS', 'PIEZAS', 'SON', 'UNA', 'BANDA', 'DE', 'ATRACADORES']} x={960} y={500} s={70} c="#ffd34d" />
	</AbsoluteFill>
);

export const Intro: React.FC<{t: number; dur?: number}> = ({t, dur = 13.4}) => {
	const COLD = 3.0, SUSP = 3.0, TIT = 2.6;
	const a1 = COLD, a2 = Math.max(a1 + 2, dur - SUSP - TIT), a3 = a2 + SUSP;
	if (t < a1) return <ColdOpen t={t} dur={a1} />;
	if (t < a2) return <Entradas t={t - a1} dur={a2 - a1} />;
	if (t < a3) return <Suspense t={t - a2} />;
	return <TituloFinal t={t - a3} />;
};
