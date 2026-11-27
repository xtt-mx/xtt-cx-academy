import type { Brand } from '../data/event';
import { asset } from './asset';

/** Logos del ecosistema (monocromos vía CSS mask). ratio = ancho/alto; scale iguala el peso óptico. */
export const brands: Record<Brand, { label: string; src: string; ratio: number; scale: number }> = {
  five9: { label: 'Five9', src: asset('brand/five9.svg'), ratio: 3.0, scale: 1 },
  heynow: { label: 'Heynow', src: asset('brand/heynow-wordmark.webp'), ratio: 4.0, scale: 0.95 },
  khomp: { label: 'Khomp', src: asset('brand/khomp.svg'), ratio: 3.3, scale: 1.3 },
};
