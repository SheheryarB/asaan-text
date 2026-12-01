import assert from 'node:assert/strict';
import test from 'node:test';
import {prepareUrduSpeech,speechLanguage} from '../public/urdu-speech.js';

test('reads notice counts as whole Urdu numbers', () => {
 const input = 'شہر بھر میں 23,656 مارکیٹ انسپکشنز کے دوران 1,051 چالان اور 10 لاکھ 4 ہزار روپے سے زائد کے جرمانے عائد کیے گئے۔';
 const expected = input.replace('23,656', 'تئیس ہزار چھ سو چھپن')
  .replace('1,051', 'ایک ہزار اکیاون')
  .replace('10 لاکھ 4 ہزار', 'دس لاکھ چار ہزار');
 assert.equal(prepareUrduSpeech(input), expected);
 assert.equal(speechLanguage(input, 'en'), 'ur');
});

test('selects a voice by the text with an interface fallback for digits', () => {
 assert.equal(speechLanguage('Pay PKR 2,450 to لاہور.', 'ur'), 'en');
 assert.equal(speechLanguage('23,656', 'ur'), 'ur');
 assert.equal(speechLanguage('23,656', 'en'), 'en');
});

test('supports Urdu, Arabic and South Asian digit grouping and decimals', () => {
 assert.equal(prepareUrduSpeech('۱٬۰۵۱، ٢٣٬٦٥٦، 10,04,000 اور ۰٫۰۵'),
  'ایک ہزار اکیاون، تئیس ہزار چھ سو چھپن، دس لاکھ چار ہزار اور صفر اعشاریہ صفر پانچ');
});

test('preserves leading zeros and the order of digits in linked numbers', () => {
 assert.equal(prepareUrduSpeech('005، 0300-1234567، 25/11/2026'),
  'صفر صفر پانچ، صفر تین صفر صفر-ایک دو تین چار پانچ چھ سات، دو پانچ/ایک ایک/دو صفر دو چھ');
});
