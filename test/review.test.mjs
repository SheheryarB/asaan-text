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

const groq = {provider: 'groq', key: 'test-key', model: 'openai/gpt-oss-20b'};

test('Groq uses chat completions with a strict schema and keeps a broader Urdu draft separate', async () => {
 const input = {text: 'آپ کو یہ فارم جمع کرانا ضروری ہے۔', lang: 'ur'};
 const proposal = 'یہ فارم جمع کریں۔';
 const candidates = await callLLM(input, async (url, options) => {
  assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions');
  assert.equal(options.headers.Authorization, 'Bearer test-key');
  const request = JSON.parse(options.body);
  assert.equal(request.model, groq.model);
  assert.equal(request.response_format.json_schema.strict, true);
  const source = JSON.parse(request.messages[1].content);
  assert.deepEqual(source.originals, [input.text]);
  return {ok: true, json: async () => ({choices: [{
   finish_reason: 'stop',
   message: {content: JSON.stringify({sentences: [proposal]})}
  }]})};
 }, groq);
 const result = simplify(input, candidates);
 assert.equal(result.text, input.text);
 assert.equal(result.items[0].draft, proposal);
});

test('Groq refuses truncated output even when its JSON is valid', async () => {
 const fakeFetch = async () => ({ok: true, json: async () => ({choices: [{
  finish_reason: 'length',
  message: {content: '{"sentences":["Keep it."]}'}
 }]})});
 await assert.rejects(() => callLLM({text: 'Keep it.', lang: 'en'}, fakeFetch, groq), /incomplete/);
});
