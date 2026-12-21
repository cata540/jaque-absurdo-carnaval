import React from 'react';
import {AbsoluteFill, Img, staticFile, random} from 'remotion';
import {Chapa, Texto, PiezaLlana, Casillas, COL, NOMBRE, PODER_NOMBRE, SUCESO, suave, ramp, pop} from './Comun';
import {PERSONAJES, IMAGEN} from './datos';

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
		<div style={{position: 'absolute', left: BX, top: BY + C * 8 - 66, width: C * 8, height: 64, background: 'rgba(5,6,10,.55)', borderRadius: 4}}>
			<Texto x={0} y={-22} s={15} c="#6b7280">PIEZAS FUERA DE JUEGO</Texto>
			{caidas.map((p, i) => {
				const fila = Math.floor(i / 24);
				const col = i % 24;
				return <PiezaLlana key={p.id} tipo={p.tipo} x={col * 36} y={fila * 34} s={32} blanca={p.blanca} st={{filter: 'brightness(0.75) saturate(0.5)'}} />;
			})}
		</div>
	);
};

/** 19-dic: la composicion de 3 columnas (tarjeta izquierda / tablero centro / panel derecha) es
 * identica a la de video11_legion, el vídeo justo anterior -- rompe la regla de "nunca igual que
 * los 3 ultimos". Nuevo enfoque "corcho de investigacion": el tablero ocupa casi todo el fotograma
 * y las fichas/monitor son fotos clavadas con chincheta que flotan ENCIMA, cambian de esquina y de
 * angulo segun la ronda, en vez de dos columnas fijas. */
export const C = 128, BX = 380, BY = 56;
export const xyq = (q: string, bx = BX, by = BY, c = C) => ({x: bx + (q.charCodeAt(0) - 97) * c, y: by + (8 - Number(q[1])) * c});
const centro = (q: string) => { const p = xyq(q); return {x: p.x + C / 2, y: p.y + C / 2}; };

type Jugada = {tipo: string; de?: string; a?: string; suceso: string; blanca: boolean; destruidas?: string[]};
type Pieza = {id: string; tipo: string; blanca: boolean; q: string; x: number; y: number; fuera: boolean; heroe: string | null};

/** casillas donde empieza cada heroe, calcadas de motor.py:posicion() */
const INICIO_HEROE: Record<number, Record<string, string>> = {
	1: {a2: 'payaso'}, 2: {c1: 'barbuda'}, 3: {a1: 'forzudo'}, 4: {b1: 'adivina'}, 5: {d1: 'tiovivo'},
	6: {a2: 'payaso', c1: 'barbuda', a1: 'forzudo', b1: 'adivina', d1: 'tiovivo'},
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

const GRITO: Record<string, [string, string]> = {confeti: ['¡CONFETI!', '#2fbf4a'], cristal: ['¡CRISTAL ROTO!', '#9a5ad1'], mazo: ['¡MAZAZO!', '#c9661f'], vision: ['¡CAYÓ EN LA NIEBLA!', '#2fa6a0'], musica: ['¡SUENA LA MÚSICA!', '#d13d8f'], llamado: ['¡LA FUNCIÓN!', '#ffd34d']};
const PIEZA_NOMBRE: Record<string, string> = {p: 'PEÓN', n: 'CABALLO', b: 'ALFIL', r: 'TORRE', q: 'DAMA', k: 'REY'};

/** HUD propio de este vídeo (v2, 19-dic): "corcho de investigacion" -- nada de dos columnas fijas
 * flanqueando el tablero (eso era igual que video11_legion). La ficha y el monitor son dos fotos
 * clavadas con chincheta que FLOTAN encima del tablero, giradas, con una cuerda roja entre ambas;
 * cambian de esquina segun la ronda (par/impar) y la ficha se desliza mas cerca del centro cuando
 * hay golpe, en vez de quedarse siempre quieta en el mismo sitio. */
const ESQUINA: Record<'tl' | 'tr' | 'bl' | 'br', {x: number; y: number}> = {
	tl: {x: 54, y: 70}, tr: {x: 1920 - 54 - 330, y: 70}, bl: {x: 54, y: 1080 - 70 - 300}, br: {x: 1920 - 54 - 330, y: 1080 - 70 - 300},
};
const HUD: React.FC<{r: number; heroe: string; usos: number; ultimo?: Jugada; sospecha: number}> = ({r, heroe, usos, ultimo, sospecha}) => {
	const [c1] = COL[heroe] ?? ['#888', '#fff'];
	const reciente = !!(ultimo && ultimo.suceso);
	const reloj = `${String(10 + Math.floor(usos / 3)).padStart(2, '0')}:${String((23 + idxFrame(r)) % 60).padStart(2, '0')}`;
	const parPos = r % 2 === 0;
	const esqFicha = ESQUINA[parPos ? 'tl' : 'bl'];
	const esqCam = ESQUINA[parPos ? 'br' : 'tr'];
	const girFicha = parPos ? -6 : 5;
	const girCam = parPos ? 4 : -5;
	const acerca = reciente ? 18 : 0;
	/** 21-dic: la cuerda diagonal cruzaba TODO el fotograma, de esquina a esquina, por encima del tablero
	 * en cada plano de cada ronda -- exactamente la "linea" identica y repetida que el usuario rechazo.
	 * Ahora cada tarjeta lleva su propio cordon de bombillas corto, pegado a su propio borde, que nunca
	 * cruza el tablero ni conecta una tarjeta con la otra. */
	const Bombillas: React.FC<{x: number; y: number; w: number; abajo?: boolean}> = ({x, y, w, abajo}) => (
		<svg width={w + 40} height={40} style={{position: 'absolute', left: x - 20, top: abajo ? y - 6 : y - 30, pointerEvents: 'none'}}>
			{Array.from({length: 5}).map((_, i) => {
				const k = i / 4;
				const cx = 20 + k * w;
				const cy = 18 + Math.sin(k * Math.PI) * 10;
				const on = Math.sin(reloj.length + i * 1.7) > -0.4;
				return <circle key={i} cx={cx} cy={cy} r={6} fill={on ? '#ffd34d' : '#3a2a10'} opacity={on ? 1 : 0.5} />;
			})}
		</svg>
	);
	return (
		<>
			{/* cartel de feria: foto del numero, clavado con chincheta, no una ficha policial */}
			<Bombillas x={esqFicha.x} y={esqFicha.y} w={330} />
			<div style={{position: 'absolute', left: esqFicha.x - acerca, top: esqFicha.y, width: 330, height: 300, background: '#fbf1d8', borderRadius: 10, boxShadow: '0 14px 26px rgba(0,0,0,.55)', border: `4px solid ${c1}`, transform: `rotate(${girFicha}deg)`, padding: 14, boxSizing: 'border-box'}}>
				<div style={{position: 'absolute', left: '50%', top: -14, width: 22, height: 22, borderRadius: '50%', background: '#2a2416', transform: 'translateX(-50%)', boxShadow: '0 3px 4px rgba(0,0,0,.5)'}} />
				<div style={{position: 'absolute', left: -14, top: 16, width: 128, height: 34, background: c1, transform: 'rotate(-10deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 3}}>
					<span style={{fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 15, color: '#1a1a1a', letterSpacing: 1}}>EN ESCENA</span>
				</div>
				<div style={{position: 'absolute', left: 14, top: 56, width: 302, height: 150, background: '#1a1420', border: `3px dashed ${c1}88`, overflow: 'hidden', borderRadius: 4}}>
					<Img src={staticFile(IMAGEN[heroe])} style={{position: 'absolute', left: '50%', top: '50%', width: 156, height: 156, objectFit: 'contain', filter: reciente ? `drop-shadow(0 0 20px ${c1})` : 'none', transform: `translate(-50%,-50%) scale(${reciente ? 1.1 : 1})`}} />
				</div>
				<Texto x={165} y={234} s={24} c="#2a2416" centro st={{fontFamily: 'Georgia, serif'}}>{NOMBRE[heroe]}</Texto>
				<Texto x={165} y={262} s={14} c={c1} centro>{PODER_NOMBRE[heroe]} · {usos}x</Texto>
			</div>
			{/* taquilla de feria: ventanilla de madera con luces ambar, en vez del monitor CCTV verde */}
			<div style={{position: 'absolute', left: esqCam.x + acerca, top: esqCam.y, width: 330, height: 260, background: '#2a1c14', borderRadius: 8, border: '8px solid #4a3220', boxShadow: '0 14px 26px rgba(0,0,0,.55)', transform: `rotate(${girCam}deg)`}}>
				{Array.from({length: 10}).map((_, i) => {
					const on = Math.sin(reloj.length + i * 2.3) > -0.5;
					return <div key={i} style={{position: 'absolute', left: 10 + (i % 5) * 62, top: i < 5 ? -6 : 254, width: 10, height: 10, borderRadius: '50%', background: on ? '#ffcf5c' : '#5a4428', boxShadow: on ? '0 0 8px #ffcf5c' : 'none'}} />;
				})}
				<div style={{position: 'absolute', inset: 8, overflow: 'hidden', background: '#140d08', borderRadius: 4}}>
					<Texto x={12} y={12} s={14} c="#ffcf5c">● TAQUILLA {reloj}</Texto>
					<Texto x={155} y={100} s={16} c="#ffcf5c" centro st={{opacity: 0.9, whiteSpace: 'normal', width: 280, lineHeight: 1.2, fontFamily: 'Georgia, serif'}}>{reciente ? 'CREE QUE AHÍ NO PASA NADA' : 'VE PIEZAS NORMALES'}</Texto>
					<div style={{position: 'absolute', left: 16, top: 190, width: 280, height: 12, background: '#3a2a1a', borderRadius: 6, overflow: 'hidden'}}>
						<div style={{position: 'absolute', left: 0, top: 0, height: '100%', width: `${sospecha}%`, background: 'linear-gradient(90deg,#ffcf5c,#ff4d6a)'}} />
					</div>
					<Texto x={155} y={224} s={13} c="#ff9f6a" centro>DESCONFÍA: {Math.round(sospecha)}%</Texto>
				</div>
			</div>
		</>
	);
};
const idxFrame = (r: number) => r * 17;

/** 19-dic (v4): el tablero en si era plano 2D con piezas en texto Unicode, sin barra de evaluacion,
 * sin efectos de poder y sin profundidad -- 90% del vídeo (la partida) era literalmente eso solo,
 * exactamente lo que ya diagnostico el usuario con los vikingos (17-dic): tablero plano, cámara
 * cenital, nada ocurre encima del tablero. Aqui: tablero inclinado en 3D, barra de evaluacion real
 * que cambia con cada captura, y una explosion de particulas real en cada golpe de poder. */
const VALOR: Record<string, number> = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 0};
const valorMaterial = (ps: Pieza[]) => {
	let w = 0, b = 0;
	for (const p of ps) { if (p.fuera) continue; const v = VALOR[p.tipo] ?? 0; if (p.blanca) w += v; else b += v; }
	return w - b;
};
const EvalBar: React.FC<{x: number; y: number; h: number; diff: number}> = ({x, y, h, diff}) => {
	const clip = Math.max(-12, Math.min(12, diff));
	const pctHeroes = 50 + clip * (50 / 12);
	return (
		<div style={{position: 'absolute', left: x, top: y, width: 30, height: h, borderRadius: 8, overflow: 'hidden', border: '3px solid #000', boxShadow: '0 14px 26px rgba(0,0,0,.55)'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: `${100 - pctHeroes}%`, background: '#11141c', transition: 'height .2s'}} />
			<div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', height: `${pctHeroes}%`, background: '#f0e0b8', transition: 'height .2s'}} />
			<Texto x={15} y={h / 2} s={20} c={diff >= 0 ? '#1a1a1a' : '#f0e0b8'} centro st={{top: diff >= 0 ? h * (1 - pctHeroes / 100) + 26 : h * (1 - pctHeroes / 100) - 26}}>{diff === 0 ? '=' : (diff > 0 ? '+' : '') + diff}</Texto>
		</div>
	);
};
/** explosion de particulas real (no un simple brillo) sobre la casilla del golpe de poder */
const Particulas: React.FC<{cx: number; cy: number; frac: number; col: string}> = ({cx, cy, frac, col}) => {
	const n = 18;
	const k = Math.min(1, frac / 0.55);
	const radio = 14 + k * 150;
	const op = Math.max(0, 1 - k * 1.25);
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
			<circle cx={cx} cy={cy} r={24 + k * 70} fill="none" stroke={col} strokeWidth={7} opacity={op * 0.85} />
			{Array.from({length: n}).map((_, i) => {
				const ang = (i / n) * Math.PI * 2 + k * 0.6;
				const x = cx + Math.cos(ang) * radio;
				const y = cy + Math.sin(ang) * radio;
				const r = 4 + 8 * (1 - k);
				return <circle key={i} cx={x} cy={y} r={r} fill={col} opacity={op} />;
			})}
		</svg>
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
	const antes = snaps[Math.max(0, idx - 1)];
	const ultimo = idx > 0 ? plies[idx - 1] : undefined;
	const usos = plies.slice(0, idx).filter((m) => heroes.includes(SUCESO[m.suceso] ?? '')).length;
	const focoQ = ultimo?.a ?? ultimo?.de;
	const foco = focoQ ? centro(focoQ) : {x: BX + C * 4, y: BY + C * 4};
	const mate = idx >= plies.length && plies.length > 0;
	const grito = ultimo?.suceso ? GRITO[ultimo.suceso] : null;
	const cam = camaraRonda(t, foco, !!grito, frac);
	/** leyenda de CADA jugada (no solo las de poder): antes solo se narraban los golpes especiales y el resto del tiempo no pasaba nada en pantalla */
	const reciénFuera = ultimo ? ps.filter((p) => p.fuera && !antes.find((q) => q.id === p.id && q.fuera)) : [];
	const moverPieza = ultimo?.a ? ps.find((p) => p.q === ultimo.a && !p.fuera) : undefined;
	const leyenda = !grito && ultimo && moverPieza
		? (reciénFuera.length > 0
			? `${PIEZA_NOMBRE[moverPieza.tipo] ?? ''} COME ${PIEZA_NOMBRE[reciénFuera[0].tipo] ?? ''}`
			: `${PIEZA_NOMBRE[moverPieza.tipo] ?? ''} A ${(ultimo.a ?? '').toUpperCase()}`)
		: null;
	const sospecha = Math.min(96, 6 + idx * 1.1 + usos * 6);
	const diffMaterial = valorMaterial(ps);
	return (
		<AbsoluteFill style={{background: '#05060a'}}>
			{/* 21-dic: 11deg de inclinacion con perspective 2000 se veia PLANO del todo en los fotogramas de
			 * comprobacion -- el usuario lo rechazo con razon. Ahora la perspectiva es mucho mas corta y el
			 * angulo mucho mayor, para que la mesa se note de verdad como una mesa real vista de lado. */}
			<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, perspective: 900}}>
				<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${cam.ox}px ${cam.oy}px`, transform: `scale(${cam.s}) rotateX(34deg)`}}>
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
					{grito && frac < 0.6 && <Particulas cx={foco.x} cy={foco.y} frac={frac} col={grito[1]} />}
				</div>
			</div>
			<EvalBar x={BX + C * 8 + 46} y={BY} h={C * 8} diff={diffMaterial} />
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
					<Texto x={300} y={70} s={44} c="#fff" centro>{resultado === 'blancas' ? 'NÚMERO CONSEGUIDO' : 'EL NÚMERO NO BASTÓ'}</Texto>
					<Texto x={300} y={140} s={26} c="#cfd8e0" centro>poder usado {usos} veces</Texto>
				</Chapa>
			)}
		</AbsoluteFill>
	);
};
