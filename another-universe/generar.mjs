// node generar.mjs — reproduce los descriptores de esta edición, no modifica un corte existente.
import {mkdirSync,writeFileSync} from 'node:fs';
const base=new URL('./trayectoria/',import.meta.url);
mkdirSync(new URL('sectores/',base),{recursive:true});
writeFileSync(new URL('topologia.json',base),"{\"version\":\"au-1\",\"min\":-5,\"max\":5,\"sector\":320,\"record\":[\"x\",\"y\",\"seed\",\"district\",\"density\"],\"reference\":\"sectores/{x}_{y}.json\",\"generator\":\"local-v1\",\"format\":\"experimental-segmented-json\"}");
for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++)writeFileSync(new URL('sectores/'+x+'_'+y+'.json',base),JSON.stringify([x,y,(Math.imul(x+47,2654435761)^Math.imul(y+89,1597334677))>>>0,((x+y)%4+4)%4,2+((x*3+y*7)%3+3)%3]));