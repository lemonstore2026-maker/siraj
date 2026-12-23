// مكتبة الكتب — verified external read/download links per reference (v23,
// Mahmoud 2026-12-22: «وننزل ونرفع فيه كتب المراجع والسيرة المستخدمة في
// الموقع» + «حط الروابط واذا فيه نسخ مجانيا وليها حق في النشر ارفع»).
// Every URL was verified 2026-12-22 by opening/search-verifying the exact
// book page on المكتبة الشاملة (shamela.ws) or archive.org. Never guess IDs.
// Copyright boundary: classical authors' texts are public domain, but
// specific modern editions/scans and contemporary works are NOT rehosted —
// we link out. `hosted` only for copies with a clear right to publish and
// documented provenance. Contemporary works: publisher/library link only.
// Fields: shamela (قراءة على الشاملة), archive (تحميل من أرشيف الإنترنت),
// publisher (صفحة الناشر/المكتبة), internal (داخل سِراج),
// hosted:{file,size,format,provenance}, edition (as shown on source page).
const S = id => `https://shamela.ws/book/${id}`;
const A = id => `https://archive.org/details/${id}`;
export const BOOK_LINKS = {
  quran: { internal: '#/quran', edition: 'يُقرأ داخل سِراج بالرسم العثماني مع التلاوة' },
  bukhari: { shamela: S(735), archive: A('sbkhbugha'), edition: 'تحقيق د. مصطفى ديب البغا، دار ابن كثير/دار اليمامة، ط٥ ١٤١٤هـ/١٩٩٣م (بطاقة الشاملة)' },
  muslim: { shamela: S(1727), edition: 'تحقيق محمد فؤاد عبد الباقي، مطبعة عيسى البابي الحلبي، ١٣٧٤هـ/١٩٥٥م (بطاقة الشاملة)' },
  'ibn-hisham': { shamela: S(23833), edition: 'تحقيق مصطفى السقا وإبراهيم الأبياري وعبد الحفيظ شلبي، مصطفى البابي الحلبي، ط٢ ١٣٧٥هـ/١٩٥٥م (بطاقة الشاملة)' },
  'ibn-sad': { shamela: S(9351), edition: 'ط دار صادر، بيروت، ط١ ١٩٦٨م، تقديم إحسان عباس (بطاقة الشاملة)' },
  waqidi: { shamela: S(23680), archive: A('kitab-maghazi-waqidi'), edition: 'تحقيق د. مارسدن جونس، جامعة أكسفورد–لندن ١٩٦٦م (بطاقة الشاملة)' },
  tabari: { shamela: S(9783), edition: 'تحقيق محمد أبو الفضل إبراهيم، دار المعارف بمصر، ط٢ ١٣٨٧هـ/١٩٦٧م (بطاقة الشاملة)' },
  'ibn-qayyim': { shamela: S(21713), archive: A('anouaroc_hotmail_27'), edition: 'تحقيق شعيب وعبد القادر الأرنؤوط، مؤسسة الرسالة، الإصدار الثاني المنقّح ط١ ١٤١٧هـ/١٩٩٦م (بطاقة الشاملة)' },
  'ibn-kathir': { shamela: S(30097), edition: 'دار ابن كثير، دمشق–بيروت، ط٣ ١٤٣٤هـ/٢٠١٣م (بطاقة الشاملة)' },
  'ibrahim-ali': { contemporary: true, publisher: 'https://cir.nii.ac.jp/crid/1971149384775451729?lang=en', edition: 'دار النفائس، ط٢ ١٩٩٦م، تقديم عمر سليمان الأشقر ومراجعة همام سعيد (فهرس مكتبة موثق)' },
  mubarakpuri: { contemporary: true, publisher: 'https://dar-us-salam.com/languages/arabic/a09a-arabic-ar-raheeq-al-makhtum-large.html', edition: 'طبعة دار السلام العربية الكبيرة (صفحة الناشر)' },
  'ibn-hajar-fath': { shamela: S(1673), archive: A('shaibatalhamd_fat7elbari'), edition: 'ط السلفية، ترقيم محمد فؤاد عبد الباقي وإخراج محب الدين الخطيب، المكتبة السلفية بمصر (بطاقة الشاملة)؛ نسخة الأرشيف بتحقيق عبد القادر شيبة الحمد' },
  'ibn-hajar-isaba': { shamela: S(9767), edition: 'تحقيق عادل أحمد عبد الموجود وعلي محمد معوض، دار الكتب العلمية، ط١ ١٤١٥هـ (بطاقة الشاملة)' },
  'ibn-abd-al-barr-istiaab': { shamela: S(1499), archive: A('AlIsteeab'), edition: 'تحقيق عبد الله بن عبد المحسن التركي، مركز هجر، ط١ ١٤٤٠هـ/٢٠١٩م (بطاقة الشاملة)' },
  'ibn-al-athir-usd': { shamela: S(1110), archive: A('usd-al-ghabah-fi-marifat-al-sahabah-by-ibn-al-athir'), edition: 'تحقيق علي محمد معوض وعادل أحمد عبد الموجود، دار الكتب العلمية، ط١ ١٤١٥هـ/١٩٩٤م (بطاقة الشاملة)' },
  'abu-nuaym-maarifa': { shamela: S(10490), archive: A('ma-3rifat-sahaba-abi-na-3im'), edition: 'تحقيق عادل بن يوسف العزازي، دار الوطن بالرياض، ط١ ١٤١٩هـ/١٩٩٨م (بطاقة الشاملة)' },
  'ibn-manda-maarifa': { shamela: S(21481), archive: A('20240609_20240609_1447'), edition: 'تحقيق عامر حسن صبري، مطبوعات جامعة الإمارات، ط١ ١٤٢٦هـ/٢٠٠٥م (بطاقة الشاملة)' },
  'dhahabi-siyar': { shamela: S(10906), archive: A('Siyar_Alam_Nubala_Thahabi'), edition: 'بإشراف شعيب الأرناؤوط، مؤسسة الرسالة، ط٣ ١٤٠٥هـ/١٩٨٥م (بطاقة الشاملة)' },
  'dhahabi-tarikh-islam': { shamela: S(35100), archive: A('00_20240702'), edition: 'تحقيق بشار عواد معروف، دار الغرب الإسلامي، ط١ ١٤٢٤هـ/٢٠٠٣م (بطاقة الشاملة)' },
  'ibn-asakir-tarikh-dimashq': { shamela: S(71), archive: A('TarikhDimashq'), edition: 'تحقيق عمر بن غرامة العمروي، دار الفكر، ١٤١٥هـ/١٩٩٥م (بطاقة الشاملة)' },
  'abu-nuaym-hilya': { shamela: S(10495), archive: A('hilyatawliya_201907'), edition: 'مطبعة السعادة بمصر، ١٣٩٤هـ/١٩٧٤م (بطاقة الشاملة)' },
  'ibn-al-jawzi-sifat': { shamela: S(12031), archive: A('20250123_20250123_0921'), edition: 'تحقيق أحمد بن علي، دار الحديث بالقاهرة، ١٤٢١هـ/٢٠٠٠م (بطاقة الشاملة)' },
  'ahmad-fadail': { shamela: S(13136), archive: A('alfirdwsiy2018_gmail_3046'), edition: 'تحقيق د. وصي الله محمد عباس، مؤسسة الرسالة، ط١ ١٤٠٣هـ/١٩٨٣م (بطاقة الشاملة)' },
  'nasai-fadail': { shamela: S(6601), archive: A('FadayilSahaba'), edition: 'دار الكتب العلمية، بيروت، ط١ ١٤٠٥هـ (بطاقة الشاملة)' },
  'daraqutni-fadail': { shamela: S(8238), edition: 'اعتنى به محمد بن خليفة الرباح، مكتبة الغرباء الأثرية، ط١ ١٤١٩هـ/١٩٩٨م (بطاقة الشاملة)' },
  'abu-nuaym-fadail': { shamela: S(8237), archive: A('32245'), edition: 'فضائل الخلفاء الأربعة وغيرهم، تحقيق صالح بن محمد العقيل، دار البخاري بالمدينة المنورة، ط١ ١٤١٧هـ/١٩٩٧م (بطاقة الشاملة)' },
  'musnad-ahmad': { shamela: S(25794), archive: A('11.-6477-7118'), edition: 'تحقيق شعيب الأرنؤوط وعادل مرشد وآخرين، مؤسسة الرسالة، ط١ ١٤٢١هـ/٢٠٠١م (بطاقة الشاملة)' },
  'abu-dawud': { shamela: S(117359), edition: 'تحقيق شعيب الأرنؤوط ومحمد كامل قره بللي، دار الرسالة العالمية، ط١ ١٤٣٠هـ/٢٠٠٩م (بطاقة الشاملة)' },
  tirmidhi: { shamela: S(1363), archive: A('3_20191217_20191217_1316'), edition: 'الجامع الكبير «سنن الترمذي»، تحقيق شعيب الأرنؤوط وآخرين، دار الرسالة العالمية، ط١ ١٤٣٠هـ/٢٠٠٩م (بطاقة الشاملة)' },
  'nasai-sunan': { shamela: S(1339), archive: A('1_20191217_20191217_1341'), edition: 'المجتبى، ط الرسالة العالمية، ط١ ١٤٣٩هـ/٢٠١٨م (بطاقة الشاملة)' },
  'ibn-majah': { shamela: S(1198), archive: A('hadith-ibn-majah-pdf'), edition: 'تحقيق محمد فؤاد عبد الباقي، دار إحياء الكتب العربية (بطاقة الشاملة)' },
  'ibn-hazm-jamhara': {
    shamela: S(9793), archive: A('olomnasb_ymail_20160904_1302'),
    edition: 'تحقيق عبد السلام محمد هارون، دار المعارف، ١٩٦٢م (بطاقة الشاملة)',
    hosted: {
      file: 'assets/books/jamhara-ibn-hazm.pdf', format: 'PDF', size: '١٢٫٥ ميجابايت، ٥٥٣ صفحة',
      provenance: 'نسخة ممسوحة من طبعة ليفي بروفنسال، دار المعارف بمصر ١٩٤٨م، من عنصر أرشيف الإنترنت olomnasb_ymail_20160904_1302؛ ومكتبة جامعة نيويورك الرقمية (Arabic Collections Online) تنشر الطبعة نفسها على أنها في الملك العام، والمؤلف توفي ٤٥٦هـ والمحقق ١٩٥٦م.',
    },
  },
  'ibn-athir-kamil': { shamela: S(21712), edition: 'تحقيق عمر عبد السلام تدمري، دار الكتاب العربي ببيروت، ط١ ١٤١٧هـ/١٩٩٧م، ١٠ أجزاء (بطاقة الشاملة، تحقق ٢٠٢٦-١٢-٢٣)' },
  'baladhuri-futuh': { shamela: S(12221), edition: 'دار ومكتبة الهلال ببيروت، ١٩٨٨م (بطاقة الشاملة، تحقق ٢٠٢٦-١٢-٢٣)' },
};
export const bookLinksOf = id => BOOK_LINKS[id] || {};
