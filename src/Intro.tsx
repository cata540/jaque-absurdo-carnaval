import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {COL, NOMBRE} from './Comun';

const HEROES = ['payaso', 'barbuda', 'forzudo', 'adivina', 'tiovivo'];
const ZONA_W = 1500;
const GATE = 900;
const COLA = 500;
const MUNDO_W = GATE + ZONA_W * HEROES.length + COLA;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeInOut = (x: number) => { x = clamp01(x); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

/** cielo nocturno de feria: degradado profundo + luna velada, fijo en pantalla (no viaja con el mundo) */
const Cielo: React.FC = () => (
	<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 30% 0%, #1a1038 0%, #070615 55%, #020208 100%)'}}>
		<div style={{position: 'absolute', left: '72%', top: '10%', width: 140, height: 140, borderRadius: '50%', background: 'radial-gradient(circle, #cfd9ff 0%, #8fa0d8 55%, transparent 75%)', opacity: 0.5, filter: 'blur(1px)'}} />
	</div>
);

/** silueta de atraccion/carpa propia de cada zona, construida en CSS, para que el mundo tenga una forma distinta en cada tramo del paseo */
const Silueta: React.FC<{h: string; col: string}> = ({h, col}) => {
	const base: React.CSSProperties = {position: 'absolute', bottom: 0, opacity: 0.9};
	if (h === 'payaso') return (
		<div style={{...base, left: GATE + ZONA_W * 0 + 300, width: 420, height: 520}}>
			<div style={{position: 'absolute', bottom: 0, left: 0, width: 0, height: 0, borderLeft: '210px solid transparent', borderRight: '210px solid transparent', borderBottom: `480px solid #0d0416`}} />
			{[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', bottom: 0, left: 30 + i * 120, width: 0, height: 0, borderLeft: '45px solid transparent', borderRight: '45px solid transparent', borderBottom: '470px solid rgba(0,0,0,0)', borderTop: `0`, background: i % 2 ? col : 'transparent', clipPath: 'polygon(50% 0, 100% 100%, 0 100%)', opacity: 0.35}} />)}
			<div style={{position: 'absolute', bottom: 470, left: '50%', width: 14, height: 60, background: '#1a1a1a', transform: 'translateX(-50%)'}} />
		</div>
	);
	if (h === 'barbuda') return (
		<div style={{...base, left: GATE + ZONA_W * 1 + 280, width: 460, height: 500, background: '#0c0616', clipPath: 'polygon(10% 100%, 5% 30%, 30% 5%, 70% 5%, 95% 30%, 90% 100%)'}}>
			{Array.from({length: 5}).map((_, i) => <div key={i} style={{position: 'absolute', left: 60 + i * 70, top: 90 + (i % 2) * 40, width: 34, height: 90, background: `linear-gradient(180deg, ${col}55, transparent)`, transform: `rotate(${(i - 2) * 6}deg)`}} />)}
		</div>
	);
	if (h === 'forzudo') return (
		<div style={{...base, left: GATE + ZONA_W * 2 + 320, width: 180, height: 620, background: 'linear-gradient(180deg, #171013, #0c0810)'}}>
			<div style={{position: 'absolute', top: -40, left: '50%', width: 120, height: 40, borderRadius: '50%', background: col, opacity: 0.5, transform: 'translateX(-50%)'}} />
			<div style={{position: 'absolute', top: 0, left: '50%', width: 6, height: 620, background: '#2a2020', transform: 'translateX(-50%)'}} />
		</div>
	);
	if (h === 'adivina') return (
		<div style={{...base, left: GATE + ZONA_W * 3 + 300, width: 420, height: 460, background: '#0c0816', clipPath: 'polygon(0 100%, 0 40%, 50% 0, 100% 40%, 100% 100%)'}}>
			<div style={{position: 'absolute', left: '50%', top: 120, width: 70, height: 70, borderRadius: '50%', background: `radial-gradient(circle, ${col}55, transparent 70%)`, transform: 'translateX(-50%)'}} />
		</div>
	);
	return (
		<div style={{...base, left: GATE + ZONA_W * 4 + 260, width: 520, height: 540}}>
			<div style={{position: 'absolute', bottom: 0, left: '50%', width: 480, height: 480, borderRadius: '50%', border: `30px solid #140a1c`, transform: 'translateX(-50%)'}} />
			<div style={{position: 'absolute', bottom: 480, left: '50%', width: 10, height: 60, background: '#1a1a1a', transform: 'translateX(-50%)'}} />
		</div>
	);
};

/** elemento particular de cada heroe, flotando sin parar delante de su silueta: nunca el mismo efecto reciclado entre zonas */
const Elemento: React.FC<{h: string; t: number; col: string}> = ({h, t, col}) => {
	const cx = (() => {
		if (h === 'payaso') return GATE + ZONA_W * 0 + 540;
		if (h === 'barbuda') return GATE + ZONA_W * 1 + 520;
		if (h === 'forzudo') return GATE + ZONA_W * 2 + 440;
		if (h === 'adivina') return GATE + ZONA_W * 3 + 540;
		return GATE + ZONA_W * 4 + 530;
	})();
	if (h === 'payaso') return <>{Array.from({length: 14}).map((_, i) => {
		const fx = cx + ((i * 97) % 380) - 190, fy = 760 - ((i * 53 + t * 70) % 700);
		return <div key={i} style={{position: 'absolute', left: fx, top: fy, width: 10, height: 10, background: i % 2 ? col : '#ffd34d', transform: `rotate(${t * 140 + i * 40}deg)`, opacity: 0.85}} />;
	})}</>;
	if (h === 'barbuda') return <>{Array.from({length: 7}).map((_, i) => {
		const a = t * 0.6 + i * 1.3, fx = cx + Math.cos(a) * (70 + i * 10), fy = 560 + Math.sin(a) * 40 - i * 18;
		return <div key={i} style={{position: 'absolute', left: fx, top: fy, width: 22, height: 22, background: `linear-gradient(135deg, ${col}cc, #fff6)`, transform: `rotate(${a * 60}deg)`, clipPath: 'polygon(50% 0,100% 100%,0 100%)'}} />;
	})}</>;
	if (h === 'forzudo') return <>{Array.from({length: 10}).map((_, i) => {
		const a = (t * 220 + i * 61) % 360, r = 30 + (i * 17) % 90;
		return <div key={i} style={{position: 'absolute', left: cx + Math.cos(a * Math.PI / 180) * r, top: 640 + Math.sin(a * Math.PI / 180) * r * 0.6, width: 5, height: 5, borderRadius: '50%', background: col, opacity: 0.5 + 0.5 * Math.sin(t * 7 + i)}} />;
	})}</>;
	if (h === 'adivina') return <>{Array.from({length: 9}).map((_, i) => {
		const fx = cx + Math.sin(t * 0.5 + i * 0.8) * 90, fy = 560 - (i * 20) + Math.sin(t * 0.8 + i) * 16;
		return <div key={i} style={{position: 'absolute', left: fx, top: fy, width: 90 - i * 4, height: 46 - i * 2, borderRadius: '50%', background: col, opacity: 0.1 + 0.03 * i, filter: 'blur(4px)'}} />;
	})}</>;
	return <>{Array.from({length: 10}).map((_, i) => {
		const a = (i / 10) * Math.PI * 2 + t * 0.5, r = 210;
		const fx = cx + Math.cos(a) * r, fy = 460 + Math.sin(a) * r * 0.55;
		const on = (Math.sin(t * 5 + i * 2) > -0.3);
		return <div key={i} style={{position: 'absolute', left: fx, top: fy, width: 16, height: 16, borderRadius: '50%', background: on ? ['#ff5fa8', '#5fd4ff', '#ffe65f'][i % 3] : '#2a1c22', boxShadow: on ? `0 0 16px ${['#ff5fa8', '#5fd4ff', '#ffe65f'][i % 3]}` : 'none'}} />;
	})}</>;
};

/** cada heroe aparece desde la niebla a medida que la camara llega a su zona, con foco propio y cartel con su nombre (sin pop palabra por palabra) */
const HeroeZona: React.FC<{h: string; prog: number}> = ({h, prog}) => {
	const col = COL[h][0];
	const cx = (() => {
		if (h === 'payaso') return GATE + ZONA_W * 0 + 640;
		if (h === 'barbuda') return GATE + ZONA_W * 1 + 620;
		if (h === 'forzudo') return GATE + ZONA_W * 2 + 540;
		if (h === 'adivina') return GATE + ZONA_W * 3 + 640;
		return GATE + ZONA_W * 4 + 630;
	})();
	const ap = easeOut(prog);
	const yFloat = Math.sin(prog * 9) * 10;
	return (
		<div style={{position: 'absolute', left: cx, top: 0, width: 1, height: 1}}>
			<div style={{position: 'absolute', left: 0, top: -120, width: 620, height: 1200, background: `radial-gradient(ellipse 320px 900px at 50% 40%, ${col}33, transparent 70%)`, transform: 'translateX(-50%)', opacity: ap}} />
			<Img src={staticFile(`images/carnaval/${h}_fal.png`)} style={{position: 'absolute', left: -280, top: 60 + yFloat, width: 560, height: 560, objectFit: 'contain', transform: `translateY(${(1 - ap) * 120}px) scale(${0.8 + ap * 0.2})`, opacity: ap, filter: `drop-shadow(0 0 46px ${col})`}} />
			<div style={{position: 'absolute', left: -220, top: 650, width: 440, textAlign: 'center', opacity: clamp01((prog - 0.35) * 2.2)}}>
				<span style={{fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 46, color: col, letterSpacing: 4, textShadow: `0 0 18px ${col}, 0 4px 0 #000`}}>{NOMBRE[h]}</span>
			</div>
		</div>
	);
};

/** niebla baja que se arrastra sola por el suelo de toda la feria, continua, sin cortes */
const NieblaSuelo: React.FC<{t: number}> = ({t}) => (
	<div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', height: 260, overflow: 'hidden'}}>
		{Array.from({length: 6}).map((_, i) => (
			<div key={i} style={{position: 'absolute', left: ((i * 500 - t * 40) % 2400) - 600, bottom: -40 + i * 8, width: 900, height: 160, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(230,230,245,0.09), transparent 70%)', filter: 'blur(6px)'}} />
		))}
	</div>
);

/** cartel roto de la feria, titulo final: tubo de neon encendiendose a tirones, nunca palabra a palabra */
const TituloNeon: React.FC<{t: number}> = ({t}) => {
	const flickerSeed = [0, 0.08, 0.1, 0.22, 0.24, 0.5, 1][Math.min(6, Math.floor(t * 9))] ?? 1;
	const on = t > 0.15 ? (Math.sin(t * 47) > -0.7 || t > 0.9) : false;
	const op = t < 0.15 ? 0 : on ? 1 : 0.35;
	const sub = clamp01((t - 1.1) * 1.6);
	return (
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #1a0e2e, #04030a 75%)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
			<NieblaSuelo t={t * 40} />
			<div style={{position: 'relative', textAlign: 'center', opacity: op}}>
				<div style={{fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 86, letterSpacing: 10, color: '#ff5fa8', textShadow: '0 0 12px #ff5fa8, 0 0 40px #ff2f8a, 0 0 90px #ff2f8a'}}>AJEDREZ, PERO</div>
				<div style={{fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 86, letterSpacing: 6, color: '#5fd4ff', textShadow: '0 0 12px #5fd4ff, 0 0 40px #2fb8ff, 0 0 90px #2fb8ff', marginTop: 10}}>MIS PIEZAS SON</div>
				<div style={{fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 100, letterSpacing: 4, color: '#ffe65f', textShadow: '0 0 14px #ffe65f, 0 0 46px #ffb83f, 0 0 100px #ffb83f', marginTop: 16}}>UN CARNAVAL ABANDONADO</div>
			</div>
			<div style={{marginTop: 40, opacity: sub, fontFamily: 'Georgia, serif', fontSize: 34, color: '#cfc8e8', letterSpacing: 3}}>cinco atracciones. cinco números. una sola función.</div>
		</AbsoluteFill>
	);
};

export const Intro: React.FC<{t: number; dur?: number}> = ({t, dur = 68.8}) => {
	const TITULO = 7.5;
	const viajeT = Math.max(10, dur - TITULO);
	if (t >= viajeT) return <TituloNeon t={t - viajeT} />;

	const travelProg = clamp01(t / viajeT);
	const camXmax = MUNDO_W - 1920;
	const camX = -easeInOut(travelProg) * camXmax;
	// balanceo vertical sutil continuo, como una camara al hombro sobre railes, nunca fijo
	const camY = Math.sin(t * 0.7) * 10;
	const camS = 1 + Math.sin(t * 0.33) * 0.015;

	// progreso de "llegada" de cada heroe: 0 cuando esta fuera de plano, 1 cuando centrado en el encuadre actual
	const centro = (cx: number) => clamp01(1 - Math.abs((cx + camX) - 960) / 700);

	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#04030a'}}>
			<Cielo />
			<div style={{position: 'absolute', left: 0, top: 0, width: MUNDO_W, height: 1080, transform: `translate(${camX}px, ${camY}px) scale(${camS})`}}>
				<div style={{position: 'absolute', left: 0, bottom: 0, width: MUNDO_W, height: 30, background: '#05040a'}} />
				{HEROES.map((h) => <Silueta key={h} h={h} col={COL[h][0]} />)}
				{HEROES.map((h) => <Elemento key={h} h={h} t={t} col={COL[h][0]} />)}
				{HEROES.map((h) => {
					const cx = h === 'payaso' ? GATE + ZONA_W * 0 + 640 : h === 'barbuda' ? GATE + ZONA_W * 1 + 620 : h === 'forzudo' ? GATE + ZONA_W * 2 + 540 : h === 'adivina' ? GATE + ZONA_W * 3 + 640 : GATE + ZONA_W * 4 + 630;
					return <HeroeZona key={h} h={h} prog={centro(cx)} />;
				})}
			</div>
			<NieblaSuelo t={t * 30} />
			<div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 220px rgba(0,0,0,.75)'}} />
			<div style={{position: 'absolute', left: 60, top: 50, fontFamily: 'Georgia, serif', fontSize: 28, color: '#b9a8e0', opacity: 0.8, letterSpacing: 2}}>quince años cerrado...</div>
		</AbsoluteFill>
	);
};
