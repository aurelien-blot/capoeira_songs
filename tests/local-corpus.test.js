import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {validSong,initialState} from '../src/model.js';
import {mergeCatalog} from '../src/traditional.js';
import {mergeSourceCatalog} from '../src/source-catalog.js';
test('corpus local réel : chants valides, provenance, exclusion anniversaire et traductions, migration répétée', {skip:!existsSync('src/generated/catalog.json')},()=>{
  const pack=JSON.parse(readFileSync('src/generated/catalog.json','utf8'));
  const report=JSON.parse(readFileSync('src/generated/report.json','utf8'));
  assert.equal(pack.songs.length,report.songs);assert.ok(pack.songs.length>400);
  assert.equal(new Set(pack.songs.map(s=>s.id)).size,pack.songs.length);
  for(const s of pack.songs){
    assert.ok(validSong(s),s.title);assert.ok(s.sourceText.trim(),s.title);
    assert.ok(!/parab[ée]ns|anniversaire/i.test(s.title),s.title);
    assert.ok(s.sources.length&&s.sources.every(x=>x.file&&x.sha256&&x.pages.length));
    assert.ok(s.sections.every(p=>p.text.trim()&&Object.keys(p.translations).length===0));
    assert.ok(!/\b(the|because|unstressed|congratulations|pronunciation|clingy)\b/i.test(s.sections.map(p=>p.text).join(' ')),s.title);
  }
  const merged=mergeSourceCatalog(mergeCatalog(initialState()),pack);
  assert.deepEqual(mergeSourceCatalog(merged,pack),merged);
});
