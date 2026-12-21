export const ORDEN = [1, 2, 3, 4, 5, 6];
export type Info = {nombre: string; poder: string; corto: string; imagen: string; marcador: [number, number]};
export const INFO: Record<number, Info> = {
	1: {nombre: 'EL PAYASO', poder: 'Dispara su cañón en línea recta a cualquier distancia; revienta el blanco y las casillas pegadas a él', imagen: 'images/carnaval/payaso_fal.png', marcador: [0, 1]},
	2: {nombre: 'LA MUJER DEL ESPEJO', poder: 'Al comer, un cristal sale volando en diagonal y revienta lo primero que encuentre', imagen: 'images/carnaval/barbuda_fal.png', marcador: [0, 2]},
	3: {nombre: 'EL FORZUDO', poder: 'Golpea el suelo: las ocho casillas de alrededor quedan destruidas, sin distinguir bando', imagen: 'images/carnaval/forzudo_fal.png', marcador: [1, 2]},
	4: {nombre: 'LA ADIVINA', poder: 'Marca una casilla vacía en la niebla; lo que caiga ahí desaparece', imagen: 'images/carnaval/adivina_fal.png', marcador: [1, 3]},
	5: {nombre: 'EL TIOVIVO', poder: 'Una vez por partida, la música marea a todas las piezas negras un turno entero', imagen: 'images/carnaval/tiovivo_fal.png', marcador: [2, 3]},
	6: {nombre: 'LA FUNCIÓN', poder: 'Con los cinco a la vez disparados, se lleva todo lo que quede en el tablero', imagen: '', marcador: [3, 3]},
};
export const PERSONAJES: Record<number, string[]> = {1: ['payaso'], 2: ['barbuda'], 3: ['forzudo'], 4: ['adivina'], 5: ['tiovivo'], 6: ['payaso', 'barbuda', 'forzudo', 'adivina', 'tiovivo']};
export const IMAGEN: Record<string, string> = {payaso: 'images/carnaval/payaso_fal.png', barbuda: 'images/carnaval/barbuda_fal.png', forzudo: 'images/carnaval/forzudo_fal.png', adivina: 'images/carnaval/adivina_fal.png', tiovivo: 'images/carnaval/tiovivo_fal.png'};
export const etiqueta = (r: number) => (r <= 5 ? ['PRIMER', 'SEGUNDO', 'TERCER', 'CUARTO', 'QUINTO'][r - 1] + ' NÚMERO' : 'LA FUNCIÓN');
export const previo = (r: number): [number, number] => { const i = ORDEN.indexOf(r); return i > 0 ? INFO[ORDEN[i - 1]].marcador : [0, 0]; };
