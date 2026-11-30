import test from 'node:test';
import assert from 'node:assert/strict';
import {fixtures} from '../public/fixtures.js';
import {simplify,sentences} from '../public/pipeline.js';
test('corpus is balanced with unique IDs',()=>{assert.equal(new Set(fixtures.map(x=>x.id)).size,24);for(const lang of ['en','ur'])for(const category of ['bill','notice'])assert.equal(fixtures.filter(x=>x.lang===lang&&x.category===category).length,6);});
for(const fixture of fixtures)test(`${fixture.id}: ${fixture.title}`,()=>{
 const result=simplify(fixture);
 assert.deepEqual(result.items.map(x=>x.text),fixture.expected);
 assert.ok(result.items.every(x=>!x.flag));
 assert.equal(sentences(fixture.text).join('').replace(/\s/gu,''),fixture.text.replace(/\s/gu,''),'segmentation must not lose or alter non-whitespace characters');
});
for(const [text,expected] of [
 ['Pay 1.25 now. Keep 0.50.', ['Pay 1.25 now.','Keep 0.50.']],
 ['Ask Mr. Ali. Bring ID.', ['Ask Mr. Ali.','Bring ID.']],
 ['Visit https://example.invalid/a.b. Keep this link.', ['Visit https://example.invalid/a.b.','Keep this link.']],
 ['Bring ID, e.g. a card. Do not send it.', ['Bring ID, e.g. a card.','Do not send it.']],
 ['عنوان\r\nرقم ۲۴٫۵۰ ہے۔\r\nرکیں!', ['عنوان','رقم ۲۴٫۵۰ ہے۔','رکیں!']],
 ['Wait... Do not enter!', ['Wait...','Do not enter!']],
 ['  \n  ', []]
])test(`segment: ${text}`,()=>assert.deepEqual(sentences(text),expected));
