import {deriveAdultSeeds, generateAdult} from '../../bio-yeux-01/adult-generator.mjs';
import {parseResident} from '../../bio-yeux-01/resident.mjs';

export function createBoard(seed, ids) {
  if (ids.length !== 12 || new Set(ids).size !== ids.length) throw new Error('Douze identités distinctes sont requises.');
  return deriveAdultSeeds(seed,12).map((individualSeed,index)=>
    generateAdult({id:ids[index],seed:individualSeed}).resident);
}

export const importIndividual = parseResident;
