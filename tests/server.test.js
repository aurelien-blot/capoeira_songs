import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
test('serveur local : catalogue accessible, documents et configuration privés inaccessibles',async()=>{
  const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'5197',CAPOEIRA_SOURCES:'private/test-without-documents',CAPOEIRA_PYTHON:'python-intentionally-unavailable'},windowsHide:true,stdio:['ignore','pipe','pipe']});
  let logs='';child.stdout.on('data',x=>logs+=x);child.stderr.on('data',x=>logs+=x);
  try{
    const base='http://127.0.0.1:5197';let response;
    for(let i=0;i<100;i++){
      try{response=await fetch(base);if(response.ok)break;}catch{}
      await new Promise(r=>setTimeout(r,100));
    }
    assert.ok(response?.ok,logs);assert.match(await response.text(),/Capoeira Songs/);
    for(const path of ['/private/local-config.json','/private/sources/basic_list_of_songs.pdf','/.git/config','/scripts/extract_catalog.py'])assert.equal((await fetch(base+path)).status,404,path);
    assert.equal((await fetch(base+'/src/source-catalog.js')).status,200);
    const data=await fetch(base+'/src/generated/catalog.json');
    assert.ok([200,404].includes(data.status));
    if(data.ok)assert.equal((await data.json()).format,'capoeira-songs-collection');
  }finally{child.kill();await once(child,'exit');}
});
