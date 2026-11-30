export const glossary = {en: [['prior to','before'],['commence','start'],['utilize','use'],['remit','pay'],['in order to','to']], ur: [['ادائیگی کریں','ادا کریں'],['رجسٹریشن کا آغاز ہوگا','رجسٹریشن شروع ہوگی']]};
// Preserve exact sentence contents; split only at whitespace boundaries.
// Abbreviations are deliberately conservative: merging two sentences is safer
// than detaching an amount, title, initial, or numbered instruction.
export function sentences(text) {
  const result=[];
  for(const line of text.split(/\r?\n/u)) {
    let start=0;
    for(const boundary of line.matchAll(/[.!?۔؟]+["'”’»)]*(?=\s|$)/gu)) {
      const end=boundary.index+boundary[0].length;
      const prefix=line.slice(start,end);
      const remainder=line.slice(end).trimStart();
      const period=boundary[0].startsWith('.');
      if(remainder && period && (
        /\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|No|Rs|Dept|Ref|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.$/iu.test(prefix) ||
        /(?:\b[A-Z]\.|\b(?:e\.g|i\.e)\.)$/u.test(prefix) ||
        /^\s*(?:[-*•]\s*)?[0-9۰-۹٠-٩]+\.$/u.test(prefix) ||
        /\b[ap]\.m\.$/iu.test(prefix) && /^[a-z]/u.test(remainder)
      )) continue;
      const part=line.slice(start,end).trim();
      if(part)result.push(part);
      start=end;
    }
    const rest=line.slice(start).trim();if(rest)result.push(rest);
  }
  return result;
}
export function rules(text,lang) {
  let result=text;
  for (const [from, to] of glossary[lang] || []) {
    if (from === 'remit') {
      // Only change the payment verb when it introduces a currency amount.
      result = result.replace(/\bremit(?=\s+(?:PKR|Rs\.?)\s*\p{Nd})/gu, to);
    } else if (from === 'ادائیگی کریں') {
      // Only remove the possessive marker in a simple, complete payment instruction.
      result = result.replace(/^((?:آپ\s+)?(?:بل|\p{Nd}[\p{Nd},.٬٫]*\s+روپے))\s+کی\s+ادائیگی کریں(?![\p{L}\p{M}])/u, '$1 ' + to);
      result = result.replace(/(?<![\p{L}\p{M}])(?:(کی)\s+)?ادائیگی کریں(?![\p{L}\p{M}])/gu,
        (original, possessive) => possessive ? original : to);
    } else {
      const pattern = lang === 'en' ? '\\b' + from + '\\b' : from;
      result = result.replace(new RegExp(pattern, 'gu'), to);
    }
  }
  return result;
}
// Conservative gate: only reviewed glossary substitutions can be accepted automatically.
// Every other LLM change remains the original, with an explicit review flag.
export function checkOutput(source,candidate,lang) {
  if(typeof candidate!=='string' || !candidate.trim()) return {text:source,flag:'missing-output'};
  const nums=s=>s.match(/[0-9۰-۹٠-٩]+(?:[.,٫٬:/-][0-9۰-۹٠-٩]+)*/gu)||[];
  if(JSON.stringify(nums(source))!==JSON.stringify(nums(candidate))) return {text:source,flag:'changed-numbers'};
  if(candidate!==source && candidate!==rules(source,lang)) return {text:source,flag:'unverified-change',draft:candidate};
  return {text:candidate,flag:null};
}
export function readability(text,lang) {
  const words=text.match(/[\p{L}\p{N}]+/gu)||[]; const count=sentences(text).length||1;
  const result={words:words.length,sentences:count,averageWords:Number((words.length/count).toFixed(1)),grade:null};
  if(lang==='en' && words.length>=100) {
    const syllables=words.reduce((n,w)=>n+Math.max(1,(w.toLowerCase().replace(/e$/,'').match(/[aeiouy]+/g)||[]).length),0);
    result.grade=Number((0.39*words.length/count+11.8*syllables/words.length-15.59).toFixed(1));
  }
  return result;
}
export function simplify({text,lang='en',category='notice'},candidates) {
  if(typeof text!=='string'||!text.trim()||text.length>4000) throw new Error('Enter 1–4000 characters.');
  if(!['en','ur'].includes(lang)) throw new Error('Choose English or Urdu.');
  if(!['notice','bill','medicine'].includes(category)) throw new Error('Choose a supported document type.');
  if(category==='medicine') return {mode:'unchanged',text,items:[{source:text,text,flag:'medicine-outside-mvp'}],metrics:readability(text,lang)};
  const originals=sentences(text);
  if(candidates!==undefined && (!Array.isArray(candidates)||candidates.length!==originals.length||candidates.some(s=>typeof s!=='string'||!s.trim()||s.length>8000))) throw new Error('The AI response did not match the original sentences.');
  const items=originals.map((source,i)=>({source,...checkOutput(source,candidates?candidates[i]:rules(source,lang),lang)}));
  const output=items.map(i=>i.text).join('\n');
  return {mode:candidates?'llm':'rules',text:output,items,metrics:readability(output,lang)};
}
export const examples={
 en:{bill:'Customer: Amina Khan.\nFictional River Utility requests that you remit PKR 2,450 prior to 25 November 2026.\nDo not pay a late fee before this date.\nKeep your payment receipt.',notice:'Fictional Green Town Office will commence registration on 20 November 2026.\nBring your identity card and application form to Desk 4 prior to 30 November 2026.\nDo not send original documents by post.'},
 ur:{bill:'صارف: آمنہ خان۔\nفرضی ریور یوٹیلٹی کا بل PKR 2,450 ہے۔\n25 نومبر 2026 سے پہلے ادائیگی کریں۔\nاس تاریخ سے پہلے اضافی فیس ادا نہ کریں۔\nرسید اپنے پاس رکھیں۔',notice:'فرضی گرین ٹاؤن دفتر میں رجسٹریشن کا آغاز ہوگا۔\nآغاز کی تاریخ 20 نومبر 2026 ہے۔\n30 نومبر 2026 سے پہلے شناختی کارڈ اور درخواست فارم ڈیسک 4 پر لائیں۔\nاصل کاغذات ڈاک سے نہ بھیجیں۔'}
};
