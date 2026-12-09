/* Local arcade simulation. Coordinates in metres; no remote assets. */
function createOpenWorld(api){
'use strict';
const W={mode:'walk',speed:0,angle:0,car:null,cars:[],people:[],edges:[],nodes:new Map(),sig:'',tick:0,clock:540,time:0,rain:false,density:1,cash:0,done:0,job:null,msg:'',until:0,phase:0,audio:null,sound:false};
try{const x=JSON.parse(localStorage.getItem('au06-progress')||'{}');W.cash=Number(x.cash)||0;W.done=Number(x.done)||0}catch(e){}
const colors=['#d65b54','#64a6bf','#e4c052','#e4e5df','#687e92','#a87db5','#73a58b','#f0a176'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const diff=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const angle=(dx,dy)=>Math.atan2(dx,-dy);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const near=(x,y,r)=>Math.hypot(x-api.x(),y-api.y())<r;
function say(s){W.msg=s;W.until=performance.now()+3500}
function reset(){W.mode='walk';W.speed=0;W.car=null;W.cars=[];W.people=[];W.sig='';W.job=null;say('Nueva zona')}
function spawn(n){W.angle=angle(n.dx,n.dy);const l=Math.hypot(n.dx,n.dy)||1;let x=n.x+n.dy/l*3,y=n.y-n.dx/l*3;if(!api.walkable(x,y)){x=n.x;y=n.y}W.car={x,y,a:W.angle,color:'#e9b343',kind:0};say('Acércate al coche amarillo y pulsa E')}
function enter(){if(!W.car||!api.ready())return;const x=api.x(),y=api.y();
 if(W.mode==='car'){for(const s of [1,-1]){const nx=x+Math.cos(W.angle)*4*s,ny=y+Math.sin(W.angle)*4*s;if(api.walkable(nx,ny)){W.mode='walk';W.speed=0;api.set(nx,ny);say('Vehículo estacionado');return}}say('No hay espacio para bajar')}
 else if(dist(W.car,{x,y})<=12){W.mode='car';W.speed=0;W.angle=W.car.a;api.set(W.car.x,W.car.y);say('Conduce con flechas o joystick')}
 else say('Acércate al coche amarillo')}
function graph(){
 const sig=Array.from(api.active().keys()).sort().join('|');if(sig===W.sig)return;W.sig=sig;W.edges=[];W.nodes=new Map();const seen=new Set();
 function add(ax,ay,bx,by,t,tile){const len=Math.hypot(bx-ax,by-ay);if(len<1)return;const a=Math.round(ax)+'_'+Math.round(ay),b=Math.round(bx)+'_'+Math.round(by),id=a+'>'+b;if(seen.has(id))return;seen.add(id);const e={id,a,b,ax,ay,bx,by,len,angle:angle(bx-ax,by-ay),t,tile};W.edges.push(e);if(!W.nodes.has(a))W.nodes.set(a,[]);W.nodes.get(a).push(e)}
 api.active().forEach((o,k)=>o.d[0].forEach(r=>{if(r[0]===3||r[6]===3)return;const ax=o.x*192+r[2],ay=o.y*192+r[3],bx=o.x*192+r[4],by=o.y*192+r[5];if(r[6]!==2)add(ax,ay,bx,by,r[0],k);if(r[6]!==1)add(bx,by,ax,ay,r[0],k)}))
}
function next(e){let a=(W.nodes.get(e.b)||[]).filter(n=>n.b!==e.a);if(!a.length)a=W.nodes.get(e.b)||[];if(!a.length)return null;return a.slice().sort((x,y)=>Math.abs(diff(e.angle,x.angle))-Math.abs(diff(e.angle,y.angle)))[0]}
function position(c,off){const e=c.e,t=clamp(c.s/e.len,0,1),dx=(e.bx-e.ax)/e.len,dy=(e.by-e.ay)/e.len;c.x=e.ax+(e.bx-e.ax)*t-dy*off;c.y=e.ay+(e.by-e.ay)*t+dx*off;c.a=e.angle}
function updateEntities(dt){
 graph();const max=[0,20,35][W.density],pm=[0,16,28][W.density];
 W.cars=W.cars.filter(c=>near(c.x,c.y,210)&&api.active().has(c.e.tile)).slice(0,max);
 W.people=W.people.filter(c=>near(c.x,c.y,180)&&api.active().has(c.e.tile)).slice(0,pm);
 if(W.edges.length&&W.tick%8===0&&W.cars.length<max){const e=W.edges[Math.floor(Math.random()*W.edges.length)];if(e.len>6&&near(e.ax,e.ay,170)&&!near(e.ax,e.ay,18)){const c={e,s:e.len*.5,v:7+Math.random()*6,color:colors[W.tick%8],kind:W.tick%5===0?2:W.tick%3===0?1:0};position(c,1);if(!W.cars.some(o=>dist(o,c)<5))W.cars.push(c)}}
 if(W.edges.length&&W.tick%13===0&&W.people.length<pm){const e=W.edges[Math.floor(Math.random()*W.edges.length)];if(e.len>5&&near(e.ax,e.ay,160)){const c={e,s:e.len*Math.random(),v:1.3+Math.random(),side:Math.random()<.5?1:-1,dir:1,color:colors[W.people.length%8],phase:0};position(c,c.side*4);W.people.push(c)}}
 for(const c of W.cars){let stop=W.cars.some(o=>o!==c&&o.e.id===c.e.id&&o.s>c.s&&o.s-c.s<7);if(W.mode==='car'&&near(c.x,c.y,8)&&Math.cos(diff(c.a,angle(api.x()-c.x,api.y()-c.y)))>.4)stop=true;if(!stop)c.s+=c.v*dt;let n=0;while(c.s>=c.e.len&&n++<8){c.s-=c.e.len;const e=next(c.e);if(!e){c.dead=true;break}c.e=e}if(!c.dead)position(c,c.e.t===2?.8:1.5)}
 W.cars=W.cars.filter(c=>!c.dead);
 for(const c of W.people){c.s+=c.dir*c.v*dt;if(c.s<0||c.s>c.e.len){c.s=clamp(c.s,0,c.e.len);c.dir*=-1}position(c,c.side*([7,5.5,4][c.e.t]||4));if(!api.walkable(c.x,c.y))position(c,0);if(c.dir<0)c.a+=Math.PI;c.phase+=dt*8}
}
function move(dx,dy,dt,boost){let x=api.x(),y=api.y(),nx=x,ny=y;const mag=Math.hypot(dx,dy);
 if(W.mode==='walk'){const l=Math.max(1,mag),v=boost?8:4.5;if(mag>.02)W.angle=angle(dx,dy);const tx=x+dx/l*v*dt,ty=y+dy/l*v*dt;if(api.walkable(tx,ty)){nx=tx;ny=ty}else{if(api.walkable(tx,y))nx=tx;if(api.walkable(nx,ty))ny=ty}W.speed=dt?Math.hypot(nx-x,ny-y)/dt:0;W.phase+=Math.hypot(nx-x,ny-y)*2.5}
 else{let target=boost?0:Math.min(1,mag)*25;if(mag>.02&&!boost){const a=angle(dx,dy);W.angle+=clamp(diff(W.angle,a),-dt*4.8,dt*4.8);if(Math.abs(diff(W.angle,a))>1.1)target*=.3}W.speed+=clamp(target-W.speed,-dt*(boost?38:20),dt*10);const tx=x+Math.sin(W.angle)*W.speed*dt,ty=y-Math.cos(W.angle)*W.speed*dt;if(api.pass(tx,ty)){nx=tx;ny=ty}else if(api.assist()){const n=api.nearest(tx,ty);if(n&&n.dist<7&&Math.hypot(n.x-x,n.y-y)<W.speed*dt+1.5){nx=n.x;ny=n.y;W.speed*=.9}else W.speed*=.65}else W.speed*=.65;if(W.cars.some(c=>Math.hypot(c.x-nx,c.y-ny)<2.7)){nx=x;ny=y;W.speed=0}Object.assign(W.car,{x:nx,y:ny,a:W.angle})}
 api.set(nx,ny)
}
function job(){if(!api.ready())return;
 if(W.job){const t=W.job.stage===0?W.job.from:W.job.to;if(!near(t.x,t.y,19)){say('Acércate al objetivo');return}if(W.job.stage===0){W.job.stage=1;say('Paquete recogido')}else{W.cash+=W.job.reward;W.done++;say('Entrega completada · +$'+W.job.reward);W.job=null;try{localStorage.setItem('au06-progress',JSON.stringify({cash:W.cash,completed:W.done}))}catch(e){}}return}
 const pool=[];api.places().forEach(a=>a.forEach(p=>{if(near(p.x,p.y,175))pool.push(p)}));pool.sort((a,b)=>Math.hypot(a.x-api.x(),a.y-api.y())-Math.hypot(b.x-api.x(),b.y-api.y()));const reachable=p=>{const n=api.nearest(p.x,p.y);return n&&n.dist<17};const from=pool.find(p=>near(p.x,p.y,100)&&reachable(p));const to=from&&pool.find(p=>dist(p,from)>35&&dist(p,from)<145&&reachable(p));if(!from||!to){say('Explora una zona con más lugares');return}W.job={from,to,stage:0,reward:1000+Math.round(dist(from,to)*12)};say('Entrega ficticia aceptada')}
function update(dx,dy,dt,boost){if(!api.ready())return;W.tick++;move(dx,dy,dt,boost);updateEntities(dt);W.clock=W.time===1?720:W.time===2?1320:(W.clock+dt*2)%1440;if(W.audio&&W.sound){const a=W.audio,t=a.ctx.currentTime;a.osc.frequency.setTargetAtTime(35+W.speed*2.4,t,.09);a.gain.gain.setTargetAtTime(W.mode==='car'?.025+W.speed*.0006:0,t,.1)}}
function screen(x,y){return [320+(x-api.x())*2,180+(y-api.y())*2]}
function car(g,c,own){const [x,y]=screen(c.x,c.y);if(x<-25||x>665||y<-25||y>385)return;const w=c.kind===2?13:c.kind===1?8:11,l=c.kind===2?28:c.kind===1?15:20;g.save();g.translate(x,y);g.rotate(c.a);g.fillStyle='#24352b66';g.fillRect(-w/2+2,-l/2+3,w+2,l);g.fillStyle='#252a30';g.fillRect(-w/2-1,-l/2+3,w+2,5);g.fillRect(-w/2-1,l/2-7,w+2,5);g.fillStyle=c.color;g.fillRect(-w/2,-l/2,w,l);g.fillStyle='#37566a';g.fillRect(-w/2+1,-l/2+3,w-2,4);g.fillRect(-w/2+1,l/2-6,w-2,3);g.fillStyle='#ffffff55';g.fillRect(-w/2+1,-l/2+7,1,l-12);g.fillStyle='#fff3b5';g.fillRect(-w/2,-l/2,2,2);g.fillRect(w/2-2,-l/2,2,2);g.fillStyle='#b52b32';g.fillRect(-w/2,l/2-2,2,2);g.fillRect(w/2-2,l/2-2,2,2);if(own){g.strokeStyle='#fff2a1';g.strokeRect(-w/2-2,-l/2-2,w+4,l+4)}g.restore()}
function person(g,x,y,a,col,phase,own){const p=screen(x,y);if(p[0]<-10||p[0]>650||p[1]<-10||p[1]>370)return;g.save();g.translate(...p);g.rotate(a||0);const v=Math.round(Math.sin(phase)*2);g.fillStyle='#263b3155';g.fillRect(-3,-2,8,8);g.fillStyle='#253543';g.fillRect(-3,2+v,2,4);g.fillRect(1,2-v,2,4);g.fillStyle=col;g.fillRect(-4,-3,8,7);g.fillStyle='#d7a37e';g.fillRect(-2,-6,4,4);g.fillStyle='#594739';g.fillRect(-2,-7,4,2);if(own){g.strokeStyle='#fff1a7';g.strokeRect(-5,-8,10,14)}g.restore()}
function draw(g,map){W.cars.forEach(c=>car(g,c,false));W.people.forEach(c=>person(g,c.x,c.y,c.a,c.color,c.phase,false));if(W.car)car(g,W.car,true);if(W.mode==='walk')person(g,api.x(),api.y(),W.angle,'#53c7ac',W.phase,true);
 if(!map){const night=Math.max(0,Math.cos((W.clock/60-1)*Math.PI/12))*.48;if(night>0){g.fillStyle='rgba(21,37,79,'+night+')';g.fillRect(0,0,640,360);if(W.mode==='car'){g.save();g.translate(320,180);g.rotate(W.angle);const grad=g.createLinearGradient(0,-8,0,-65);grad.addColorStop(0,'#e3d18a99');grad.addColorStop(1,'#e3d18a00');g.fillStyle=grad;g.beginPath();g.moveTo(-5,-8);g.lineTo(-26,-65);g.lineTo(26,-65);g.lineTo(5,-8);g.closePath();g.fill();g.restore()}}
 if(W.rain){g.fillStyle='#496b9320';g.fillRect(0,0,640,360);g.strokeStyle='#c2d7eb66';g.beginPath();for(let i=0;i<48;i++){const x=(i*73+W.tick*3)%640,y=(i*47+W.tick*7)%360;g.moveTo(x,y);g.lineTo(x-4,y+10)}g.stroke()}}
 if(W.job){const t=W.job.stage===0?W.job.from:W.job.to,p=screen(t.x,t.y),x=clamp(p[0],16,624),y=clamp(p[1],48,338);g.save();g.strokeStyle='#ffd16b';g.lineWidth=2;g.beginPath();g.arc(x,y,10+2*Math.sin(W.tick/9),0,Math.PI*2);g.stroke();g.fillStyle='#ffd16b';g.font='bold 10px system-ui';g.textAlign='center';g.fillText(W.job.stage===0?'RECOGER':'ENTREGAR',x,y-15);g.restore()}}
function toggleSound(){try{if(!W.audio){const A=window.AudioContext||window.webkitAudioContext;if(!A)throw Error('Audio no disponible');const ctx=new A(),osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();osc.type='triangle';filter.type='lowpass';filter.frequency.value=250;gain.gain.value=0;osc.connect(filter);filter.connect(gain);gain.connect(ctx.destination);osc.start();W.audio={ctx,osc,gain}}W.sound=!W.sound;if(W.sound)W.audio.ctx.resume();else W.audio.gain.gain.setTargetAtTime(0,W.audio.ctx.currentTime,.05)}catch(e){say(e.message)}return W.sound}
function message(){const t=W.job&&(W.job.stage===0?W.job.from:W.job.to);return (performance.now()<W.until?W.msg+' · ':'')+(t?(W.job.stage===0?'Recoge en ':'Entrega en ')+t.row[3]+' · '+Math.round(Math.hypot(t.x-api.x(),t.y-api.y()))+' m · F':W.done+' entregas · F para nueva misión')}
return {W,reset,spawn,enter,job,update,draw,toggleSound,message,graph}
}
