import React from 'react';
import {AbsoluteFill, Img, staticFile, random} from 'remotion';
import {Chapa, Texto, PiezaLlana, Casillas, COL, NOMBRE, PODER_NOMBRE, SUCESO, suave, ramp, pop} from './Comun';
import {INFO, PERSONAJES, IMAGEN, etiqueta, previo} from './datos';

/** camara de la ronda: NUNCA fija. Cada ~3.1s salta a un encuadre distinto (general / empujon sobre la jugada / dos paneos a zonas distintas del tablero), con un empujon de entrada en cada corte; si hay un golpe de poder, la camara se tira encima de la casilla real sin esperar al ciclo. */
type Plano = {ox: number; oy: number; s: number};
const PLANO_GENERAL: Plano = {ox: 960, oy: 540, s: 1.0};
const PANEO_A: Plano = {ox: 740, oy: 420, s: 1.38};
const PANEO_B: Plano = {ox: 1180, oy: 660, s: 1.38};
const camaraRonda = (t: number, foco: {x: number; y: number}, golpe: boolean, fracGolpe: number) => {
	const segDur = 3.1;
	const i = Math.floor(t / segDur);
	const local = (t % segDur) / segDur;
	const planos: Plano[] = [PLANO_GENERAL, {ox: foco.x, oy: foco.y, s: 1.6}, PANEO_A, PANEO_B];
	const cur = planos[i % planos.length];
	const k = Math.min(1, local / 0.35);
	const ease = suave(k);
	const sAbierto = cur.s * 0.88;
	const s = sAbierto + (cur.s - sAbierto) * ease;
	if (golpe) {
		const sg = 1.9 - 0.3 * Math.min(1, fracGolpe / 0.6);
		return {ox: foco.x, oy: foco.y, s: Math.max(s, sg)};
	}
	return {ox: cur.ox, oy: cur.oy, s};
};

/** bandeja de capturas: contenido NUEVO que va apareciendo a mitad de la escena segun caen piezas, nunca todo renderizado desde el fotograma 0 */
const BandejaCapturadas: React.FC<{ps: Pieza[]}> = ({ps}) => {
	const caidas = ps.filter((p) => p.fuera);
	if (caidas.length === 0) return null;
	return (
		<div style={{position: 'absolute', left: 512, top: 998, width: 896, height: 72}}>
			<Texto x={0} y={-22} s={15} c="#6b7280">PIEZAS FUERA DE JUEGO</Texto>
			{caidas.map((p, i) => {
				const fila = Math.floor(i / 24);
				const col = i % 24;
				return <PiezaLlana key={p.id} tipo={p.tipo} x={col * 36} y={fila * 34} s={32} blanca={p.blanca} st={{filter: 'brightness(0.75) saturate(0.5)'}} />;
			})}
		</div>
	);
};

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
const PIEZA_NOMBRE: Record<string, string> = {p: 'PEÓN', n: 'CABALLO', b: 'ALFIL', r: 'TORRE', q: 'DAMA', k: 'REY'};

/** HUD propio de este vídeo: ficha policial (expediente) a la izquierda + monitor de camara de seguridad a la derecha. Nada de tarjeta generica ni "pantalla LCD" reciclada de otro vídeo. */
const HUD: React.FC<{r: number; heroe: string; usos: number; ultimo?: Jugada; sospecha: number}> = ({r, heroe, usos, ultimo, sospecha}) => {
	const [c1] = COL[heroe] ?? ['#888', '#fff'];
	const reciente = !!(ultimo && ultimo.suceso);
	const reloj = `${String(10 + Math.floor(usos / 3)).padStart(2, '0')}:${String((23 + idxFrame(r)) % 60).padStart(2, '0')}`;
	return (
		<>
			{/* ficha policial */}
			<div style={{position: 'absolute', left: 28, top: 110, width: 420, height: 790, background: '#1c1a16', borderRadius: 6, boxShadow: '0 16px 0 rgba(0,0,0,.4)', border: '2px solid #000', backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,.015) 0 2px, transparent 2px 4px)'}}>
				<div style={{position: 'absolute', left: -16, top: 30, width: 150, height: 44, background: '#7a0e0e', transform: 'rotate(-14deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 0 rgba(0,0,0,.4)'}}>
					<span style={{fontFamily: 'Anton, Arial Black, sans-serif', fontSize: 22, color: '#ffe', letterSpacing: 2}}>SE BUSCA</span>
				</div>
				<Texto x={210} y={60} s={18} c="#786b50" centro>{etiqueta(r)}</Texto>
				<div style={{position: 'absolute', left: 50, top: 92, width: 320, height: 300, background: '#0a0a0a', border: '10px solid #efe6d0', boxShadow: '0 8px 20px rgba(0,0,0,.5)'}}>
					<Img src={staticFile(IMAGEN[heroe])} style={{position: 'absolute', left: '50%', top: '54%', width: 280, height: 280, objectFit: 'contain', filter: `grayscale(${reciente ? 0 : 0.55}) contrast(1.1) ${reciente ? `drop-shadow(0 0 26px ${c1})` : ''}`, transform: `translate(-50%,-50%) scale(${reciente ? 1.08 : 1})`}} />
					<div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(180deg, rgba(0,0,0,0) 0 3px, rgba(0,0,0,.12) 3px 4px)'}} />
				</div>
				<Texto x={210} y={430} s={40} c="#efe6d0" centro>{NOMBRE[heroe]}</Texto>
				<Texto x={210} y={478} s={19} c="#9c9178" centro st={{whiteSpace: 'normal', width: 340, textAlign: 'center', lineHeight: 1.3}}>{INFO[r].corto ?? ''}</Texto>
				<div style={{position: 'absolute', left: 50, top: 540, width: 320, height: 2, background: '#4a4434'}} />
				<Texto x={210} y={580} s={20} c={c1} centro>MODUS OPERANDI: {PODER_NOMBRE[heroe]}</Texto>
				<Texto x={210} y={660} s={86} c="#efe6d0" centro st={{transform: `translate(-50%,-50%) scale(${reciente ? 1.25 : 1})`}}>{usos}</Texto>
				<Texto x={210} y={728} s={16} c="#786b50" centro>GOLPES DADOS — EXPEDIENTE Nº{r}</Texto>
			</div>
			{/* monitor de camara de seguridad */}
			<div style={{position: 'absolute', left: 1468, top: 110, width: 424, height: 310, background: '#000', borderRadius: 4, border: '10px solid #1a1c22', boxShadow: '0 14px 0 rgba(0,0,0,.4)'}}>
				<div style={{position: 'absolute', inset: 10, overflow: 'hidden', background: '#031505'}}>
					{Array.from({length: 7}).map((_, i) => <div key={i} style={{position: 'absolute', left: 0, top: i * 40, width: '100%', height: 1, background: '#0f3d1a'}} />)}
					<div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', background: 'repeating-linear-gradient(180deg, rgba(90,255,140,.05) 0 2px, transparent 2px 4px)'}} />
					<Texto x={14} y={14} s={16} c="#5aff8c">● REC</Texto>
					<Texto x={290} y={14} s={16} c="#5aff8c">{reloj}</Texto>
					<Texto x={14} y={252} s={15} c="#5aff8c">CAM 04 — SALA DE BÓVEDA</Texto>
					<Texto x={212} y={140} s={20} c="#5aff8c" centro st={{opacity: 0.85}}>SIN INCIDENCIAS</Texto>
				</div>
			</div>
			<div style={{position: 'absolute', left: 1468, top: 436, width: 424, height: 190, background: '#0d0f16', borderRadius: 6, border: '3px solid #2a2f3f'}}>
				<Texto x={212} y={28} s={17} c="#8fe0ff" centro>LO QUE VE LA MÁQUINA</Texto>
				<Texto x={212} y={66} s={20} c="#cfe9f2" centro st={{whiteSpace: 'normal', width: 380, textAlign: 'center', lineHeight: 1.25}}>{reciente ? 'CREE QUE AHÍ NO PASA NADA' : 'VE PIEZAS NORMALES'}</Texto>
				<div style={{position: 'absolute', left: 32, top: 128, width: 360, height: 16, background: '#1a1f2a', borderRadius: 8, overflow: 'hidden'}}>
					<div style={{position: 'absolute', left: 0, top: 0, height: '100%', width: `${sospecha}%`, background: 'linear-gradient(90deg,#ffb43c,#ff4d4d)'}} />
				</div>
				<Texto x={212} y={160} s={15} c="#ffb43c" centro>SOSPECHA DE LA MÁQUINA: {Math.round(sospecha)}%</Texto>
			</div>
		</>
	);
};
const idxFrame = (r: number) => r * 17;

export const Partida: React.FC<{r: number; t: number; dur: number; plies: Jugada[]; resultado?: string}> = ({r, t, dur, plies, resultado}) => {
	const heroe = PERSONAJES[r][0];
	const heroes = PERSONAJES[r];
	const snaps = snapshot(r, heroes, plies);
	const step = Math.max(0.3, (dur - 2.2) / Math.max(1, plies.length));
	const idx = Math.min(plies.length, Math.floor(t / step));
	const frac = Math.min(1, (t % step) / step);
	const ps = snaps[Math.min(idx, snaps.length - 1)];
	const antes = snaps[Math.max(0, idx - 1)];
	const ultimo = idx > 0 ? plies[idx - 1] : undefined;
	const usos = plies.slice(0, idx).filter((m) => heroes.includes(SUCESO[m.suceso] ?? '')).length;
	const focoQ = ultimo?.a ?? ultimo?.de;
	const foco = focoQ ? centro(focoQ) : {x: BX + C * 4, y: BY + C * 4};
	const mate = idx >= plies.length && plies.length > 0;
	const grito = ultimo?.suceso ? GRITO[ultimo.suceso] : null;
	const cam = camaraRonda(t, foco, !!grito, frac);
	const campo = {transformOrigin: `${cam.ox}px ${cam.oy}px`, scale: `${cam.s}`};
	/** leyenda de CADA jugada (no solo las de poder): antes solo se narraban los golpes especiales y el resto del tiempo no pasaba nada en pantalla */
	const reciénFuera = ultimo ? ps.filter((p) => p.fuera && !antes.find((q) => q.id === p.id && q.fuera)) : [];
	const moverPieza = ultimo?.a ? ps.find((p) => p.q === ultimo.a && !p.fuera) : undefined;
	const leyenda = !grito && ultimo && moverPieza
		? (reciénFuera.length > 0
			? `${PIEZA_NOMBRE[moverPieza.tipo] ?? ''} COME ${PIEZA_NOMBRE[reciénFuera[0].tipo] ?? ''}`
			: `${PIEZA_NOMBRE[moverPieza.tipo] ?? ''} A ${(ultimo.a ?? '').toUpperCase()}`)
		: null;
	const sospecha = Math.min(96, 6 + idx * 1.1 + usos * 6);
	return (
		<AbsoluteFill style={{background: '#05060a'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, ...campo}}>
				<Casillas x={BX} y={BY} c={C} />
				{focoQ && <div style={{position: 'absolute', left: xyq(focoQ).x + 4, top: xyq(focoQ).y + 4, width: C - 8, height: C - 8, border: '6px solid #ffd34d', borderRadius: 10, boxSizing: 'border-box'}} />}
				{ultimo?.de && ultimo?.a && frac < 0.75 && (
					<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
						<defs>
							<marker id={`punta${r}`} markerWidth={10} markerHeight={8} refX={8} refY={4} orient="auto">
								<polygon points="0 0, 10 4, 0 8" fill={grito ? grito[1] : '#ffd34d'} />
							</marker>
						</defs>
						<line x1={centro(ultimo.de).x} y1={centro(ultimo.de).y} x2={centro(ultimo.a).x} y2={centro(ultimo.a).y} stroke={grito ? grito[1] : '#ffd34d'} strokeWidth={8} strokeLinecap="round" opacity={0.85} markerEnd={`url(#punta${r})`} />
					</svg>
				)}
				{ps.filter((p) => !p.fuera).map((p) => (
					<React.Fragment key={p.id}>
						{p.heroe && <div style={{position: 'absolute', left: p.x + C * 0.12, top: p.y + C * 0.68, width: C * 0.76, height: C * 0.22, borderRadius: '50%', background: COL[p.heroe][0], opacity: 0.55, filter: 'blur(3px)'}} />}
						<PiezaLlana tipo={p.tipo} x={p.x} y={p.y} s={C} blanca={p.blanca} />
					</React.Fragment>
				))}
			</div>
			<HUD r={r} heroe={heroe} usos={usos} ultimo={ultimo} sospecha={sospecha} />
			<BandejaCapturadas ps={ps} />
			{grito && frac < 0.6 && (
				<Texto x={960} y={980} s={64} c={grito[1]} centro st={{WebkitTextStroke: '6px #000', paintOrder: 'stroke fill', fontFamily: 'Anton, sans-serif', transform: `translate(-50%,-50%) scale(${pop(frac, 0)})`}}>{grito[0]}</Texto>
			)}
			{leyenda && frac < 0.8 && (
				<Texto x={960} y={980} s={46} c="#ffe8b0" centro st={{WebkitTextStroke: '5px #000', paintOrder: 'stroke fill', fontFamily: 'Anton, sans-serif', transform: `translate(-50%,-50%) scale(${pop(frac, 0)})`}}>{leyenda}</Texto>
			)}
			{mate && (
				<Chapa x={660} y={420} w={600} h={240} col={resultado === 'blancas' ? '#163a1e' : '#3a1616'} r={20}>
					<Texto x={300} y={70} s={44} c="#fff" centro>{resultado === 'blancas' ? 'GOLPE CONSEGUIDO' : 'ATRACO FALLIDO'}</Texto>
					<Texto x={300} y={140} s={26} c="#cfd8e0" centro>modus operandi usado {usos} veces</Texto>
				</Chapa>
			)}
		</AbsoluteFill>
	);
};
