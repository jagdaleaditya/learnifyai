// Preload images before startup. No host execution, mounts, credentials or network.
import './env.js';
import {spawn,spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';

const images={java:'eclipse-temurin:21-jdk-alpine',python:'python:3.12-alpine',node:'node:24-alpine'};
const commands={
 java:'cat >Main.java && exec java -Xmx192m Main.java',
 node:'cat >main.mjs && exec node --max-old-space-size=192 main.mjs',
 ts:'cat >main.ts && exec node --disable-warning=ExperimentalWarning main.ts',
 python:'exec python3 -I -'
};
const languages=new Map(Object.entries({java:'java',python:'python','node.js':'node',node:'node',javascript:'node',typescript:'ts'}));
export const runnerFor=language=>languages.get(String(language).toLowerCase()) ?? null;
export const enabled=()=>process.env.ENABLE_CODE_RUN==='1' && !process.env.RENDER;
const installed=new Map();
if(enabled()) for(const [name,image] of Object.entries(images)){
 const result=spawnSync('docker',['image','inspect','--format','{{.Id}}',image],{encoding:'utf8',timeout:3000});
 if(result.status===0 && /^sha256:[a-f0-9]{64}$/.test(result.stdout.trim())) installed.set(name,result.stdout.trim());
}
const available=key=>enabled() && installed.has(key==='ts'?'node':key);
export const toolchains=()=>Object.fromEntries(Object.keys(images).map(key=>[key,available(key)]));
export const activeRunner=language=>available(runnerFor(language)) ? runnerFor(language) : null;
let running=0;
export async function run(runner,code,{timeoutMs=10000}={}){
 const failure=stderr=>({ok:false,exitCode:-1,stdout:'',stderr,ms:0,timedOut:false});
 if(!available(runner)) return {...failure('Isolated runner unavailable'),unsupported:true};
 if(typeof code!=='string'||code.length>200000)return failure('Invalid program');
 if(running>=4)return failure('Runner busy');
 const name='learnify-'+randomUUID();
 const image=installed.get(runner==='ts'?'node':runner);
 const start=Date.now();
 running++;
 try{
  return await new Promise(resolve=>{
   const child=spawn('docker',['run','--name',name,'--rm','-i','--pull=never','--network=none','--read-only',
    '--cap-drop=ALL','--security-opt=no-new-privileges','--user=65534:65534','--pids-limit=64','--cpus=1',
    '--memory=512m','--memory-swap=512m','--tmpfs=/tmp:rw,noexec,nosuid,nodev,size=64m,mode=1777',
    '--workdir=/tmp', image,'timeout','-s','KILL',String(Math.max(1,Math.ceil(timeoutMs/1000))),'sh','-c',commands[runner]]);
   let stdout='',stderr='',reason='';
   const stop=message=>{
     if(reason)return;
     reason=message;
     const cleanup=spawn('docker',['rm','-f',name],{stdio:'ignore',timeout:5000});
     cleanup.on('error',()=>{});
     child.kill('SIGKILL');
   };
   const timer=setTimeout(()=>stop('Time limit exceeded'),timeoutMs+15000);
   child.stdin.on('error',()=>{});
   child.stdin.end(code);
   for(const stream of [child.stdout,child.stderr])stream.on('data',chunk=>{
     if(reason)return;
     if(stream===child.stdout) stdout+=chunk; else stderr+=chunk;
     if(stdout.length+stderr.length>40000)stop('Output limit exceeded');
   });
   child.on('error',()=>{reason='Container unavailable';});
   child.on('close',exitCode=>{
     clearTimeout(timer);
     if(exitCode===137 && !reason)reason='Resource or time limit exceeded';
     resolve({ok:exitCode===0&&!reason,exitCode:exitCode??-1,stdout:stdout.slice(0,20000).trimEnd(),
       stderr:reason||stderr.slice(0,20000).trim(),timedOut:reason==='Time limit exceeded'||exitCode===137,ms:Date.now()-start});
   });
  });
 } finally {running--;}
}
export const normalize = s => String(s ?? '').replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').trim();
export function parseTests(stdout) {
  return stdout.split('\n').map(l => l.match(/^(PASS|FAIL):\s*(.*)$/)).filter(Boolean).map(m => {
    const [name, ...rest] = m[2].split(/\s+-\s+/);
    return { name: name.trim(), pass: m[1] === 'PASS', error: rest.join(' - ') || undefined };
  });
}
