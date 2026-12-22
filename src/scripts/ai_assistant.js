/* Guardrailed AI Study Assistant with curated offline answers and full 15-page index */
(function () {
  const CLOUDFLARE_API_URL = 'https://sec-booklet.pages.dev/api/tutor';
  const MAX_HISTORY_SEND = 6;
  const MAX_MESSAGE_CHARS = 600;
  const REQUEST_TIMEOUT_MS = 10000;
  const QUIZ_PAGES = new Set([3, 6, 8, 10, 13, 14]);
  const AR_NUM = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  const I = (name, sz) => (window.BookletIcons ? window.BookletIcons.icon(name, sz) : '');

  const STARTER_CHIPS = {
    1: [
      'ماذا سأتعلم في هذا الكتيب؟',
      'كيف أستفيد من المختبرات التفاعلية؟',
      'ما أبرز الوحدات الأربع؟',
    ],
    2: [
      'كيف أدرس الكتيب بأفضل ترتيب؟',
      'ما الفرق بين المخطط التفاعلي والمختبر العملي؟',
      'أين أجد التقويم الشامل؟',
    ],
    3: [
      'كيف أقيّم مستواي قبل البدء؟',
      'ما معنى مستوى التحليل في الأهداف؟',
      'أي وحدة تغطي مثلث CIA؟',
    ],
    4: [
      'ما الفرق بين أمن الحاسب والأمن السيبراني؟',
      'كيف يرتبط التوافر بسلامة البيانات؟',
      'اذكر مثالاً عملياً للسرية',
    ],
    5: [
      'كيف تكشف SHA-256 التلاعب بالملف؟',
      'ما الفرق بين AES وRSA؟',
      'كيف يحمي RBAC ملفات الجامعة؟',
    ],
    6: [
      'أعطني تلميحاً لتمييز انتهاك السلامة',
      'كيف أراجع الفرق بين أمن المعلومات والحاسب؟',
      'بماذا يختلف AES عن RSA دون حرق الإجابة؟',
    ],
    7: [
      'ما الفرق بين الفيروس والدودة؟',
      'لماذا تعد Rootkits الأخطر في الكشف؟',
      'ما المقصود بثغرة Zero-Day؟',
    ],
    8: [
      'لماذا نعزل الجهاز أولاً عند الفدية؟',
      'أعطني تلميحاً لترتيب خطوات الاستجابة',
      'ما خطر دفع الفدية؟',
    ],
    9: [
      'ما الفرق بين Phishing وSpear Phishing؟',
      'كيف تتحقق من النطاق الحقيقي للرابط؟',
      'ما دور SPF وDKIM؟',
    ],
    10: [
      'أعطني تلميحاً لكشف التصيد الصوتي',
      'كيف أتصرف مع رابط مختصر مريب؟',
      'لماذا يُعد الاستعجال مؤشر خطر؟',
    ],
    11: [
      'لماذا TOTP أقوى من SMS؟',
      'ما الفرق بين Firewall وEDR؟',
      'متى يصبح VPN ضرورياً؟',
    ],
    12: [
      'اشرح قاعدة النسخ الاحتياطي 3-2-1',
      'قارن بين النسخ التزايدي والتفاضلي',
      'لماذا تلزم نسخة خارج الموقع؟',
    ],
    13: [
      'أعطني تلميحاً لبناء عبارة مرور قوية',
      'كيف أوزع نسخ مشروع التخرج وفق 3-2-1؟',
      'لماذا Ali1998 ضعيفة؟',
    ],
    14: [
      'أعطني تلميحاً لتحليل دراسة الحالة',
      'كيف أميز بين مخاطر الواي فاي العام والتصيد؟',
      'ما القاعدة الأنسب لحماية النسخ؟',
    ],
    15: [
      'كيف أراجع أخطائي في الاختبار؟',
      'ما أهم المراجع المعتمدة للكتيب؟',
      'أين أجد شرح مثلث الحماية؟',
    ],
  };

  const CURATED_ANSWERS = [
    // Cover & metadata FAQs
    {
      prompts: ['من معد الكتيب ومن المشرف؟', 'بيانات الغلاف', 'معلومات الغلاف', 'من كتب الكتيب؟', 'من اعد الكتيب؟'],
      keywords: [['معد', 'اعداد', 'مؤلف', 'كاتب', 'علي شقراني', 'شقراني', 'باحث', 'مشرف', 'وفاء', 'الدسوقي', 'بيانات الغلاف', 'معلومات الغلاف', 'غلاف الكتيب']],
      pageRefs: [1],
      reply: 'عنوان الكتيب: أمن الحاسب (دليلك التفاعلي لحماية البيانات والأنظمة الرقمية).\nإعداد: علي شقراني محمود.\nإشراف: أ.د/ وفاء إبراهيم الدسوقي.\nالجهة: جامعة المنيا، كلية التربية النوعية، قسم تكنولوجيا التعليم.\nالفئة المستهدفة: طلاب الفرقة الرابعة حاسب آلي (٢٠٢٦ / ٢٠٢٧م)، في ١٥ صفحة.',
    },
    {
      prompts: ['ما عدد صفحات الكتيب؟', 'كم صفحة في الكتيب؟'],
      keywords: [['عدد الصفحات', 'كم صفحه']],
      pageRefs: [1, 2],
      reply: 'يتكون الكتيب من ١٥ صفحة متطابقة بين النسخة التفاعلية وملف PDF:\n• ص ١–٣: الغلاف، إرشادات الاستخدام، والأهداف ومصفوفة التقويم.\n• ص ٤–٦: الوحدة الأولى (الأسس ومثلث CIA).\n• ص ٧–٨: الوحدة الثانية (التهديدات والبرمجيات الخبيثة).\n• ص ٩–١٠: الوحدة الثالثة (الهندسة الاجتماعية والتصيد).\n• ص ١١–١٣: الوحدة الرابعة (الحماية العملية والنسخ الاحتياطي).\n• ص ١٤–١٥: التقويم الشامل ومفتاح الإجابات والمراجع.',
    },
    // Page 1 starters
    {
      prompts: ['ماذا سأتعلم في هذا الكتيب؟'],
      keywords: [['ماذا ساتعلم', 'اتعلم في', 'هدف الكتيب', 'الهدف العام', 'موضوع الكتيب']],
      pageRefs: [1, 3, 4, 7, 9, 11],
      reply: 'يغطي الكتيب أربع وحدات عملية في أمن الحاسب:\n١. الأسس ومثلث الحماية (CIA): السرية، السلامة، والتوافر مع محاكي SHA-256.\n٢. التهديدات والبرمجيات الخبيثة: تصنيف ٧ فئات وبروتوكول الاستجابة الفورية.\n٣. الهندسة الاجتماعية والتصيد: تحليل الرسائل والمكالمات الاحتيالية وكشفها.\n٤. الحماية العملية: كلمات المرور، المصادقة الثنائية، جدار الحماية، VPN، وقاعدة النسخ 3-2-1.',
    },
    {
      prompts: ['كيف أستفيد من المختبرات التفاعلية؟'],
      keywords: [['استفيد', 'المختبرات التفاعليه', 'تشغيل المختبر']],
      pageRefs: [2, 5, 10, 11, 12],
      reply: 'يعمل كل مختبر داخل المتصفح مباشرة ودون إنترنت: عدّل النص في محاكي SHA-256 لتلاحظ تغيّر البصمة فوراً، افحص النقاط الخمس في رسالة التصيد، اختبر قوة كلمة المرور في حاسبة الإنتروبيا، وطبق قاعدة 3-2-1 على مشروعك.',
    },
    {
      prompts: ['ما أبرز الوحدات الأربع؟'],
      keywords: [['الوحدات الاربع', 'وحدات الكتيب', 'فصول الكتيب', 'فهرس الكتيب']],
      pageRefs: [2],
      reply: 'الوحدات الأربع للكتيب:\n• الوحدة ١ (ص ٤–٦): مفهوم أمن الحاسب ومثلث CIA.\n• الوحدة ٢ (ص ٧–٨): التهديدات، البرمجيات الخبيثة السبع، وبروتوكول الاستجابة.\n• الوحدة ٣ (ص ٩–١٠): الهندسة الاجتماعية وقنوات التصيد الأربع.\n• الوحدة ٤ (ص ١١–١٣): كلمات المرور، Firewall/EDR، الشبكات الآمنة، وقاعدة 3-2-1.',
    },
    // Page 2 starters
    {
      prompts: ['كيف أدرس الكتيب بأفضل ترتيب؟'],
      keywords: [['افضل ترتيب', 'ترتيب الدراسه', 'كيف ادرس']],
      pageRefs: [2, 3],
      reply: 'اتبع الخطوات الخمس:\n١. راجع الأهداف وأجرِ التشخيص الذاتي القبلي.\n٢. تصفح المخططات التفاعلية قبل القراءة التفصيلية.\n٣. طبّق ما درسته في المختبرات العملية.\n٤. ادرس المثال المحلول قبل حل النشاط التطبيقي.\n٥. اختم بالتقويم البنائي ثم الشامل وراجع أخطاءك من مفتاح الإجابات.',
    },
    {
      prompts: ['ما الفرق بين المخطط التفاعلي والمختبر العملي؟'],
      keywords: [['المخطط التفاعلي', 'المختبر العملي']],
      pageRefs: [2],
      reply: 'المخطط التفاعلي يعرض العلاقات والمفاهيم (مثل مجالات الأمن ومثلث CIA) وتنقر عناصره لعرض الشرح؛ أما المختبر العملي فتُغيّر فيه المدخلات بنفسك (نص التجزئة، كلمة المرور، أو خيارات النسخ) فترى النتيجة مباشرة.',
    },
    {
      prompts: ['أين أجد التقويم الشامل؟'],
      keywords: [['اين', 'التقويم الشامل', 'الاختبار الختامي', 'دراسه الحاله']],
      pageRefs: [14, 15],
      reply: 'يوجد التقويم الشامل في الصفحة ١٤ ويضم ٩ أسئلة موضوعية (اختيار من متعدد وصواب/خطأ) ودراسة حالة متكاملة، ومفتاح الإجابات التفسيري مع روابط المراجعة في الصفحة ١٥.',
    },
    // Page 3 starters (Socratic)
    {
      prompts: ['كيف أقيّم مستواي قبل البدء؟'],
      keywords: [['اقيم مستواي', 'التشخيص القبلي', 'قبل البدء']],
      pageRefs: [3],
      reply: 'أجب بصدق عن أسئلة التشخيص الذاتي الثلاثة أسفل جدول الأهداف في الصفحة ٣. كل عبارة لا تتقنها بعدُ تحدد لك الوحدة التي يجدر أن تركّز عليها أولاً.',
    },
    {
      prompts: ['ما معنى مستوى التحليل في الأهداف؟'],
      keywords: [['مستوى التحليل', 'بلوم']],
      pageRefs: [3],
      reply: 'يعني التحليل تفكيك الموقف الأمني إلى مكوناته لتمييز السبب والعرض والمؤشرات (مثل استخراج دلائل التزييف من رسالة تصيد أو المقارنة بين فئات البرمجيات الخبيثة) بدلاً من الاكتفاء بحفظ التعريف.',
    },
    {
      prompts: ['أي وحدة تغطي مثلث CIA؟'],
      keywords: [['تغطي مثلث', 'اي وحده']],
      pageRefs: [4, 5, 6],
      reply: 'تغطي الوحدة الأولى (ص ٤–٦) مثلث الحماية (CIA): التعريف والمجالات في ص ٤، والآليات التقنية ومحاكي SHA-256 في ص ٥، والنشاط والتقويم البنائي في ص ٦.',
    },
    // Page 4 starters
    {
      prompts: ['ما الفرق بين أمن الحاسب والأمن السيبراني؟'],
      keywords: [['امن الحاسب', 'امن المعلومات', 'الامن السيبراني']],
      pageRefs: [4],
      reply: '• أمن الحاسب (Computer Security): يحمي الأجهزة ونظم التشغيل والملفات المحلية.\n• الأمن السيبراني (Cybersecurity): يحمي الأصول المتصلة بالإنترنت والشبكات والسحابة والبريد.\n• أمن المعلومات (Information Security): هو الأشمل، ويحمي البيانات الرقمية والورقية والشفوية معاً.',
    },
    {
      prompts: ['كيف يرتبط التوافر بسلامة البيانات؟'],
      keywords: [['التوافر', 'سلامه البيانات']],
      pageRefs: [4, 5],
      reply: 'السلامة تضمن بقاء البيانات دقيقة وغير معدّلة، والتوافر يضمن وصول المخولين إليها وقت الحاجة. إذا تعطل الخادم بهجوم DDoS فسلامة البيانات لا تكفي وحدها، وإذا توفرت بيانات مُعبوث بها فقدت موثوقيتها.',
    },
    {
      prompts: ['اذكر مثالاً عملياً للسرية'],
      keywords: [['مثالا', 'السرية', 'سريه']],
      pageRefs: [4, 5],
      reply: 'تشفير ملف درجات الطلاب بـ AES-256 وتحديد صلاحيات الوصول (RBAC) بحيث يطّلع عليه أعضاء الكنترول فقط ولا يستطيع أي مستخدم غير مخوّل فتحه.',
    },
    // Page 5 starters
    {
      prompts: ['كيف تكشف SHA-256 التلاعب بالملف؟'],
      keywords: [['sha-256', 'sha256', 'التجزيه', 'البصمه الرقميه']],
      pageRefs: [5],
      reply: 'تنتج دالة SHA-256 بصمة رقمية ثابتة الطول (٦٤ خانة ست عشرية). أي تعديل في حرف أو رقم واحد يغيّر البصمة كلياً (تأثير الانهيار Avalanche Effect)، فبمقارنة البصمة قبل النقل وبعده يُكتشف التلاعب فوراً.',
    },
    {
      prompts: ['ما الفرق بين AES وRSA؟'],
      keywords: [['aes', 'rsa', 'متماثل']],
      pageRefs: [5],
      reply: '• AES-256 (متماثل): يستخدم مفتاحاً واحداً سريعاً، ويُفضّل لتشفير الملفات الكبيرة.\n• RSA/ECC (غير متماثل): يستخدم زوج مفاتيح (عام وخاص)، وهو أبطأ لكنه مثالي لتبادل المفاتيح والتوقيع الرقمي.',
    },
    {
      prompts: ['كيف يحمي RBAC ملفات الجامعة؟'],
      keywords: [['rbac', 'صلاحيات الوصول', 'التحكم بالوصول']],
      pageRefs: [5],
      reply: 'يمنح نظام RBAC الصلاحيات حسب الدور الوظيفي لا لكل فرد عشوائياً: الطالب يعرض درجاته فقط، والأستاذ يُدخل مقرراته، والمدير يضبط النظام، مما يمنع الوصول غير المصرح به لمجلدات الجامعة.',
    },
    // Page 6 starters (Socratic)
    {
      prompts: ['أعطني تلميحاً لتمييز انتهاك السلامة'],
      keywords: [['تلميح', 'انتهاك السلامه']],
      pageRefs: [5, 6],
      reply: 'اسأل نفسك: هل اطّلع شخص غير مخوّل على البيانات فقط (سرية)، أم تغيّر محتواها أو أرقامها دون إذن (سلامة)، أم توقفت الخدمة عن العمل (توافر)؟',
    },
    {
      prompts: ['كيف أراجع الفرق بين أمن المعلومات والحاسب؟'],
      keywords: [['راجع الفرق', 'معلومات والحاسب']],
      pageRefs: [4, 6],
      reply: 'تأمل شكل (١-أ) وجدول المقارنة في ص ٤، ثم اسأل نفسك: أي مجال من الثلاثة يشمل الورق والملفات المحكية إلى جانب الحاسوب والشبكات؟',
    },
    {
      prompts: ['بماذا يختلف AES عن RSA دون حرق الإجابة؟'],
      keywords: [['دون حرق', 'يختلف aes']],
      pageRefs: [5, 6],
      reply: 'ركز عند صياغة إجابتك في عنصرين: عدد المفاتيح المستخدمة في التشفير وفك التشفير، وأيهما أسرع عند التعامل مع الملفات الكبيرة مقابل تبادل المفاتيح.',
    },
    // Page 7 starters
    {
      prompts: ['ما الفرق بين الفيروس والدودة؟'],
      keywords: [['فيروس', 'دوده', 'worm', 'virus']],
      pageRefs: [7],
      reply: 'الفيروس (Virus) يحتاج ملفاً تنفيذياً مضيفاً وتدخلاً من المستخدم لتشغيله والانتشار؛ أما الدودة (Worm) فتعمل بشكل مستقل وتتناسخ تلقائياً عبر الشبكة باستغلال الثغرات دون نقر.',
    },
    {
      prompts: ['لماذا تعد Rootkits الأخطر في الكشف؟'],
      keywords: [['rootkit', 'الجذور']],
      pageRefs: [7],
      reply: 'لأن مجموعات الجذور (Rootkits) تتغلغل في نواة النظام (Kernel)، فتُخفي وجودها وملفات المهاجم وتعطّل أدوات الفحص التقليدية، مما يتطلب أحياناً الفحص من بيئة إقلاع نظيفة أو إعادة تهيئة النظام.',
    },
    {
      prompts: ['ما المقصود بثغرة Zero-Day؟'],
      keywords: [['zero-day', 'zero day', 'اليوم الصفري', 'cve']],
      pageRefs: [7],
      reply: 'ثغرة اليوم الصفري عيب برمجي يُستغل قبل توافر تحديث أو رقعة أمنية رسمية من المطور لإغلاقه، وتُسجل الثغرات عادةً بمعرفات CVE.',
    },
    // Page 8 starters (Socratic)
    {
      prompts: ['لماذا نعزل الجهاز أولاً عند الفدية؟'],
      keywords: [['نعزل', 'العزل الفوري', 'اول خطوه', 'ransomware', 'فديه']],
      pageRefs: [8],
      reply: 'لأن ترك الجهاز متصلاً بـ Wi-Fi أو الشبكة المحلية ومجلدات المشاركة يسمح لبرمجية الفدية أو الدودة بالانتقال وتشفير ملفات بقية أجهزة المعمل والنسخ السحابية المتزامنة.',
    },
    {
      prompts: ['أعطني تلميحاً لترتيب خطوات الاستجابة'],
      keywords: [['تلميح', 'خطوات الاستجابه', 'بروتوكول الاستجابه']],
      pageRefs: [8],
      reply: 'رتّب الخطوات بمنطق تقليل الضرر أولاً: ١) أوقف الانتشار، ٢) احفظ الأدلة قبل أي مسح، ٣) نظّف الجهاز في بيئة آمنة، ٤) استعد بياناتك وغيّر الأسرار أخيراً.',
    },
    {
      prompts: ['ما خطر دفع الفدية؟'],
      keywords: [['دفع الفديه', 'ادفع الفديه']],
      pageRefs: [8],
      reply: 'دفع الفدية لا يضمن استعادة الملفات أو عدم تسريبها، كما يشجّع المهاجمين على تكرار الهجوم. الإجراء السليم: العزل، التوثيق، الفحص أو إعادة التهيئة، ثم الاستعادة من نسخة نظيفة.',
    },
    // Page 9 starters
    {
      prompts: ['ما الفرق بين Phishing وSpear Phishing؟'],
      keywords: [['spear', 'التصيد العام', 'التصيد الموجه']],
      pageRefs: [9],
      reply: 'التصيد العام (Phishing) رسائل جماعية عشوائية تنتحل صفة جهة معروفة؛ أما التصيد الموجه (Spear Phishing) فيستهدف شخصاً أو جهة محددة بعد جمع معلومات مسبقة عنها لزيادة الإقناع.',
    },
    {
      prompts: ['كيف تتحقق من النطاق الحقيقي للرابط؟'],
      keywords: [['النطاق الحقيقي', 'رابط', 'hover']],
      pageRefs: [9, 10],
      reply: 'مرّر المؤشر فوق الرابط (أو اضغط مطولاً على الهاتف) دون نقر، واقرأ النطاق الذي يسبق أول شرطة مائلة (/) مباشرةً وقارنه بالنطاق الرسمي للجهة، أو اكتب العنوان يدوياً في المتصفح.',
    },
    {
      prompts: ['ما دور SPF وDKIM؟'],
      keywords: [['spf', 'dkim']],
      pageRefs: [9],
      reply: 'آليتان تعملان على خوادم البريد للتحقق من أن الرسالة صادرة فعلاً من الخادم المعتمد لنطاق المرسل ولم يُعدّل محتوى رأسها، مما يقلل نجاح رسائل انتحال الصفة.',
    },
    // Page 10 starters (Socratic)
    {
      prompts: ['أعطني تلميحاً لكشف التصيد الصوتي'],
      keywords: [['تلميح', 'التصيد الصوتي', 'vishing']],
      pageRefs: [9, 10],
      reply: 'راقب مؤشرين رئيسيين في المكالمة: الاستعجال المصطنع لإرباكك، وأي طلب لقراءة رمز تحقق مؤقت (OTP) أو كلمة مرور. لا تطلب الجهات الرسمية هذه الأسرار هاتفياً.',
    },
    {
      prompts: ['كيف أتصرف مع رابط مختصر مريب؟'],
      keywords: [['رابط مختصر', 'مريب', 'smishing']],
      pageRefs: [9, 10],
      reply: 'لا تنقر ولا ترد على الرسالة. تحقّق من صحة الخبر عبر الموقع أو الرقم الرسمي للجهة مباشرةً، ثم احذف الرسالة وأبلغ عنها.',
    },
    {
      prompts: ['لماذا يُعد الاستعجال مؤشر خطر؟'],
      keywords: [['الاستعجال', 'مؤشر خطر']],
      pageRefs: [10],
      reply: 'يستخدم المهاجمون ضغط الوقت والتهديد (مثل «خلال ٣ ساعات») لإثارة الخوف وإضعاف التفكير النقدي حتى تنقر قبل فحص عنوان المرسل أو الرابط.',
    },
    // Page 11 starters
    {
      prompts: ['لماذا TOTP أقوى من SMS؟'],
      keywords: [['totp', 'sms', '2fa', 'مصادقه ثنائيه']],
      pageRefs: [11],
      reply: 'يولّد تطبيق المصادقة (TOTP) رمزاً متغيراً كل ٣٠ ثانية محلياً على جهازك، ولا يعتمد على شبكة الاتصالات المعرّضة لهجمات استبدال الشريحة (SIM Swapping) أو اعتراض الرسائل.',
    },
    {
      prompts: ['ما الفرق بين Firewall وEDR؟'],
      keywords: [['firewall', 'edr', 'جدار الحمايه']],
      pageRefs: [11],
      reply: 'يعمل جدار الحماية (Firewall) على طبقة الشبكة لتصفية الاتصالات والمنافذ وحجب المرور غير المصرح به، بينما تعمل أنظمة EDR ومكافح الفيروسات على طبقة الجهاز والملفات والعمليات لرصد السلوك الخبيث وعزله.',
    },
    {
      prompts: ['متى يصبح VPN ضرورياً؟'],
      keywords: [['vpn', 'واي فاي عام']],
      pageRefs: [11],
      reply: 'يصبح ضرورياً عند الاتصال بشبكات Wi-Fi العامة المفتوحة (كالمقاهي والمطارات) لأنه ينشئ نفقاً مشفراً يمنع التنصت وهجمات الرجل في المنتصف (MitM).',
    },
    // Page 12 starters
    {
      prompts: ['اشرح قاعدة النسخ الاحتياطي 3-2-1'],
      keywords: [['3-2-1', 'قاعده النسخ', 'النسخ الذهبيه']],
      pageRefs: [12],
      reply: 'تقتضي قاعدة 3-2-1 حفظ:\n• ٣ نسخ من البيانات (الأصلية + نسختان احتياطيتان).\n• على وسيطين تخزين مختلفين (مثل قرص الجهاز + قرص SSD خارجي).\n• منها نسخة واحدة خارج الموقع أو على سحابة مشفرة لحماية المشروع من الحريق أو السرقة أو الفدية.',
    },
    {
      prompts: ['قارن بين النسخ التزايدي والتفاضلي'],
      keywords: [['التزايدي', 'التفاضلي', 'incremental', 'differential']],
      pageRefs: [12],
      reply: '• التزايدي (Incremental): ينسخ ما تغيّر منذ آخر نسخة أيّاً كان نوعها؛ الأسرع والأقل حجماً لكنه أبطأ عند الاستعادة لأنه يحتاج السلسلة كاملةً.\n• التفاضلي (Differential): ينسخ ما تغيّر منذ آخر نسخة كاملة؛ أسهل في الاستعادة (نسخة كاملة + آخر تفاضلية) لكن حجمه يتزايد تدريجياً.',
    },
    {
      prompts: ['لماذا تلزم نسخة خارج الموقع؟'],
      keywords: [['خارج الموقع', 'off-site']],
      pageRefs: [12],
      reply: 'لأن وجود جميع النسخ في مكان واحد يعرّضها للفقد الشامل بسبب حريق أو سرقة أو تلف كهربائي أو برمجية فدية تشفّر كل الأقراص المتصلة محلياً.',
    },
    // Page 13 starters (Socratic)
    {
      prompts: ['أعطني تلميحاً لبناء عبارة مرور قوية'],
      keywords: [['عباره مرور', 'كلمه مرور قويه', 'تلميح']],
      pageRefs: [11, 13],
      reply: 'بدلاً من كلمة قصيرة معقدة يصعب تذكرها، فكّر في طول لا يقل عن ١٤ خانة من كلمات غير مترابطة ورموز عشوائية وفريدة لكل حساب، واحفظها في مدير كلمات مرور مشفر.',
    },
    {
      prompts: ['كيف أوزع نسخ مشروع التخرج وفق 3-2-1؟'],
      keywords: [['اوزع نسخ', 'مشروع التخرج']],
      pageRefs: [12, 13],
      reply: 'حدد ثلاثة أماكن منفصلة: النسخة الأولى على جهاز عملك، والثانية على وسيط خارجي تفصله بعد الحفظ، والثالثة في موقع مختلف أو سحابة مشفرة، ثم اختر وتيرة النسخ (كامل/تفاضلي/تزايدي).',
    },
    {
      prompts: ['لماذا Ali1998 ضعيفة؟'],
      keywords: [['ali1998', '12345678', 'password']],
      pageRefs: [11, 13],
      reply: 'لأنها تجمع اسماً شخصياً معروفاً وسنة ميلاد قصيرة (٧ خانات فقط)، مما يجعل تخمينها سهلاً ببرامج الهجوم القاموسي والمعلومات المتاحة عن صاحب الحساب.',
    },
    // Page 14 starters (Socratic)
    {
      prompts: ['أعطني تلميحاً لتحليل دراسة الحالة'],
      keywords: [['تلميح', 'دراسه الحاله']],
      pageRefs: [14],
      reply: 'قسّم القصة إلى ثلاثة محاور وتأكد من رصد خطأ واحد ووقاية واحدة لكل محور: ١) طبيعة الشبكة المستخدمة، ٢) مؤشرات الرسالة الواردة، ٣) عدد وأماكن نسخ المشروع.',
    },
    {
      prompts: ['كيف أميز بين مخاطر الواي فاي العام والتصيد؟'],
      keywords: [['الواي فاي العام والتصيد', 'مخاطر الواي فاي']],
      pageRefs: [9, 11, 14],
      reply: 'الواي فاي العام يمثل خطر التنصت على قناة النقل (يعالجه VPN وHTTPS/TLS)، بينما التصيد يستهدف خداع المستخدم نفسه لإعطاء أسراره طوعياً (يعالجه التحقق من النطاق وتجاهل الاستعجال).',
    },
    {
      prompts: ['ما القاعدة الأنسب لحماية النسخ؟'],
      keywords: [['الانسب لحمايه النسخ', 'حمايه النسخ']],
      pageRefs: [12, 14],
      reply: 'قاعدة 3-2-1: ثلاث نسخ من المشروع على وسيطين مختلفين مع نسخة واحدة خارج الموقع أو سحابية مشفرة.',
    },
    // Page 15 starters
    {
      prompts: ['كيف أراجع أخطائي في الاختبار؟'],
      keywords: [['اراجع اخطائي', 'مفتاح الاجابات']],
      pageRefs: [15],
      reply: 'قارن كل سؤال أخطأت فيه بالسطر المقابل في مفتاح الإجابات التفسيري بالصفحة ١٥، ثم انقر رقم الصفحة المرجعية لمراجعة الشرح الأصلي وإعادة المحاولة.',
    },
    {
      prompts: ['ما أهم المراجع المعتمدة للكتيب؟'],
      keywords: [['المراجع', 'مصادر الكتيب']],
      pageRefs: [15],
      reply: 'يعتمد الكتيب على ٧ مراجع علمية: خميس (٢٠١٥)، عزمي (٢٠١٥)، Clark & Mayer (2023)، Mayer (2021)، إطار NIST CSF 2.0 (2024)، Stallings & Brown (2018)، ومعايير W3C WCAG 2.1 (2018).',
    },
    {
      prompts: ['أين أجد شرح مثلث الحماية؟'],
      keywords: [['اين اجد', 'مثلث الحمايه']],
      pageRefs: [4, 5],
      reply: 'شرح مثلث الحماية (CIA) ومخططه التفاعلي في الصفحة ٤، والآليات التقنية ومحاكي SHA-256 في الصفحة ٥.',
    },
  ];

  const STOP_WORDS = new Set([
    'ما', 'هو', 'هي', 'هم', 'من', 'في', 'على', 'الى', 'عن', 'مع', 'او', 'ثم',
    'ان', 'لا', 'لم', 'لن', 'هل', 'كيف', 'متى', 'اين', 'لماذا', 'كم', 'اي',
    'كل', 'بعض', 'هذا', 'هذه', 'ذلك', 'تلك', 'التي', 'الذي', 'بين', 'داخل',
    'عند', 'بعد', 'قبل', 'دون', 'فقط', 'يمكن', 'اعطني', 'اشرح', 'اذكر', 'قارن',
    'الفرق', 'بينه', 'فيها', 'منها', 'يكون', 'تكون', 'تعد', 'يعد', 'هناك',
    'الكتيب', 'كتيب', 'ماذا', 'ساتعلم', 'اتعلم', 'ابرز', 'افضل', 'محتوى',
    'صفحه', 'صفحات', 'الوحده', 'وحده', 'دليل', 'تفاعلي',
  ]);

  function resolveEndpoint() {
    if (typeof window.BOOKLET_TUTOR_ENDPOINT === 'string' && window.BOOKLET_TUTOR_ENDPOINT.trim()) {
      return window.BOOKLET_TUTOR_ENDPOINT.trim();
    }
    const host = window.location.hostname || '';
    if (host.endsWith('.pages.dev') || host === 'localhost' || host === '127.0.0.1') {
      return '/api/tutor';
    }
    return CLOUDFLARE_API_URL;
  }

  function normalizeArabic(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
      .replace(/[^\p{L}\p{N}\-]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stemToken(token) {
    let t = token;
    if (t.length > 4 && t.startsWith('وال')) t = t.slice(3);
    else if (t.length > 4 && (t.startsWith('بال') || t.startsWith('كال') || t.startsWith('فال'))) t = t.slice(3);
    else if (t.length > 3 && t.startsWith('ال')) t = t.slice(2);
    else if (t.length > 3 && t.startsWith('لل')) t = t.slice(2);
    else if (t.length > 4 && (t.startsWith('و') || t.startsWith('ب') || t.startsWith('ل'))) t = t.slice(1);
    return t;
  }

  function tokenize(text) {
    const norm = normalizeArabic(text);
    if (!norm) return [];
    return norm
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !STOP_WORDS.has(t))
      .map(stemToken);
  }

  function matchCuratedAnswer(query) {
    const qNorm = normalizeArabic(query);
    if (!qNorm) return null;

    for (const entry of CURATED_ANSWERS) {
      if (entry.prompts && entry.prompts.some((p) => normalizeArabic(p) === qNorm)) {
        return {
          reply: entry.reply,
          pageRefs: entry.pageRefs.slice(),
          citations: [],
          mode: 'offline',
        };
      }
    }

    let best = null;
    let bestScore = 0;
    for (const entry of CURATED_ANSWERS) {
      if (!entry.keywords) continue;
      for (const group of entry.keywords) {
        let score = 0;
        for (const kw of group) {
          const kwNorm = normalizeArabic(kw);
          if (kwNorm && qNorm.includes(kwNorm)) {
            score += kwNorm.length;
          }
        }
        if (score > bestScore) {
          bestScore = score;
          best = entry;
        }
      }
    }

    if (best && bestScore >= 3) {
      return {
        reply: best.reply,
        pageRefs: best.pageRefs.slice(),
        citations: [],
        mode: 'offline',
      };
    }
    return null;
  }

  function buildLocalIndex(data) {
    const entries = [];
    const seenKeys = new Set();
    const push = (page, title, text) => {
      const cleanText = String(text || '').replace(/\s+/g, ' ').trim();
      if (!cleanText || cleanText.length < 6) return;
      const key = `${page}:${normalizeArabic(cleanText).slice(0, 80)}`;
      if (seenKeys.has(key)) return;
      seenKeys.add(key);
      const bodyNorm = normalizeArabic(title + ' ' + cleanText);
      const tokenSet = new Set(tokenize(title + ' ' + cleanText));
      entries.push({ page, title: String(title || '').trim(), text: cleanText, bodyNorm, tokenSet });
    };

    // Full cover metadata (page 1)
    const M = data.meta || {};
    if (M.title) {
      push(1, 'الغلاف', `${M.title}: ${M.subtitle || ''}. ${M.tagline || ''}`);
      push(1, 'بيانات الإعداد والإشراف', `إعداد: ${M.researcher || ''}. إشراف: ${M.supervisor || ''}. ${M.university || ''}، ${M.faculty || ''}، ${M.department || ''}. الفئة: ${M.audience || ''}. العام: ${M.year || ''}. عدد الصفحات: ${M.pageCount || 15}.`);
    }

    // Structured booklet data
    (data.objectives || []).forEach((o) => {
      push((o.pages && o.pages[0]) || 3, `هدف إجرائي ${AR_NUM(o.id)}`, `${o.text} (${o.unit})`);
    });
    (data.unit1Domains || []).forEach((d) => {
      push(4, `${d.name} (${d.en})`, `النطاق: ${d.scope} الأصول: ${d.assets} الدفاع: ${d.defense}`);
    });
    (data.ciaPillars || []).forEach((c) => {
      push(5, `ضلع ${c.ar} (${c.en})`, `${c.summary} الآلية: ${c.mechanism}`);
    });
    (data.malwareClasses || []).forEach((m) => {
      push(7, `${m.ar} (${m.en})`, `الانتشار: ${m.spread} الأثر: ${m.impact} الإجراء الأول: ${m.firstAction}`);
    });
    (data.incidentSteps || []).forEach((s) => {
      push(8, `الخطوة ${AR_NUM(s.order)}: ${s.title}`, s.detail);
    });
    (data.phishingChannels || []).forEach((ch) => {
      push(9, `${ch.ar} (${ch.en})`, `الوسيط: ${ch.medium}. ${ch.desc}`);
    });
    if (data.unit3WorkedExample) {
      const w = data.unit3WorkedExample;
      push(10, w.title, `${w.sender} ${(w.steps || []).join(' ')}`);
    }
    (data.phishingRedFlags || []).forEach((rf) => {
      push(10, rf.label, `${rf.snippet}: ${rf.note}`);
    });
    (data.firewallVsEdr || []).forEach((row) => {
      push(11, `Firewall وEDR (${row.criterion})`, `Firewall: ${row.firewall} | EDR: ${row.edr}`);
    });
    if (data.unit4Walkthrough) {
      ['totp', 'tls', 'fw'].forEach((k) => {
        const item = data.unit4Walkthrough[k];
        if (item) push(11, item.label, item.note);
      });
    }
    (data.backupTypes || []).forEach((b) => {
      push(12, `النسخ ${b.type}`, `${b.how} الميزة: ${b.pro} القيد: ${b.con}`);
    });
    push(12, 'قاعدة 3-2-1', '٣ نسخ من البيانات على وسيطين تخزين مختلفين، منها نسخة واحدة خارج الموقع أو سحابية مشفرة.');
    (data.feedbackKey || []).forEach((fk) => {
      push(15, fk.label, fk.summary);
    });
    (data.references || []).forEach((ref) => {
      push(15, 'مرجع معتمد', ref.text);
    });

    // Full rendered DOM text across all 15 pages (captures cover, roadmap, goals, activities, case study)
    const sections = document.querySelectorAll('.book-page[data-book-page]');
    sections.forEach((sec) => {
      const pageNum = Number(sec.getAttribute('data-book-page'));
      if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > 15) return;
      const pageMeta = (data.pages || []).find((p) => p.num === pageNum);
      const fallbackTitle = pageMeta ? pageMeta.tocLabel : `ص ${AR_NUM(pageNum)}`;

      sec.querySelectorAll('h1, h2, h3, p, li, tr').forEach((el) => {
        if (el.closest('.print-running-footer') || el.closest('svg') || el.closest('button')) return;
        const clone = el.cloneNode(true);
        clone.querySelectorAll('button, input, select, textarea, svg, .sr-only').forEach((node) => node.remove());
        const txt = (clone.textContent || '').replace(/\s+/g, ' ').trim();
        if (txt.length >= 18) {
          push(pageNum, fallbackTitle, txt);
        }
      });
    });

    return entries;
  }

  function truncateExcerpt(text, maxLen) {
    const clean = String(text || '').trim();
    if (clean.length <= maxLen) return clean;
    const cut = clean.slice(0, maxLen);
    const lastSpace = cut.lastIndexOf(' ');
    return (lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim() + '...';
  }

  function searchBookletLexicon(query, currentPage, localIndex, data) {
    const curated = matchCuratedAnswer(query);
    if (curated) return curated;

    const qTokens = tokenize(query);
    const qNorm = normalizeArabic(query);

    const scored = [];
    for (const entry of localIndex) {
      let score = 0;
      if (qNorm.length >= 3 && entry.bodyNorm.includes(qNorm)) score += 6;
      for (const tok of qTokens) {
        if (entry.tokenSet.has(tok)) score += 3;
        else if (tok.length >= 3 && entry.bodyNorm.includes(tok)) score += 1.5;
      }
      if (entry.page === currentPage && score > 0) score += 1.5;
      if (score > 0) scored.push({ entry, score });
    }

    scored.sort((a, b) => b.score - a.score);
    const top = [];
    const seenSnippet = new Set();
    for (const item of scored) {
      const sig = normalizeArabic(item.entry.text).slice(0, 60);
      if (seenSnippet.has(sig)) continue;
      seenSnippet.add(sig);
      top.push(item.entry);
      if (top.length >= 2) break;
    }

    if (top.length === 0) {
      const activeMeta = (data.pages || []).find((p) => p.num === currentPage);
      return {
        reply: `لم أجد تطابقاً مباشراً في صفحات الكتيب. جرّب البحث عن: بيانات الغلاف، مثلث CIA، SHA-256، الفدية، التصيد، TOTP، Firewall، أو 3-2-1.\nالصفحة المفتوحة: ص ${AR_NUM(currentPage)}${activeMeta ? ' (' + activeMeta.tocLabel + ')' : ''}.`,
        pageRefs: [currentPage],
        citations: [],
        mode: 'offline',
      };
    }

    const lines = top.map((e) => {
      const excerpt = truncateExcerpt(e.text, 190);
      const showTitle = e.title && !normalizeArabic(excerpt).startsWith(normalizeArabic(e.title));
      return showTitle ? `• ${e.title}: ${excerpt}` : `• ${excerpt}`;
    });
    const pageRefs = Array.from(new Set(top.map((e) => e.page))).sort((a, b) => a - b);
    if (QUIZ_PAGES.has(currentPage)) {
      lines.push('');
      lines.push('تلميح: طبّق الفكرة السابقة على السؤال قبل اختيار الإجابة.');
    }

    return {
      reply: lines.join('\n'),
      pageRefs,
      citations: [],
      mode: 'offline',
    };
  }

  function extractPageRefsFromText(text) {
    const found = new Set();
    const norm = String(text || '').replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    const re = /(?:\[\s*)?(?:ص|صفحة)\s*\.?\s*(\d{1,2})(?:\s*\])?/g;
    let m;
    while ((m = re.exec(norm)) !== null) {
      const n = Number(m[1]);
      if (Number.isInteger(n) && n >= 1 && n <= 15) found.add(n);
    }
    return Array.from(found).sort((a, b) => a - b);
  }

  function mountAssistant(slot, api) {
    const data = api.getBookletData();
    const localIndex = buildLocalIndex(data);
    const history = [];
    let busy = false;
    let lastMode = navigator.onLine ? 'online' : 'offline';

    const headerGroups = document.querySelectorAll('.app-header .header-group');
    const rightGroup = headerGroups[headerGroups.length - 1];
    const settingsBtn = document.getElementById('settings-open');
    let openBtn = document.getElementById('assistant-open');
    if (!openBtn && rightGroup) {
      openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.id = 'assistant-open';
      openBtn.className = 'btn btn-sm btn-soft assistant-trigger';
      openBtn.setAttribute('aria-expanded', 'false');
      openBtn.setAttribute('aria-controls', 'assistant-panel');
      openBtn.innerHTML = `${I('message', 15)} <span>المساعد الذكي</span>`;
      if (settingsBtn && settingsBtn.parentElement === rightGroup) {
        rightGroup.insertBefore(openBtn, settingsBtn);
      } else {
        rightGroup.appendChild(openBtn);
      }
    }

    slot.innerHTML = `
      <aside id="assistant-panel" class="assistant-panel" hidden aria-labelledby="assistant-title" role="complementary">
        <div class="assistant-head">
          <div class="assistant-head-title">
            ${I('shield', 17)}
            <h2 id="assistant-title">المساعد الدراسي</h2>
          </div>
          <div class="assistant-head-actions">
            <button type="button" id="assistant-clear" class="assistant-icon-btn" aria-label="مسح المحادثة" title="مسح المحادثة">${I('trash', 15)}</button>
            <button type="button" id="assistant-close" class="assistant-icon-btn" aria-label="إغلاق المساعد" title="إغلاق">${I('close', 17)}</button>
          </div>
        </div>
        <div class="assistant-meta-bar">
          <span id="assistant-context" class="assistant-context"></span>
          <span id="assistant-status" class="assistant-status-badge" data-mode="online"></span>
        </div>
        <div id="assistant-log" class="assistant-log" role="log" aria-live="polite"></div>
        <form id="assistant-form" class="assistant-form">
          <div class="assistant-input-row">
            <label for="assistant-input" class="sr-only">اكتب سؤالك حول محتوى الكتيب</label>
            <textarea id="assistant-input" class="assistant-input" rows="1" maxlength="${MAX_MESSAGE_CHARS}" placeholder="اسأل عن أي مفهوم أو نشاط في الكتيب..."></textarea>
            <button type="submit" id="assistant-send" class="btn btn-primary btn-sm assistant-send-btn">${I('send', 15)} <span>إرسال</span></button>
          </div>
          <p class="assistant-foot-hint">يجيب من محتوى الكتيب ومراجع الأمن السيبراني فقط.</p>
        </form>
      </aside>
    `;

    const panel = document.getElementById('assistant-panel');
    const closeBtn = document.getElementById('assistant-close');
    const clearBtn = document.getElementById('assistant-clear');
    const contextEl = document.getElementById('assistant-context');
    const statusEl = document.getElementById('assistant-status');
    const logEl = document.getElementById('assistant-log');
    const formEl = document.getElementById('assistant-form');
    const inputEl = document.getElementById('assistant-input');
    const sendBtn = document.getElementById('assistant-send');

    function updateStatusBadge(mode) {
      lastMode = mode;
      statusEl.setAttribute('data-mode', mode);
      statusEl.textContent = mode === 'offline' ? 'محلي' : 'متصل';
    }

    function updateContextAndWelcome() {
      const page = api.getCurrentPage();
      const meta = (data.pages || []).find((p) => p.num === page);
      const label = meta ? meta.tocLabel : '';
      contextEl.textContent = `ص ${AR_NUM(page)}${label ? ': ' + label : ''}`;

      const welcome = logEl.querySelector('.assistant-welcome');
      if (welcome) {
        const chipsWrap = welcome.querySelector('.assistant-chips');
        if (chipsWrap) {
          chipsWrap.textContent = '';
          const chips = STARTER_CHIPS[page] || STARTER_CHIPS[1];
          chips.forEach((prompt) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'assistant-chip';
            btn.textContent = prompt;
            btn.addEventListener('click', () => {
              inputEl.value = prompt;
              handleSubmit(prompt);
            });
            chipsWrap.appendChild(btn);
          });
        }
      }
    }

    function renderWelcomeCard() {
      logEl.textContent = '';
      const box = document.createElement('div');
      box.className = 'assistant-welcome';

      const p = document.createElement('p');
      p.textContent = 'اسأل عن أي مفهوم أو نشاط في الكتيب، أو اختر سؤالاً:';
      box.appendChild(p);

      const chipsWrap = document.createElement('div');
      chipsWrap.className = 'assistant-chips';
      box.appendChild(chipsWrap);

      logEl.appendChild(box);
      updateContextAndWelcome();
    }

    function appendMessage(role, text, opts) {
      const msg = document.createElement('div');
      msg.className = 'assistant-msg';
      msg.setAttribute('data-role', role);

      const body = document.createElement('p');
      body.className = 'assistant-msg-text';
      body.textContent = text;
      msg.appendChild(body);

      const pageRefs = (opts && Array.isArray(opts.pageRefs) && opts.pageRefs.length)
        ? opts.pageRefs
        : role === 'assistant'
          ? extractPageRefsFromText(text)
          : [];

      if (role === 'assistant' && pageRefs.length > 0) {
        const refsWrap = document.createElement('div');
        refsWrap.className = 'assistant-page-refs';
        pageRefs.forEach((num) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'assistant-page-chip';
          btn.textContent = `ص ${AR_NUM(num)}`;
          btn.setAttribute('aria-label', `الانتقال إلى صفحة ${AR_NUM(num)}`);
          btn.addEventListener('click', () => {
            if (window.BookletRouter) window.BookletRouter.goToPage(num);
          });
          refsWrap.appendChild(btn);
        });
        msg.appendChild(refsWrap);
      }

      if (role === 'assistant' && opts && Array.isArray(opts.citations) && opts.citations.length > 0) {
        const citeWrap = document.createElement('div');
        citeWrap.className = 'assistant-citations';
        const title = document.createElement('span');
        title.className = 'assistant-citations-title';
        title.textContent = 'مصادر ويب إضافية:';
        citeWrap.appendChild(title);
        opts.citations.forEach((c) => {
          if (!c || typeof c.url !== 'string') return;
          if (!/^https?:\/\//i.test(c.url)) return;
          const a = document.createElement('a');
          a.href = c.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = c.title || c.url;
          citeWrap.appendChild(a);
        });
        msg.appendChild(citeWrap);
      }

      logEl.appendChild(msg);
      logEl.scrollTop = logEl.scrollHeight;
      return msg;
    }

    function setBusy(state) {
      busy = state;
      inputEl.disabled = state;
      sendBtn.disabled = state;
      sendBtn.querySelector('span').textContent = state ? 'جارٍ التحليل...' : 'إرسال';
    }

    function openPanel() {
      panel.hidden = false;
      if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
      updateContextAndWelcome();
      inputEl.focus();
    }

    function closePanel(restoreFocus) {
      if (panel.hidden) return;
      panel.hidden = true;
      if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
      if (restoreFocus && openBtn) openBtn.focus();
    }

    async function callOnlineTutor(message, currentPage) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      try {
        const payload = {
          message,
          currentPage,
          history: history.slice(-MAX_HISTORY_SEND),
        };
        const res = await fetch(resolveEndpoint(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        if (res.status === 503) {
          const err = new Error('UNAVAILABLE');
          err.fallback = true;
          throw err;
        }
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          const msg = errBody && typeof errBody.error === 'string'
            ? errBody.error
            : 'تعذر الحصول على رد من الخادم.';
          const err = new Error(msg);
          err.fallback = res.status >= 500;
          throw err;
        }
        return await res.json();
      } finally {
        clearTimeout(timer);
      }
    }

    async function handleSubmit(rawText) {
      const message = String(rawText ?? inputEl.value ?? '').trim().slice(0, MAX_MESSAGE_CHARS);
      if (!message || busy) return;

      const welcome = logEl.querySelector('.assistant-welcome');
      if (welcome) welcome.remove();

      appendMessage('user', message);
      inputEl.value = '';
      setBusy(true);

      const currentPage = api.getCurrentPage();
      let response;

      if (!navigator.onLine) {
        response = searchBookletLexicon(message, currentPage, localIndex, data);
        updateStatusBadge('offline');
      } else {
        try {
          response = await callOnlineTutor(message, currentPage);
          updateStatusBadge('online');
        } catch (err) {
          const isNetworkOrUnavailable = err && (err.fallback || err.name === 'AbortError' || err.name === 'TypeError');
          if (isNetworkOrUnavailable) {
            response = searchBookletLexicon(message, currentPage, localIndex, data);
            updateStatusBadge('offline');
          } else {
            appendMessage('assistant', err.message || 'تعذر إرسال السؤال الآن.');
            setBusy(false);
            return;
          }
        }
      }

      appendMessage('assistant', response.reply, {
        pageRefs: response.pageRefs,
        citations: response.citations,
      });

      history.push({ role: 'user', text: message });
      history.push({ role: 'model', text: String(response.reply || '').slice(0, MAX_MESSAGE_CHARS) });
      if (history.length > MAX_HISTORY_SEND * 2) {
        history.splice(0, history.length - MAX_HISTORY_SEND * 2);
      }

      setBusy(false);
      inputEl.focus();
    }

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        if (panel.hidden) openPanel();
        else closePanel(true);
      });
    }
    closeBtn.addEventListener('click', () => closePanel(true));
    clearBtn.addEventListener('click', () => {
      history.length = 0;
      renderWelcomeCard();
      inputEl.focus();
    });
    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      handleSubmit();
    });
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !panel.hidden) {
        closePanel(true);
      }
    });
    window.addEventListener('booklet:pagechange', updateContextAndWelcome);
    window.addEventListener('online', () => updateStatusBadge('online'));
    window.addEventListener('offline', () => updateStatusBadge('offline'));

    updateStatusBadge(lastMode);
    renderWelcomeCard();
  }

  if (window.BOOKLET_HOOKS && typeof window.BOOKLET_HOOKS.registerAssistant === 'function') {
    window.BOOKLET_HOOKS.registerAssistant(mountAssistant);
  }
})();
