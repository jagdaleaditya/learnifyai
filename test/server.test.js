import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {existsSync} from 'node:fs';

test('production startup and anonymous access', {timeout:45000}, async t=>{
  const socket=createServer().listen(0,'127.0.0.1');
  await once(socket,'listening');
  const port=socket.address().port;
  socket.close();
  await once(socket,'close');
  const child=spawn(process.execPath,['server/index.js'],{
    env:{PATH:process.env.PATH,PORT:String(port),RENDER:'true',NODE_ENV:'production',
      ENABLE_CODE_RUN:'1',FIREBASE_PROJECT_ID:'demo-learnify',FORCE_HTTPS:'0'},
    stdio:['ignore','pipe','inherit']
  });
  t.after(()=>child.kill());
  await once(child.stdout,'data');
  const get=path=>fetch('http://127.0.0.1:'+port+path);
  const health=await (await get('/api/health')).json();
  assert.equal(health.ok,true);
  assert.deepEqual(Object.values(health.runners),[false,false,false]);
  for(const path of ['/api/backup','/api/auth/users','/api/health?probe=1']){
    assert.equal((await get(path)).status,401,path);
  }
  for(const path of ['/api/generate','/api/run','/api/chat']){
    const response=await fetch('http://127.0.0.1:'+port+path,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
    assert.equal(response.status,401,path);
  }
  if(existsSync('dist/index.html')){
    assert.match(await (await get('/studio/java-oop')).text(),/id="root"/);
  }
});
