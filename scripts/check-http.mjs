import assert from 'node:assert/strict';
import {fixtures} from '../public/fixtures.js';
const port = Number(process.env.PORT || 3000);
const base = `http://127.0.0.1:${port}`;
for(const f of fixtures){const response=await fetch(`${base}/api/simplify`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(f)});assert.equal(response.status,200);const result=await response.json();assert.deepEqual(result.items.map(i=>i.text),f.expected);}
for(const path of ['/','/app.js','/style.css','/fixtures.js','/pipeline.js'])assert.equal((await fetch(base+path)).status,200);
for(const path of ['/server.mjs','/.env','/package.json'])assert.equal((await fetch(base+path)).status,404);
const denied=await fetch(base+'/api/simplify',{method:'POST',headers:{Origin:'https://example.invalid'},body:JSON.stringify({text:'Keep it.'})});assert.equal(denied.status,403);
const config=await(await fetch(base+'/api/config')).json();
assert.equal(config.llmEnabled,false,'Run this check with AI disabled; never performs paid calls.');
const disabled=await fetch(base+'/api/simplify',{method:'POST',body:JSON.stringify({text:'Keep it.',mode:'llm',consent:true})});assert.equal(disabled.status,400);
console.log('HTTP checks passed: all 24 documents, static assets, private-file rejection, origin rejection, and disabled AI.');
