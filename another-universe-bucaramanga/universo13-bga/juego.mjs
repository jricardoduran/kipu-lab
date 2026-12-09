import {Store,keyAt,points,contains,needed,validateCell} from './datos.mjs';
const $=id=>document.getElementById(id);
const store=new Store(),cells=new Map(),pending=new Map(),failed=new Map(),keys=new Set();
let catalog,renderer,T,scene,camera,ortho,perspective,player,ray,selected=null,view='2',skins=true,showIds=true,car=false,x=1515.38,y=902.91,zoom=105,yaw=0,epoch=0,skinEpoch=0,library=null,last=0,refreshAt=0,labels=[],selectionEpoch=0,dirty=true,initialObject=new URLSearchParams(location.search).get('obj'),initialFace=new URLSearchParams(location.search).get('cara'),focus=null;
const entries=new Map(),white=0xaeb9b6,amber=0xc8ac73;
const matCache=new Map();
function material(c){if(!matCache.has(c))matCache.set(c,new T.MeshLambertMaterial({color:c}));return matCache.get(c)}
const idOf=(k,n)=>k+'/'+n;
function mesh(g,geo,mat){const m=new T.Mesh(geo,mat);g.add(m);return m}
function groundPoly(g,coords,h,color){if(coords.length<3)return;const s=new T.Shape();coords.forEach(([a,b],i)=>i?s.lineTo(a,-b):s.moveTo(a,-b));s.closePath();const m=mesh(g,new T.ShapeGeometry(s),material(color));m.rotation.x=-Math.PI/2;m.position.y=h;return m}
function road(g,r){const [kind,,ax,ay,bx,by]=r,dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy);if(len<.05)return;const w=[11,8,5,2][kind]||4,nx=-dy/len*w/2,ny=dx/len*w/2;groundPoly(g,[[ax+nx,ay+ny],[bx+nx,by+ny],[bx-nx,by-ny],[ax-nx,ay-ny]],.035,0x566366)}
function makeCell(doc){dirty=true;
 const [i,j]=doc.sector.split('_').map(Number),g=new T.Group();g.position.set(i*192,0,j*192);scene.add(g);
 groundPoly(g,[[0,0],[192,0],[192,192],[0,192]],0,0xb8c4b0);
 for(const a of doc.green){const p=[];for(let i=0;i<a.length;i+=2)p.push([a[i],a[i+1]]);groundPoly(g,p,.01,0x91ab83)}
 for(const r of doc.roads)road(g,r);
 const objectMap=new Map();
 for(const row of doc.objects){const p=points(row),h=row[1]===null?3.2:row[1]/10,s=new T.Shape();p.forEach(([a,b],i)=>i?s.lineTo(a,-b):s.moveTo(a,-b));s.closePath();
  const geo=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});geo.rotateX(-Math.PI/2);const m=mesh(g,geo,material(row[1]===null?amber:white));m.userData.object=idOf(doc.sector,row[0]);
  const center=p.reduce((a,b)=>[a[0]+b[0]/p.length,a[1]+b[1]/p.length],[0,0]),v={row,p,h,mesh:m,sector:doc.sector,n:row[0],cx:i*192+center[0],cy:j*192+center[1]};objectMap.set(row[0],v);entries.set(m.userData.object,v);
 }
 return {doc,g,objectMap,skinGroup:null,skin:null};
}
function disposeSkin(c){if(!c.skinGroup)return;dirty=true;c.skinGroup.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});c.g.remove(c.skinGroup);c.skinGroup=null}
function removeCell(k){const c=cells.get(k);if(!c)return;dirty=true;if(selected?.sector===k){selected=null;selectionEpoch++;$('info').hidden=true;}disposeSkin(c);c.g.traverse(o=>{if(o.isMesh)o.geometry.dispose()});scene.remove(c.g);for(const n of c.objectMap.keys())entries.delete(idOf(k,n));cells.delete(k)}
function relativeAsset(p){if(typeof p!=='string'||!(/^(biblioteca\/simbolos-[a-f0-9]{64}|atlas\/-?\d+_-?\d+\/[a-f0-9]{64})\.svg$/).test(p))throw Error('Recurso fuera del catálogo');return new URL(p,location.href).href}
function safeSVG(raw,lib){const doc=new DOMParser().parseFromString(raw,'image/svg+xml'),root=doc.documentElement;const tags=new Set(lib?['svg','defs','symbol','rect','path']:['svg','use','text']);const allowed=new Set(['xmlns','id','viewBox','preserveAspectRatio','width','height','x','y','d','fill','stroke','stroke-opacity','stroke-width','opacity','color','href','overflow','shape-rendering','font-family','font-weight','font-size','text-anchor','dominant-baseline']);
 if(raw.length>1000000||root.localName!=='svg'||doc.querySelector('parsererror'))throw Error('SVG incorrecto');
 for(const e of [root,...root.querySelectorAll('*')]){if(e.namespaceURI!=='http://www.w3.org/2000/svg'||!tags.has(e.localName))throw Error('SVG no permitido');for(const a of e.attributes){if(!allowed.has(a.name)||/url\s*\(|javascript:|data:/i.test(a.value)||a.name==='href'&&!/^#[a-z][a-z0-9-]+$/.test(a.value))throw Error('Atributo SVG no permitido')}}
 return root
}
async function loadSkin(k,c){
 if(!skins||c.skinGroup||c.skinPending||!catalog.cells[k].skins)return;
 const rev=skinEpoch,head=catalog.cells[k];c.skinPending=true;
 try{
  const d=await store.acquire('./capas/'+k+'/'+(head.skinRevision||head.revision)+'.json');if(d.schema!=='au14.skin/1'||d.sector!==k||d.geometryRevision!==(head.geometryRevision||head.revision)||!Array.isArray(d.surfaces))throw Error('Capa incompatible');
  if(!library)library=store.acquire(relativeAsset(d.library),{format:'text'}).then(s=>safeSVG(s,true).querySelector('defs')).catch(e=>{library=null;throw e});
  const [defs,raw]=await Promise.all([library,store.acquire(relativeAsset(d.atlas),{format:'text'})]);const root=safeSVG(raw,false);root.prepend(root.ownerDocument.importNode(defs,true));const svg=new XMLSerializer().serializeToString(root);
  const image=await new Promise((ok,no)=>{const u=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'})),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=()=>{URL.revokeObjectURL(u);no(Error('SVG no decodificado'))};im.src=u});
  if(rev!==skinEpoch||!skins||cells.get(k)!==c)return;
  dirty=true;const g=new T.Group();c.skinGroup=g;c.skin=d;c.g.add(g);
  for(const q of d.surfaces){const obj=c.objectMap.get(q.object);if(!obj||q.edge<0||q.edge>=obj.p.length||!Array.isArray(q.rect)||q.rect.length!==4)continue;
   const a=obj.p[q.edge],b=obj.p[(q.edge+1)%obj.p.length],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(!len)continue;
   let nx=-dy/len,nz=dx/len;const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(contains(obj.p,mx+nx*.15,my+nz*.15)){nx=-nx;nz=-nz}
   const t=(q.lo+q.hi)/2,ww=len*(q.hi-q.lo),hh=Math.min(obj.h,q.full?obj.h:q.heightM);if(ww<=0||hh<=0)continue;
   const [rx,ry,rw,rh]=q.rect;if(rx<0||ry<0||rw<=0||rh<=0||rx+rw>image.naturalWidth||ry+rh>image.naturalHeight)continue;
   const cv=document.createElement('canvas');cv.width=rw;cv.height=rh;cv.getContext('2d').drawImage(image,rx,ry,rw,rh,0,0,rw,rh);
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestMipmapNearestFilter;
   const dir=dx*nz-dy*nx;if((dir>0)===q.flip){tex.repeat.x=-1;tex.offset.x=1}
   const m=mesh(g,new T.PlaneGeometry(ww,hh),new T.MeshLambertMaterial({map:tex,side:T.FrontSide}));m.position.set(a[0]+dx*t+nx*.035,hh/2,a[1]+dy*t+nz*.035);m.rotation.y=Math.atan2(nx,nz);m.userData.object=idOf(k,q.object);m.userData.skin=q.id;
  }
 }catch(e){c.skinError=e.message;console.warn(e)}finally{c.skinPending=false}
}
function loadRadius(){return view==='3'?100:Math.max(65,zoom*.5*Math.hypot(1,innerWidth/innerHeight)*(view==='25'?1.35:1)+10)}
function refresh(){
 if(!catalog)return;const wanted=new Set(needed(catalog,x,y,loadRadius()));
 for(const k of cells.keys())if(!wanted.has(k))removeCell(k);
 for(const k of wanted){if(cells.has(k)){if(skins)loadSkin(k,cells.get(k));continue}if(pending.has(k)||failed.has(k))continue;
  const rev=epoch,head=catalog.cells[k];const job=store.acquire('../universo14/proyecciones/'+k+'/'+(head.geometryRevision||head.revision)+'.json').then(d=>{validateCell(d,k,catalog.base);if(rev===epoch&&needed(catalog,x,y,loadRadius()).includes(k)){const c=makeCell(d);cells.set(k,c);if(skins)loadSkin(k,c)}}).catch(e=>failed.set(k,e.message)).finally(()=>{if(pending.get(k)===job)pending.delete(k)});pending.set(k,job)
 }
}
function setView(v){focus=null;dirty=true;view=v;for(const [id,vv] of [['view2','2'],['view25','25'],['view3','3']])$(id).setAttribute('aria-pressed',String(v===vv));if(v==='3')showIds=false;$('ids').setAttribute('aria-pressed',String(showIds));$('ids').textContent='IDs: '+(showIds?'sí':'no')}
function resize(){dirty=true;renderer.setSize(innerWidth,innerHeight,false);perspective.aspect=innerWidth/innerHeight;perspective.updateProjectionMatrix()}
function cameraUpdate(){
 const a=innerWidth/innerHeight;
 if(view==='2'){camera=ortho;camera.left=-zoom*a/2;camera.right=zoom*a/2;camera.top=zoom/2;camera.bottom=-zoom/2;camera.up.set(0,0,-1);camera.position.set(x,400,y);camera.lookAt(x,0,y)}
 else if(view==='25'){camera=ortho;camera.left=-zoom*a/2;camera.right=zoom*a/2;camera.top=zoom/2;camera.bottom=-zoom/2;camera.up.set(0,1,0);camera.position.set(x+zoom*.45,zoom*.9,y+zoom*.65);camera.lookAt(x,0,y)}
 else{camera=perspective;camera.up.set(0,1,0);camera.position.set(x,car?2.7:1.8,y);if(focus)camera.lookAt(focus[0],focus[1],focus[2]);else camera.lookAt(x+Math.sin(yaw)*30,2.4,y-Math.cos(yaw)*30)}
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
function canMove(a,b){const k=keyAt(a,b),c=cells.get(k);if(!c)return false;const [i,j]=k.split('_').map(Number);return ![...c.objectMap.values()].some(o=>contains(o.p,a-i*192,b-j*192))}
function labelObjects(){let used=0;const rects=[];if(showIds&&view!=='3'){const near=[...entries.values()].sort((a,b)=>Math.hypot(a.cx-x,a.cy-y)-Math.hypot(b.cx-x,b.cy-y));for(const o of near){if(used>=120)break;const v=new T.Vector3(o.cx,o.h+.18,o.cy).project(camera);if(Math.abs(v.x)>.95||Math.abs(v.y)>.9||v.z>1||v.z< -1)continue;const px=(v.x+1)*innerWidth/2,py=(1-v.y)*innerHeight/2;if(rects.some(r=>Math.abs(r[0]-px)<42&&Math.abs(r[1]-py)<17))continue;rects.push([px,py]);let e=labels[used];if(!e){e=document.createElement('span');$('labels').append(e);labels.push(e)}e.hidden=false;e.textContent=o.sector+'/'+o.n;e.style.left=px+'px';e.style.top=py+'px';used++}}for(let i=used;i<labels.length;i++)labels[i].hidden=true}
function nearestRoad(){let best=null;for(const [k,c] of cells){const [i,j]=k.split('_').map(Number);for(const r of c.doc.roads){const a=r[2]+i*192,b=r[3]+j*192,dx=r[4]-r[2],dy=r[5]-r[3],l=dx*dx+dy*dy;if(!l||r[0]===3)continue;const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/l)),dist=Math.hypot(x-a-t*dx,y-b-t*dy);if(!best||dist<best.dist)best={name:r[1],dist}}}return best?.name||'Sin nombre'}
function focusSurface(o,q){
 const a=o.p[q.edge],b=o.p[(q.edge+1)%o.p.length],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(!len)return;
 let nx=-dy/len,nz=dx/len,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(contains(o.p,mx+nx*.15,my+nz*.15)){nx=-nx;nz=-nz}
 const [i,j]=o.sector.split('_').map(Number),t=(q.lo+q.hi)/2,xx=i*192+a[0]+dx*t,yy=j*192+a[1]+dy*t,hh=Math.min(o.h,q.full?o.h:q.heightM),dist=Math.max(5,Math.min(28,Math.max(len*(q.hi-q.lo),hh)*1.25));
 setView('3');x=xx+nx*dist;y=yy+nz*dist;yaw=Math.atan2(-nx,nz);focus=[xx,Math.max(1,hh*.47),yy];dirty=true;refresh()
}
async function inspect(id){const o=entries.get(id);if(!o)return;dirty=true;const rev=++selectionEpoch;if(selected)selected.mesh.material=material(selected.row[1]===null?amber:white);selected=o;o.mesh.material=material(0x6ec3b1);$('info').hidden=false;$('objectName').textContent='Objeto '+id;$('objectInfo').textContent='Altura: '+(o.row[1]===null?'desconocida (3,2 m de referencia)':o.h.toFixed(1)+' m disponibles')+' · '+o.p.length+' vértices';$('objectArt').replaceChildren();
 const head=catalog.cells[o.sector];const lab=document.createElement('p'),face=document.createElement('select');for(let i=0;i<o.p.length;i++)face.append(new Option('Cara '+i+' · '+Math.hypot(o.p[i][0]-o.p[(i+1)%o.p.length][0],o.p[i][1]-o.p[(i+1)%o.p.length][1]).toFixed(1)+' m',i));lab.append('Superficie: ',face);$('objectInfo').append(lab);const copy=document.createElement('button');copy.textContent='Copiar referencia';copy.onclick=async()=>{const value=o.sector+'/'+o.n+'/cara/'+face.value+'@'+(head.geometryRevision||head.revision);try{await navigator.clipboard.writeText(value);copy.textContent='Referencia copiada'}catch{const e=document.createElement('textarea');e.value=value;$('objectInfo').append(e);e.select()}};$('objectInfo').append(copy);
try{const reg=await store.acquire('../universo14/registros/'+o.sector+'/'+(head.registryRevision||head.revision)+'.json');if(rev!==selectionEpoch)return;const item=reg.identities.find(r=>r.n===o.n);const p=document.createElement('p');p.textContent='Referencia: '+(item?.ref||'—')+' · '+(item?.heightMethod||'unknown');$('objectInfo').append(p);
 if(head.skins){const d=await store.acquire('./capas/'+o.sector+'/'+(head.skinRevision||head.revision)+'.json');if(rev!==selectionEpoch)return;for(const a of d.surfaces.filter(q=>q.object===o.n)){const p=document.createElement('p'),b=document.createElement('button');b.textContent='Ver foto · cara '+a.edge;b.onclick=()=>{const im=document.createElement('img');im.src='../generacion-v1/teusaca-v1/fotos/'+encodeURIComponent(a.photoId)+'.jpg';const link=document.createElement('a');link.href='https://www.mapillary.com/app/?pKey='+encodeURIComponent(a.photoId)+'&focus=photo';link.target='_blank';link.rel='noopener';link.textContent='Mapillary · fuente original';p.replaceChildren(im,link)};const v=document.createElement('button');v.textContent='Ver fachada · cara '+a.edge;v.onclick=()=>focusSurface(o,a);p.append(v,b);$('objectArt').append(p);if(initialFace!==null&&String(a.edge)===initialFace){initialFace=null;focusSurface(o,a)}}}}catch(e){if(rev===selectionEpoch)$('objectArt').textContent=e.message}
}
function jump(k){focus=null;const positions={'7_4':[1515.38,902.91],'8_4':[1626,920],'2_2':[442,445]};if(!positions[k])return;epoch++;skinEpoch++;for(const k of cells.keys())removeCell(k);pending.clear();failed.clear();[x,y]=positions[k];selected=null;selectionEpoch++;$('info').hidden=true;refresh()}
function frame(t){const before=[x,y,yaw];const dt=Math.min(.05,last?(t-last)/1000:.016);last=t;
 if(keys.size)focus=null;let dx=Number(keys.has('d'))-Number(keys.has('a')),dy=Number(keys.has('s'))-Number(keys.has('w'));if(view==='3'){if(dx)yaw+=dx*dt*1.8;dx=-dy*Math.sin(yaw);dy=dy*Math.cos(yaw)}
 const speed=car?13:4.5,norm=Math.max(1,Math.hypot(dx,dy)),a=x+dx*speed*dt/norm,b=y+dy*speed*dt/norm;if(canMove(a,y))x=a;if(canMove(x,b))y=b;
 player.position.set(x,.18,y);player.visible=view!=='3';if(dirty||x!==before[0]||y!==before[1]||yaw!==before[2]||keys.size){cameraUpdate();renderer.render(scene,camera);dirty=false;}
 if(t-refreshAt>200){refreshAt=t;refresh();if(initialObject&&entries.has(initialObject)){const target=initialObject;initialObject=null;inspect(target)}labelObjects();$('status').textContent=nearestRoad()+' · cuadrícula '+keyAt(x,y)+'\n'+cells.size+' sectores activos · '+entries.size+' objetos · '+[...cells.values()].reduce((n,c)=>n+(c.skinGroup?.children.length||0),0)+' capas\n'+(store.bytes/1024).toFixed(1)+' KiB · '+store.requests+' solicitudes · '+store.hits+' lecturas locales'+(failed.size?' · '+failed.size+' errores':'')}
 requestAnimationFrame(frame)
}
async function start(){
 await store.open();catalog=await store.acquire('./catalogo.json',{fresh:true});if(catalog.schema!=='au14.catalog/1'||catalog.sector!==192)throw Error('Catálogo incompatible');
 T=await import('../vendor/three.module.min.js').catch(()=>import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'));
 renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0x98b3b8);scene=new T.Scene();scene.add(new T.HemisphereLight(0xf1f8f5,0x7f857c,2));const sun=new T.DirectionalLight(0xffefd5,1.5);sun.position.set(-80,160,90);scene.add(sun);ortho=new T.OrthographicCamera(-100,100,100,-100,.1,1500);perspective=new T.PerspectiveCamera(62,1,.08,850);ray=new T.Raycaster();player=mesh(scene,new T.CylinderGeometry(.75,.75,.3,12),material(0x226d70));resize();addEventListener('resize',resize);
 $('view2').onclick=()=>setView('2');$('view25').onclick=()=>setView('25');$('view3').onclick=()=>setView('3');$('skin').onclick=()=>{skins=!skins;skinEpoch++;$('skin').textContent='Capas: '+(skins?'sí':'no');$('skin').setAttribute('aria-pressed',String(skins));for(const c of cells.values())if(!skins)disposeSkin(c);refresh()};
 $('ids').onclick=()=>{showIds=!showIds;$('ids').textContent='IDs: '+(showIds?'sí':'no');$('ids').setAttribute('aria-pressed',String(showIds))};$('jump').onchange=()=>jump($('jump').value);
 $('zoomIn').onclick=()=>{zoom=Math.max(30,zoom*.8);dirty=true;refresh()};$('zoomOut').onclick=()=>{zoom=Math.min(250,zoom*1.25);dirty=true;refresh()};$('offline').onclick=()=>{store.offline=!store.offline;$('offline').textContent='Red: '+(store.offline?'no':'sí');failed.clear();refresh()};$('car').onclick=()=>{car=!car;dirty=true;$('car').textContent=car?'Vehículo':'A pie'};$('close').onclick=()=>{dirty=true;selectionEpoch++;$('info').hidden=true;if(selected)selected.mesh.material=material(selected.row[1]===null?amber:white);selected=null};
 const trans={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'};addEventListener('keydown',e=>{const k=trans[e.key]||e.key.toLowerCase();if('wasd'.includes(k)&&k.length===1){e.preventDefault();keys.add(k)}});addEventListener('keyup',e=>keys.delete(trans[e.key]||e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());for(const b of document.querySelectorAll('[data-key]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(b.dataset.key)}
 let down=null;$('world').onpointerdown=e=>{down={x:e.clientX,y:e.clientY,yaw};$('world').setPointerCapture(e.pointerId)};$('world').onpointermove=e=>{if(down&&view==='3'){focus=null;yaw=down.yaw+(e.clientX-down.x)*.009;dirty=true}};$('world').onpointerup=e=>{if(!down)return;const d=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;if(d>7)return;ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);const hit=ray.intersectObjects([...entries.values()].map(o=>o.mesh),false)[0];if(hit)inspect(hit.object.userData.object)};$('world').onpointercancel=()=>down=null;
 window.__au14={get state(){return {active:[...cells.keys()],objects:entries.size,skins:[...cells.values()].reduce((n,c)=>n+(c.skinGroup?.children.length||0),0),requests:store.requests,bytes:store.bytes,hits:store.hits,errors:[...failed],view,x,y,selected:selected&&idOf(selected.sector,selected.n),skinErrors:[...cells].filter(([k,c])=>c.skinError).map(([k,c])=>[k,c.skinError]),drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles}},jump,inspect};
 if(initialObject){const k=initialObject.split('/')[0];if(catalog.cells[k]){const [i,j]=k.split('_').map(Number);if(keyAt(x,y)!==k){x=i*192+96;y=j*192+96}}}refresh();requestAnimationFrame(frame)
}
start().catch(e=>{$('error').hidden=false;$('error').textContent='No se pudo iniciar: '+e.message;console.error(e)});
