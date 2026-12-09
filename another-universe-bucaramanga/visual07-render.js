const T=await import('./vendor/three.module.min.js').catch(()=>import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'));
const S=192, widths=[11,8,5,2], dummy=new T.Object3D();
const col=c=>new T.Color(c);
const hash=(a,b)=>{let n=Math.imul(a|0,374761393)^Math.imul(b|0,668265263);return ((n^(n>>>13))>>>0)%10007/10007};
class Batch{
 constructor(){this.p=[];this.c=[]}
 tri(a,b,c,color){this.p.push(...a,...b,...c);for(let i=0;i<3;i++)this.c.push(color.r,color.g,color.b)}
 quad(a,b,c,d,color){this.tri(a,b,c,color);this.tri(a,c,d,color)}
 flat(a,b,c,d,y,color){this.quad([a[0],y,a[1]],[b[0],y,b[1]],[c[0],y,c[1]],[d[0],y,d[1]],color)}
 strip(ax,az,bx,bz,w,y,color){let l=Math.hypot(bx-ax,bz-az);if(l<.1)return;let x=(bz-az)/l*w/2,z=-(bx-ax)/l*w/2;this.flat([ax+x,az+z],[bx+x,bz+z],[bx-x,bz-z],[ax-x,az-z],y,color)}
 disk(x,z,r,y,color){for(let i=0;i<10;i++){let a=i*Math.PI/5,b=(i+1)*Math.PI/5;this.tri([x,y,z],[x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],color)}}
 mesh(mat){if(!this.p.length)return null;let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3));geo.setAttribute('color',new T.Float32BufferAttribute(this.c,3));geo.computeVertexNormals();geo.computeBoundingSphere();return new T.Mesh(geo,mat)}
}
function polygon(a,offset){let p=[];for(let i=offset;i+1<a.length;i+=2){let q=new T.Vector2(a[i],a[i+1]);if(!p.length||q.distanceToSquared(p.at(-1))>.01)p.push(q)}if(p.length>2&&p[0].distanceToSquared(p.at(-1))<.01)p.pop();return p}
function fillPoly(batch,p,y,c){if(p.length<3)return;let f;try{f=T.ShapeUtils.triangulateShape(p,[])}catch(e){return}for(let a of f)batch.tri(...a.map(i=>[p[i].x,y,p[i].y]),c)}
function pointIn(x,y,p){let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let a=p[i],c=p[j];if((a.y>y)!==(c.y>y)&&x<(c.x-a.x)*(y-a.y)/(c.y-a.y)+a.x)b=!b}return b}
function segmentDistance(x,z,a){let dx=a[4]-a[2],dz=a[5]-a[3],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((x-a[2])*dx+(z-a[3])*dz)/l)):0;return Math.hypot(x-a[2]-dx*t,z-a[3]-dz*t)}
export function makeRenderer(stage){
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;stage.append(renderer.domElement);
 const scene=new T.Scene(),sky=new T.Color('#a3c7d9');scene.background=sky;scene.fog=new T.Fog(sky,95,310);
 const camera=new T.PerspectiveCamera(58,innerWidth/innerHeight,.2,420);camera.position.set(430,16,470);
 const hemi=new T.HemisphereLight('#d7eaff','#6e7156',2.2);scene.add(hemi);
 const sun=new T.DirectionalLight('#fff0cd',2.55);sun.position.set(45,80,35);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-52,right:52,top:52,bottom:-52,near:1,far:180});sun.shadow.bias=-.0003;sun.shadow.normalBias=.04;scene.add(sun,sun.target);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide});
 const ground=new T.Mesh(new T.PlaneGeometry(1300,1300),new T.MeshStandardMaterial({color:'#a7ac91',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
 const box=new T.BoxGeometry(1,1,1), sphere=new T.IcosahedronGeometry(1,1), cyl=new T.CylinderGeometry(1,1,1,8);
 const mats={bark:new T.MeshStandardMaterial({color:'#68513c'}),leaf:new T.MeshStandardMaterial({color:'#538249',roughness:1}),leaf2:new T.MeshStandardMaterial({color:'#83a351',roughness:1}),wheel:new T.MeshStandardMaterial({color:'#20272a'}),glass:new T.MeshStandardMaterial({color:'#29495a',metalness:.2,roughness:.25}),white:new T.MeshStandardMaterial({color:'#f3e7c5'}),red:new T.MeshStandardMaterial({color:'#9e2b2d',emissive:'#440000'}),skin:new T.MeshStandardMaterial({color:'#bf9272'}),pants:new T.MeshStandardMaterial({color:'#263b4a'}),hair:new T.MeshStandardMaterial({color:'#392e29'})};
 const colorMats=new Map();function cm(c){if(!colorMats.has(c))colorMats.set(c,new T.MeshStandardMaterial({color:c,roughness:.67}));return colorMats.get(c)}
 function mesh(g,m,x,y,z,sx,sy,sz,parent){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);o.castShadow=true;return o}
 function instance(group,geometry,material,items){if(!items.length)return;let m=new T.InstancedMesh(geometry,material,items.length);items.forEach((a,i)=>{dummy.position.set(a[0],a[1],a[2]);dummy.scale.set(a[3],a[4],a[5]);dummy.rotation.set(0,a[6]||0,0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});m.castShadow=true;m.receiveShadow=true;group.add(m)}
 const tiles=new Map(),entities=new Map(),ray=new T.Raycaster();let quality='normal';
 function tile(k,o,places){
  const group=new T.Group();group.position.set(o.x*S,0,o.y*S);
  const base=new Batch(),roads=new Batch(),marks=new Batch(),build=new Batch(),detail=new Batch(),green=new Batch(),trunks=[],leaves=[],tops=[],poles=[];
  const asphalt=col('#51585a'),pave=col('#b2aaa0'),kerb=col('#d2c7b3'),white=col('#e7e4d1'),yellow=col('#dcb557');
  base.flat([0,0],[S,0],[S,S],[0,S],0,col('#a4a98c'));
  for(let z=0;z<S;z+=12)for(let x=0;x<S;x+=12){let c=col('#a4a98c').multiplyScalar(.95+hash(x+o.x*S,z+o.y*S)*.1);base.flat([x,z],[x+12,z],[x+12,z+12],[x,z+12],.004,c)}
  const buildings=o.d[1].map(a=>({a,p:polygon(a,1)})).filter(b=>b.p.length>=3);
  for(let a of o.d[2]){let p=polygon(a,0);fillPoly(green,p,.02,col('#76975e'))}
  for(let a of o.d[0]){let [type,,ax,az,bx,bz,dir]=a,w=widths[type]||4,l=Math.hypot(bx-ax,bz-az);if(l<.5)continue;
   const path=type===3;
   roads.strip(ax,az,bx,bz,w+(path?0:3.8),.035,pave);roads.disk(ax,az,(w+3.8)/2,.035,pave);roads.disk(bx,bz,(w+3.8)/2,.035,pave);
   roads.strip(ax,az,bx,bz,w+(path?0:.6),.055,kerb);roads.disk(ax,az,(w+.6)/2,.055,kerb);roads.disk(bx,bz,(w+.6)/2,.055,kerb);
   let ac=path?col('#bfae8d'):asphalt.clone().multiplyScalar(.93+hash(ax,az)*.13);roads.strip(ax,az,bx,bz,w,.07,ac);roads.disk(ax,az,w/2,.07,ac);roads.disk(bx,bz,w/2,.07,ac);
   if(type<2&&l>5){let ux=(bx-ax)/l,uz=(bz-az)/l;for(let t=2;t<l-2;t+=8)marks.strip(ax+ux*t,az+uz*t,ax+ux*Math.min(t+3,l-1),az+uz*Math.min(t+3,l-1),.14,.086,dir===0?yellow:white)}
   if(type<3&&l>25){let ux=(bx-ax)/l,uz=(bz-az)/l;for(let t=12;t<l-7;t+=38){let x=ax+ux*t-uz*(w/2+1.4),z=az+uz*t+ux*(w/2+1.4);if(x>1&&x<191&&z>1&&z<191&&!buildings.some(b=>pointIn(x,z,b.p)))poles.push([x,2.4,z,.085,4.8,.085])}}
  }
  const palette=['#d5b79a','#c18e78','#e6dfcd','#a9bdba','#c3c8c3','#c9a77f','#dfd3c4'];
  for(let b of buildings){let p=b.p,area=Math.abs(T.ShapeUtils.area(p));if(area<7)continue;let cx=p.reduce((n,v)=>n+v.x,0)/p.length,cz=p.reduce((n,v)=>n+v.y,0)/p.length;
   let h=3.6+Math.floor(hash(cx+o.x*S,cz+o.y*S)*(area>180?5:3))*3.1;
   let facade=col(palette[Math.abs(b.a[0])%palette.length]),roof=facade.clone().multiplyScalar(.79);
   fillPoly(build,p,h,roof);fillPoly(build,p,h+.08,roof);
   for(let i=0;i<p.length;i++){let a=p[i],c=p[(i+1)%p.length],dx=c.x-a.x,dz=c.y-a.y,l=Math.hypot(dx,dz);if(l<.35)continue;let nx=-dz/l,nz=dx/l;if(pointIn((a.x+c.x)/2+nx*.3,(a.y+c.y)/2+nz*.3,p)){nx=-nx;nz=-nz}
    let fc=facade.clone().multiplyScalar(.91+hash(a.x,a.y)*.14);build.quad([a.x,.05,a.y],[c.x,.05,c.y],[c.x,h,c.y],[a.x,h,a.y],fc);
    const panel=(t0,t1,y0,y1,c0,off=.035)=>detail.quad([a.x+dx*t0+nx*off,y0,a.y+dz*t0+nz*off],[a.x+dx*t1+nx*off,y0,a.y+dz*t1+nz*off],[a.x+dx*t1+nx*off,y1,a.y+dz*t1+nz*off],[a.x+dx*t0+nx*off,y1,a.y+dz*t0+nz*off],c0);
    panel(0,1,h-.26,h,col('#eee6d2'));panel(0,1,.12,.45,col('#82786e'));
    if(l<3||quality==='low')continue;
    const count=Math.min(16,Math.floor(l/3));for(let f=0;f<Math.floor(h/3);f++)for(let j=0;j<count;j++){let t=(j+.5)/count,w=Math.min(.19/count,.65/l),y=1+f*3;if(y+1.15>h-.3)continue;panel(t-w*1.25,t+w*1.25,y-.08,y+1.25,col('#e4d8c6'));panel(t-w,t+w,y,y+1.15,col(f===0?'#47676b':'#54717c'),.055);panel(t-.025/count,t+.025/count,y,y+1.15,col('#c2d1cf'),.07)}
   }
  }
  for(let z=7;z<190;z+=14)for(let x=7;x<190;x+=14){let q=hash(x+o.x*S,z+o.y*S);if(q<.79||buildings.some(b=>pointIn(x,z,b.p)))continue;let near=o.d[0].some(a=>segmentDistance(x,z,a)<(widths[a[0]]||4)/2+3);if(near)continue;let h=2.5+q*2.3,r=1.2+q;trunks.push([x,h/2,z,.17,h,.17]);leaves.push([x,h,z,r,r*.85,r,q*6]);tops.push([x+.4,h+.7,z-.3,r*.72,r*.65,r*.75])}
  for(let b of [base,green,roads,marks,build,detail]){let m=b.mesh(mat);if(m){m.receiveShadow=true;m.castShadow=b===build;if(b===build)m.userData.solid=true;group.add(m)}}
  instance(group,cyl,mats.bark,trunks);instance(group,sphere,mats.leaf,leaves);instance(group,sphere,mats.leaf2,tops);instance(group,cyl,mats.bark,poles);
  scene.add(group);tiles.set(k,group);
 }
 function remove(k){const g=tiles.get(k);if(!g)return;scene.remove(g);g.traverse(o=>{if(o.isMesh&&o.geometry!==box&&o.geometry!==sphere&&o.geometry!==cyl)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()});tiles.delete(k)}
 function sync(active){for(let k of tiles.keys())if(!active.has(k))remove(k);let n=0;for(let [k,o] of active)if(!tiles.has(k)&&n++<2)tile(k,o)}
 function carModel(c){let g=new T.Group(),bus=c.kind===2,small=c.kind===1,w=bus?2.25:small?1.65:1.9,l=bus?7:small?3.3:4.4,h=bus?2.6:1.05,paint=cm(c.color||'#e9b343');
  mesh(box,mats.wheel,0,.42,0,w*.94,.35,l*.94,g);mesh(box,paint,0,.78,0,w,h,l,g);mesh(box,paint,0,bus?2.3:1.25,bus?0:.12,w*.86,bus?.8:.65,l*(bus?.95:.49),g);
  mesh(box,mats.glass,0,bus?2.1:1.28,-l*(bus?.49:.25),w*.78,bus?.85:.43,.06,g);mesh(box,mats.glass,0,bus?2.1:1.28,l*(bus?.49:.25),w*.78,bus?.85:.43,.06,g);
  for(let s of [-1,1]){mesh(box,mats.glass,s*w*.435,bus?2.05:1.3,0,.04,bus?.75:.38,l*(bus?.85:.42),g);for(let t of [-1,1]){let wheel=mesh(cyl,mats.wheel,s*w*.47,.42,t*l*.32,.39,.26,.39,g);wheel.rotation.z=Math.PI/2}mesh(box,mats.white,s*w*.32,.85,-l*.502,.43,.18,.05,g);mesh(box,mats.red,s*w*.34,.85,l*.502,.35,.18,.05,g)}
  return g
 }
 function personModel(c){let g=new T.Group();mesh(box,cm(c.color||'#c14d42'),0,1.14,0,.5,.62,.32,g);mesh(sphere,mats.skin,0,1.67,0,.19,.23,.19,g);mesh(sphere,mats.hair,0,1.78,.015,.19,.12,.19,g);let legs=[],arms=[];for(let s of [-1,1]){let a=new T.Group();a.position.set(s*.13,.86,0);mesh(box,mats.pants,0,-.31,0,.19,.64,.2,a);mesh(box,mats.wheel,0,-.65,-.04,.22,.14,.3,a);g.add(a);legs.push(a);let b=new T.Group();b.position.set(s*.32,1.36,0);mesh(box,mats.skin,0,-.25,0,.14,.48,.15,b);g.add(b);arms.push(b)}g.userData={legs,arms};return g}
 function syncEntities(W,x,z){let seen=new Set();function add(id,c,person){seen.add(id);let o=entities.get(id);if(!o){o=person?personModel(c):carModel(c);scene.add(o);entities.set(id,o)}o.position.set(c.x,0,c.y);o.rotation.y=-(c.a||0);if(person){let f=Math.sin(c.phase||0)*.5;o.userData.legs.forEach((p,i)=>p.rotation.x=f*(i?1:-1));o.userData.arms.forEach((p,i)=>p.rotation.x=-f*(i?1:-1))}}
  if(W.car)add('own',W.car,false);if(W.mode==='walk')add('player',{x,y:z,a:W.angle,color:'#b94d42',phase:W.phase},true);W.cars.forEach(c=>add(c,c,false));W.people.forEach(c=>add(c,c,true));for(let [id,o] of entities)if(!seen.has(id)){scene.remove(o);entities.delete(id)}
 }
 const marker=new T.Group(),ring=new T.Mesh(new T.RingGeometry(2,2.5,32),new T.MeshBasicMaterial({color:'#ffd36b',side:T.DoubleSide,transparent:true,opacity:.85}));ring.rotation.x=-Math.PI/2;ring.position.y=.14;marker.add(ring);let beam=new T.Mesh(new T.CylinderGeometry(.3,.6,7,12),new T.MeshBasicMaterial({color:'#ffd36b',transparent:true,opacity:.25,depthWrite:false}));beam.position.y=3.5;marker.add(beam);marker.visible=false;scene.add(marker);
 let yaw=0,initialized=false,view=0,manualUntil=0,look=new T.Vector3();
 function orbit(dx){yaw+=dx;manualUntil=performance.now()+4500}
 function reset(a){yaw=a||0;initialized=false;manualUntil=0}
 function frame(W,x,z,dt){syncEntities(W,x,z);if(!initialized){yaw=W.angle;camera.position.set(x-Math.sin(yaw)*14,10,z+Math.cos(yaw)*14);look.set(x,1.5,z);initialized=true}if(W.mode==='car'&&performance.now()>manualUntil)yaw+=Math.atan2(Math.sin(W.angle-yaw),Math.cos(W.angle-yaw))*Math.min(1,dt*3.5);
  const high=view===1,d=high?42:W.mode==='car'?12:8,ht=high?55:W.mode==='car'?7.5:4.7,lead=high?8:W.mode==='car'?7:4;
  const desired=new T.Vector3(x-Math.sin(yaw)*d,ht,z+Math.cos(yaw)*d);
  const origin=new T.Vector3(x,1.8,z),delta=desired.clone().sub(origin);ray.set(origin,delta.clone().normalize());ray.far=delta.length();const solids=[];for(let g of tiles.values())for(let o of g.children)if(o.userData.solid)solids.push(o);const hit=ray.intersectObjects(solids,false)[0];if(hit&&hit.distance>1.5)desired.copy(origin).addScaledVector(delta.normalize(),Math.max(1.5,hit.distance-.6));camera.position.lerp(desired,1-Math.exp(-dt*6));look.lerp(new T.Vector3(x+Math.sin(yaw)*lead,high?0:1.3,z-Math.cos(yaw)*lead),1-Math.exp(-dt*7));camera.lookAt(look);
  ground.position.set(x,-.12,z);sun.position.set(x+45,75,z+35);sun.target.position.set(x,0,z);
  const hour=W.clock/60,day=Math.max(.16,Math.min(1,Math.sin((hour-6)*Math.PI/12)*1.3));sky.set('#101d38').lerp(new T.Color('#a3c7d9'),day);scene.fog.color.copy(sky);hemi.intensity=.35+day*1.85;sun.intensity=.12+day*2.5;renderer.toneMappingExposure=W.rain?.86:1.12;
  const target=W.job&&(W.job.stage===0?W.job.from:W.job.to);marker.visible=!!target;if(target){marker.position.set(target.x,0,target.y);ring.scale.setScalar(1+Math.sin(W.tick/9)*.09)}
  renderer.render(scene,camera)
 }
 function setQuality(q){quality=q;renderer.setPixelRatio(Math.min(devicePixelRatio,q==='low'?1:q==='high'?2:1.5));renderer.shadowMap.enabled=q!=='low';renderer.setSize(innerWidth,innerHeight);for(let k of [...tiles.keys()])remove(k)}
 addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
 return {sync,frame,orbit,reset,setQuality,toggleView:()=>{view=1-view;return view},yaw:()=>yaw,canvas:renderer.domElement,project:(x,z,h=3)=>{const q=new T.Vector3(x,h,z).project(camera);return {x:(q.x*.5+.5)*innerWidth,y:(-.5*q.y+.5)*innerHeight,visible:q.z>-1&&q.z<1&&Math.abs(q.x)<.88&&Math.abs(q.y)<.85}},stats:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,tiles:tiles.size,geometries:renderer.info.memory.geometries}),clear:()=>{for(let k of [...tiles.keys()])remove(k)}}
}
