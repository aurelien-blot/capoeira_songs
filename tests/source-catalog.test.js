import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState,normalizeBackup,validSong} from '../src/model.js';
import {mergeCatalog,TRADITIONAL} from '../src/traditional.js';
import {mergeSourceCatalog,readSourceCatalog} from '../src/source-catalog.js';
const song=(id,text='Um texto de teste')=>({id,title:'Mesmo título',type:'other',tags:[],sections:[{id:'p1',type:'verse',text,translations:{}}],rights:'Droits non vérifiés',localCatalog:true,editable:false,sources:[{name:'Source de test',pages:[1]}]});
const pack=(...songs)=>({format:'capoeira-songs-collection',version:1,songs});
test('ancienne référence avec une note seule : conservée sans favori',()=>{
  const old={id:'legacy',title:'Ancien titre',reference:true,editable:false,type:'other',tags:[],sections:[],source:'https://example.org',notes:'Ma note seule'};
  const next=mergeCatalog({...initialState(),songs:[old]});
  assert.equal(next.songs.find(s=>s.id==='legacy').notes,'Ma note seule');
});
test('migration locale automatique : favoris, notes, groupes, statuts et évaluations conservés',()=>{
  const state=mergeCatalog(initialState());const first=state.songs[0];first.notes='Ma note personnelle';
  state.favorites=[first.id];state.flags={[first.id]:'learn'};state.groups=[{id:'g',name:'Cours',code:'123',songIds:[first.id]}];
  state.ratings={'2026-11':{[first.id]:{value:5,at:'2026-11-30T12:00:00Z'}}};
  const before=structuredClone(state),collection=pack(song('local-1'),song('local-2','Une variante différente'));
  const next=mergeSourceCatalog(mergeCatalog(normalizeBackup(state)),collection);
  assert.equal(next.songs.length,before.songs.length+2);assert.equal(next.songs[0].notes,'Ma note personnelle');
  for(const field of ['favorites','flags','ratings','groups'])assert.deepEqual(next[field],before[field]);
  assert.deepEqual(state,before);assert.deepEqual(mergeSourceCatalog(next,collection),next);
  assert.equal(normalizeBackup(next).songs.length,next.songs.length);
});
test('doublon exact : provenance réunie sans changer identifiant ni note ; variantes conservées',()=>{
  const old=song('old');old.notes='Personnel';const state={songs:[old],favorites:['old']};
  const next=mergeSourceCatalog(state,pack(song('new'),song('accent','Um téxto de teste'),song('punctuation','Um texto de teste!')));
  assert.equal(next.songs.length,3);assert.equal(next.songs[0].id,'old');assert.equal(next.songs[0].notes,'Personnel');assert.deepEqual(next.favorites,['old']);
  assert.deepEqual(next.songs[0].catalogAliases,['new']);
});
test('pas de source : chargement normal ; catalogue invalide refusé',async()=>{
  assert.equal(await readSourceCatalog(async()=>({status:404})),null);
  await assert.rejects(()=>readSourceCatalog(async()=>({ok:true,json:async()=>pack({})})),/invalide/);
  assert.deepEqual(await readSourceCatalog(async()=>({ok:true,json:async()=>pack(song('a'))})),pack(song('a')));
});
test('le catalogue local ne déclare jamais les compositions du domaine public',()=>{
  const next=mergeSourceCatalog({songs:[]},pack(song('a')));
  assert.ok(next.songs.every(validSong));assert.equal(next.songs[0].traditional,undefined);
});
