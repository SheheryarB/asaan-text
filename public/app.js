import {examples,readability} from './pipeline.js';
import {fixtures} from './fixtures.js';
import {prepareUrduSpeech,speechLanguage} from './urdu-speech.js';
const $=id=>document.getElementById(id);let lang='en',category='bill',result=null,revision=0;
let aiProviderName = '';
let urduAudioEnabled = false;
let audioRequest, audioPlayer, audioUrl;
let playbackId = 0;
const english=Object.fromEntries([...document.querySelectorAll('[id]')].filter(e=>!e.children.length).map(e=>[e.id,e.textContent]));
english.heading='A little simpler.\nA lot clearer.';
english.intro='Make sense of a notice or bill.\nRead it in easier words, at your own pace.';
english.gentleNote='Take your time.\nKeep the original close by.';
const ur={languageLabel:'زبان',eyebrow:'روزمرہ کی تحریر پڑھنے میں مدد',heading:'روزمرہ کی تحریر کو آسان بنائیں۔',intro:'نوٹس یا بل آسان الفاظ میں پڑھیں۔ اہم معلومات کا خیال رکھیں۔',demo:'✦ تعلیمی نمونہ · فرضی مثالیں · نمونہ موڈ میں AI استعمال نہیں ہوتا',workTitle:'آئیے اسے آسان کریں',typeLabel:'تحریر کی قسم',originalLabel:'① اصل تحریر',sample:'مثال دیکھیں',inputLabel:'آسان کرنے کے لیے تحریر',listenOriginal:'▶ اصل تحریر سنیں',simplify:'✦ آسان بنائیں',clear:'صاف کریں',aiLabel:'AI استعمال کریں · ترتیب نہیں دی گئی',consentLabel:'یہ تحریر OpenAI کو بھیجیں۔ اس کی قیمت ہو سکتی ہے۔',resultLabel:'② آسان تحریر',listenResult:'▶ آسان تحریر سنیں',stop:'■ آواز بند کریں',audioNote:'آواز آپ کے آلے سے آتی ہے۔ اردو آواز ہر آلے میں دستیاب نہیں۔',safety:'◇ اہم معلومات اصل تحریر سے ملا کر دیکھیں۔',feedbackToggle:'⚑ مسئلہ بتائیں',feedbackTitle:'تحریر کو بہتر بنانے میں مدد کریں',feedbackLabel:'کیا مشکل یا غلط تھا؟ ذاتی معلومات شامل نہ کریں۔',saveFeedback:'رپورٹ ڈاؤن لوڈ کریں',feedbackNote:'رپورٹ آپ کے آلے پر رہے گی۔ کہیں بھیجی نہیں جائے گی۔',guide1:'مختصر تحریر سے شروع کریں',guide1p:'پہلے فرضی بل یا نوٹس دیکھیں۔',guide2:'اہم معلومات دیکھیں',guide2p:'نام، تاریخ، رقم اور ہدایات غور سے دیکھیں۔',guide3:'اپنی رفتار سے سنیں',guide3p:'پڑھتے وقت آواز سنیں۔ جب چاہیں روک دیں۔',metricsLabel:'پڑھنے کے اشارے · منصوبے کی جانچ کے لیے',metricNote:'انگریزی کا ہدف: تقریباً پانچویں جماعت۔ چھوٹی تحریر کے لیے درجہ نہیں دیا جاتا۔ اردو میں جملوں کی لمبائی بتائی جاتی ہے، پڑھنے کا درجہ نہیں۔'};
Object.assign(ur, {skipLabel:'اپنی تحریر پر جائیں',brandNote:'روزمرہ کی تحریر پڑھنے میں تھوڑی مدد',eyebrow:'اعتماد کے ساتھ پڑھیں',heading:'آسان الفاظ۔ واضح بات۔',intro:'نوٹس یا بل کو آسان الفاظ میں اپنی رفتار سے پڑھیں۔',gentleNote:'آرام سے پڑھیں۔ اصل تحریر ساتھ رکھیں۔',step1:'۱۔ تحریر شامل کریں',step2:'۲۔ آسان بنائیں',step3:'۳۔ پڑھیں یا سنیں',workTitle:'آپ کی پڑھنے کی جگہ',workspaceHint:'مثال دیکھیں یا اپنی تحریر شامل کریں۔',typeLabel:'کیا پڑھ رہے ہیں؟',inputHint:'یہاں لکھیں یا تحریر پیسٹ کریں۔',sizeLabel:'حروف کا سائز',noticeChoice:'سرکاری نوٹس',billChoice:'یوٹیلٹی بل',medicineChoice:'دوا · صرف اصل تحریر',speedLabel:'رفتار',speedSlow:'آہستہ',speedNormal:'ہلکی رفتار',speedFast:'عام',advancedLabel:'منصوبے کی ترتیبات اور پڑھنے کے اشارے',advancedHint:'اس تعلیمی نمونے کو جانچنے کے اختیاری اوزار۔',footerNote:'آسان الفاظ۔ واضح ہدایات۔',projectLabel:'HCI تعلیمی منصوبہ',demo:'مشق کا نمونہ · فرضی مثالیں · AI کی تحریر نہیں',guide1:'دونوں تحریریں ساتھ پڑھیں',guide1p:'موازنہ کرنے کے لیے اصل تحریر یہیں رہتی ہے۔',guide2:'اہم معلومات دیکھیں',guide2p:'تاریخ، رقم اور ہدایات غور سے دیکھیں۔',guide3:'اپنی رفتار سے سنیں',guide3p:'آہستہ رفتار چنیں۔ جب چاہیں روک دیں۔'});
const t=(en,urText)=>lang==='en'?en:urText;
function reset({ keepConsent = false } = {}){revision++;
 if (!keepConsent) $('consent').checked = false;
 $('original').removeAttribute('aria-invalid');$('inputError').hidden=true;$('inputError').textContent='';stopAudio();result=null;renderDrafts();$('output').classList.add('empty');$('output').textContent=t('Your easier text will appear here.','آسان تحریر یہاں آئے گی۔');$('status').textContent='';$('listenResult').disabled=true;$('modeBadge').hidden=true;$('metrics').textContent=t('Simplify a text to see indicators.','اشارے دیکھنے کے لیے تحریر آسان بنائیں۔');$('count').textContent=`${$('original').value.length} / 4000`;}
function example(){const cat=category;const chosen=fixtures.find(x=>x.id===$('exampleChoice').value&&x.lang===lang&&x.category===cat);$('original').value=chosen?.text||examples[lang][cat]||'';reset();}
function choices(){const select=$('exampleChoice');select.replaceChildren();const base=document.createElement('option');base.value='';base.textContent=t('Starter example','ابتدائی مثال');select.append(base);for(const fixture of fixtures.filter(x=>x.lang===lang&&x.category===category)){const o=document.createElement('option');o.value=fixture.id;o.textContent=fixture.title;select.append(o);}select.disabled=category==='medicine';$('exampleChoiceLabel').textContent=t('Fictional example','فرضی مثال');$('draftsLabel').textContent=t('Evaluator: show unverified AI drafts','جانچنے والے: غیر تصدیق شدہ AI مسودے دیکھیں');}
function setChoice(selector, value) {
 for (const button of document.querySelectorAll(selector)) {
  button.setAttribute('aria-pressed', String(button.getAttribute(selector.slice(1, -1)) === value));
 }
}

function renderResultText(paragraph, text) {
 const keyDetails = /(?:PKR\s+[\d,]+(?:\.\d{2})?|\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December|نومبر|دسمبر)\s+\d{4}|اصل کاغذات ڈاک سے نہ بھیجیں۔)/gu;
 let offset = 0;
 for (const match of text.matchAll(keyDetails)) {
  const emphasis = document.createElement('strong');
  emphasis.textContent = match[0];
  paragraph.append(text.slice(offset, match.index), emphasis);
  offset = match.index + match[0].length;
 }
 paragraph.append(text.slice(offset));
}

function showingExample() {
 const text = $('original').value;
 return Object.values(examples[lang]).includes(text) || fixtures.some(fixture => fixture.text === text);
}

function localize() {
 document.documentElement.lang = lang;
 document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
 for (const id of Object.keys(ur)) $(id).textContent = lang === 'ur' ? ur[id] : english[id];
 $('original').placeholder = t('Paste or type your text here.', 'اپنی تحریر یہاں لکھیں یا پیسٹ کریں۔');
 localizeAIControls();
 if ($('ai').checked) $('demo').textContent = t('AI mode selected · Requires consent and may cost money','AI موڈ منتخب ہے · اجازت ضروری ہے اور قیمت ہو سکتی ہے');
}

function localizeAIControls() {
 if (!aiProviderName) return;
 $('aiLabel').textContent = t(`Use AI · ${aiProviderName}`, `AI استعمال کریں · ${aiProviderName}`);
 $('consentLabel').textContent = t(
  `Send this text to ${aiProviderName}. API usage limits or charges may apply.`,
  `یہ تحریر ${aiProviderName} کو بھیجیں۔ API کی حدود یا قیمت لاگو ہو سکتی ہے۔`
 );
}

for (const button of document.querySelectorAll('[data-language]')) {
 button.onclick = () => {
  if (lang === button.dataset.language) return;
  const replaceExample = showingExample();
  lang = button.dataset.language;
  setChoice('[data-language]', lang);
  localize();
  choices();
  if (replaceExample) example(); else reset();
  refreshVoices();
 };
}

for (const button of document.querySelectorAll('[data-category]')) {
 button.onclick = () => {
  if (category === button.dataset.category) return;
  const replaceExample = showingExample();
  category = button.dataset.category;
  setChoice('[data-category]', category);
  choices();
  if (replaceExample) example(); else reset();
 };
}

$('exampleChoice').onchange=example;
$('sample').onclick=example;
$('original').oninput=reset;
$('clear').onclick=()=>{$('original').value='';reset();$('original').focus();};
$('ai').onchange=()=>{$('demo').textContent=$('ai').checked?t('AI mode selected · Requires consent and may cost money','AI موڈ منتخب ہے · اجازت ضروری ہے اور قیمت ہو سکتی ہے'):t(english.demo,ur.demo);$('consentRow').hidden=!$('ai').checked;$('consent').checked=false;reset();};
$('consent').onchange=()=>reset({ keepConsent: true });
$('simplify').onclick=async()=>{
 const source=$('original').value;
 reset({ keepConsent: true });
 if (!source.trim()) {
  $('inputError').textContent=t('Add some text or try an example.','تحریر شامل کریں یا مثال دیکھیں۔');
  $('inputError').hidden=false;
  $('original').setAttribute('aria-invalid','true');
  $('original').focus();
  return;
 }
 const useAI = $('ai').checked && category !== 'medicine';
 const consent = $('consent').checked;
 if (useAI && !consent) {
  $('status').textContent = t(`Confirm that you want to send this text to ${aiProviderName}.`, `${aiProviderName} کو یہ تحریر بھیجنے کی اجازت دیں۔`);
  $('consent').focus();
  return;
 }
 $('consent').checked = false;
 const snapshot=revision;
 $('simplify').disabled=true;$('output').setAttribute('aria-busy','true');stopAudio();$('status').textContent=t('Working…','کام جاری ہے…');
 try{
 const response=await fetch('/api/simplify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:source,lang,category,mode:useAI?'llm':'rules',consent})});
 if(snapshot!==revision)return;
 if(!response.ok)throw new Error('Request failed');
 const data=await response.json();if(snapshot!==revision)return;
 result=data;$('output').classList.remove('empty');$('output').replaceChildren();
 for(const item of data.items){const p=document.createElement('p');renderResultText(p,item.text);if(item.flag){const flag=document.createElement('span');flag.className='flag';flag.textContent=item.flag==='medicine-outside-mvp'?t('Original kept. Medicine simplification is outside this MVP.','اصل تحریر رکھی گئی۔ اس نمونے میں دوا کی تحریر آسان نہیں کی جاتی۔'):t('Needs review · original kept','جانچ ضروری ہے · اصل تحریر رکھی گئی');p.append(flag);}$('output').append(p);}
 renderDrafts();
 $('modeBadge').hidden=false;
 $('modeBadge').textContent=data.mode==='llm'?t('AI + CHECKS','AI + جانچ'):data.mode==='rules'?t('Demo · Rules','نمونہ · قواعد'):t('UNCHANGED','اصل');
 $('status').textContent=data.mode==='unchanged'?t('Original kept exactly. No AI used.','اصل تحریر بالکل برقرار ہے۔ AI استعمال نہیں ہوا۔'):data.mode==='llm'?t('AI was used. Unverified changes are replaced with original text.','AI استعمال ہوا۔ غیر تصدیق شدہ تبدیلیوں کی جگہ اصل تحریر ہے۔'):t('Your easier text is ready.','آپ کی آسان تحریر تیار ہے۔');
 $('listenResult').disabled=false;const a=readability(source,lang),b=data.metrics;
 $('metrics').textContent=t(`Words: ${a.words} → ${b.words}. Average words per sentence: ${a.averageWords} → ${b.averageWords}. Approximate English grade: ${b.grade??'not scored (under 100 words)'}.`, `الفاظ: ${a.words} ← ${b.words}۔ فی جملہ اوسط الفاظ: ${a.averageWords} ← ${b.averageWords}۔ اردو کے لیے پڑھنے کا درجہ نہیں دیا گیا۔`);
 }catch{if(snapshot===revision){
   result=null;
   renderDrafts();
   $('modeBadge').hidden=true;
   $('metrics').textContent=t('Simplify a text to see indicators.','تحریر آسان کرنے کے بعد اعداد دیکھیں۔');$('output').classList.add('empty');$('output').textContent=t('No result. Your original text is unchanged.','نتیجہ نہیں آیا۔ اصل تحریر تبدیل نہیں ہوئی۔');$('listenResult').disabled=true;$('status').textContent=t('Try again. If you are using AI, check consent or return to practice mode.','دوبارہ کوشش کریں۔ اگر AI استعمال کر رہے ہیں تو اجازت دیکھیں یا مشق کا نمونہ استعمال کریں۔');}}finally{$('simplify').disabled=false;$('output').setAttribute('aria-busy','false');}
};
function stopAudio() {
 playbackId++;
 window.speechSynthesis?.cancel();
 audioRequest?.abort();
 audioRequest = undefined;
 audioPlayer?.pause();
 audioPlayer = undefined;
 if (audioUrl) URL.revokeObjectURL(audioUrl);
 audioUrl = undefined;
 refreshVoices();
}

function localVoice(language) {
 return window.speechSynthesis?.getVoices().find(voice =>
  voice.localService && voice.lang.toLowerCase().split(/[-_]/)[0] === language);
}

async function speak(text) {
 if (!text.trim()) {
  $('status').textContent = t('Add text to listen.', 'سننے کے لیے تحریر شامل کریں۔');
  return;
 }
 stopAudio();
 const id = playbackId;
 const rate = Number($('speed').value);
 const language = speechLanguage(text, lang);
 const useOfflineUrdu = language === 'ur' && urduAudioEnabled;
 const voice = useOfflineUrdu ? undefined : localVoice(language);
 const showError = () => {
  if (id === playbackId) $('status').textContent = t('Audio could not play. Try again.', 'آواز نہیں چل سکی۔ دوبارہ کوشش کریں۔');
 };
 $('status').textContent = '';
 if (voice) {
  const utterance = new SpeechSynthesisUtterance(language === 'ur' ? prepareUrduSpeech(text) : text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = rate;
  utterance.onerror = showError;
  window.speechSynthesis.speak(utterance);
  return;
 }
 if (!useOfflineUrdu) {
  $('status').textContent = language === 'ur'
   ? t('Urdu audio is unavailable on this device.', 'اس آلے پر اردو آواز دستیاب نہیں۔')
   : t('English audio is unavailable on this device.', 'اس آلے پر انگریزی آواز دستیاب نہیں۔');
  return;
 }
 audioRequest = new AbortController();
 try {
  const response = await fetch('/api/audio/urdu', {
   method:'POST', headers:{'Content-Type':'application/json'},
   body:JSON.stringify({text, rate}), signal:audioRequest.signal
  });
  if (!response.ok) throw new Error('Audio request failed.');
  const wave = await response.blob();
  if (id !== playbackId) return;
  audioUrl = URL.createObjectURL(wave);
  audioPlayer = new Audio(audioUrl);
  audioPlayer.onplaying = () => {
   if (id === playbackId) $('audioNote').textContent = t('Playing Urdu audio.', 'اردو آواز چل رہی ہے۔');
  };
  audioPlayer.onended = () => { if (id === playbackId) stopAudio(); };
  await audioPlayer.play();
 } catch {
  showError();
  if (id === playbackId) stopAudio();
 }
}

function refreshVoices() {
 const language = speechLanguage($('original').value, lang);
 if (language === 'ur') {
  $('audioNote').textContent = urduAudioEnabled || localVoice('ur')
   ? t('Urdu audio is available for this text.', 'اس تحریر کے لیے اردو آواز دستیاب ہے۔')
   : t('Urdu audio is unavailable on this device.', 'اس آلے پر اردو آواز دستیاب نہیں۔');
 } else {
  $('audioNote').textContent = localVoice('en')
   ? t('English audio is available on this device.', 'اس آلے پر انگریزی آواز دستیاب ہے۔')
   : t('English audio is unavailable on this device.', 'اس آلے پر انگریزی آواز دستیاب نہیں۔');
 }
}
function renderDrafts(){const area=$('drafts');area.replaceChildren();area.hidden=!$('showDrafts').checked;if(area.hidden)return;const drafts=result?.items.filter(x=>x.draft)||[];if(!drafts.length){area.textContent=t('No unverified drafts to review.','جانچ کے لیے کوئی غیر تصدیق شدہ مسودہ نہیں۔');return;}for(const item of drafts){const box=document.createElement('article');const label=document.createElement('strong');label.textContent=t('UNVERIFIED AI DRAFT — do not use as instructions','غیر تصدیق شدہ AI مسودہ — ہدایات کے طور پر استعمال نہ کریں');const original=document.createElement('p');original.textContent=t('Original: ','اصل: ')+item.source;const draft=document.createElement('p');draft.textContent=t('Draft: ','مسودہ: ')+item.draft;box.append(label,original,draft);area.append(box);}}
$('showDrafts').onchange=renderDrafts;
for (const button of document.querySelectorAll('[data-reading-size]')) {
 button.onclick = () => {
  document.documentElement.dataset.size = button.dataset.readingSize;
  setChoice('[data-reading-size]', button.dataset.readingSize);
 };
}
$('speed').onchange=stopAudio;
window.speechSynthesis?.addEventListener('voiceschanged',refreshVoices);
$('listenOriginal').onclick=()=>speak($('original').value);$('listenResult').onclick=()=>result&&speak(result.text);$('stop').onclick=stopAudio;
$('feedbackToggle').onclick=()=>{$('feedback').hidden=!$('feedback').hidden;$('feedbackToggle').setAttribute('aria-expanded',String(!$('feedback').hidden));if(!$('feedback').hidden)$('feedbackText').focus();};
$('saveFeedback').onclick=()=>{if(!$('feedbackText').value.trim()){$('feedbackText').focus();return;}const report={project:'HCI Project 13',language:lang,mode:result?.mode||'none',comment:$('feedbackText').value,createdAt:new Date().toISOString()};const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='asaan-feedback.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('feedbackNote').textContent=t('Report downloaded. Share it with your project evaluator if you choose.','رپورٹ ڈاؤن لوڈ ہو گئی۔ چاہیں تو منصوبے کے جانچنے والے کو دیں۔');};
fetch('/api/config').then(response=>response.json()).then(config=>{
 urduAudioEnabled = config.urduAudioEnabled === true;
 refreshVoices();
 if (!config.llmEnabled) return;
 aiProviderName = config.aiProvider === 'groq' ? 'Groq' : 'OpenAI';
 localizeAIControls();
 $('aiControls').hidden = false;
 $('ai').disabled = false;
}).catch(()=>{});
localize();choices();reset();refreshVoices();
