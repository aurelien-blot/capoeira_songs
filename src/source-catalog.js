import {validSong,cleanTags} from './model.js';
// Fetch is local to the loopback server. No document or lyrics are uploaded.
export async function readSourceCatalog(fetcher=globalThis.fetch){
  const response=await fetcher('/src/generated/catalog.json');
  if(response.status===404)return null;
  if(!response.ok)throw Error('Catalogue local indisponible.');
  const pack=await response.json();
  if(pack?.format!=='capoeira-songs-collection'||pack.version!==1||!Array.isArray(pack.songs)||!pack.songs.every(s=>validSong(s)&&s.sections.every(p=>p.text.trim())))throw Error('Catalogue local invalide.');
  return pack;
}
const fingerprint=s=>s.sections.map(p=>p.text).join('\n').normalize('NFC').replace(/\s+/gu,' ').trim();
/** Additive and idempotent. Existing IDs and personal fields always survive. */
export function mergeSourceCatalog(state,pack){
  const songs=state.songs.map(s=>({...structuredClone(s),tags:cleanTags(s.tags)}));
  if(!pack)return {...state,songs};
  const ids=new Map(songs.map(s=>[s.id,s]));
  const texts=new Map(songs.filter(s=>!s.reference&&!s.demo).map(s=>[fingerprint(s),s]));
  for(const item of pack.songs){
    if(ids.has(item.id))continue;
    const old=texts.get(fingerprint(item));
    if(old){
      old.sources=[...new Map([...(old.sources||[]),...(item.sources||[])].map(s=>[JSON.stringify(s),s])).values()];
      old.catalogAliases=[...new Set([...(old.catalogAliases||[]),item.id])];
      continue;
    }
    const song=structuredClone(item);song.tags=cleanTags(song.tags);songs.push(song);ids.set(song.id,song);texts.set(fingerprint(song),song);
  }
  return {...state,songs};
}
