import test from 'node:test';
import assert from 'node:assert/strict';
import { simplify } from '../public/pipeline.js';

const cases = [
  ['English noun', 'en', 'This fee is outside the remit of this office.', 'This fee is outside the remit of this office.'],
  ['English payment', 'en', 'Please remit PKR 900 prior to Friday.', 'Please pay PKR 900 before Friday.'],
  ['English unclear verb', 'en', 'The office may remit the fee.', 'The office may remit the fee.'],
  ['Urdu bill', 'ur', 'بل کی ادائیگی کریں۔', 'بل ادا کریں۔'],
  ['Urdu amount', 'ur', 'آپ ۹۰۰ روپے کی ادائیگی کریں۔', 'آپ ۹۰۰ روپے ادا کریں۔'],
  ['Urdu pronoun', 'ur', 'اس کی ادائیگی کریں۔', 'اس کی ادائیگی کریں۔'],
  ['Urdu indirect wording', 'ur', 'اس بل کی ادائیگی کریں۔', 'اس بل کی ادائیگی کریں۔'],
];

for (const [label, lang, source, expected] of cases) {
  test(label, () => assert.equal(simplify({text: source, lang}).text, expected));
}

test('an AI proposal cannot reintroduce the noun substitution', () => {
  const source = 'This fee is outside the remit of this office.';
  const output = simplify({text: source, lang: 'en'}, ['This fee is outside the pay of this office.']);
  assert.equal(output.text, source);
  assert.equal(output.items[0].flag, 'unverified-change');
});
