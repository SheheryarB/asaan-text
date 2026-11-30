import test from 'node:test';
import assert from 'node:assert/strict';
import {simplify} from '../public/pipeline.js';
import {callLLM} from '../server.mjs';
test('broader draft is available for review but excluded from result/audio text',()=>{
 const text='You are required to bring your form before Friday.';
 const result=simplify({text},['Bring your form before Friday.']);
 assert.equal(result.text,text);assert.equal(result.items[0].draft,'Bring your form before Friday.');assert.equal(result.items[0].flag,'unverified-change');
});
test('number changes are rejected without offering a draft',()=>{const result=simplify({text:'Pay ۲۴٫۵۰ روپے.'},['Pay ۲۴٬۵۰ روپے.']);assert.equal(result.items[0].flag,'changed-numbers');assert.equal(result.items[0].draft,undefined);});
for(const value of [null,{},[''],[123],['x','y']])test(`malformed candidate ${JSON.stringify(value)}`,()=>assert.throws(()=>simplify({text:'Hello.'},value)));
test('adapter passes authoritative originals and separate glossary drafts',async()=>{
 await callLLM({text:'Please remit PKR 10.',lang:'en'},async(url,options)=>{
 const request=JSON.parse(options.body),input=JSON.parse(request.input);
 assert.deepEqual(input.originals,['Please remit PKR 10.']);assert.deepEqual(input.glossaryDrafts,['Please pay PKR 10.']);
 return {ok:true,json:async()=>({status:'completed',output:[{content:[{type:'output_text',text:'{"sentences":["Please pay PKR 10."]}'}]}]})};
 });
});
for(const output of ['{}','{"sentences":null}','{"sentences":[false]}','{"sentences":["Hi."],"extra":true}'])test(`adapter rejects invalid schema: ${output}`,async()=>{
 await assert.rejects(()=>callLLM({text:'Hello.'},async()=>({ok:true,json:async()=>({status:'completed',output:[{content:[{type:'output_text',text:output}]}]})})),/invalid result/);
});
