export const LANGUAGES={fr:'Français',en:'English',es:'Español',pt:'Português',de:'Deutsch',it:'Italiano',nl:'Nederlands',pl:'Polski',ja:'日本語',ko:'한국어',zh:'中文',ar:'العربية',ru:'Русский'};
export const TYPES={ladainha:'Ladainha',corrido:'Corrido',quadra:'Quadra',chula:'Chula',louvacao:'Louvação',samba:'Samba de roda',maculele:'Maculelê',other:'Autre'};
export const FLAGS={learn:'À apprendre',review:'À revoir',known:'Maîtrisé'};
export const SECTION_TYPES={verse:'Couplet',chorus:'Chœur',intro:'Introduction'};
export const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
export const norm=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const demo=(id,title,type,tags,sections)=>({id,title,type,tags,sections,author:'Exemple original',source:'',rights:'Texte de démonstration original',demo:true,editable:false});
const part=(id,type,text,fr,en,es)=>({id,type,text,translations:{fr,en,es}});
export function initialState(){return {version:1,language:'fr',showTranslation:false,songs:[
 demo('demo-1','Na roda de hoje','corrido',['Roda','Entraînement'],[part('a','verse','Hoje a roda vai começar\nCom respeito vamos jogar','Aujourd’hui la roda va commencer\nNous allons jouer avec respect','Today the roda will begin\nWe will play with respect','Hoy empieza la roda\nVamos a jugar con respeto'),part('b','chorus','Vamos jogar, vamos cantar\nJuntos na roda até o sol baixar','Jouons, chantons\nEnsemble dans la roda jusqu’au coucher du soleil','Let us play, let us sing\nTogether in the roda until the sun goes down','Vamos a jugar, vamos a cantar\nJuntos en la roda hasta que se ponga el sol')]),
 demo('demo-2','O som do berimbau','quadra',['Berimbau','Musique'],[part('a','verse','Ouço o som do berimbau\nSinto o ritmo no meu pé','J’entends le son du berimbau\nJe sens le rythme dans mon pied','I hear the sound of the berimbau\nI feel the rhythm in my foot','Oigo el sonido del berimbau\nSiento el ritmo en mi pie'),part('b','chorus','Escuta, responde\nO canto nos reúne','Écoute, réponds\nLe chant nous rassemble','Listen, respond\nThe song brings us together','Escucha, responde\nEl canto nos reúne')]),
 demo('demo-3','Caminho de respeito','ladainha',['Respect','Histoire'],[part('a','verse','Cada passo tem seu tempo\nCada mestre tem saber\nCom humildade eu aprendo\nCom o outro vou crescer','Chaque pas a son rythme\nChaque mestre a son savoir\nAvec humilité j’apprends\nAvec les autres je grandis','Each step has its own time\nEach mestre has knowledge\nWith humility I learn\nWith others I will grow','Cada paso tiene su tiempo\nCada mestre tiene su saber\nCon humildad aprendo\nCon los demás voy a crecer')]),
 demo('demo-4','Ginga e alegria','corrido',['Ginga','Entraînement'],[part('a','verse','Meu corpo segue a batida\nA alegria vem dançar','Mon corps suit la pulsation\nLa joie vient danser','My body follows the beat\nJoy comes to dance','Mi cuerpo sigue el ritmo\nLa alegría viene a bailar'),part('b','chorus','Ginga, ginga devagar\nGinga para celebrar','Ginga, ginga doucement\nGinga pour célébrer','Ginga, ginga slowly\nGinga to celebrate','Ginga, ginga despacio\nGinga para celebrar')])],favorites:[],flags:{},ratings:{},groups:[]};}
export function validSong(s){return s&&typeof s.id==='string'&&typeof s.title==='string'&&s.title.trim()&&Object.hasOwn(TYPES,s.type)&&Array.isArray(s.tags)&&s.tags.every(t=>typeof t==='string')&&Array.isArray(s.sections)&&(s.sections.length>0||(s.reference===true&&s.editable===false&&typeof s.source==='string'&&/^https?:\/\//i.test(s.source)))&&s.sections.every(p=>p&&typeof p.id==='string'&&Object.hasOwn(SECTION_TYPES,p.type)&&typeof p.text==='string'&&p.translations&&typeof p.translations==='object'&&!Array.isArray(p.translations)&&Object.values(p.translations).every(v=>typeof v==='string'))&&new Set(s.sections.map(p=>p.id)).size===s.sections.length;}
export function matches(song,query,tag,type){return (!tag||song.tags.includes(tag))&&(!type||song.type===type)&&norm(query).trim().split(/\s+/).every(word=>norm([song.title,song.author,...song.tags,...(Array.isArray(song.aliases)?song.aliases:[]),...song.sections.flatMap(s=>[s.text,...Object.values(s.translations||{})])].join(' ')).includes(word));}
export function cloneSong(song){return {...structuredClone(song),id:uid(),title:song.title+' — version personnelle',originId:song.originId||song.id,demo:false,reference:false,editable:true,sections:song.sections.length?song.sections.map(s=>({...structuredClone(s),id:uid()})):createSong().sections};}
export function createSong(){return {id:uid(),title:'',type:'corrido',author:'',source:'',rights:'',tags:[],editable:true,demo:false,sections:[{id:uid(),type:'verse',text:'',translations:{}},{id:uid(),type:'chorus',text:'',translations:{}}]};}
export function createGroup(name){return {id:uid(),name:name.trim(),songIds:[],code:uid().replace(/-/g,'').slice(0,8).toUpperCase()};}
export function toggle(list,id){return list.includes(id)?list.filter(x=>x!==id):[...list,id];}
export function setFlag(map,id,flag){if(Object.hasOwn(FLAGS,flag))map[id]=flag;else delete map[id];}
export function normalizeBackup(input){if(!input||input.version!==1||!Array.isArray(input.songs)||!input.songs.every(validSong)||new Set(input.songs.map(s=>s.id)).size!==input.songs.length)throw Error('Fichier incompatible ou chansons invalides.');const ids=new Set(input.songs.map(s=>s.id));const safeFlags=(obj,allowed)=>Object.fromEntries(Object.entries(obj||{}).filter(([k,v])=>allowed.has(k)&&Object.hasOwn(FLAGS,v)));const flags=safeFlags(input.flags,ids);const legacy=input.sectionFlags||{};for(const song of input.songs){if(Object.hasOwn(flags,song.id))continue;const values=song.sections.map(p=>Object.hasOwn(legacy,song.id+':'+p.id)?legacy[song.id+':'+p.id]:null);if(values.includes('learn'))flags[song.id]='learn';else if(values.includes('review'))flags[song.id]='review';else if(values.length&&values.every(v=>v==='known'))flags[song.id]='known';}return {version:1,language:Object.hasOwn(LANGUAGES,input.language)?input.language:'fr',showTranslation:!!input.showTranslation,songs:input.songs.map(s=>({...s,tags:cleanTags(s.tags)})),favorites:Array.isArray(input.favorites)?input.favorites.filter(x=>ids.has(x)):[],flags,ratings:normalizeRatings(input.ratings,ids),groups:(Array.isArray(input.groups)?input.groups:[]).filter(g=>g&&typeof g.id==='string'&&typeof g.name==='string'&&typeof g.code==='string'&&Array.isArray(g.songIds)).map(g=>({...g,songIds:g.songIds.filter(x=>ids.has(x))}))};}

// Count section types independently. Repeated chorus text keeps the original chorus number.
export function sectionLabels(sections){const counts={verse:0,chorus:0,intro:0};const choruses=new Map();return sections.map(p=>{if(p.type==='chorus'){const key=norm(p.text).replace(/[^\p{L}\p{N}]+/gu,' ').trim();if(!choruses.has(key))choruses.set(key,++counts.chorus);return 'Chœur '+choruses.get(key);}return SECTION_TYPES[p.type]+' '+(++counts[p.type]);});}

// One personal rating per song and local calendar month. No fabricated votes.
export function monthKey(date=new Date()){return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0');}
export function normalizeRatings(raw,ids){const result={};for(const [month,items] of Object.entries(raw||{})){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||!items||typeof items!=='object'||Array.isArray(items))continue;const entries=Object.entries(items).filter(([id,value])=>ids.has(id)&&Number.isInteger(value?.value)&&value.value>=1&&value.value<=5&&typeof value.at==='string'&&Number.isFinite(Date.parse(value.at)));if(entries.length)result[month]=Object.fromEntries(entries);}return result;}
export function rateSong(state,id,value,date=new Date()){if(!state.songs.some(s=>s.id===id&&!s.reference&&!s.demo)||!Number.isInteger(value)||value<0||value>5)return false;const key=monthKey(date);state.ratings??={};state.ratings[key]??={};if(value===0)delete state.ratings[key][id];else state.ratings[key][id]={value,at:date.toISOString()};return true;}
export function monthlyTop(state,date=new Date()){const ratings=state.ratings?.[monthKey(date)]||{};return state.songs.filter(s=>!s.reference&&!s.demo&&ratings[s.id]).map(s=>({song:s,...ratings[s.id]})).sort((a,b)=>b.value-a.value||b.at.localeCompare(a.at)||a.song.title.localeCompare(b.song.title,'pt')).slice(0,5);}

/** Add a song collection without modifying personal notes, groups, ratings or existing lyrics. */
export function mergeSongCollection(state,collection){
  if(collection?.format!=='capoeira-songs-collection'||collection.version!==1||!Array.isArray(collection.songs)||collection.songs.length>5000||!collection.songs.length)throw Error('Recueil JSON incompatible.');
  if(collection.songs.some(s=>!validSong(s)||s.reference||s.demo||!s.sections.length||s.sections.some(p=>!p.text.trim())))throw Error('Le recueil contient un chant incomplet ou invalide.');
  const key=x=>norm(x).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const fingerprint=s=>key(s.sections.map(p=>p.text).join(' '));
  const songs=[...state.songs],ids=new Set(songs.map(s=>s.id));
  const texts=new Set(songs.filter(s=>!s.reference&&!s.demo).map(fingerprint));
  const names=new Set(songs.filter(s=>!s.reference&&!s.demo).flatMap(s=>[s.title,...(Array.isArray(s.aliases)?s.aliases:[])].map(key)));
  let added=0,skipped=0,variants=0;
  for(const item of collection.songs){
    const s=structuredClone(item);s.tags=cleanTags(s.tags);const fp=fingerprint(s);
    if(ids.has(s.id)||texts.has(fp)){skipped++;continue;}
    const titleKey=key(s.title);
    if(names.has(titleKey)){
      s.aliases=[...new Set([s.title,...(Array.isArray(s.aliases)?s.aliases:[])])];
      s.title+=' — version '+(s.imported?'Compendium':'importée');
      variants++;
    }
    songs.push(s);ids.add(s.id);texts.add(fp);names.add(titleKey);added++;
  }
  return {state:{...state,songs},added,skipped,variants};
}

export function cleanTags(tags){return [...new Set((tags||[]).filter(t=>typeof t==='string').map(t=>t.trim()).filter(t=>t&&!/^recueils? personnels?$/i.test(norm(t).replace(/\s+/g,' '))))];}
