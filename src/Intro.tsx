import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Texto, TituloKinetico, COL, pop} from './Comun';

const HEROES = ['cerebro', 'musculo', 'conductora', 'hacker', 'cerrajero'];

const easeOut = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/** escenario de focos tipo presentacion de jugador (estilo NBA/ESPN): nunca negro vacio, focos y niebla en movimiento continuo, charco de luz en el suelo bajo el heroe */
export const Escenario: React.FC<{t: number; col: string}> = ({t, col}) => {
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

/** silueta/motivo distinto por heroe detras del personaje: hace que cada entrada sea un sitio distinto, no el mismo foco recoloreado */
export const Motivo: React.FC<{h: string; col: string}> = ({h, col}) => {
	if (h === 'conductora') return (
		<div style={{position: 'absolute', left: '50%', bottom: 30, width: 640, height: 230, transform: 'translateX(-50%)', opacity: 0.3}}>
			<div style={{position: 'absolute', left: 60, bottom: 50, width: 520, height: 150, borderRadius: '30px 30px 12px 12px', background: col}} />
			<div style={{position: 'absolute', left: 110, bottom: 14, width: 78, height: 78, borderRadius: '50%', background: '#000'}} />
			<div style={{position: 'absolute', left: 460, bottom: 14, width: 78, height: 78, borderRadius: '50%', background: '#000'}} />
		</div>
	);
	if (h === 'hacker') return (
		<div style={{position: 'absolute', inset: 0, opacity: 0.16}}>
			{Array.from({length: 9}).map((_, i) => <div key={i} style={{position: 'absolute', left: 0, top: 70 + i * 110, width: `${35 + (i * 37) % 55}%`, height: 10, background: col}} />)}
		</div>
	);
	if (h === 'cerrajero') return (
		<div style={{position: 'absolute', left: '50%', top: '48%', width: 520, height: 520, transform: 'translate(-50%,-50%)', opacity: 0.16, borderRadius: '50%', border: `42px solid ${col}`}}>
			<div style={{position: 'absolute', left: '50%', top: '100%', width: 54, height: 170, background: col, transform: 'translateX(-50%)'}} />
		</div>
	);
	if (h === 'musculo') return (
		<div style={{position: 'absolute', inset: 0, opacity: 0.14}}>
			{Array.from({length: 6}).map((_, i) => <div key={i} style={{position: 'absolute', left: i * 340 - 40, top: 0, width: 16, height: 1080, background: col, transform: 'skewX(-8deg)'}} />)}
		</div>
	);
	return <div style={{position: 'absolute', left: '50%', top: '48%', width: 480, height: 480, transform: 'translate(-50%,-50%)', opacity: 0.18, borderRadius: '50%', border: `16px dashed ${col}`}} />;
};

/** una entrada de ~2.2s: el heroe SIEMPRE en movimiento (entra deslizando/cayendo/girando y luego sigue flotando, nunca se para en seco) */
const Entrada: React.FC<{t: number; h: string; estilo: number; modo: 'nombre' | 'poder'}> = ({t, h, estilo, modo}) => {
	const col = COL[h][0];
	const entra = easeOut(t / 0.5);
	const flota = Math.sin(t * 3.4) * 14;
	const giroFlota = Math.sin(t * 2.1) * 4;
	let tx = 0, ty = 0, rot = 0, scl = 1;
	if (estilo === 0) { tx = (1 - entra) * -1400; ty = flota; }
	else if (estilo === 1) { tx = (1 - entra) * 1400; ty = flota; }
	else if (estilo === 2) { ty = (1 - entra) * -900 + flota; scl = 0.8 + entra * 0.2; }
	else { scl = 0.6 + entra * 0.55; rot = (1 - entra) * 25 + giroFlota; ty = flota; }
	return (
		<AbsoluteFill style={{background: '#06070b'}}>
			<Escenario t={t + estilo * 7} col={col} />
			<Motivo h={h} col={col} />
			<div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 45%, ${col}2a, transparent 65%)`}} />
			<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}}>
				<Img src={staticFile(`images/atraco/${h}_fal.png`)} style={{position: 'absolute', left: '50%', top: '46%', width: 680, height: 680, objectFit: 'contain', transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) rotate(${rot}deg) scale(${scl})`, filter: `drop-shadow(0 0 50px ${col})`}} />
			</div>
		</AbsoluteFill>
	);
};

/** roster corto: los 5 de la banda a la vez, una sola vez, como corte de "presentamos al equipo". Sin texto, solo imagen. */
const Roster: React.FC<{t: number}> = ({t}) => (
	<AbsoluteFill style={{background: '#06070b'}}>
		<Escenario t={t} col="#5ab0ff" />
		<div style={{position: 'absolute', left: 960, top: 540, display: 'flex', gap: 26, transform: 'translate(-50%,-50%)'}}>
			{HEROES.map((h, i) => {
				const a = 0.15 + i * 0.12;
				const k = pop(t, a, 0.3);
				return <Img key={h} src={staticFile(`images/atraco/${h}_fal.png`)} style={{width: 300, height: 300, objectFit: 'contain', opacity: t < a ? 0 : 1, transform: `scale(${k})`, filter: `drop-shadow(0 0 28px ${COL[h][0]})`}} />;
			})}
		</div>
	</AbsoluteFill>
);

/** cadena de beats de ~2.2s: ronda de nombres, roster, ronda de poderes, y vuelve a repetir solo si sobra mucho tiempo (nunca el mismo beat clavado muchas veces seguidas) */
const BEATS: Array<{tipo: 'entra' | 'roster'; h?: string; modo?: 'nombre' | 'poder'}> = [
	{tipo: 'entra', h: 'cerebro', modo: 'nombre'}, {tipo: 'entra', h: 'musculo', modo: 'nombre'},
	{tipo: 'entra', h: 'conductora', modo: 'nombre'}, {tipo: 'entra', h: 'hacker', modo: 'nombre'},
	{tipo: 'entra', h: 'cerrajero', modo: 'nombre'}, {tipo: 'roster'},
	{tipo: 'entra', h: 'cerebro', modo: 'poder'}, {tipo: 'entra', h: 'musculo', modo: 'poder'},
	{tipo: 'entra', h: 'conductora', modo: 'poder'}, {tipo: 'entra', h: 'hacker', modo: 'poder'},
	{tipo: 'entra', h: 'cerrajero', modo: 'poder'},
];
const Entradas: React.FC<{t: number; dur: number}> = ({t, dur}) => {
	const SLOT = 2.2;
	const n = Math.max(1, Math.round(dur / SLOT));
	const seg = dur / n;
	const i = Math.min(n - 1, Math.floor(t / seg));
	const b = BEATS[i % BEATS.length];
	const tLocal = t - i * seg;
	if (b.tipo === 'roster') return <Roster t={tLocal} />;
	return <Entrada t={tLocal} h={b.h!} estilo={i % 4} modo={b.modo!} />;
};

/** cold open SIN letras: una rueda de caja fuerte girando en la oscuridad, focos de vigilancia barriendo, chispas de un soplete fuera de plano. Nunca texto, nunca una imagen parada. */
const ColdOpen: React.FC<{t: number; dur: number}> = ({t}) => {
	const giro = t * 70 + Math.sin(t * 6) * 8;
	const barrido = (Math.sin(t * 0.8) * 0.5 + 0.5) * 1920;
	return (
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #141414, #020202 75%)'}}>
			<div style={{position: 'absolute', left: barrido - 260, top: 0, width: 260, height: 1080, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.07), transparent)', transform: 'skewX(-18deg)'}} />
			<div style={{position: 'absolute', left: '50%', top: '50%', width: 520, height: 520, transform: `translate(-50%,-50%) scale(${pop(t, 0.15)}) rotate(${giro}deg)`}}>
				<div style={{position: 'absolute', inset: 0, borderRadius: '50%', border: '26px solid #2a2a2a', boxShadow: '0 0 90px rgba(255,180,60,.25), inset 0 0 40px #000'}} />
				{Array.from({length: 8}).map((_, i) => <div key={i} style={{position: 'absolute', left: '50%', top: '50%', width: 16, height: 70, background: '#3a3a3a', transform: `translate(-50%,-260px) rotate(${i * 45}deg)`, transformOrigin: '50% 260px'}} />)}
			</div>
			{Array.from({length: 14}).map((_, i) => { const a = (t * 220 + i * 61) % 360; const r = 40 + (i * 23) % 60; return <div key={i} style={{position: 'absolute', left: 960 + Math.cos(a * Math.PI / 180) * r * 4, top: 540 + Math.sin(a * Math.PI / 180) * r * 2, width: 4, height: 4, borderRadius: '50%', background: '#ffb43c', opacity: 0.5 + 0.5 * Math.sin(t * 9 + i)}} />; })}
		</AbsoluteFill>
	);
};

/** suspense final: el dial 0/5 antes del titulo, con giro continuo */
const Suspense: React.FC<{t: number}> = ({t}) => (
	<AbsoluteFill style={{background: '#06070b', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
		<Escenario t={t} col="#5ab0ff" />
		<div style={{position: 'relative', width: 420, height: 420, borderRadius: '50%', border: '16px solid #1c2740', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(t, 0.1)}) rotate(${t * 40}deg)`, boxShadow: '0 0 60px rgba(90,150,255,.4)'}}>
			<div style={{transform: `rotate(${-t * 40}deg)`}}>
				<Texto x={0} y={0} s={80} c="#fff" centro>0/5</Texto>
			</div>
		</div>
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
