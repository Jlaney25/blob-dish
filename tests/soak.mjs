import {spawn} from 'child_process';
const ch=spawn('google-chrome',['--headless=new','--no-sandbox','--remote-debugging-port=9336','--user-data-dir=/tmp/t/prof2','about:blank']);
await new Promise(r=>setTimeout(r,2500));
const tabs=await (await fetch('http://127.0.0.1:9336/json')).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={},errs=[];ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}if(d.method==='Runtime.exceptionThrown')errs.push(JSON.stringify(d.params.exceptionDetails).slice(0,300))};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
await send('Runtime.enable');await send('Page.navigate',{url:'file:///tmp/t/index.html'});await new Promise(r=>setTimeout(r,2000));
const r=await send('Runtime.evaluate',{returnByValue:true,expression:`(()=>{const b=__blob;b.startGame();let deaths=0,maxM=0,bad=0;const fire=k=>document.dispatchEvent(new KeyboardEvent('keydown',k));
for(let i=0;i<72000;i++){ // 20 simulated minutes
 if(i%90==0){const a=Math.random()*6.28;b.input.dx=Math.cos(a);b.input.dy=Math.sin(a);b.input.f=Math.random()}
 if(i%200==0)fire({code:'Space',bubbles:true});if(i%150==0)fire({key:'w',bubbles:true});
 if(i%3000==0&&b.player.cells[0]){b.player.cells[0].m=800;b.player.gun=b.now+5}
 if(!b.player.alive&&!document.getElementById('over').hidden){deaths++;b.startGame()}
 b.step(1/60);
 for(const o of b.owners)for(const c of o.cells){if(!isFinite(c.x)||!isFinite(c.m)||c.m<=0)bad++;if(c.m>maxM)maxM=c.m}}
 return {deaths,maxM:Math.round(maxM),bad,errN:b.errN,owners:b.owners.length,bots:b.owners.filter(o=>o.bot).length,cells:b.owners.reduce((s,o)=>s+o.cells.length,0),pellets:b.pellets.length,colorsClash:b.owners.filter(o=>o.bot&&o.ci===0).length}})()`});
console.log(JSON.stringify(r.result.result.value||r.result));console.log('errors',errs);ch.kill();process.exit(0);
