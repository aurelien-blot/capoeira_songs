import {existsSync,readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
export function buildLocalCatalog(){
  const configPath=resolve(root,'private/local-config.json');
  const config=existsSync(configPath)?JSON.parse(readFileSync(configPath,'utf8')):{};
  const source=resolve(root,process.env.CAPOEIRA_SOURCES||config.sources||'private/sources');
  const output=resolve(root,'src/generated');
  const files=existsSync(source)?readdirSync(source).filter(f=>/\.(pdf|json)$/i.test(f)).sort():[];
  if(!files.length){console.log('Recueils locaux absents : catalogue de base uniquement.');return {status:'missing'};}
  const hash=createHash('sha256').update(readFileSync(resolve(root,'scripts/extract_catalog.py')));
  for(const file of files)hash.update(file).update(readFileSync(resolve(source,file)));
  const fingerprint=hash.digest('hex'),stamp=resolve(output,'fingerprint');
  if(existsSync(stamp)&&readFileSync(stamp,'utf8')===fingerprint&&existsSync(resolve(output,'catalog.json'))&&existsSync(resolve(output,'report.json')))return {status:'cached'};
  const python=process.env.CAPOEIRA_PYTHON||config.python;
  const candidates=python?[[python,[]]]:process.platform==='win32'?[['py',['-3']],['python',[]]]:[['python3',[]],['python',[]]];
  let detail='';
  for(const [exe,prefix] of candidates){
    const probe=spawnSync(exe,[...prefix,'-c','import pdfplumber'],{encoding:'utf8',windowsHide:true});
    if(probe.status!==0){detail=probe.stderr||probe.error?.message||'';continue;}
    const result=spawnSync(exe,[...prefix,resolve(root,'scripts/extract_catalog.py'),'--sources',source,'--output',output],{encoding:'utf8',windowsHide:true,env:{...process.env,PYTHONIOENCODING:'utf-8'}});
    if(result.status!==0)throw Error('Extraction locale échouée : '+(result.stderr||result.error?.message));
    mkdirSync(output,{recursive:true});writeFileSync(stamp,fingerprint);console.log(result.stdout.trim());return {status:'built'};
  }
  throw Error('Les recueils sont présents mais Python avec pdfplumber est introuvable. Configurer CAPOEIRA_PYTHON ou private/local-config.json. '+detail);
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))buildLocalCatalog();
