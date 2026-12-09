import {readFile} from 'node:fs/promises';
import {compileTopology} from './topologia.mjs';
const root=new URL('../',import.meta.url);
const url='https://vmarcgis01.bucaramanga.gov.co/waserver/rest/services/LIMITES_POLITICOS/Manzanas/MapServer/0/query?where=1%3D1&geometry=-73.117%2C7.115%2C-73.113%2C7.119&geometryType=esriGeometryEnvelope&inSR=4326&outSR=4326&outFields=codigo&returnGeometry=true&f=geojson';
const read=async f=>JSON.parse(await readFile(new URL(f,root),'utf8'));
const response=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!response.ok)throw Error('Municipal HTTP '+response.status);
const fc=await response.json();if(fc.type!=='FeatureCollection'||!fc.features?.length||fc.exceededTransferLimit)throw Error('Incomplete municipal response');
const tiles={},roads=[];
for(let y=3;y<=5;y++)for(let x=7;x<=9;x++){let k=x+'_'+y;tiles[k]=(await read('arquitectura-v1/sectores/'+k+'.json')).events[0].buildings}
for(const k of ['1_0','2_0','1_1','2_1'])for(const [key,v] of Object.entries((await read('trayectoria-v4b/bloques/'+k+'.json')).tiles)){let [x,y]=key.split('_').map(Number);for(let a of v[0])if(typeof a[1]==='string'&&a[1]&&a[0]!==3)roads.push({name:a[1],a:[x*192+a[2],y*192+a[3]],b:[x*192+a[4],y*192+a[5]]})}
const d=compileTopology(fc,tiles,roads);d.source={url,at:new Date().toISOString(),sourceDate:null,rawGeometryStored:false,provider:'Municipio de Bucaramanga',base:'bga-osm-04b-20261209033509',architecture:'architecture-teusaca-12'};console.log(JSON.stringify(d));
