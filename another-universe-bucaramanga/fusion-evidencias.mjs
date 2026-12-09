// Field-level deterministic fusion. No network calls; keeps immutable evidence.
export const POLICY='latest-reliable-observation-v1';
const fields=new Set(['height','floors','footprint','facadeColor','facadeMaterial','roofShape','roofColor','balconies','windowPattern','shopfrontRatio','awning','signage']);
const tol={height:(a,b)=>Math.max(2,.2*Math.min(a,b)),floors:()=>0,shopfrontRatio:()=>.15};
function time(e){
 if(e.source==='google-open-buildings-2.5d'){
  if(!Number.isInteger(e.year)||e.year<2016||e.year>2023)return null;
  return [Date.UTC(e.year,0,1),Date.UTC(e.year,11,31,23,59,59,999)];
 }
 if(typeof e.capturedAt!=='string'||!/^\d{4}-\d{2}-\d{2}T/.test(e.capturedAt))return null;
 const t=Date.parse(e.capturedAt);return Number.isFinite(t)?[t,t]:null;
}
function validValue(f,v){
 if(f==='height')return typeof v==='number'&&v>=2&&v<=200;
 if(f==='floors')return Number.isInteger(v)&&v>=1&&v<=60;
 if(f==='shopfrontRatio')return typeof v==='number'&&v>=0&&v<=1;
 if(f==='balconies'||f==='awning')return typeof v==='boolean';
 if(f==='footprint')return Array.isArray(v)&&v.length>=6&&v.length%2===0&&v.every(Number.isFinite);
 if(f==='facadeColor'||f==='roofColor')return typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
 return typeof v==='string'&&v.length>0&&v.length<=100;
}
function eligible(e){return e&&typeof e.id==='string'&&typeof e.buildingId==='string'&&fields.has(e.field)&&validValue(e.field,e.value)&&e.visible===true&&typeof e.association==='number'&&e.association>=.8&&e.association<=1&&typeof e.confidence==='number'&&e.confidence>=.65&&e.confidence<=1&&!!time(e)}
function differs(a,b){if(tol[a.field])return Math.abs(a.value-b.value)>tol[a.field](a.value,b.value);return JSON.stringify(a.value)!==JSON.stringify(b.value)}
function choose(a,b){
 const ta=time(a),tb=time(b);
 if(ta[0]>tb[1])return [a,'newer-observation'];
 if(tb[0]>ta[1])return [b,'newer-observation'];
 // Dates overlap or are equal: confidence and association break tie, not publication time.
 return [a.confidence*a.association>=b.confidence*b.association?a:b,'overlapping-dates-quality'];
}
export function fuse(events){
 const by=new Map(),seen=new Map(),rejected=[];
 for(const e of events){if(!eligible(e)){rejected.push({id:e?.id??null,reason:'unusable-evidence'});continue}const previous=seen.get(e.id);if(previous){if(JSON.stringify(previous)!==JSON.stringify(e))throw Error('Conflicting immutable observation ID '+e.id);continue}seen.set(e.id,e);
 // Facades are independent from structural attributes. A photo of one wall cannot override another.
 const face=['facadeColor','facadeMaterial','balconies','windowPattern','shopfrontRatio','awning','signage'].includes(e.field)?e.faceId:null;
 if(['facadeColor','facadeMaterial','balconies','windowPattern','shopfrontRatio','awning','signage'].includes(e.field)&&!face){rejected.push({id:e.id,reason:'missing-face-id'});continue}
 const k=JSON.stringify([e.buildingId,face,e.field]);if(!by.has(k))by.set(k,[]);by.get(k).push(e)
 }
 const resolved=[];
 for(const [k,es] of by){
  // Exclude evidence that is definitely older than at least one other eligible observation.
  const latest=es.filter(a=>!es.some(b=>time(b)[0]>time(a)[1]));
  latest.sort((a,b)=>b.confidence*b.association-a.confidence*a.association||time(b)[0]-time(a)[0]||a.id.localeCompare(b.id));
  const winner=latest[0],conflicts=es.filter(e=>e.id!==winner.id&&differs(e,winner)).map(e=>e.id).sort();
  resolved.push({buildingId:winner.buildingId,faceId:JSON.parse(k)[1],field:winner.field,value:winner.value,evidence:winner.id,source:winner.source,dateRange:time(winner).map(t=>new Date(t).toISOString()),confidence:winner.confidence,reason:latest.length>1?'overlapping-dates-quality':es.length>1?'newer-observation':'single-evidence',conflicts});
 }
 return {policy:POLICY,resolved:resolved.sort((a,b)=>JSON.stringify([a.buildingId,a.faceId,a.field]).localeCompare(JSON.stringify([b.buildingId,b.faceId,b.field]))),rejected};
}
