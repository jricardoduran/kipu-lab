// AUO1: local geometry only. Cell origin and unit are defined by the parent trajectory.
const MAX=1920;
function check(v,lo,hi){if(!Number.isInteger(v)||v<lo||v>hi)throw Error('Out of range: '+v);return v}
function varint(out,v){check(v,0,0xffffffff);while(v>=128){out.push(v%128+128);v=Math.floor(v/128)}out.push(v)}
export function encodeObjects(rows){
 check(rows.length,0,65535);const out=[65,85,79,49,rows.length&255,rows.length>>>8];let last=0;
 for(const r of rows){
  if(!Array.isArray(r)||r.length<8||r.length%2)throw Error('Invalid row');
  const [id,h,...p]=r,n=p.length/2;check(id,last+1,0xffffffff);check(n,3,63);p.forEach(v=>check(v,0,MAX));
  const para=n===4&&p[0]+p[4]===p[2]+p[6]&&p[1]+p[5]===p[3]+p[7];
  varint(out,id-last);last=id;out.push(n|(h!==null?64:0)|(para?128:0));
  if(h!==null)varint(out,check(h,1,65535));
  let acc=0,bits=0;for(const v of para?p.slice(0,6):p){acc|=v<<bits;bits+=11;while(bits>=8){out.push(acc&255);acc>>>=8;bits-=8}}
  if(bits)out.push(acc&255)
 }return Uint8Array.from(out)
}
export function decodeObjects(input){
 const b=input instanceof Uint8Array?input:new Uint8Array(input);let i=0,last=0;
 const byte=()=>{if(i>=b.length)throw Error('Truncated AUO1');return b[i++]};
 for(const x of [65,85,79,49])if(byte()!==x)throw Error('Unknown format');
 const count=byte()+256*byte(),rows=[];
 function vint(){let v=0,m=1;for(let j=0;j<5;j++){const x=byte();v+=(x&127)*m;if(v>0xffffffff)throw Error('Varint overflow');if(x<128){if(j&&x===0)throw Error('Noncanonical varint');return v}m*=128}throw Error('Varint overflow')}
 for(let j=0;j<count;j++){
  const id=last+vint();check(id,last+1,0xffffffff);last=id;const f=byte(),n=f&63,para=!!(f&128);check(n,3,63);if(para&&n!==4)throw Error('Invalid shape flag');
  const h=f&64?check(vint(),1,65535):null,p=[];let acc=0,bits=0;
  for(let k=0;k<(para?6:n*2);k++){while(bits<11){acc|=byte()<<bits;bits+=8}p.push(check(acc&2047,0,MAX));acc>>>=11;bits-=11}
  if(acc!==0)throw Error('Nonzero padding');
  if(para)p.push(check(p[0]+p[4]-p[2],0,MAX),check(p[1]+p[5]-p[3],0,MAX));
  rows.push([id,h,...p])
 }if(i!==b.length)throw Error('Trailing data');return rows
}
