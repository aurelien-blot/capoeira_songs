import {test} from 'node:test';import assert from 'node:assert/strict';import {initialState,matches,cloneSong,createGroup,createSong,validSong,toggle,setFlag,normalizeBackup,LANGUAGES} from '../src/model.js';
test('catalogue de démonstration valide et identifié',()=>{const s=initialState();assert.equal(s.songs.length,4);assert.ok(s.songs.every(x=>x.demo&&!x.editable&&validSong(x)));assert.ok(Object.keys(LANGUAGES).length>10);});
test('recherche sans accents et filtrage combiné',()=>{const s=initialState().songs[0];assert.ok(matches(s,'respeito roda','Roda','corrido'));assert.ok(matches(s,'entrainement','',''));assert.ok(!matches(s,'roda','Ginga',''));});
test('duplication indépendante, sections et identifiants distincts',()=>{const s=initialState().songs[0],copy=cloneSong(s);assert.notEqual(copy.id,s.id);assert.equal(copy.originId,s.id);assert.ok(copy.editable);assert.notEqual(copy.sections[0].id,s.sections[0].id);copy.sections[0].translations.fr='modifié';assert.notEqual(s.sections[0].translations.fr,'modifié');});
test('création et validation des chants',()=>{const s=createSong();assert.ok(!validSong(s));s.title='Test';s.sections.forEach(p=>p.text='Test');assert.ok(validSong(s));});
test('favoris et flags',()=>{assert.deepEqual(toggle(['a'],'a'),[]);assert.deepEqual(toggle([],'a'),['a']);const map={};setFlag(map,'a','learn');assert.equal(map.a,'learn');setFlag(map,'a','');assert.deepEqual(map,{});});
test('groupe et sauvegarde : références orphelines retirées',()=>{const s=initialState(),g=createGroup('  Cours  ');assert.equal(g.name,'Cours');assert.equal(g.code.length,8);g.songIds=['demo-1','bad'];s.groups=[g];s.favorites=['bad','demo-1'];s.flags={'bad':'learn','demo-1':'known'};const r=normalizeBackup(JSON.parse(JSON.stringify(s)));assert.deepEqual(r.groups[0].songIds,['demo-1']);assert.deepEqual(r.favorites,['demo-1']);assert.deepEqual(r.flags,{'demo-1':'known'});});
test('refuse un fichier invalide',()=>{assert.throws(()=>normalizeBackup({version:2,songs:[]}));assert.throws(()=>normalizeBackup({version:1,songs:[{}]}));});

import {TRADITIONAL,mergeCatalog as mergeTraditional} from '../src/traditional.js';
test('traditional songs have sources, lyrics and aligned translations',()=>{assert.equal(TRADITIONAL.length,41);assert.ok(TRADITIONAL.every(s=>validSong(s)&&s.traditional&&s.source&&s.sections.every(p=>p.text&&p.translations.fr&&p.translations.en&&p.translations.es)));});
test('catalog migration upgrades reference IDs and preserves favorites',()=>{const s=initialState();s.songs.push({id:'ref-marinheiro-so',title:'Marinheiro Só',type:'corrido',tags:[],sections:[],source:'https://example.org',reference:true,editable:false});s.favorites=['ref-marinheiro-so'];const next=mergeTraditional(s);assert.equal(next.songs.find(x=>x.id==='ref-marinheiro-so').reference,false);assert.deepEqual(next.favorites,s.favorites);assert.equal(mergeTraditional(next).songs.length,next.songs.length);});

import {sectionLabels} from '../src/model.js';
test('numérotation distincte des couplets et des chœurs identiques',()=>{const sections=[{type:'verse',text:'A'},{type:'chorus',text:'Resposta'},{type:'verse',text:'B'},{type:'chorus',text:' resposta  '},{type:'chorus',text:'Outra resposta'},{type:'verse',text:'C'},{type:'chorus',text:'Resposta'}];assert.deepEqual(sectionLabels(sections),['Couplet 1','Chœur 1','Couplet 2','Chœur 1','Chœur 2','Couplet 3','Chœur 1']);});
test('migration : seul le statut chanson est conservé',()=>{const s=initialState();s.flags={'demo-1':'known'};s.sectionFlags={'demo-1:a':'learn','demo-2:a':'review','demo-3:a':'known','demo-4:a':'known'};const next=normalizeBackup(s);assert.equal(next.flags['demo-1'],'known');assert.equal(next.flags['demo-2'],'review');assert.equal(next.flags['demo-3'],'known');assert.equal(next.flags['demo-4'],undefined);assert.equal(Object.hasOwn(next,'sectionFlags'),false);});

import {monthKey,rateSong,monthlyTop} from '../src/model.js';
test('notes mensuelles : mise à jour, suppression, top 5 et isolation du mois',()=>{const s=mergeTraditional(initialState());const songs=s.songs.filter(x=>x.traditional).slice(0,6);const d=new Date(2026,10,15,12);songs.forEach((x,i)=>rateSong(s,x.id,i===0?5:3,d));assert.equal(monthKey(d),'2026-11');assert.equal(monthlyTop(s,d).length,5);assert.equal(monthlyTop(s,d)[0].song.id,songs[0].id);assert.equal(monthlyTop(s,new Date(2026,11,1)).length,0);assert.equal(rateSong(s,songs[0].id,6,d),false);rateSong(s,songs[0].id,0,d);assert.ok(!monthlyTop(s,d).some(x=>x.song.id===songs[0].id));assert.deepEqual(normalizeBackup(JSON.parse(JSON.stringify(s))).ratings,s.ratings);});

test('fresh catalogue has only complete readable songs; legacy favorites preserved',()=>{const fresh=mergeTraditional(initialState());assert.equal(fresh.songs.length,TRADITIONAL.length);assert.ok(fresh.songs.every(s=>!s.reference&&!s.demo&&s.sections.length&&s.sections.every(p=>p.text.trim())));const old=initialState();const ref={id:'old-ref',title:'Old reference',type:'corrido',tags:[],sections:[],source:'https://example.org',reference:true,editable:false};old.songs.push(ref,{...ref,id:'unused'});old.favorites=['old-ref'];const next=mergeTraditional(old);assert.ok(next.songs.some(s=>s.id==='old-ref'));assert.ok(!next.songs.some(s=>s.id==='unused'));assert.deepEqual(next.favorites,['old-ref']);});

import {mergeSongCollection} from '../src/model.js';
test('import recueil non destructif, doublons de paroles, variantes et réimport idempotent',()=>{
 const s=mergeTraditional(initialState()); const original=s.songs[0];
 s.favorites=[original.id];s.flags={[original.id]:'learn'};s.groups=[{id:'g',name:'Roda',code:'ABC',songIds:[original.id]}];
 const exact={...structuredClone(original),id:'import-1'};
 const variant={...structuredClone(original),id:'import-2',imported:true,sections:[{id:'p1',type:'verse',text:'Outra versão para testar',translations:{}}]};
 const samba={...structuredClone(variant),id:'import-3',title:'Samba test',type:'samba',sections:[{id:'p1',type:'verse',text:'Outro texto',translations:{}}]};
 const pack={format:'capoeira-songs-collection',version:1,songs:[exact,variant,samba]};
 const result=mergeSongCollection(s,pack);
 assert.equal(result.added,2);assert.equal(result.skipped,1);assert.equal(result.variants,1);
 assert.deepEqual(result.state.favorites,s.favorites);assert.deepEqual(result.state.flags,s.flags);assert.deepEqual(result.state.groups,s.groups);
 assert.equal(mergeSongCollection(result.state,pack).added,0);
 assert.equal(normalizeBackup(result.state).songs.length,result.state.songs.length);
 assert.throws(()=>mergeSongCollection(s,{...pack,songs:[{...samba,sections:[]}]}));
});
test('les variations de ponctuation et accents ne créent pas un nouveau numéro de chœur',()=>{
 assert.deepEqual(sectionLabels([{type:'chorus',text:'Adão, Adão?'},{type:'chorus',text:'Adão Adão'},{type:'chorus',text:'Adão'}]),['Chœur 1','Chœur 1','Chœur 2']);
});
