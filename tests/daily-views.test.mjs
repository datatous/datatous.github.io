import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../assets/js/ax-daily-views.js',import.meta.url),'utf8');
const id='00000000-0000-0000-0000-000000000001';
async function run({enabled=true,host='datatous.github.io',dnt=false,gpc=false,optout=false,iframe=false,networkFail=false}={}) {
  const requests=[],scripts=[],events=[];
  const window={};window.self=window;window.top=iframe?{}:window;
  window.umami={track:data=>{events.push(data);return Promise.resolve()}};
  const context={window,location:{hostname:host,pathname:'/keep/',search:'?email=private',hash:'#secret'},navigator:{doNotTrack:dnt?'1':'0',globalPrivacyControl:gpc},localStorage:{getItem:()=>optout?'1':null},fetch:async url=>{requests.push(url);if(networkFail)throw new Error('offline');return {ok:true,json:async()=>({enabled,websiteId:id})}},document:{createElement:()=>({setAttribute(name,value){this[name]=value}}),head:{appendChild:script=>scripts.push(script)}},Promise,Error};
  vm.runInNewContext(source,context);await new Promise(resolve=>setImmediate(resolve));
  if(scripts[0])scripts[0].onload();await new Promise(resolve=>setImmediate(resolve));
  return {requests,scripts,events,context};
}
test('daily pageview tracker sends exactly one path-only event without browser credentials',async()=>{
  const state=await run();assert.equal(state.scripts.length,1);assert.equal(state.events.length,1);
  assert.equal(state.events[0].url,'/keep/');assert.equal(state.scripts[0]['data-auto-track'],'false');
  assert.deepEqual(Object.keys(state.events[0]).sort(),['hostname','url','website']);
  assert.doesNotMatch(JSON.stringify(state.events),/email|private|secret/);
  vm.runInNewContext(source,state.context);await new Promise(resolve=>setImmediate(resolve));assert.equal(state.requests.length,1);
});
test('disabled config, previews, embedded cards and privacy preferences never collect',async()=>{
  for(const option of [{enabled:false},{host:'127.0.0.1'},{dnt:true},{gpc:true},{optout:true},{iframe:true},{networkFail:true}]) {
    const state=await run(option);assert.equal(state.scripts.length,0);assert.equal(state.events.length,0);
  }
});
