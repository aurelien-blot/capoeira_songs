// Catalogue audit. Conservative: do not merge a song merely because titles match.
const normalized=text=>String(text??'').normalize('NFC').toLocaleLowerCase('pt').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const titleKey=text=>normalized(String(text??'').replace(/\s+[—–-]\s+(?:vers[aã]o|variante).*$/i,'')).normalize('NFD').replace(/\p{M}/gu,'');
const fingerprint=s=>normalized(s.sections.map(p=>p.text).join(' '));
const roleKey=s=>s.sections.flatMap(p=>p.text.split('\n').map(l=>[p.type,normalized(l)]).filter(z=>z[1])).map(z=>z.join(':')).join('|');
const unique=a=>[...new Set(a.filter(Boolean))];
const isCatalogue=s=>!s.editable&&!s.reference&&!s.demo;
const fixedIds=new Set(['local-cherbourg-bd086497e4c2e7b83866','local-lyrics-fbe9907bd3d81238292b','local-compendium-c8ce519e70ed86493524']);
export function correctSource(s){
 if(!fixedIds.has(s.id)||s.editable)return s;
 if(s.id==='local-cherbourg-bd086497e4c2e7b83866'&&s.sourceText){
  const rows=s.sourceText.split('\n').map(x=>x.trim()).filter(Boolean);let chorus='';const sections=[];
  for(const line of rows){const explicit=line.match(/^CORO\s*:\s*(.+)$/i);if(explicit){chorus=explicit[1];sections.push({type:'chorus',text:chorus});}else if(/^CORO$/i.test(line)&&chorus)sections.push({type:'chorus',text:chorus});else sections.push({type:'verse',text:line});}
  if(sections.length===16&&chorus){const existing=new Map(s.sections.map(p=>[normalized(p.text),p.translations||{}]));return {...s,sections:sections.map((p,i)=>({...p,id:'p'+(i+1),translations:existing.get(normalized(p.text))||{}})),chorusInstructions:[],auditNote:'Chœurs CORO explicitement résolus d’après le carnet Cherbourg p. 17.'};}
 }
 if(s.id==='local-lyrics-fbe9907bd3d81238292b'){return {...s,sections:s.sections.map(p=>({...p,text:p.text.replace(/\s*\(chorus\)/gi,'')})),auditNote:'Annotation anglaise de chœur retirée des paroles (capoeira_lyrics.pdf p. 25).'};}
 if(s.id==='local-compendium-c8ce519e70ed86493524'&&s.sections[0]?.type==='verse'){
  const lines=s.sections[0].text.split('\n');if(lines.length===2&&normalized(lines[0])===normalized(s.sections[1]?.text)){const p=s.sections[0];return {...s,sections:[{id:p.id,type:'chorus',text:lines[0],translations:{}},{id:'audit-verse-1',type:'verse',text:lines[1],translations:{}},...s.sections.slice(1)],auditNote:'Même texte que la version Capoeira Lyrics p. 52 ; le premier appel est aligné sur ce découpage.'};}
 }
 return s;
}
export function auditCatalogue(songs){
 const exact=new Map(),titles=new Map();
 for(const s of songs.filter(isCatalogue)){const f=fingerprint(s);if(f){const k=s.type+'|'+f;const group=exact.get(f)||[];group.push(s);exact.set(f,group);}const k=titleKey(s.title);if(k){const g=titles.get(k)||[];g.push(s);titles.set(k,g);}}
 const duplicates=[...exact.values()].filter(g=>g.length>1).map(g=>g.map(s=>({id:s.id,title:s.title,type:s.type,roles:roleKey(s)})));
 const variants=[...titles.values()].filter(g=>new Set(g.map(fingerprint)).size>1).map(g=>({title:g[0].title,ids:g.map(s=>s.id),titles:g.map(s=>s.title)}));
 return {total:songs.filter(isCatalogue).length,duplicates,variants};
}
function compatible(a,b){return fingerprint(a)===fingerprint(b)&&roleKey(a)===roleKey(b)&&(a.type===b.type||a.type==='other'||b.type==='other');}
function quality(s){return (s.traditional?100000:0)+(s.type!=='other'?10000:0)+s.sections.reduce((n,p)=>n+Object.keys(p.translations||{}).length,0);}
function mergePair(a,b){
 const sections=a.sections.map(p=>{const match=b.sections.find(q=>q.type===p.type&&normalized(q.text)===normalized(p.text));return {...p,translations:{...(match?.translations||{}),...p.translations}};});
 return {...a,sections,aliases:unique([...(a.aliases||[]),b.title,...(b.aliases||[])]).filter(x=>x!==a.title),catalogAliases:unique([...(a.catalogAliases||[]),b.id,...(b.catalogAliases||[])]),tags:unique([...(a.tags||[]),...(b.tags||[])]),sources:[...new Map([...(a.sources||[]),...(b.sources||[])].map(x=>[JSON.stringify(x),x])).values()],...(b.notes&&!a.notes?{notes:b.notes}:{})};
}
export function reconcileCatalogue(state){
 const source=state.songs.map(correctSource);const groups=new Map(),kept=[],aliases=new Map();
 for(const s of source){if(!isCatalogue(s)||!fingerprint(s)){kept.push(s);continue;}const k=fingerprint(s);const bucket=groups.get(k)||[];let found=bucket.findIndex(x=>compatible(x,s));if(found<0){bucket.push(s);groups.set(k,bucket);continue;}const old=bucket[found];bucket[found]=quality(s)>quality(old)?mergePair(s,old):mergePair(old,s);}
 for(const bucket of groups.values())for(const s of bucket)kept.push(s);
 const live=new Set(kept.map(s=>s.id));
 for(const s of kept)if(isCatalogue(s))for(const id of s.catalogAliases||[])if(id!==s.id&&!live.has(id))aliases.set(id,s.id);
 const remap=id=>aliases.get(id)||id;
 const flags={};const rank={known:1,review:2,learn:3};
 for(const [id,v] of Object.entries(state.flags||{})){const target=remap(id);if(!flags[target]||(rank[v]||0)>(rank[flags[target]]||0))flags[target]=v;}
 const ratings={};for(const [month,items] of Object.entries(state.ratings||{})){const result={};for(const [id,value] of Object.entries(items)){const target=remap(id);if(!result[target]||String(value.at)>String(result[target].at))result[target]=value;}ratings[month]=result;}
 return {...state,songs:kept,favorites:unique((state.favorites||[]).map(remap)),flags,ratings,groups:(state.groups||[]).map(g=>({...g,songIds:unique(g.songIds.map(remap))}))};
}
