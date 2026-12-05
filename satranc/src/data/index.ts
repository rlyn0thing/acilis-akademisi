import { italian } from './openings/italian';
import { ruy } from './openings/ruy';
import { london } from './openings/london';
import { queens } from './openings/queens';
import { sicilian } from './openings/sicilian';
import { french } from './openings/french';
import { caro } from './openings/caro';
import { kingsIndian } from './openings/kingsindian';
import { addExtraLines } from './extra';
import type { Opening } from './types';

export const OPENINGS: Opening[] = [italian, ruy, london, queens, sicilian, french, caro, kingsIndian];
addExtraLines(OPENINGS);
export const openingById = (id: string) => OPENINGS.find((o) => o.id === id);
export * from './types';
