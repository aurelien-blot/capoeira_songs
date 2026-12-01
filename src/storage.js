import {initialState,normalizeBackup} from './model.js';
import {mergeCatalog} from './traditional.js';
import {mergeSourceCatalog,readSourceCatalog} from './source-catalog.js';
import {withTranslations} from './translations.js';
import {reconcileCatalogue} from './catalog-audit.js';
export const sourceCatalog=await readSourceCatalog();
const KEY='capoeira-songs-v1';
export function load(){try{const raw=localStorage.getItem(KEY);return withTranslations(reconcileCatalogue(mergeSourceCatalog(mergeCatalog(raw?normalizeBackup(JSON.parse(raw)):initialState()),sourceCatalog)));}catch{return withTranslations(reconcileCatalogue(mergeSourceCatalog(mergeCatalog(initialState()),sourceCatalog)));}}
export function save(state){try{localStorage.setItem(KEY,JSON.stringify(state));return true;}catch{return false;}}
export function downloadJson(value,name){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
