/* Shared SVG symbol compiler: only geometry, color and text vary. */
function compileSymbols(doc){
 const hex=(s,d)=>typeof s==="string"&&/^#[0-9a-f]{6}$/i.test(s)?s:d,esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c])),rnd=n=>Math.round(n*100)/100;
 const map={wall:"wall",window:"window",shop:"shop",door:"door",balcony:"balcony",garage:"garage",louver:"garage",column:"trim",band:"trim",canopy:"trim",roof:"trim",railing:"railing",sign:"sign"};
 const entries=[],art=[],counts={};let y=2,width=384;
 for(const q of doc.units){
  const a=q.association,u=q.visual;if(a.status!=="candidate"||!u.features?.length)continue;
  const meters=Math.hypot(a.b[0]-a.a[0],a.b[1]-a.a[1])*(a.hi-a.lo),height=u.fullBuilding&&q.height?q.height:Math.max(3.4,(u.visibleLevels||1)*3.1);
  const w=Math.max(80,Math.min(380,Math.round(meters*32))),h=Math.max(96,Math.min(680,Math.round(height*32)));
  let parts=[];const use=(id,x,z,ww,hh,c)=>{if(ww<=0||hh<=0)return;parts.push(`<use href="#${id}" x="${rnd(x)}" y="${rnd(z)}" width="${rnd(ww)}" height="${rnd(hh)}" color="${c}"/>`);counts[id]=(counts[id]||0)+1};
  use(u.material==="brick"?"brick":"wall",0,0,w,h,hex(u.wall,"#bdb9a9"));
  for(const f of u.features){
   const c=hex(f.color,null);if(!c||!map[f.kind])continue;
   const rows=Math.max(1,Math.min(25,f.rows||1)),cols=Math.max(1,Math.min(15,f.cols||1)),sw=Math.min(w-f.x*w,f.w*w)/cols,sh=Math.min(h-f.y*h,f.h*h)/rows;
   for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
    let m=(rows>1||cols>1)?Math.min(3,sw*.12,sh*.12):0,x=f.x*w+j*sw+m,z=f.y*h+i*sh+m,bw=sw-2*m,bh=sh-2*m;if(bw<=0||bh<=0)continue;
    const id=f.kind==="wall"&&u.material==="brick"?"brick":map[f.kind],fill=f.kind==="sign"?hex(u.signBg,c):c;use(id,x,z,bw,bh,fill);
    if(f.kind==="sign"&&f.text){let label=String(f.text).slice(0,45),ink=hex(u.signFg,"#faf5e6");if(ink.toLowerCase()===fill.toLowerCase())ink="#fff8e5";parts.push(`<text x="${rnd(x+bw/2)}" y="${rnd(z+bh/2)}" fill="${ink}" font-family="monospace" font-weight="bold" font-size="${rnd(Math.max(4,Math.min(bh*.63,bw/(label.length*.62))))}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>`)}
   }
  }
  art.push(`<svg x="2" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden">${parts.join("")}</svg>`);
  entries.push({id:q.id,buildingId:a.buildingId,faceId:a.faceId,a:a.a,b:a.b,lo:a.lo,hi:a.hi,reversed:!!a.reversed,heightM:height,full:!!u.fullBuilding,rect:[2,y,w,h],photoId:q.photo.imageId,corroborated:!!q.corroboration?.length});
  y+=h+4;
 }
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${y}" viewBox="0 0 ${width} ${y}" shape-rendering="crispEdges">${art.join("")}</svg>`,rev=doc.revision+"-svg02";
 return {svg,index:{schema:"au.art-pack/2",sector:doc.sector,base:doc.base,revision:rev,sourceRevision:doc.revision,library:"componentes-v1.svg",atlas:"atlas/"+doc.sector+"/"+rev+".svg",size:[width,y],surfaces:entries},counts};
}
export {compileSymbols};
