// Fictional engineering fixtures, not externally validated reading material.
// Expected segments and rewrites are authored independently of the pipeline.
const rows = [
 ['en-n1','en','notice','Registration','Fictional Maple Office will commence registration on 20 November 2026. Bring your form prior to 30 November 2026.', ['Fictional Maple Office will start registration on 20 November 2026.','Bring your form before 30 November 2026.']],
 ['en-n2','en','notice','Names and titles','Visit Dr. Sara Ali at Desk 4. Do not post original documents.', ['Visit Dr. Sara Ali at Desk 4.','Do not post original documents.']],
 ['en-n3','en','notice','Numbered steps','1. Bring your identity card.\n2. Keep the receipt.', ['1. Bring your identity card.','2. Keep the receipt.']],
 ['en-n4','en','notice','Office hours','Fictional Cedar Office opens at 9 a.m. on Monday. It closes at 5 p.m. Do not arrive after closing.', ['Fictional Cedar Office opens at 9 a.m. on Monday.','It closes at 5 p.m.','Do not arrive after closing.']],
 ['en-n5','en','notice','Conditional instruction','If you received a receipt, do not submit another form. Otherwise, visit Room 7 prior to 12 December 2026.', ['If you received a receipt, do not submit another form.','Otherwise, visit Room 7 before 12 December 2026.']],
 ['en-n6','en','notice','Quoted warning','The fictional notice says, “Do not enter.” Use Gate 2 instead.', ['The fictional notice says, “Do not enter.”','Use Gate 2 instead.']],
 ['en-b1','en','bill','Decimal amount','Fictional Brook Water asks you to remit PKR 24.50 prior to 01/12/2026. Keep the receipt.', ['Fictional Brook Water asks you to pay PKR 24.50 before 01/12/2026.','Keep the receipt.']],
 ['en-b2','en','bill','Customer initials','Customer: A. B. Khan. Account No. 00123. Do not share your PIN.', ['Customer: A. B. Khan.','Account No. 00123.','Do not share your PIN.']],
 ['en-b3','en','bill','Currency abbreviation','Fictional Pine Power bill: Rs. 1,250.75. Remit this amount by 05 December 2026.', ['Fictional Pine Power bill: Rs. 1,250.75.','Remit this amount by 05 December 2026.']],
 ['en-b4','en','bill','Different deadlines','Pay PKR 500 before 10 December 2026. After 10 December 2026, pay PKR 550.', ['Pay PKR 500 before 10 December 2026.','After 10 December 2026, pay PKR 550.']],
 ['en-b5','en','bill','Contact address','Questions? Email help@example.invalid. Do not include your account password.', ['Questions?','Email help@example.invalid.','Do not include your account password.']],
 ['en-b6','en','bill','Heading and bullets','Fictional Elm Utility\n• Amount: PKR 800\n• Due: 15 Dec. 2026\n• Do not pay twice.', ['Fictional Elm Utility','• Amount: PKR 800','• Due: 15 Dec. 2026','• Do not pay twice.']],
 ['ur-n1','ur','notice','رجسٹریشن','فرضی گل دفتر میں رجسٹریشن کا آغاز ہوگا۔ فارم 20 نومبر 2026 سے پہلے لائیں۔', ['فرضی گل دفتر میں رجسٹریشن شروع ہوگی۔','فارم 20 نومبر 2026 سے پہلے لائیں۔']],
 ['ur-n2','ur','notice','نام اور ہدایت','ڈاکٹر سارہ علی سے ڈیسک 4 پر ملیں۔ اصل کاغذات ڈاک سے نہ بھیجیں۔', ['ڈاکٹر سارہ علی سے ڈیسک 4 پر ملیں۔','اصل کاغذات ڈاک سے نہ بھیجیں۔']],
 ['ur-n3','ur','notice','نمبر وار ہدایات','۱. شناختی کارڈ لائیں۔\n۲. رسید اپنے پاس رکھیں۔', ['۱. شناختی کارڈ لائیں۔','۲. رسید اپنے پاس رکھیں۔']],
 ['ur-n4','ur','notice','اوقات','فرضی بہار دفتر صبح 09:00 بجے کھلتا ہے۔ شام 17:00 بجے کے بعد نہ آئیں۔', ['فرضی بہار دفتر صبح 09:00 بجے کھلتا ہے۔','شام 17:00 بجے کے بعد نہ آئیں۔']],
 ['ur-n5','ur','notice','شرط','اگر رسید مل گئی ہے تو دوبارہ فارم جمع نہ کریں۔ ورنہ کمرہ 7 میں جائیں۔', ['اگر رسید مل گئی ہے تو دوبارہ فارم جمع نہ کریں۔','ورنہ کمرہ 7 میں جائیں۔']],
 ['ur-n6','ur','notice','سوال','کیا فارم مکمل ہے؟ فارم اور شناختی کارڈ ساتھ لائیں۔', ['کیا فارم مکمل ہے؟','فارم اور شناختی کارڈ ساتھ لائیں۔']],
 ['ur-b1','ur','bill','اعشاری رقم','فرضی ندی واٹر کا بل PKR 24.50 ہے۔ 01/12/2026 سے پہلے ادائیگی کریں۔', ['فرضی ندی واٹر کا بل PKR 24.50 ہے۔','01/12/2026 سے پہلے ادا کریں۔']],
 ['ur-b2','ur','bill','اردو ہندسے','صارف: آمنہ خان۔ رقم ۲٬۴۵۰ روپے ہے۔ ۲۵ نومبر ۲۰۲۶ سے پہلے ادائیگی کریں۔', ['صارف: آمنہ خان۔','رقم ۲٬۴۵۰ روپے ہے۔','۲۵ نومبر ۲۰۲۶ سے پہلے ادا کریں۔']],
 ['ur-b3','ur','bill','عربی ہندسے','فرضی بجلی کا بل ٢٤٫٥٠ روپے ہے۔ رقم تبدیل نہ کریں۔', ['فرضی بجلی کا بل ٢٤٫٥٠ روپے ہے۔','رقم تبدیل نہ کریں۔']],
 ['ur-b4','ur','bill','دو تاریخیں','10 دسمبر 2026 سے پہلے PKR 500 ادا کریں۔ اس تاریخ کے بعد PKR 550 ادا کریں۔', ['10 دسمبر 2026 سے پہلے PKR 500 ادا کریں۔','اس تاریخ کے بعد PKR 550 ادا کریں۔']],
 ['ur-b5','ur','bill','حوالہ نمبر','حوالہ نمبر AB-00123 ہے۔ ادائیگی کریں اور رسید رکھیں۔ پاس ورڈ نہ بتائیں۔', ['حوالہ نمبر AB-00123 ہے۔','ادا کریں اور رسید رکھیں۔','پاس ورڈ نہ بتائیں۔']],
 ['ur-b6','ur','bill','عنوان اور فہرست','فرضی نور یوٹیلٹی\n• رقم: PKR 800\n• تاریخ: 15 دسمبر 2026\n• دو بار ادائیگی نہ کریں۔', ['فرضی نور یوٹیلٹی','• رقم: PKR 800','• تاریخ: 15 دسمبر 2026','• دو بار ادائیگی نہ کریں۔']]
];
export const fixtures=rows.map(([id,lang,category,title,text,expected])=>({id,lang,category,title,text,expected,provenance:'Fictional developer-authored fixture; human language review pending'}));
