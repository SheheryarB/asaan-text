const smallNumbers = [
 'صفر ایک دو تین چار پانچ چھ سات آٹھ نو',
 'دس گیارہ بارہ تیرہ چودہ پندرہ سولہ سترہ اٹھارہ انیس',
 'بیس اکیس بائیس تئیس چوبیس پچیس چھبیس ستائیس اٹھائیس انتیس',
 'تیس اکتیس بتیس تینتیس چونتیس پینتیس چھتیس سینتیس اڑتیس انتالیس',
 'چالیس اکتالیس بیالیس تینتالیس چوالیس پینتالیس چھیالیس سینتالیس اڑتالیس انچاس',
 'پچاس اکیاون باون ترپن چوّن پچپن چھپن ستاون اٹھاون انسٹھ',
 'ساٹھ اکسٹھ باسٹھ تریسٹھ چونسٹھ پینسٹھ چھیاسٹھ سڑسٹھ اڑسٹھ انہتر',
 'ستر اکہتر بہتر تہتر چوہتر پچہتر چھہتر ستتر اٹھہتر اناسی',
 'اسی اکیاسی بیاسی تراسی چوراسی پچاسی چھیاسی ستاسی اٹھاسی نواسی',
 'نوے اکانوے بانوے ترانوے چورانوے پچانوے چھیانوے ستانوے اٹھانوے ننانوے'
].join(' ').split(' ');

const scales = [
 [100_000_000_000, 'کھرب'],
 [1_000_000_000, 'ارب'],
 [10_000_000, 'کروڑ'],
 [100_000, 'لاکھ'],
 [1_000, 'ہزار'],
 [100, 'سو'],
];
const digit = '[0-9۰-۹٠-٩]';
const grouped = `${digit}{1,3}(?:[,٬]${digit}{3})+|${digit}{1,2}(?:[,٬]${digit}{2})+[,٬]${digit}{3}`;
const number = new RegExp(`(?<!${digit})(?:(?:${grouped})(?!${digit}|[,٬]${digit})|${digit}+)(?:[.٫]${digit}+)?`, 'gu');

export function speechLanguage(text, fallback) {
 const urduLetters = [...text.matchAll(/(?=\p{Letter})\p{Script=Arabic}/gu)].length;
 const englishLetters = [...text.matchAll(/(?=\p{Letter})\p{Script=Latin}/gu)].length;
 if (urduLetters === englishLetters) return fallback;
 return urduLetters > englishLetters ? 'ur' : 'en';
}

function asciiDigits(text) {
 return text.replace(/[۰-۹٠-٩]/gu, character => String(character.charCodeAt(0) & 15));
}

function spellDigits(digits) {
 return [...digits].map(character => smallNumbers[Number(character)]).join(' ');
}

function spellInteger(value) {
 if (value < 100) return smallNumbers[value];
 const [divisor, scale] = scales.find(([divisor]) => value >= divisor);
 const remainder = value % divisor;
 const head = `${spellInteger(Math.floor(value / divisor))} ${scale}`;
 return remainder ? `${head} ${spellInteger(remainder)}` : head;
}

// The transcript stays untouched. Only the string passed to the speech engine changes.
export function prepareUrduSpeech(text) {
 return text.replace(number, (token, offset) => {
  const [integer, fraction] = asciiDigits(token).replace(/[,٬]/gu, '').split(/[.٫]/u);
  // Preserve digit order in identifiers, phone groups and slash-separated dates.
  const before = text.slice(Math.max(0, offset - 2), offset);
  const after = text.slice(offset + token.length, offset + token.length + 2);
  const linked = /[0-9۰-۹٠-٩][\/-]$/u.test(before) || /^[\/-][0-9۰-۹٠-٩]/u.test(after);
  const whole = linked || /^0\d/u.test(integer) || integer.length > 12
   ? spellDigits(integer) : spellInteger(Number(integer));
  return fraction === undefined ? whole : `${whole} اعشاریہ ${spellDigits(fraction)}`;
 });
}
