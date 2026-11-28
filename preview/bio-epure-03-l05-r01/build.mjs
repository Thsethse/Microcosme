import {resolve} from 'node:path';
import {buildCommandPreview} from '../bio-epure-03-l02-r01/build.mjs';

buildCommandPreview(process.argv[2] && resolve(process.argv[2]), {
  mission: 'BIO-EPURE-03-L05-R01',
  proceduralFace: true,
  globalSkin: true,
  report: 'https://github.com/Thsethse/Microcosme/blob/codex/bio-epure-03-l05-r01/docs/ai/bio-epure-03/l05/RECETTE_IPAD.md',
  reportLabel: 'Recette finale sur iPad'
});
