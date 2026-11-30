import {mkdir,writeFile} from 'node:fs/promises';
import {fixtures} from '../public/fixtures.js';
import {simplify} from '../public/pipeline.js';
// Always offline. This intentionally cannot spend API credits.
const records=fixtures.map(fixture=>{const result=simplify(fixture);return {id:fixture.id,language:fixture.lang,category:fixture.category,source:fixture.text,expected:fixture.expected,actual:result.items.map(i=>i.text),pass:JSON.stringify(result.items.map(i=>i.text))===JSON.stringify(fixture.expected),metrics:result.metrics};});
const report={mode:'OFFLINE RULES — NOT LLM OUTPUT',documents:records.length,passed:records.filter(r=>r.pass).length,records};
await mkdir(new URL('../reports/',import.meta.url),{recursive:true});
await writeFile(new URL('../reports/offline-evaluation.json',import.meta.url),JSON.stringify(report,null,2));
console.log(`${report.passed}/${report.documents} fictional documents match expected output. Report: reports/offline-evaluation.json. No API calls.`);
if(report.passed!==report.documents)process.exitCode=1;
