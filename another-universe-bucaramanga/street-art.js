/* Original deterministic street-art compiler. The photos are evidence, never textures. */
function drawStreetUnit(u,width=160,height=160){
 const c=document.createElement('canvas');c.width=Math.max(56,Math.min(384,Math.round(width)));c.height=Math.max(72,Math.min(384,Math.round(height)));const g=c.getContext('2d'),w=c.width,h=c.height;
 g.imageSmoothingEnabled=false;
 const valid=s=>/^#[0-9a-f]{6}$/i.test(s||''),color=(s,f)=>valid(s)?s:f;
 const wall=color(u.wall,'#bfb6a2'),upper=color(u.upperWall,wall),frame=color(u.frame,'#a9a99d'),sign=color(u.signBg,'#394d56'),ink=color(u.signFg,'#f4efe0');
 const rect=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(a)),Math.max(1,Math.round(b)))};
 function shade(s,f){return '#'+s.slice(1).match(/../g).map(v=>Math.min(255,Math.round(parseInt(v,16)*f)).toString(16).padStart(2,'0')).join('')}
 const base=Math.floor(h*.46),storeY=base+Math.round(h*.14),floorH=h-storeY-6,m=Math.max(3,Math.round(w*.055));
 rect(0,0,w,h,wall);rect(0,0,w,base,upper);rect(0,0,w,3,shade(upper,.82));
 if(u.material==='brick'){for(let y=4;y<base;y+=5){rect(0,y,w,1,shade(upper,.83));for(let x=(Math.floor(y/5)%2)*5;x<w;x+=10)rect(x,y,1,5,shade(upper,.87))}}
 if(u.upperWindows&&u.upperWindows!=='none'){let count=u.upperWindows==='wide-glass'?1:u.upperWindows==='grid'?3:Math.max(2,Math.floor(w/29)),rows=Math.max(1,Math.min(4,(u.visibleLevels||2)-1));let rh=(base-9)/rows;
 for(let r=0;r<rows;r++)for(let j=0;j<count;j++){let x=m+j*(w-2*m)/count+2,y=5+r*rh,ww=(w-2*m)/count-4,hh=Math.max(5,rh-7);rect(x-1,y-1,ww+2,hh+2,frame);rect(x,y,ww,hh,'#344c5a');rect(x+2,y+2,ww-4,Math.max(2,hh*.23),'#79929a');rect(x+ww*.5,y,2,hh,frame);if(u.upperWindows==='grid')rect(x,y+hh*.5,ww,1,frame);if(u.upperWindows==='balcony'){rect(x-2,y+hh-3,ww+4,6,'#6c7775');for(let k=x;k<x+ww;k+=5)rect(k,y+hh-9,1,8,'#c4c6bb')}}}
 rect(0,base-2,w,3,shade(wall,.72));rect(m,base+3,w-2*m,Math.max(9,storeY-base-6),sign);
 if(u.name){let label=String(u.name).slice(0,40),fs=Math.min(Math.round((storeY-base)*.6),Math.floor((w-2*m-4)/(label.length*.58)));g.fillStyle=ink;g.font='bold '+Math.max(5,fs)+'px monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(label,w/2,(base+storeY)/2,w-2*m-3)}
 if(u.canopyColor){let cy=storeY-3;rect(0,cy,w,5,color(u.canopyColor,'#ece8d9'));rect(0,cy+5,w,2,shade(color(u.canopyColor,'#ece8d9'),.7))}
 rect(m,storeY,w-2*m,floorH,shade(frame,.65));rect(m+2,storeY+2,w-2*m-4,floorH-3,'#273239');
 const opening=u.opening||'unknown',motifs=Array.isArray(u.display)?u.display:[];
 if(opening==='wall'){rect(m+1,storeY,w-2*m-2,floorH,wall)}
 else if(opening==='shutter'){rect(m+1,storeY,w-2*m-2,floorH,'#747d7b');for(let y=storeY+3;y<h-7;y+=4)rect(m+1,y,w-2*m-2,1,'#a8b0a9')}
 else if(opening==='door'){rect(w*.28,storeY+3,w*.44,floorH-2,'#66716a');rect(w*.5,storeY+3,1,floorH-2,frame);rect(w*.53,h-17,3,2,'#c2b88c')}
 else if(opening!=='unknown'){
 let sx=m+4,sw=w-2*m-8;const displayPalette=['#d9a092','#83a6ad','#ded2a6','#bb6572','#879a75','#d6d6c9'];
 for(let j=0;j<Math.max(3,Math.floor(sw/13));j++){let x=sx+j*sw/Math.max(3,Math.floor(sw/13)),y=h-12,cl=displayPalette[j%displayPalette.length];
 if(motifs.includes('clothes')||motifs.includes('mannequins')){rect(x+3,y-29,5,5,'#d2b18c');rect(x+2,y-23,7,12,cl);rect(x,y-21,2,9,cl);rect(x+9,y-21,2,9,cl);rect(x+2,y-11,3,11,'#586368');rect(x+6,y-11,3,11,'#586368')}
 else if(motifs.includes('shoes')){for(let yy=y-27;yy<=y;yy+=9){rect(x,yy,8,3,cl);rect(x+5,yy-2,3,2,cl);rect(x-1,yy+4,12,1,'#8a8e82')}}
 else if(motifs.includes('electronics')||motifs.includes('bags')||motifs.includes('shelves')||motifs.includes('hats')){for(let yy=y-23;yy<=y;yy+=8){rect(x,yy,7,5,cl);rect(x-1,yy+6,12,1,'#91998f')}}
 else if(motifs.includes('counter'))rect(sx,y-12,sw,9,'#a87565')
 }
 if(opening==='glass'){g.globalAlpha=.26;rect(m+2,storeY+2,w-2*m-4,floorH-3,'#7ea2af');g.globalAlpha=1;for(let j=1;j<3;j++)rect(m+(w-2*m)*j/3,storeY,2,floorH,frame);rect(m+4,storeY+4,Math.max(3,w*.24),2,'#b4c7c8')}
 else{rect(w*.48,storeY+3,w*.04,floorH-3,'#343b39');rect(m+3,storeY+2,w-2*m-6,2,'#d6d1b8')}
 }
 rect(0,storeY,m,floorH,wall);rect(w-m,storeY,m,floorH,wall);rect(0,h-6,w,6,'#8f9389');rect(0,h-7,w,1,'#c9c4b3');
 return c
}
function drawStreetElevation(scene){
 const c=document.createElement('canvas');c.width=800;c.height=300;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#c1d0d2';g.fillRect(0,0,800,300);g.fillStyle='#b0a99a';g.fillRect(0,250,800,26);g.fillStyle='#686e71';g.fillRect(0,276,800,24);g.fillStyle='#e9e3d0';g.fillRect(0,274,800,3);
 for(const q of scene.units){const u=q.visual,x=Math.round(u.x0*800),ww=Math.round((u.x1-u.x0)*800);let tile=drawStreetUnit(u,Math.max(56,ww/2),125);g.drawImage(tile,x,0,ww,250);if(q.association.status!=='candidate'){g.fillStyle='#d7a34c';g.fillRect(x,250,ww,4)}}
 return c
}
