import React from 'react';
import {AbsoluteFill, Img, staticFile, random} from 'remotion';
import {Chapa, Texto, PiezaLlana, Casillas, COL, NOMBRE, PODER_NOMBRE, SUCESO, suave, ramp, pop} from './Comun';
import {INFO, PERSONAJES, IMAGEN, etiqueta, previo} from './datos';

export const C = 112, BX = 512, BY = 92;
export const xyq = (q: string, bx = BX, by = BY, c = C) => ({x: bx + (q.charCodeAt(0) - 97) * c, y: by + (8 - Number(q[1])) * c});
const centro = (q: string) => { const p = xyq(q); return {x: p.x + C / 2, y: p.y + C / 2}; };

type Jugada = {tipo: string; de?: string; a?: string; suceso: string; blanca: boolean; destruidas?: string[]};
type Pieza = {id: string; tipo: string; blanca: boolean; q: string; x: number; y: number; fuera: boolean; heroe: string | null};

/** casillas donde empieza cada heroe, calcadas de motor.py:posicion() */
const INICIO_HEROE: Record<number, Record<string, string>> = {
	1: {c1: 'cerebro'}, 2: {b1: 'musculo'}, 3: {a1: 'conductora'}, 4: {f1: 'hacker'}, 5: {g1: 'cerrajero'},
	6: {a1: 'conductora', b1: 'musculo', c1: 'cerebro', f1: 'hacker', g1: 'cerrajero'},
};

const inicial = (r: number): Pieza[] => {
	const fila = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
	const heroesEn = INICIO_HEROE[r] ?? {};
	const ps: Pieza[] = [];
	for (let c = 0; c < 8; c++) {
		const q0 = String.fromCharCode(97 + c) + '1';
		ps.push({id: 'w' + c, tipo: fila[c], blanca: true, q: q0, ...xyq(q0), fuera: false, heroe: heroesEn[q0] ?? null});
		const q1 = String.fromCharCode(97 + c) + '2';
		ps.push({id: 'wp' + c, tipo: 'p', blanca: true, q: q1, ...xyq(q1), fuera: false, heroe: null});
		const q6 = String.fromCharCode(97 + c) + '7';
		ps.push({id: 'bp' + c, tipo: 'p', blanca: false, q: q6, ...xyq(q6), fuera: false, heroe: null});
		const q7 = String.fromCharCode(97 + c) + '8';
		ps.push({id: 'b' + c, tipo: fila[c], blanca: false, q: q7, ...xyq(q7), fuera: false, heroe: null});
	}
	return ps;
};

/** aplica las jugadas hasta el instante t (en "jugadas", 1 jugada = 1.15s de reloj de partida) a partir del estado inicial */
const ESTADO: Record<number, Pieza[][]> = {};
const snapshot = (r: number, heroes: string[], plies: Jugada[]) => {
	if (ESTADO[r]) return ESTADO[r];
	let ps = inicial(r);
	const out: Pieza[][] = [ps.map((p) => ({...p}))];
	for (const m of plies) {
		ps = ps.map((p) => ({...p}));
		if (m.tipo === 'm' || m.tipo === 'tp') {
			const mover = ps.find((p) => p.q === m.de && !p.fuera);
			const comida = ps.find((p) => p.q === m.a && !p.fuera && mover && p.blanca !== mover.blanca);
			if (comida) comida.fuera = true;
			if (mover && m.a) { mover.q = m.a; const c = xyq(m.a); mover.x = c.x; mover.y = c.y; }
		}
		if (m.destruidas) for (const q of m.destruidas) { const victima = ps.find((p) => p.q === q && !p.fuera); if (victima) victima.fuera = true; }
		out.push(ps.map((p) => ({...p})));
	}
	return (ESTADO[r] = out);
};

const GRITO: Record<string, [string, string]> = {fuego: ['¡CARGA!', '#8b4de0'], rayo: ['¡IMPACTO!', '#e26a1f'], furia: ['¡EMBESTIDA!', '#e23b3b'], disparo: ['¡HACKEO!', '#1fbfae'], escudo: ['¡TRAMPA!', '#d9a62a'], bloqueo: ['¡CAE EN LA TRAMPA!', '#d9a62a'], llamado: ['¡EL GOLPE PERFECTO!', '#ffd34d']};

/** HUD de 3 columnas: tarjeta de heroe a la izquierda, tablero al centro, "lo que ve Stockfish" + barra de ventaja a la derecha */
const HUD: React.FC<{r: number; heroe: string; usos: number; ultimo?: Jugada}> = ({r, heroe, usos, ultimo}) => {
	const [c1, c2] = COL[heroe] ?? ['#888', '#fff'];
	const reciente = !!(ultimo && ultimo.suceso);
	return (
		<>
			<Chapa x={30} y={120} w={420} h={760} col="#0d0f16" r={22} st={{border: `5px solid ${c1}`}}>
				<Texto x={210} y={44} s={24} c={c1} centro>{etiqueta(r)}</Texto>
				<div style={{position: 'absolute', left: 30, top: 80, width: 360, height: 320, borderRadius: 16, overflow: 'hidden', background: `radial-gradient(circle at 50% 30%, ${c1}33, transparent 70%)`}}>
					<Img src={staticFile(IMAGEN[heroe])} style={{position: 'absolute', left: '50%', top: '50%', width: 320, height: 320, objectFit: 'contain', transform: `translate(-50%,-50%) ${reciente ? 'scale(1.1)' : 'scale(1)'}`, filter: reciente ? `drop-shadow(0 0 30px ${c1})` : undefined}} />
				</div>
				<Texto x={210} y={450} s={44} c="#fff" centro>{NOMBRE[heroe]}</Texto>
				<Texto x={210} y={500} s={20} c="#aab3c5" centro st={{whiteSpace: 'normal', width: 340, textAlign: 'center', lineHeight: 1.3}}>{INFO[r].corto ?? ''}</Texto>
				<Texto x={210} y={600} s={22} c={c1} centro>{PODER_NOMBRE[heroe]}</Texto>
				<Texto x={210} y={660} s={90} c="#fff" centro st={{transform: `translate(-50%,-50%) scale(${reciente ? 1.25 : 1})`}}>{usos}</Texto>
				<Texto x={210} y={730} s={18} c="#7a8296" centro>VECES USADO</Texto>
			</Chapa>
			<Chapa x={1470} y={120} w={420} h={300} col="#0d0f16" r={22} st={{border: '5px solid #2a2f3f'}}>
				<Texto x={210} y={34} s={20} c="#8fe0ff" centro>PANTALLA DE STOCKFISH</Texto>
				<div style={{position: 'absolute', left: 65, top: 64, width: 290, height: 170, background: '#13202c'}}>
					{Array.from({length: 64}).map((_, i) => { const f = Math.floor(i / 8), c = i % 8; return <div key={i} style={{position: 'absolute', left: c * 36.25, top: f * 21.25, width: 36.25, height: 21.25, background: (f + c) % 2 ? '#0e1822' : '#1a2b3a'}} />; })}
				</div>
				<Texto x={210} y={254} s={18} c="#cfe9f2" centro st={{whiteSpace: 'normal', width: 370, textAlign: 'center'}}>{reciente ? 'CREE QUE AHÍ NO PASA NADA' : 'VE PIEZAS NORMALES'}</Texto>
			</Chapa>
		</>
	);
};

export const Partida: React.FC<{r: number; t: number; dur: number; plies: Jugada[]; resultado?: string}> = ({r, t, dur, plies, resultado}) => {
	const heroe = PERSONAJES[r][0];
	const heroes = PERSONAJES[r];
	const snaps = snapshot(r, heroes, plies);
	const step = Math.max(0.3, (dur - 2.2) / Math.max(1, plies.length));
	const idx = Math.min(plies.length, Math.floor(t / step));
	const frac = Math.min(1, (t % step) / step);
	const ps = snaps[Math.min(idx, snaps.length - 1)];
	const ultimo = idx > 0 ? plies[idx - 1] : undefined;
	const usos = plies.slice(0, idx).filter((m) => heroes.includes(SUCESO[m.suceso] ?? '')).length;
	const focoQ = ultimo?.a ?? ultimo?.de;
	const foco = focoQ ? centro(focoQ) : {x: BX + C * 4, y: BY + C * 4};
	const campo = {transformOrigin: `${foco.x}px ${foco.y}px`, scale: `${ultimo?.suceso ? 1.12 : 1.0}`};
	const mate = idx >= plies.length && plies.length > 0;
	const grito = ultimo?.suceso ? GRITO[ultimo.suceso] : null;
	return (
		<AbsoluteFill style={{background: '#05060a'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, ...campo}}>
				<Casillas x={BX} y={BY} c={C} />
				{focoQ && <div style={{position: 'absolute', left: xyq(focoQ).x + 4, top: xyq(focoQ).y + 4, width: C - 8, height: C - 8, border: '6px solid #ffd34d', borderRadius: 10, boxSizing: 'border-box'}} />}
				{ps.filter((p) => !p.fuera).map((p) => (
					<React.Fragment key={p.id}>
						{p.heroe && <div style={{position: 'absolute', left: p.x + C * 0.12, top: p.y + C * 0.68, width: C * 0.76, height: C * 0.22, borderRadius: '50%', background: COL[p.heroe][0], opacity: 0.55, filter: 'blur(3px)'}} />}
						<PiezaLlana tipo={p.tipo} x={p.x} y={p.y} s={C} blanca={p.blanca} />
					</React.Fragment>
				))}
			</div>
			<HUD r={r} heroe={heroe} usos={usos} ultimo={ultimo} />
			{grito && frac < 0.6 && (
				<Texto x={960} y={980} s={64} c={grito[1]} centro st={{WebkitTextStroke: '6px #000', paintOrder: 'stroke fill', fontFamily: 'Anton, sans-serif', transform: `translate(-50%,-50%) scale(${pop(frac, 0)})`}}>{grito[0]}</Texto>
			)}
			{mate && (
				<Chapa x={660} y={420} w={600} h={240} col={resultado === 'blancas' ? '#163a1e' : '#3a1616'} r={20}>
					<Texto x={300} y={70} s={48} c="#fff" centro>{resultado === 'blancas' ? 'VICTORIA' : 'DERROTA'}</Texto>
					<Texto x={300} y={140} s={26} c="#cfd8e0" centro>poder usado {usos} veces</Texto>
				</Chapa>
			)}
		</AbsoluteFill>
	);
};
