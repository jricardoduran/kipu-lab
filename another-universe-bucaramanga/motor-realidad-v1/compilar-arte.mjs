/* Deterministic offline SVG compiler. Runtime consumes pixels and placement only. */
function compileAtlas(doc){
 const hex=(s,d)=>typeof s==="string"&&/^#[0-9a-f]{6}$/i.test(s)?s:d,esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c])),rnd=n=>Math.round(n*100)/100;
 const shade=(s,f)=>"#"+s.slice(1).match(/../g).map(x=>Math.min(255,Math.round(parseInt(x,16)*f)).toString(16).padStart(2,"0")).join("");
 const entries=[],art=[];let y=2,width=384;
 for(const q of doc.units){
  const a=q.association,u=q.visual;if(a.status!=="candidate"||!u.features?.length)continue;
  const meters=Math.hypot(a.b[0]-a.a[0],a.b[1]-a.a[1])*(a.hi-a.lo),height=u.fullBuilding&&q.height?q.height:Math.max(3.4,(u.visibleLevels||1)*3.1);
  const w=Math.max(80,Math.min(380,Math.round(meters*32))),h=Math.max(96,Math.min(680,Math.round(height*32)));
  let parts=[],rect=(x,y,w,h,c)=>{if(w>0&&h>0)parts.push(`<rect x="${rnd(x)}" y="${rnd(y)}" width="${rnd(w)}" height="${rnd(h)}" fill="${c}"/>`)};
  const wall=hex(u.wall,"#bdb9a9");rect(0,0,w,h,wall);
  for(const f of u.features){
   const c=hex(f.color,null);if(!c)continue;
   const rows=Math.max(1,Math.min(25,f.rows||1)),cols=Math.max(1,Math.min(15,f.cols||1)),sw=Math.min(w-f.x*w,f.w*w)/cols,sh=Math.min(h-f.y*h,f.h*h)/rows;
   for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
    let m=(rows>1||cols>1)?Math.min(3,sw*.12,sh*.12):0,x=f.x*w+j*sw+m,z=f.y*h+i*sh+m,bw=sw-2*m,bh=sh-2*m;if(bw<=0||bh<=0)continue;
    let fill=f.kind==="sign"?hex(u.signBg,c):c;rect(x,z,bw,bh,fill);
    if(["window","shop","door"].includes(f.kind)){
     rect(x,z,bw,Math.max(1,bh*.07),shade(c,.57));rect(x,z,Math.max(1,bw*.035),bh,shade(c,.64));
     rect(x+2,z+2,Math.max(1,bw*.75),Math.max(1,bh*.065),shade(c,1.4));
     if(bw>22){rect(x+bw*.49,z,2,bh,hex(u.frame,shade(c,.75)));rect(x,z+bh*.42,bw,1,shade(c,1.2))}
    }
    if(f.kind==="balcony"){rect(x,z+bh*.8,bw,bh*.2,shade(c,.7));for(let t=x+3;t<x+bw;t+=6)rect(t,z+bh*.46,1,bh*.34,shade(c,1.3));rect(x,z+bh*.46,bw,2,shade(c,1.2))}
    if(["garage","louver"].includes(f.kind))for(let t=z+4;t<z+bh;t+=5)rect(x,t,bw,1,shade(c,.68));
    if(["column","band","canopy"].includes(f.kind)){rect(x,z,bw,1,shade(c,1.25));rect(x,z+bh-2,bw,2,shade(c,.66));}
    if(f.kind==="sign"&&f.text){let label=String(f.text).slice(0,45),ink=hex(u.signFg,"#faf5e6");if(ink.toLowerCase()===fill.toLowerCase())ink="#fff8e5";parts.push(`<text x="${rnd(x+bw/2)}" y="${rnd(z+bh/2)}" fill="${ink}" font-family="monospace" font-weight="bold" font-size="${rnd(Math.max(4,Math.min(bh*.63,bw/(label.length*.62))))}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>`)}
   }
  }
  art.push(`<svg x="2" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden">${parts.join("")}</svg>`);
  entries.push({id:q.id,buildingId:a.buildingId,faceId:a.faceId,a:a.a,b:a.b,lo:a.lo,hi:a.hi,reversed:!!a.reversed,heightM:height,full:!!u.fullBuilding,rect:[2,y,w,h],photoId:q.photo.imageId,corroborated:!!q.corroboration?.length});
  y+=h+4;
 }
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${y}" viewBox="0 0 ${width} ${y}" shape-rendering="crispEdges">${art.join("")}</svg>`;
 const rev=doc.revision+"-svg01";
 return {svg,index:{schema:"au.art-pack/1",sector:doc.sector,base:doc.base,revision:rev,sourceRevision:doc.revision,atlas:"atlas/"+doc.sector+"/"+rev+".svg",size:[width,y],surfaces:entries}};
}
export {compileAtlas};
