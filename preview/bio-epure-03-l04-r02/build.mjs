import {resolve} from 'node:path';
import {buildCommandPreview} from '../bio-epure-03-l02-r01/build.mjs';

buildCommandPreview(process.argv[2] && resolve(process.argv[2]), {
  mission: 'BIO-EPURE-03-L04-R02',
  proceduralFace: true,
  globalSkin: true,
  report: 'https://github.com/Thsethse/Microcosme/blob/codex/bio-epure-03-l04-r02/docs/ai/bio-epure-03/l04/RAPPORT_R02.md',
  reportLabel: 'Rapport de pigmentation et recette iPad'
});
