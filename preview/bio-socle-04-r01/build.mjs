import {buildSync} from 'esbuild';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {adultGeneratorVersion,adultProfileVersion} from '../../bio-yeux-01/adult-generation-profile.mjs';
import {populationVersion} from './population.mjs';
import {skinResidentVersion,skinRenderVersion} from '../../bio-yeux-01/resident.mjs';

if (!process.argv[2]) throw new Error('Indiquez le répertoire de sortie.');
const target=resolve(process.argv[2]);
const source=fileURLToPath(new URL('.',import.meta.url));
const root=resolve(source,'../..');
const sha=content=>createHash('sha256').update(content).digest('hex');
const bundle=buildSync({absWorkingDir:root,entryPoints:[join(source,'app.mjs')],bundle:true,write:false,
  platform:'browser',format:'iife',target:'safari15.4'}).outputFiles[0].contents;
const startup='clairiere-'+sha(bundle).slice(0,16)+'.js';
const files={
  [startup]:bundle,
  'style.css':readFileSync(join(source,'style.css')),
  'index.html':readFileSync(join(source,'index.html'),'utf8').replace('src="app.js"',`src="${startup}"`)
};
mkdirSync(target,{recursive:true});
for(const [name,bytes] of Object.entries(files)) writeFileSync(join(target,name),bytes);
const manifest={mission:'BIO-SOCLE-04-R01',
  sourceCommit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),
  baseline:'f4556db7537ba665f0c2f64acc21bd26ce58da79',
  generatorVersion:adultGeneratorVersion,profileVersion:adultProfileVersion,dataVersion:skinResidentVersion,populationVersion,renderVersion:skinRenderVersion,
  startup,files:Object.entries(files).map(([path,content])=>({path,sha256:sha(content)}))};
writeFileSync(join(target,'version.json'),JSON.stringify(manifest,null,2)+'\n');
