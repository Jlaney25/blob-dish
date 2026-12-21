import {spawn} from 'child_process';import fs from 'fs';
const mock="window.BLOB_PEER_CFG={host:'127.0.0.1',port:9000,path:'/',secure:false};";
const ch=spawn('google-chrome',['--headless=new','--no-sandbox','--remote-debugging-port=9335','--user-data-dir=/tmp/t3/prof','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','about:blank']);
await new Promise(r=>setTimeout(r,2500));
const errs=[];
async function tab(label){
  const t=await (await fetch('http://127.0.0.1:9335/json/new?about:blank',{method:'PUT'})).json();
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const pend={};
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}
    if(d.method==='Runtime.exceptionThrown')errs.push(label+': '+JSON.stringify(d.params.exceptionDetails).slice(0,500));};
  const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
  await send('Runtime.enable');await send('Page.enable');await send('Emulation.setFocusEmulationEnabled',{enabled:true});
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
  await send('Page.addScriptToEvaluateOnNewDocument',{source:mock});
  await send('Page.navigate',{url:'http://127.0.0.1:8766/index.html'});await new Promise(r=>setTimeout(r,1500));
  const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});return r.result?.result?.value??r.result};
  const shot=async f=>{await send('Page.bringToFront');const s=await send('Page.captureScreenshot');fs.writeFileSync(f,Buffer.from(s.result.data,'base64'))};
  return {ev,shot,send};
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const B=await tab('B');
await B.ev("document.getElementById('name').value='Ingrid';__blob.joinRoom('STRS')");
await sleep(2500);
const A=await tab('A');
await A.ev("document.getElementById('name').value='John';__blob.joinRoom('STRS')");
await sleep(2500);
await A.ev("document.getElementById('play').click()");await B.ev("document.getElementById('play').click()");
const chaos=T=>T.ev("{const b=__blob;const a=Math.random()*6.28;b.input.dx=Math.cos(a);b.input.dy=Math.sin(a);b.input.f=Math.random();if(Math.random()<.3)document.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true}));if(Math.random()<.3)document.dispatchEvent(new KeyboardEvent('keydown',{key:'w',bubbles:true}));if(!document.getElementById('over').hidden)document.getElementById('again').click();if(Math.random()<.05&&b.player&&b.player.cells[0]){b.player.cells[0].m=600;b.player.gun=b.now+5}}");
const st=T=>T.ev("JSON.stringify({host:__blob.isHost,bots:__blob.owners.filter(o=>o.bot).length,rbots:[...__blob.remotes.values()].filter(o=>o.bot).length,humans:[...__blob.remotes.values()].filter(o=>!o.bot).map(o=>o.name),now:Math.round(__blob.now),err:__blob.errN,who:document.getElementById('who').textContent})");
for(let i=0;i<40;i++){await chaos(A);await chaos(B);await sleep(250)}
console.log('1 after 10s chaos  A',await st(A));console.log('                   B',await st(B));
// phone lock / app switch on the host
B.send('Runtime.evaluate',{expression:'{const e=Date.now()+7000;while(Date.now()<e){}}'});await sleep(200);
for(let i=0;i<24;i++){await chaos(A);await sleep(250)}
console.log('2 host B frozen 6s A (expect A host, 20 local bots, no Ingrid)',await st(A));
await sleep(7000);
console.log('3 B back after 7s  A',await st(A));console.log('                   B',await st(B));
// garbage data from a bad/old client
const junk=[null,1,'x',{v:2},{v:2,cl:'nope',b:[1,[null],['b0',null,null,'bad']],e:[[null]],d:{},pg:[[1e9,1e9],['a','b']],pc:[5,'x'],tg:['q',null,-1],ej:[[1]],bl:[[NaN]]},{v:2,cl:[[1,NaN,Infinity,-5]],n:{x:1},c:-99,t:'z',a:'q'}];
await A.ev("__blob.ingest("+JSON.stringify(junk.map((p,i)=>({peer:'junk'+i,sameTab:false,presence:p,updatedAt:Date.now()})))+");0");
for(let i=0;i<8;i++){await chaos(A);await sleep(250)}
console.log('4 after junk data  A',await st(A));
// B leaves and rejoins
await B.ev("document.getElementById('leave').click()");await sleep(1500);
await B.ev("__blob.joinRoom('STRS')");await sleep(4000);await B.ev("document.getElementById('play').click()");
for(let i=0;i<20;i++){await chaos(A);await chaos(B);await sleep(250)}
console.log('5 B left+rejoined  A',await st(A));console.log('                   B',await st(B));
// signaling server outage (phones keep their direct link)
process.kill(Number(process.env.PSRV),'SIGSTOP');
for(let i=0;i<20;i++){await chaos(A);await chaos(B);await sleep(250)}
console.log('6 server down 5s   A',await st(A));
process.kill(Number(process.env.PSRV),'SIGCONT');await sleep(3000);
const sig=T=>T.ev("__blob.pellets.map(p=>p.g).join(',')");const pa=(await sig(A)).split(','),pb=(await sig(B)).split(',');
console.log('7 dots out of sync:',pa.filter((g,i)=>g!==pb[i]).length,'of 700');
await B.ev("{const c=__blob.player.cells[0]||(__blob.startGame(),__blob.player.cells[0]);c.m=345;}");await sleep(1500);
await B.send('Page.reload',{});await sleep(6000);
console.log('8b B mass after reload (was 345+):',await B.ev("Math.round(__blob.player.cells.reduce((s,c)=>s+c.m,0))"),'feed:',await B.ev("document.getElementById('feed').textContent"));
console.log('8 B page reloaded -> auto-rejoined & playing?',await B.ev("JSON.stringify({room:document.body.classList.contains('inroom'),playing:document.getElementById('menu').hidden,alive:!!(__blob.player&&__blob.player.alive)})"));
console.log('B log (newest first):\n'+(await B.ev("document.querySelector('.log').textContent")).split('\n').slice(0,12).join('\n'));
console.log('A log (newest first):\n'+(await A.ev("document.querySelector('.log').textContent")).split('\n').slice(0,10).join('\n'));
console.log('versions/warn A:',await A.ev("document.getElementById('ver').textContent+' | '+document.getElementById('warn').textContent"));console.log('final A',await st(A));console.log('final B',await st(B));
console.log('errors',errs);ch.kill();process.exit(0);
