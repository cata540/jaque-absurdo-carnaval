export const ORDEN = [1, 2, 3, 4, 5, 6];
export type Info = {nombre: string; poder: string; corto: string; imagen: string; marcador: [number, number]};
export const INFO: Record<number, Info> = {
	1: {nombre: 'LA CEREBRO', poder: 'Aterriza en cualquier casilla vacía y pone una carga que revienta todo lo que la toque', imagen: 'images/atraco/cerebro_fal.png', marcador: [0, 1]},
	2: {nombre: 'EL MÚSCULO', poder: 'Al golpear, el impacto revienta también todo lo que toque esa misma casilla', imagen: 'images/atraco/musculo_fal.png', marcador: [0, 2]},
	3: {nombre: 'LA CONDUCTORA', poder: 'Embiste y arrasa toda su fila y su columna, sin distinguir bando', imagen: 'images/atraco/conductora_fal.png', marcador: [1, 2]},
	4: {nombre: 'EL HACKER', poder: 'Hackea sin moverse a tres casillas o menos, sin recarga', imagen: 'images/atraco/hacker_fal.png', marcador: [1, 3]},
	5: {nombre: 'EL CERRAJERO', poder: 'Una vez por partida, su trampa destruye a quien intente comérsela', imagen: 'images/atraco/cerrajero_fal.png', marcador: [2, 3]},
	6: {nombre: 'LA BANDA', poder: 'El Golpe Perfecto: con los cinco listos a la vez, se lleva todo lo fichado', imagen: '', marcador: [3, 3]},
};
export const PERSONAJES: Record<number, string[]> = {1: ['cerebro'], 2: ['musculo'], 3: ['conductora'], 4: ['hacker'], 5: ['cerrajero'], 6: ['cerebro', 'musculo', 'conductora', 'hacker', 'cerrajero']};
export const IMAGEN: Record<string, string> = {cerebro: 'images/atraco/cerebro_fal.png', musculo: 'images/atraco/musculo_fal.png', conductora: 'images/atraco/conductora_fal.png', hacker: 'images/atraco/hacker_fal.png', cerrajero: 'images/atraco/cerrajero_fal.png'};
export const etiqueta = (r: number) => (r <= 5 ? ['PRIMER', 'SEGUNDO', 'TERCER', 'CUARTO', 'QUINTO'][r - 1] + ' MIEMBRO' : 'EL GOLPE PERFECTO');
export const previo = (r: number): [number, number] => { const i = ORDEN.indexOf(r); return i > 0 ? INFO[ORDEN[i - 1]].marcador : [0, 0]; };
