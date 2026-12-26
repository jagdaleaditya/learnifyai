import {test} from 'node:test';
import assert from 'node:assert/strict';
import {run,toolchains,runnerFor,parseTests} from '../server/runner.js';

test('only known languages resolve',()=>{
 assert.equal(runnerFor('TypeScript'),'ts');
 assert.equal(runnerFor('SQL'),null);
 assert.equal(runnerFor('constructor'),null);
});
test('does not mistake a failing test for a pass',()=>{
 assert.deepEqual(parseTests('PASS: first\nFAIL: second - mismatch').map(x=>x.pass),[true,false]);
});
test('disabled execution fails closed',async()=>{
 const before=process.env.ENABLE_CODE_RUN;
 process.env.ENABLE_CODE_RUN='0';
 try{
  assert.equal((await run('python','print(42)')).unsupported,true);
  assert.equal(toolchains().python,false);
 }finally{
  if(before===undefined)delete process.env.ENABLE_CODE_RUN;
  else process.env.ENABLE_CODE_RUN=before;
 }
});
for(const [lang,code] of Object.entries({python:'print(6*7)',node:'console.log(6*7)',ts:'const x:number=42;console.log(x)',java:'class Main { public static void main(String[] args){System.out.println(42);} }'})){
 test('container '+lang,{skip:process.env.ENABLE_CODE_RUN!=='1'},async()=>{
  const result=await run(lang,code);
  assert.equal(result.ok,true,result.stderr);
  assert.equal(result.stdout,'42');
 });
}
