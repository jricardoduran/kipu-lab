// SPDX-License-Identifier: GPL-3.0-or-later
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadForma} from "./edge.mjs";
import {recipeFor,generate,appendRevision} from "./core.mjs";
const e=await loadForma(await readFile(new URL("./forma.wasm",import.meta.url)));
const p=[{x:3,y:5},{x:13,y:5},{x:13,y:9},{x:8,y:9},{x:8,y:15},{x:3,y:15}];
const code=recipeFor(p,9.3),a=generate(e,code),b=generate(e,code);
assert.deepEqual(a.triangles,b.triangles);
assert.ok(a.triangles.length>0);
const axis=i=>Array.from(a.triangles).filter((_,j)=>j%3===i);
for(const [i,lo,hi] of [[0,3,13],[1,.05,9.3],[2,5,15]]){assert.ok(Math.abs(Math.min(...axis(i))-lo)<1e-4);assert.ok(Math.abs(Math.max(...axis(i))-hi)<1e-4)}
const h=appendRevision([], [{id:"a",code}], "t1");assert.equal(appendRevision(h,[{id:"a",code}],"t2"),h);assert.equal(appendRevision(h,[{id:"a",code:recipeFor(p,12)}],"t3").length,2);
console.log("WASM real: extrusión cóncava, ejes, determinismo, trayectoria; OK",a.bytes,"bytes",a.ms,"ms");
