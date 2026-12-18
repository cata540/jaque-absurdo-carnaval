import React from 'react';
import {interpolate, Easing} from 'remotion';

export const TINTA = '#0b0e14';
export const COL: Record<string, [string, string]> = {
	cerebro: ['#8b4de0', '#efe2ff'],
	musculo: ['#e26a1f', '#ffe7d6'],
	conductora: ['#e23b3b', '#ffe1e1'],
	hacker: ['#1fbfae', '#dafff9'],
	cerrajero: ['#d9a62a', '#fff6de'],
};
export const NOMBRE: Record<string, string> = {cerebro: 'LA CEREBRO', musculo: 'EL MÚSCULO', conductora: 'LA CONDUCTORA', hacker: 'EL HACKER', cerrajero: 'EL CERRAJERO'};
export const PODER_NOMBRE: Record<string, string> = {cerebro: 'CARGA', musculo: 'IMPACTO', conductora: 'EMBESTIDA', hacker: 'HACKEO', cerrajero: 'TRAMPA'};
export const SUCESO: Record<string, string> = {fuego: 'cerebro', rayo: 'musculo', furia: 'conductora', disparo: 'hacker', escudo: 'cerrajero', bloqueo: 'cerrajero', llamado: 'TODOS'};

export const suave = (t: number) => interpolate(t, [0, 1], [0, 1], {easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const pop = (t: number, at: number, dur = 0.35) => {
	const k = Math.min(1, Math.max(0, (t - at) / dur));
	if (k <= 0) return 0;
	return 1 + Math.sin(k * Math.PI) * 0.22 * (1 - k);
};
export const ramp = (t: number, a: number, b: number, v0: number, v1: number, ease: (n: number) => number = suave) => {
	if (t <= a) return v0;
	if (t >= b) return v1;
	return v0 + (v1 - v0) * ease((t - a) / (b - a));
};

/** corte de camara real: salta entre varias posiciones de encuadre distintas (no panoramica lenta) cada pocos segundos, como un montaje de verdad */
const ENCUADRES = [
	{x: 0, y: 0, s: 1.0},
	{x: -260, y: -160, s: 1.85},
	{x: 180, y: 120, s: 1.45},
	{x: -120, y: 90, s: 2.1},
	{x: 90, y: -140, s: 1.6},
	{x: 0, y: 0, s: 1.25},
];
/** corte de camara real: cada ~2.5-3s salta a un encuadre MUY distinto (zoom/posicion), como cambios de plano reales, nunca una panoramica suave sobre lo mismo */
export const corte = (t: number, dur: number, nCortes?: number) => {
	const n = nCortes ?? Math.max(3, Math.round(dur / 2.8));
	const segDur = dur / n;
	const i = Math.min(n - 1, Math.floor(t / segDur));
	const e = ENCUADRES[i % ENCUADRES.length];
	return `translate(${e.x}px, ${e.y}px) scale(${e.s})`;
};

/** titulo grande estilo comic kinetico: cada palabra entra por separado, con golpe de escala, nunca todo el texto a la vez */
export const TituloKinetico: React.FC<{t: number; at: number; palabras: string[]; x: number; y: number; s?: number; c?: string; ancho?: number}> = ({t, at, palabras, x, y, s = 90, c = '#fff', ancho = 1700}) => (
	<div style={{position: 'absolute', left: x, top: y, width: ancho, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center', rowGap: 10, columnGap: 28, transform: 'translate(-50%,-50%)'}}>
		{palabras.map((w, i) => {
			const a = at + i * 0.14;
			const k = Math.min(1, Math.max(0, (t - a) / 0.22));
			if (t < a) return null;
			return (
				<span key={i} style={{
					fontFamily: 'Arial Black, Arial, sans-serif', fontWeight: 900, fontSize: s, color: c, letterSpacing: 1,
					WebkitTextStroke: '3px #000', paintOrder: 'stroke fill',
					display: 'inline-block', transform: `scale(${0.4 + k * 0.6 + (1 - k) * 1.4}) rotate(${(1 - k) * (i % 2 ? 10 : -10)}deg)`,
					opacity: Math.min(1, k * 3), textShadow: '0 10px 0 rgba(0,0,0,.35)',
				}}>{w}</span>
			);
		})}
	</div>
);

export const Chapa: React.FC<{x: number; y: number; w: number; h: number; r?: number; col: string; st?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, r = 18, col, st, children}) => (
	<div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, background: col, border: '4px solid #000', boxShadow: '0 14px 0 rgba(0,0,0,.4)', ...st}}>{children}</div>
);

export const Texto: React.FC<{x: number; y: number; s: number; c?: string; centro?: boolean; peso?: number; st?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, s, c = '#fff', centro, peso = 800, st, children}) => (
	<div style={{position: 'absolute', left: x, top: y, fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: peso, fontSize: s, color: c, transform: centro ? 'translate(-50%,-50%)' : undefined, whiteSpace: 'nowrap', ...st}}>{children}</div>
);

/** una pieza clasica, dibujada en linea simple (silueta neutra generica, no un diseño calcado de ningun canal) */
const GLYPH: Record<string, string> = {p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚'};
export const PiezaLlana: React.FC<{tipo: string; x: number; y: number; s: number; blanca: boolean; st?: React.CSSProperties}> = ({tipo, x, y, s, blanca, st}) => (
	<div style={{position: 'absolute', left: x, top: y, width: s, height: s, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.92, lineHeight: 1,
		color: blanca ? '#fdf6e3' : '#1a1a1a', textShadow: blanca ? '0 0 0 #000, 2px 2px 0 #000,-2px 2px 0 #000,2px -2px 0 #000,-2px -2px 0 #000' : '0 2px 3px rgba(0,0,0,.4)', ...st}}>
		{GLYPH[tipo.toLowerCase()]}
	</div>
);

export const Casillas: React.FC<{x: number; y: number; c: number}> = ({x, y, c}) => (
	<div style={{position: 'absolute', left: x, top: y, width: c * 8, height: c * 8, boxShadow: '0 0 0 6px #d9b36c, 0 20px 50px rgba(0,0,0,.6)'}}>
		{Array.from({length: 64}).map((_, i) => {
			const fil = Math.floor(i / 8), col = i % 8, clara = (fil + col) % 2 === 0;
			return <div key={i} style={{position: 'absolute', left: col * c, top: fil * c, width: c, height: c, background: clara ? '#f0e0b8' : '#7a9a4a'}} />;
		})}
	</div>
);
