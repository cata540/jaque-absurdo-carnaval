import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {COL, NOMBRE, SUCESO, PiezaLlana, TituloKinetico, Casillas} from './Comun';
import {Partida} from './Juego';
import data from './data.json';

/**
 * 22-dic (v5): intro-trailer. El usuario rechazo el paseo oscuro (v3) y las tarjetas de texto (v4, "cutre").
 * Fondos pintados de cada atraccion + personaje grande en escena + el PODER de cada uno es la transicion
 * a la siguiente (confeti que tapa la pantalla, cristal que la rompe en pedazos, mazazo que la sacude,
 * niebla que se la traga, tiovivo que la hace girar). Cortes en las pausas reales de voz_intro.mp3.
 */

const d = data as any;
const BRIEF = 5.2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const easeIn = (x: number) => Math.pow(clamp01(x), 3);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const HEROES = ['payaso', 'barbuda', 'forzudo', 'adivina', 'tiovivo'];
const FONT = 'Arial Black, Arial, sans-serif';
const fondo = (n: string) => staticFile(`images/carnaval/fondos/${n}.jpg`);
const heroe = (h: string) => staticFile(`images/carnaval/${h}_fal.png`);

/** fondo pintado con camara que pasa por 3 encuadres distintos dentro de la escena (nunca quieto) */
type Enc = [number, number, number]; // escala, x, y
const Fondo: React.FC<{src: string; lt: number; dur: number; enc: Enc[]; filtro?: string}> = ({src, lt, dur, enc, filtro}) => {
	const k = clamp01(lt / dur) * (enc.length - 1);
	const i = Math.min(enc.length - 2, Math.floor(k));
	const f = k - i;
	const e = (j: number) => lerp(enc[i][j], enc[i + 1][j], f * f * (3 - 2 * f));
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Img src={src} style={{position: 'absolute', left: 0, top: -4, width: 1920, height: 1088, objectFit: 'cover', transformOrigin: '50% 50%', transform: `translate(${e(1)}px, ${e(2)}px) scale(${e(0)})`, filter: filtro}} />
		</AbsoluteFill>
	);
};

/** niebla baja en movimiento + polvo flotando */
const Ambiente: React.FC<{lt: number; col?: string; densa?: number}> = ({lt, col = '#cfe0ff', densa = 1}) => (
	<AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
		{Array.from({length: 5}).map((_, i) => (
			<div key={i} style={{position: 'absolute', left: ((i * 520 + lt * (30 + i * 12)) % 2600) - 700, bottom: -80 + i * 22, width: 1000, height: 260, borderRadius: '50%', background: `radial-gradient(ellipse, ${col}${Math.round(26 * densa).toString(16).padStart(2, '0')}, transparent 70%)`, filter: 'blur(10px)'}} />
		))}
		{Array.from({length: 26}).map((_, i) => {
			const x = (i * 211 + lt * (8 + (i % 5) * 4)) % 1920, y = (i * 97 + 1080 - lt * (14 + (i % 4) * 6)) % 1080;
			return <div key={i} style={{position: 'absolute', left: x, top: y, width: 4 + (i % 3) * 2, height: 4 + (i % 3) * 2, borderRadius: '50%', background: '#fff', opacity: 0.12 + 0.1 * Math.sin(lt * 2 + i)}} />;
		})}
		<div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 240px rgba(0,0,0,.8)'}} />
	</AbsoluteFill>
);

/** personaje grande en escena: entra con impulso, respira y se balancea */
const Personaje: React.FC<{h: string; lt: number; x: number; y: number; s: number; desde?: number; st?: React.CSSProperties}> = ({h, lt, x, y, s, desde = 500, st}) => {
	const e = easeOut(lt / 0.55);
	const resp = 1 + Math.sin(lt * 3.1) * 0.018;
	const rot = Math.sin(lt * 1.7) * 2.2 + (1 - e) * (desde > 0 ? 12 : -12);
	return (
		<Img src={heroe(h)} style={{position: 'absolute', left: x - s / 2 + (1 - e) * desde, top: y - s / 2, width: s, height: s, objectFit: 'contain', opacity: clamp01(lt / 0.2), transform: `rotate(${rot}deg) scale(${resp})`, filter: `drop-shadow(0 0 40px ${COL[h][0]}) drop-shadow(0 20px 30px rgba(0,0,0,.7))`, ...st}} />
	);
};

/** nombre que cae de golpe con su poder debajo a mitad de plano */
const Cartel: React.FC<{h: string; lt: number; dur: number; x: number; y: number}> = ({h, lt, dur, x, y}) => {
	const col = COL[h][0];
	const k = easeOut((lt - 0.25) / 0.3);
	const g = 1 + 0.7 * Math.pow(1 - clamp01((lt - 0.25) / 0.3), 3);
	const fuera = 1 - clamp01((lt - 1.8) / 0.3);
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', textAlign: 'center', width: 900}}>
			<div style={{fontFamily: FONT, fontSize: NOMBRE[h].length > 12 ? 84 : 110, color: '#fff', lineHeight: 1, opacity: k * fuera, transform: `scale(${g}) rotate(-3deg)`, WebkitTextStroke: `4px ${col}`, paintOrder: 'stroke fill', textShadow: `0 0 30px ${col}, 0 10px 0 rgba(0,0,0,.6)`}}>{NOMBRE[h]}</div>
		</div>
	);
};

const TextoGolpe: React.FC<{lt: number; at: number; txt: string; x?: number; y: number; s: number; c?: string; borde?: string; hasta?: number}> = ({lt, at, txt, x = 960, y, s, c = '#fff', borde = '#000', hasta = 99}) => {
	const k = clamp01((lt - at) / 0.22) * (1 - clamp01((lt - hasta) / 0.3));
	if (lt < at || k <= 0) return null;
	return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${1 + 0.8 * Math.pow(1 - k, 3)})`, opacity: k, fontFamily: FONT, fontSize: s, color: c, whiteSpace: 'nowrap', WebkitTextStroke: `5px ${borde}`, paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,.55)'}}>{txt}</div>;
};

// ---------------- transiciones-poder (se dibujan encima del final de cada escena) ----------------

const Confeti: React.FC<{k: number; col: string}> = ({k, col}) => (
	<AbsoluteFill style={{pointerEvents: 'none'}}>
		{Array.from({length: 160}).map((_, i) => {
			const a = (i * 137.5) * Math.PI / 180, v = 400 + (i * 53) % 1500;
			const x = 1260 + Math.cos(a) * v * easeOut(k * 1.4), y = 520 + Math.sin(a) * v * 0.8 * easeOut(k * 1.4) + k * k * 200;
			const c = [col, '#ffe65f', '#ff5fa8', '#5fd4ff', '#ffffff'][i % 5];
			return <div key={i} style={{position: 'absolute', left: x, top: y, width: 18 + (i % 4) * 10, height: 12 + (i % 3) * 8, background: c, transform: `rotate(${i * 40 + k * 900}deg)`, opacity: clamp01(k * 5)}} />;
		})}
		<AbsoluteFill style={{background: col, opacity: easeIn((k - 0.7) / 0.3)}} />
	</AbsoluteFill>
);

const SHARDS = (() => {
	const pts = [[0, 0], [30, 0], [62, 0], [100, 0], [100, 34], [100, 70], [100, 100], [66, 100], [33, 100], [0, 100], [0, 64], [0, 30]];
	const c = [46, 52];
	return pts.map((p, i) => {
		const q = pts[(i + 1) % pts.length];
		const mx = (p[0] + q[0] + c[0]) / 3 - c[0], my = (p[1] + q[1] + c[1]) / 3 - c[1];
		return {clip: `polygon(${c[0]}% ${c[1]}%, ${p[0]}% ${p[1]}%, ${q[0]}% ${q[1]}%)`, dx: mx, dy: my, r: (i % 2 ? 1 : -1) * (14 + i * 3)};
	});
})();

/** ruptura de cristal: la escena actual se parte en 12 pedazos que salen volando y dejan ver la siguiente */
const Romper: React.FC<{k: number; escena: React.ReactNode}> = ({k, escena}) => (
	<AbsoluteFill>
		{SHARDS.map((s, i) => {
			const m = easeIn(k);
			return (
				<AbsoluteFill key={i} style={{clipPath: s.clip, transform: `translate(${s.dx * m * 40}px, ${s.dy * m * 40 + m * 300}px) rotate(${s.r * m}deg) scale(${1 - m * 0.15})`, filter: k > 0 ? `drop-shadow(0 0 3px #e6d6ff)` : undefined}}>
					{escena}
				</AbsoluteFill>
			);
		})}
		<AbsoluteFill style={{background: '#f1e4ff', opacity: k < 0.08 ? 0.7 : 0}} />
	</AbsoluteFill>
);

const Mazazo: React.FC<{k: number; col: string}> = ({k, col}) => (
	<AbsoluteFill style={{pointerEvents: 'none'}}>
		<div style={{position: 'absolute', left: 1240, top: 860, width: 10, height: 10, borderRadius: '50%', boxShadow: `0 0 0 ${easeOut(k) * 1400}px ${col}00, 0 0 0 ${easeOut(k) * 1400 - 40}px ${col}`, opacity: 1 - k}} />
		<div style={{position: 'absolute', left: 1240 - easeOut(k) * 1300, top: 860 - easeOut(k) * 1300, width: easeOut(k) * 2600, height: easeOut(k) * 2600, borderRadius: '50%', border: `${60 * (1 - k) + 6}px solid ${col}`, opacity: 1 - k}} />
		<AbsoluteFill style={{background: '#fff3e0', opacity: k < 0.1 ? 0.85 : easeIn((k - 0.75) / 0.25)}} />
	</AbsoluteFill>
);

const Niebla: React.FC<{k: number; col: string}> = ({k, col}) => (
	<AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
		{Array.from({length: 14}).map((_, i) => {
			const a = i / 14 * Math.PI * 2;
			const r = lerp(1300, 120, easeOut(k));
			return <div key={i} style={{position: 'absolute', left: 960 + Math.cos(a) * r - 600, top: 540 + Math.sin(a) * r * 0.7 - 400, width: 1200, height: 800, borderRadius: '50%', background: `radial-gradient(ellipse, ${col}, transparent 68%)`, opacity: 0.55 + 0.45 * k, filter: 'blur(30px)'}} />;
		})}
		<AbsoluteFill style={{background: '#0b2a2a', opacity: easeIn((k - 0.6) / 0.4)}} />
	</AbsoluteFill>
);

// ---------------- escenas ----------------

type Esc = React.FC<{lt: number; dur: number}>;

const EscVerja: Esc = ({lt, dur}) => {
	const fl = (i: number) => 0.55 + 0.45 * Math.max(0, Math.sin(lt * 23 + i * 5) * Math.sin(lt * 7 + i));
	return (
		<AbsoluteFill>
			<Fondo src={fondo('verja')} lt={lt} dur={dur} enc={[[1.05, 0, 0], [1.25, 0, 40], [1.55, 0, 90], [2.6, 0, 160]]} />
			<AbsoluteFill style={{transformOrigin: '50% 50%', transform: `scale(${lerp(1.05, 2.6, easeIn(lt / dur))})`}}>
				{[[534, 145], [1479, 157]].map(([x, y], i) => <div key={i} style={{position: 'absolute', left: x - 90, top: y - 90, width: 180, height: 180, borderRadius: '50%', background: 'radial-gradient(circle, #ffd57aaa, transparent 70%)', opacity: fl(i)}} />)}
			</AbsoluteFill>
			<Ambiente lt={lt} col="#9fd8ff" />
			<TextoGolpe lt={lt} at={0.6} hasta={3.2} txt="15 AÑOS" y={330} s={190} c="#ff3b4a" />
			<TextoGolpe lt={lt} at={1.1} hasta={3.2} txt="CERRADO" y={500} s={120} />
			<AbsoluteFill style={{background: '#fff', opacity: easeIn((lt - dur + 0.35) / 0.35)}} />
		</AbsoluteFill>
	);
};

/** el tablero llega y detras se levantan cinco sombras (aun sin color) */
const EscSombras: Esc = ({lt, dur}) => {
	const cam = 1 + lt / dur * 0.12;
	return (
		<AbsoluteFill style={{background: '#06070d', overflow: 'hidden'}}>
			<Fondo src={fondo('verja')} lt={lt} dur={dur} enc={[[2.2, 0, 200], [2.35, -60, 220], [2.5, 40, 240]]} filtro="blur(10px) brightness(.35)" />
			<AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 80%'}}>
				{HEROES.map((h, i) => {
					const k = easeOut((lt - 0.4 - i * 0.55) / 0.6);
					const color = clamp01((lt - 0.4 - i * 0.55 - 0.5) / 0.5);
					return <Img key={h} src={heroe(h)} style={{position: 'absolute', left: 130 + i * 340, top: 190 + (1 - k) * 420 + (i % 2) * 40, width: 420, height: 420, objectFit: 'contain', opacity: k, filter: `brightness(${0.08 + color * 0.15}) drop-shadow(0 0 ${10 + color * 30}px ${COL[h][0]})`}} />;
				})}
				<div style={{position: 'absolute', left: 960 - 480, top: 660, transform: `translateY(${(1 - easeOut(lt / 0.7)) * 400}px)`}}>
					<Casillas x={0} y={0} c={120} />
				</div>
			</AbsoluteFill>
			<Ambiente lt={lt} col="#b9a8e0" densa={1.4} />
		</AbsoluteFill>
	);
};

const escenaHeroe = (h: string, bg: string, enc: Enc[], px: number, py: number, ps: number, cx: number, cy: number, amb: string): Esc => ({lt, dur}) => (
	<AbsoluteFill>
		<Fondo src={fondo(bg)} lt={lt} dur={dur} enc={enc} />
		<Ambiente lt={lt} col={amb} />
		<Personaje h={h} lt={lt} x={px} y={py} s={ps} desde={px > 960 ? 600 : -600} />
		<Cartel h={h} lt={lt} dur={dur} x={cx} y={cy} />
	</AbsoluteFill>
);
const EscPayaso = escenaHeroe('payaso', 'carpa', [[1.1, 0, 0], [1.3, -80, 60], [1.45, 60, 40]], 1260, 560, 820, 560, 470, '#7dff9a');
const EscBarbuda: Esc = ({lt, dur}) => (
	<AbsoluteFill>
		<Fondo src={fondo('espejos')} lt={lt} dur={dur} enc={[[1.1, 0, 0], [1.35, 0, 30], [1.6, 0, 50]]} />
		{[-560, 560].map((dx, i) => <Img key={i} src={heroe('barbuda')} style={{position: 'absolute', left: 960 + dx - 260, top: 260, width: 520, height: 520, objectFit: 'contain', opacity: 0.28 * clamp01((lt - 0.4) * 3), transform: `scaleX(-1) rotate(${Math.sin(lt * 2 + i) * 3}deg)`, filter: 'hue-rotate(30deg) blur(1px)'}} />)}
		<Ambiente lt={lt} col="#e0b8ff" />
		<Personaje h="barbuda" lt={lt} x={960} y={520} s={800} desde={0} />
		<Cartel h="barbuda" lt={lt} dur={dur} x={960} y={930} />
	</AbsoluteFill>
);
const EscForzudo: Esc = ({lt, dur}) => {
	const shake = lt > dur - 0.6 ? Math.sin(lt * 90) * 24 * (1 - (lt - dur + 0.6) / 0.6) : 0;
	return (
		<AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
			<Fondo src={fondo('fuerza')} lt={lt} dur={dur} enc={[[1.1, 100, 0], [1.3, 40, -40], [1.5, -60, -80]]} />
			<Ambiente lt={lt} col="#ffb070" />
			<Personaje h="forzudo" lt={lt} x={1260} y={580} s={860} desde={700} />
			<Cartel h="forzudo" lt={lt} dur={dur} x={560} y={500} />
		</AbsoluteFill>
	);
};
const EscAdivina = escenaHeroe('adivina', 'adivina', [[1.1, 0, 0], [1.3, 60, 30], [1.5, -40, 60]], 700, 560, 840, 1380, 470, '#6fffe9');
const EscTiovivo: Esc = ({lt, dur}) => (
	<AbsoluteFill>
		<Fondo src={fondo('tiovivo')} lt={lt} dur={dur} enc={[[1.1, 0, 0], [1.25, -50, 20], [1.4, 40, 40]]} />
		<AbsoluteFill style={{background: 'conic-gradient(from 0deg at 50% 40%, #ff5fa822, transparent 10%, #5fd4ff22 20%, transparent 30%, #ffe65f22 40%, transparent 50%, #ff5fa822 60%, transparent 70%, #5fd4ff22 80%, transparent 90%)', transform: `rotate(${lt * 40}deg) scale(2)`}} />
		<Ambiente lt={lt} col="#ffb8e0" />
		<Personaje h="tiovivo" lt={lt} x={1280} y={560} s={820} desde={600} />
		<Cartel h="tiovivo" lt={lt} dur={dur} x={560} y={470} />
	</AbsoluteFill>
);

/** fragmento real de partida en la jugada del poder */
const momentoPoder = (r: number, n: number) => {
	const ronda = d.rondas[r];
	const plies = ronda.jugadas;
	const dur = ronda.dur - BRIEF;
	const step = Math.max(0.3, (dur - 2.2) / Math.max(1, plies.length));
	const usos = plies.map((m: any, k: number) => (m.suceso && SUCESO[m.suceso] ? k : -1)).filter((k: number) => k >= 0);
	const i = usos.length ? usos[Math.min(n, usos.length - 1)] : Math.floor(plies.length / 3);
	return {dur, plies, step, t0: (i + 1) * step - step * 0.15, resultado: ronda.resultado};
};
const escClip = (r: number, n: number): Esc => ({lt}) => {
	const m = momentoPoder(r, n);
	const h = HEROES[r - 1];
	const k = clamp01((lt - 0.1) / 0.2);
	return (
		<AbsoluteFill>
			<Partida r={r} t={m.t0 + lt * (m.step / 2.1) * 1.4} dur={m.dur} plies={m.plies} resultado={m.resultado} />
			<div style={{position: 'absolute', left: 60, top: 60, background: COL[h][0], border: '5px solid #000', borderRadius: 12, padding: '10px 30px', fontFamily: FONT, fontSize: 52, color: '#000', transform: `scale(${k ? 1 + 0.5 * Math.pow(1 - k, 3) : 0}) rotate(-2deg)`, transformOrigin: 'left top', boxShadow: '0 10px 0 rgba(0,0,0,.5)'}}>NÚMERO {r}</div>
		</AbsoluteFill>
	);
};

/** lo que ve la maquina: monitor frio que escanea piezas "normales"; un fallo de señal deja ver lo que hay */
const INICIAL = ['rnbqkbnr', 'pppppppp', '', '', '', '', 'PPPPPPPP', 'RNBQKBNR'];
const EscMaquina: Esc = ({lt, dur}) => {
	const scan = (lt * 0.9) % 1;
	const glitch = (lt > 3.4 && lt < 3.62) || (lt > 4.5 && lt < 4.62);
	const zoom = 1 + lt / dur * 0.15;
	const C = 118;
	const lineas = ['PIEZAS: NORMALES', 'AMENAZAS: 0'];
	return (
		<AbsoluteFill style={{background: '#020910', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${zoom}) translateX(${glitch ? 18 : 0}px)`, transformOrigin: '50% 50%'}}>
				<div style={{position: 'absolute', left: 488, top: 68, filter: glitch ? 'none' : 'grayscale(1) brightness(.8) sepia(1) hue-rotate(160deg) saturate(2.5)'}}>
					<Casillas x={0} y={0} c={C} />
					{INICIAL.map((fila, f) => fila.split('').map((g, c) => <PiezaLlana key={`${f}${c}`} tipo={g} x={c * C} y={f * C} s={C} blanca={g === g.toUpperCase()} />))}
					{glitch && HEROES.map((h, i) => <Img key={h} src={heroe(h)} style={{position: 'absolute', left: [0, 2, 0, 1, 3][i] * C - 30 + i * 0, top: 6 * C - 50, width: 160, height: 160, objectFit: 'contain', transform: `translateX(${[1, 2, 4, 6, 3][i] * C - [0, 2, 0, 1, 3][i] * C}px)`}} />)}
				</div>
				<div style={{position: 'absolute', left: 488, top: 68 + scan * 944, width: 944, height: 40, background: 'linear-gradient(180deg, transparent, #5fd4ff88, transparent)'}} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.25) 0 2px, transparent 2px 5px)', pointerEvents: 'none'}} />
			<div style={{position: 'absolute', left: 1530, top: 430, fontFamily: 'Consolas, monospace', fontSize: 34, color: '#5fd4ff', lineHeight: 1.7, textShadow: '0 0 14px #5fd4ff'}}>
				{lineas.map((l, i) => {
					const n = Math.floor(clamp01((lt - 0.3 - i * 0.7) / 0.6) * l.length);
					return <div key={i}>{l.slice(0, n)}{n > 0 && n < l.length ? '█' : ''}</div>;
				})}
			</div>
			{glitch && <AbsoluteFill style={{background: '#ff3b4a', mixBlendMode: 'screen', opacity: 0.25}} />}
		</AbsoluteFill>
	);
};

/** el desfile: uno por ronda, el mas flojo primero, y al final los cinco juntos */
const EscDesfile: Esc = ({lt, dur}) => {
	const juntos = clamp01((lt - 3.6) / 0.5);
	return (
		<AbsoluteFill>
			<Fondo src={fondo('carpa')} lt={lt} dur={dur} enc={[[1.5, 0, 160], [1.35, 0, 120], [1.15, 0, 60]]} filtro={`brightness(${0.6 + juntos * 0.4})`} />
			{juntos > 0 && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 60%, #ffd34d66, transparent 55%)', opacity: juntos}} />}
			<Ambiente lt={lt} col="#ffe7a8" />
			{HEROES.map((h, i) => {
				const k = easeOut((lt - 0.2 - i * 0.55) / 0.45);
				const s = lerp(330, 430, juntos);
				const x = lerp(220 + i * 370, 260 + i * 350, juntos);
				return <Img key={h} src={heroe(h)} style={{position: 'absolute', left: x - s / 2, top: 600 - s / 2 + (1 - k) * 500 - juntos * 40 + Math.sin(lt * 3 + i) * 8, width: s, height: s, objectFit: 'contain', opacity: k, filter: `drop-shadow(0 0 ${20 + juntos * 30}px ${COL[h][0]})`}} />;
			})}
		</AbsoluteFill>
	);
};

const EscTitulo: Esc = ({lt, dur}) => (
	<AbsoluteFill>
		<Fondo src={fondo('tiovivo')} lt={lt} dur={dur} enc={[[1.3, 0, 0], [1.4, 0, 0]]} filtro="blur(8px) brightness(.4)" />
		<TituloKinetico t={lt} at={0.05} palabras={['AJEDREZ,', 'PERO']} x={960} y={250} s={110} c="#ffffff" />
		<TituloKinetico t={lt} at={0.35} palabras={['MIS', 'PIEZAS', 'SON', 'UN']} x={960} y={420} s={110} c="#ffffff" />
		<TituloKinetico t={lt} at={0.95} palabras={['CARNAVAL']} x={960} y={640} s={170} c="#ffd34d" />
		<TituloKinetico t={lt} at={1.2} palabras={['ABANDONADO']} x={960} y={850} s={170} c="#ffd34d" />
	</AbsoluteFill>
);

type Tr = 'confeti' | 'cristal' | 'mazo' | 'niebla' | 'giro' | 'flash' | null;
type Beat = {a: number; E: Esc; tr?: Tr; trDur?: number};
const BEATS: Beat[] = [
	{a: 0.0, E: EscVerja},
	{a: 8.73, E: EscSombras},
	{a: 14.25, E: EscPayaso, tr: 'confeti', trDur: 0.9},
	{a: 17.41, E: EscBarbuda, tr: 'cristal', trDur: 0.7},
	{a: 20.93, E: EscForzudo, tr: 'mazo', trDur: 0.6},
	{a: 24.97, E: EscAdivina, tr: 'niebla', trDur: 1.0},
	{a: 28.28, E: EscTiovivo, tr: 'giro', trDur: 0.7},
	{a: 29.62, E: escClip(1, 0)},
	{a: 31.72, E: escClip(2, 0)},
	{a: 33.82, E: escClip(3, 0)},
	{a: 35.92, E: escClip(4, 0)},
	{a: 38.02, E: escClip(5, 0)},
	{a: 40.13, E: EscMaquina},
	{a: 45.68, E: EscDesfile},
	{a: 53.55, E: EscTitulo},
];

/** la transicion de salida de una escena la define el poder de ESA escena (tr de la siguiente beat = como se entra) */
export const Intro: React.FC<{t: number; dur?: number}> = ({t, dur = 56.1}) => {
	let i = 0;
	while (i + 1 < BEATS.length && t >= BEATS[i + 1].a) i++;
	const b = BEATS[i];
	const fin = i + 1 < BEATS.length ? BEATS[i + 1].a : dur;
	const du = fin - b.a;
	const lt = t - b.a;
	const sal = b.tr;
	const trDur = b.trDur ?? 0;
	const prev = BEATS[i - 1]?.tr;
	const kSal = trDur ? clamp01((lt - (du - trDur)) / trDur) : 0;
	const escena = <b.E lt={lt} dur={du} />;
	const ent = clamp01(1 - lt / 0.14);

	let out: React.ReactNode = escena;
	if (sal === 'cristal' && kSal > 0) {
		const N = BEATS[i + 1];
		out = (<><N.E lt={0} dur={(BEATS[i + 2]?.a ?? dur) - N.a} /><Romper k={kSal} escena={escena} /></>);
	} else if (sal === 'giro' && kSal > 0) {
		const N = BEATS[i + 1];
		out = (<><N.E lt={0} dur={(BEATS[i + 2]?.a ?? dur) - N.a} /><AbsoluteFill style={{transform: `rotate(${easeIn(kSal) * 200}deg) scale(${1 - easeIn(kSal) * 0.95})`, opacity: 1 - easeIn((kSal - 0.7) / 0.3)}}>{escena}</AbsoluteFill></>);
	}
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			{out}
			{sal === 'confeti' && kSal > 0 && <Confeti k={kSal} col={COL.payaso[0]} />}
			{sal === 'mazo' && kSal > 0 && <Mazazo k={kSal} col={COL.forzudo[0]} />}
			{sal === 'niebla' && kSal > 0 && <Niebla k={kSal} col="#8fe8de" />}
			{(prev === 'confeti' || prev === 'mazo') && <AbsoluteFill style={{background: prev === 'confeti' ? COL.payaso[0] : '#fff3e0', opacity: clamp01(1 - lt / 0.35)}} />}
			{prev === 'niebla' && <Niebla k={clamp01(1 - lt / 0.6)} col="#8fe8de" />}
			{i > 0 && !prev && <AbsoluteFill style={{background: '#fff', opacity: ent * 0.6}} />}
		</AbsoluteFill>
	);
};


