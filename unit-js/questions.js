'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-ar-science-materials-climate-01 - question configs (יעד 22)
   ONE array for the whole unit; each component builds only its own range (window.PART_CONFIG).
   Copy, keys and feedback come from docs/forensics/slides-*.md (read from the deck XML + render,
   never inferred). Popup line breaks = docs/forensics/popup-lines-all.md (PowerPoint render).
   Deck contradictions are built to the self-consistent reading and listed in
   docs/OPEN-QUESTIONS-comp0N.md.
   ═══════════════════════════════════════════════════════════════════ */

/* the house final title on every non-choice question (producer 04.11, גורף) */
const FB_FINAL_NONCHOICE = 'الإجابة غير صحيحة. الإجابة الصحيحة معروضة.';

/* the drawn 2-column sales table of deck 14 / 15, in the approved .car-table skin (subject-tinted
   header); RTL - `מוצר` is the first (rightmost) column, as drawn */
const MC_SALES_TABLE = (head) => `<table class="car-table mc-sales-table">
  <thead><tr><th>منتج</th><th>${head}</th></tr></thead>
  <tbody><tr><td>الهواتف الذكية</td><td>حوالي 1.24 مليار</td></tr><tr><td>أغطية الهاتف</td><td>حوالي 1 مليار</td></tr></tbody>
</table>`;

/* ═══ component 01 · ללמוד משהו חדש · deck slides 2-15 ═══════════════ */

/* deck 12: the five flow-chart stages right -> left, a chevron between them, a drop slot under each */
const MC_FLOW_STAGES = ['المواد الخام', 'الإنتاج', 'النقل', 'الاستخدام', 'نهاية عمر المنتج'];
const MC_FLOW_LAYOUT = `<div class="mc-flow">${MC_FLOW_STAGES.map((s, i) =>
  `${i ? '<img loading="lazy" class="mc-flow-chev" src="../unit-assets/img/flow-chevron.png" alt="" aria-hidden="true" data-no-zoom>' : ''}` +
  `<div class="mc-flow-col"><div class="mc-flow-stage">${s}</div><span class="mc-flow-link" aria-hidden="true"></span>{{${i}}}</div>`).join('')}</div>`;
const S12_FB = `<p>يساعد المخطط على رؤية أن لكل منتج مسار حياة، وفي كل مرحلة قد يكون أيضًا ثمن بيئي.</p>`;
const S14_FB = `<p>وفق الجدول يُباع في العالم عدد أكبر من الهواتف مقارنة بأغطية الهواتف.</p>`;
const S15_FB = `<p>يُباع في العالم في المتوسط نحو 3.4 مليون هاتف ذكي كل يوم.</p>`;

/* ═══ component 02 shared copy ═══ */
const MC_RETRY_BODY = `<p>لا بأس، فنحن نتعلّم من الأخطاء أيضًا.<br>هل نحاول مرة أخرى؟</p>`;
/* deck 18: the four answers of the drawn open list, in its order */
const MC_DD18_POOL = ['استغلال الموارد الطبيعية', 'يحمي الجهاز', 'يستهلك الطاقة', 'يُطيل عمر الهاتف'];
const S18_FB = `<p>الفائدة تصف ميزة للبشر، أما الثمن البيئي فيصف تأثيرًا في البيئة.</p>`;
const S19_FB = `<p>يعرض المخطط المراحل الرئيسية في مسار حياة قلم الرصاص، من المادة الخام حتى مرحلة معالجته في نهاية الاستخدام.</p>`;
const S23_FB = `<p>وفق الرسم البياني، وُجد 37 نوعًا عند تركيز نحو 10 ملغم/كغم و31 نوعًا عند تركيز 155 ملغم/كغم، أي 6 أنواع أقل.</p>`;
const S24_FB = `<p>يعرض بحث واحد ازديادًا في كمية النفايات الإلكترونية، ويُظهر بحث آخر علاقة بين الزئبق والإضرار بالكائنات الحية. معًا يشيران إلى ثمن بيئي محتمل للنفايات الإلكترونية.</p>`;
const S25_FB = `<p>الادعاء يتلاءم مع البيانات ولا يضيف استنتاجات لم تُفحص في الأبحاث.</p>`;
/* the two study pictures (deck: "מחקר 2" label at the picture's top-right; study 1 under it on 24-25) */
const MC_STUDY2 = `<div class="mc-study-fig mc-study-fig--2"><p class="mc-study-label">البحث 2</p>
  <img loading="lazy" class="mc-study-img" src="assets/img/graph-consensus.jpg?v=4" alt="البحث 2: رسم بياني لتنوع الأنواع مقابل تركيز الزئبق في الرواسب (ملغم/كغم). 37 و36 و35 نوعًا عند تركيزات منخفضة، و31 نوعًا عند تركيز نحو 155."></div>`;
const MC_STUDY1 = `<div class="mc-study-fig mc-study-fig--1">
  <img loading="lazy" class="mc-study-img" src="assets/img/study-1.png" alt="البحث 1: ازدياد النفايات الإلكترونية في العالم (جدول): 2010 - 34.2 مليون طن، 2022 - 61.9 مليون طن. في عام 2022 تولّد في العالم نحو 62 مليون طن من النفايات الإلكترونية، بارتفاع نحو 82% مقارنة بعام 2010. المصدر: The Global E-waste Monitor 2024، ITU وUNITAR."></div>`;

/* ═══ component 05 shared copy ═══ */
const S45_FB = `<p>أفضل طريقة للتحقق من المعلومات هي مقارنتها (فحصها مرة أخرى) مع مصادر خارجية وموثوقة.</p>`;
const S46_FB = `<p>طلب المصادر واستخدام أدوات تعتمد على أبحاث علمية هما طريقة آمنة للتحقق من أن البيانات مبنية على حقائق وليس على احتمالات.</p>`;
const S47_FB = `<p>البحث يدعم الاستنتاج العام بأن الزئبق يمكن أن يؤثر في الكائنات الحية في الماء، لكنه لا يؤكّد الأعداد الدقيقة التي تظهر في الرسم البياني.</p>`;
/* ds 39 + ds 44 (producer 01.12.26): the table's answer cells are DROPDOWNS with one shared list. `{{i}}` = select i. */
const MC_DDT = (head, rows) => `<div class="dd-sentence"><table class="car-table ti-table mc-ddt">
  <thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(r => `<tr>${r.map((c, i) => i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
</table></div>`;
const MC_DD39_POOL = ['0.027', '0.50', '0.029'];
const MC_DD44_POOL = ['28.6', '3.67', '367'];
/* deck 46: the one drawn open list (its order) on both blanks */
const MC_DD46_POOL = ['طلب مصادر من الذكاء الاصطناعي', 'التحقق باستخدام ذكاء اصطناعي يعتمد على مصادر علمية', 'فحص اتساق إجابات الذكاء الاصطناعي فقط'];
/* deck 46: the five-step flow right -> left, blanks 2 and 3 */
const MC_FF_CHEV = '<img loading="lazy" class="mc-pflow-chev" src="../unit-assets/img/flow-chevron.png" alt="" aria-hidden="true" data-no-zoom>';
const MC_FF46 = `<div class="mc-ff">
  <span class="mc-ff-step">تلخيص من<br>الذكاء الاصطناعي</span>${MC_FF_CHEV}
  <span class="mc-ff-blank">{{0}}</span>${MC_FF_CHEV}
  <span class="mc-ff-blank">{{1}}</span>${MC_FF_CHEV} <span class="mc-ff-step">التحقق من أن المصادر<br>تدعم الادعاءات</span>${MC_FF_CHEV} <span class="mc-ff-step">استنتاج: المعلومات موثوقة أو<br>تحتاج إلى فحص إضافي</span>
</div>`;

/* ═══ component 06 shared copy (peak question A, deck 49-55) ═══ */
/* deck 51/52: the two bottle graphs, REBUILT with live text (notes) from the deck picture's data */
const BOTTLE_GRAPHS_ALT = 'رسمان بيانيان بالأعمدة لأربع حاويات شرب: قنينة بلاستيكية للاستعمال مرة واحدة، قنينة بلاستيكية متعددة الاستعمال، قنينة ألومينيوم متعددة الاستعمال وقنينة فولاذ مقاوم للصدأ متعددة الاستعمال. الرسم البياني 1: الثمن البيئي لإنتاج الحاوية، انبعاث ثاني أكسيد الكربون في إنتاج حاوية واحدة بالكيلوغرام: 0.5، 2.7، 12.0 و29.0. الرسم البياني 2: عدد الاستخدامات الممكنة على امتداد حياة الحاوية: 1، 100، 500 و1,000. البيانات مبنية على بحث دورة حياة المنتج (LCA) الذي نشرته الوكالة البيئية الدنماركية (2021).';
/* the deck's feedback, line breaks from popup-lines-all.md (52 and 54 share the copy, 54 broken differently) */
const S52_FB = `<p>المقارنة العادلة يجب أن تأخذ في الحسبان الثمن البيئي لإنتاج الحاوية وكذلك عدد المرات التي يمكن استخدامها فيها. لذلك من المفيد إنشاء مؤشر جديد يدمج بين هذين النوعين من البيانات.</p>`;
const S54_FB = `<p>المقارنة العادلة يجب أن تأخذ في الحسبان الثمن البيئي لإنتاج الحاوية وكذلك عدد المرات التي يمكن استخدامها فيها. لذلك من المفيد إنشاء مؤشر جديد يدمج بين هذين النوعين من البيانات.</p>`;
const S55_FB = `<p>حساب الثمن البيئي لكل استخدام يغيّر الصورة: القنينة للاستعمال مرة واحدة تبدو «رخيصة» بيئيًا في الإنتاج، لكنها أغلى لكل استخدام. لذلك من المهم الجمع بين تكلفة الإنتاج وعدد الاستخدامات.</p>`;
/* deck 54: the formula box - the label, "=", and the stacked fraction (the unit's approved fr-inline) */
/* NEW DECK 29.11.26: peak A formula (slide 53) and peak B formula (slide 59) are two different formulas now */
const MC_FORMULA54 = `<div class="mc-formula" role="math" aria-label="الثمن البيئي للاستخدام الواحد تساوي الثمن البيئي المناخي في الإنتاج مقسومة على عدد الاستخدامات الممكنة">
  <span class="mc-formula-label"><strong>الثمن البيئي<br>للاستخدام الواحد</strong></span><span class="mc-formula-eq">=</span> <span class="fraction fr-inline mc-formula-frac"><span class="frac-top">الثمن البيئي المناخي في الإنتاج</span><span class="frac-bottom">عدد الاستخدامات الممكنة</span></span>
</div>`;
const MC_FORMULA_PB = `<div class="mc-formula" role="math" aria-label="انبعاثات الإنتاج لاستخدام واحد تساوي انبعاثات إنتاج العبوة بالغرام من ثاني أكسيد الكربون مقسومةً على عدد مرات استخدامها">
  <span class="mc-formula-label"><strong>انبعاثات الإنتاج<br>للاستخدام الواحد</strong></span><span class="mc-formula-eq">=</span>
  <span class="fraction fr-inline mc-formula-frac"><span class="frac-top">الانبعاثات في إنتاج العبوة (<bdi>g CO<sub>2</sub></bdi>)</span><span class="frac-bottom">عدد استخداماتها</span></span>
</div>`;
/* deck 55: the reminder box (left of the ranking) */
/* NEW DECK 29.11.26: feedback bodies and dropdown pools of the re-written peak questions (popups not rendered yet -
   no forced line breaks, the panel wraps them; flagged) */
const S50N_FB = `<p>لاتخاذ قرار بيئي مبني على بيانات سليمة، يجب فحص بيانات عن الثمن البيئي للمنتج على امتداد حياته.</p>`;
const S58N_FB = `<p>لمقارنة العبوات، يجب أن نأخذ في الحسبان كمية الانبعاثات في الإنتاج وكذلك عدد استخدامات كل عبوة.</p>`;
const S59N_FB = `<p>كلما استُخدمت العبوة مرات أكثر، تقلّ انبعاثات الإنتاج المنسوبة لكل استخدام.</p>`;
const S60N_FB = `<p>تتطلب مقارنة الثمن البيئي للمنتجات النظر في مجموعة متنوعة من الآثار البيئية على امتداد دورة حياة المنتج.</p>`;
const MC_REMIND55 = `<div class="mc-remind">
  <p class="mc-remind-title"><strong>تذكير: الثمن البيئي المناخي للاستخدام</strong></p>
  <ul class="mc-remind-list">
    <li>بلاستيك للاستعمال مرة واحدة: 0.50</li>
    <li>بلاستيك متعدد الاستعمال: 0.027</li>
    <li>ألومينيوم متعدد الاستعمال: 0.024</li>
    <li>فولاذ مقاوم للصدأ متعدد الاستعمال: 0.029</li>
  </ul>
</div>`;

/* ═══ component 07 shared copy (peak question B, deck 57-63) ═══ */
const PACK_GRAPHS_ALT = 'رسمان بيانيان بالأعمدة لأربعة خيارات تغليف: ورق لفّ أو ورق شمع، كيس أو غلاف بلاستيكي، رقائق ألومينيوم للاستعمال مرة واحدة وعلبة طعام متعددة الاستعمال. الرسم البياني 1: الثمن البيئي لإنتاج العبوة، انبعاث ثاني أكسيد الكربون في إنتاج عبوة واحدة بالكيلوغرام: 10.0، 10.0، 5.0 و3.0. الرسم البياني 2: عدد الاستخدامات الممكنة على امتداد حياة العبوة: 1، 1، 1 و100. البيانات معروضة لغرض التدريب والمقارنة بين العبوات.';
const PER_USE_ALT = 'الرسم البياني 3: الثمن البيئي المناخي للاستخدام الواحد: انبعاث ثاني أكسيد الكربون لاستخدام واحد في العبوة، بالكيلوغرام. ورق لفّ أو ورق شمع 10.0، كيس أو غلاف بلاستيكي رقيق 5.0، رقائق ألومينيوم متعددة الاستعمال 10.0، علبة طعام متعددة الاستعمال 0.03. البيانات معروضة لغرض التدريب والمقارنة بين العبوات.';
const S60_FB = `<p>عدد الاستخدامات الممكن مهم للمقارنة، لأنه يُظهر كم من الوقت يمكن استخدام كل عبوة.<br>العبوة المخصصة لاستخدامات كثيرة يمكنها أن توزّع الثمن البيئي للإنتاج على استخدامات أكثر.</p>`;
const S62_FB = `<p>المقارنة العادلة يجب أن تأخذ في الحسبان الثمن البيئي لإنتاج العبوة وكذلك عدد المرات التي يمكن استخدامها فيها. لذلك من المفيد إنشاء مؤشر جديد يدمج بين هذين النوعين من البيانات.</p>
  <p>قسمة الثمن البيئي على عدد الاستخدامات الممكن ستتيح لنا إيجاد الثمن البيئي للاستخدام الواحد.</p>`;
const S63_FB = `<p>علبة الطعام تسبّب ثمنًا بيئيًا أعلى في الإنتاج، لكن يمكن استخدامها مرات كثيرة.<br>لذلك ثمنها البيئي للاستخدام الواحد هو الأدنى.</p>`;

/* ═══ component 03 shared copy ═══ */
const S30_FB_OK = `<p>قد تكون للمنتج نفسه فوائد <strong>لمجموعات مختلفة من الأشخاص/الشركات</strong>. في هذه الحالة، الشركات تربح من بيع المنتجات، العمال يحصلون على فرص عمل، والمستخدمون يستفيدون من حماية الهاتف.</p>`;
const S30_FB_NO = `<p>قد تكون للمنتج نفسه فوائد لمجموعات مختلفة من الناس. في هذه الحالة، الشركات تربح من بيع المنتجات، العمال يحصلون على فرص عمل، والمستخدمون يستفيدون من حماية الهاتف.</p>`;
const S31_FB = `<p>تعدين الكوبالت (استخراج المعادن) وإنتاج المكوّنات يرتبطان مباشرة بإنتاج الهاتف، ولهما ثمن بيئي أكبر.</p>`;
const S32_FB = `<p>قبل إنتاج مكوّنات الهاتف، يجب استخراج المواد الخام اللازمة لإنتاجها.</p>`;
const S33_FB = `<p>كل مرحلة في مسار حياة الهاتف تُسبّب أثرًا بيئيًا مختلفًا: استخراج المعادن في المناطق الطبيعية يُسبّب الإضرار بالموائل الطبيعية، والإنتاج في مصنع باستخدام الطاقة يُسبّب انبعاث غازات الاحتباس الحراري، ورمي الهاتف في النفايات العادية قد يُسبّب تلوث التربة والمياه.</p>`;
const S35_FB = `<p>كمية النفايات تزداد مع مرور السنين.</p>`;
const S36_FB = `<p>يتبيّن من الرسم البياني أن كمية النفايات الإلكترونية ازدادت على مرّ السنين، ولذلك تتزايد الحاجة إلى إعادة التدوير وإلى معالجة مناسبة للنفايات لتقليل الإضرار بالبيئة.</p>`;
const S37_FB = `<p>كما رأيتم، يمكن للمنتجات والمواد أن تمنح فائدة كبيرة للإنسان، لكنها كثيرًا ما تنطوي على ثمن بيئي.</p>`;
/* deck 32: the partial flow chart - five full-round pills right -> left, the first one the gap "?" */
const MC_PFLOW = `<div class="mc-pflow">${['?', 'إنتاج المكوّنات', 'استخدام الهاتف', 'النفايات الإلكترونية', 'إعادة التدوير'].map((t, i) =>
  `${i ? '<img loading="lazy" class="mc-pflow-chev" src="../unit-assets/img/flow-chevron.png" alt="" aria-hidden="true" data-no-zoom>' : ''}` +
  `<span class="mc-pflow-pill${i ? '' : ' is-gap'}">${i ? t : '<strong>?</strong>'}</span>`).join('')}</div>`;
/* deck 33: the three photo cards (photo + caption) */
const MC_CARD = (img, alt, cap) => `<img loading="lazy" class="mc-card-img" src="assets/img/${img}" alt="${alt}" draggable="false" data-no-zoom><span class="mc-card-cap">${cap}</span>`;
const MC_DD37_POOL = ['الماء والطاقة', 'لتنظيم المعلومات', 'قطع الأشجار'];
const MC_WASTE_ALT = 'رسم بياني بالأعمدة: كمية النفايات الإلكترونية في العالم (بملايين الأطنان) في السنوات 2010 و2016 و2022. الأعمدة ترتفع من سنة إلى أخرى.';

const QUESTIONS = [
  /* ═══ screen 5 · deck slide 12 · complete Kanji's flow chart (OrderedDragAndDropQuestion) ═══
     Notes: "2 אפשרויות מענה" -> 2 attempts; hint after the first wrong answer.
     KEY: the deck's notes + drawn cards pair every stage with a cost the carousel (deck 7-11)
     gives to a DIFFERENT stage - not one matches. Built to the CAROUSEL (what the learner was just
     taught), whose five costs map 1:1 onto the five cards (OPEN-QUESTIONS-comp01 #1). Bank = the
     notes' listing order. Final wrong = the house non-choice title. */
  {
    screen: 5,
    type: 'dnd',
    secClass: 'mc-s5',
    stem: `<h1 class="mc-q-title">أكملوا مخطط كانجي</h1>
      <p class="mc-q-lead">حاول كانجي أن يرتّب المسار الذي يمر به الهاتف، من المواد التي يُصنع منها حتى نهاية استخدامه.<br>أمامكم مخطط انسيابي لمسار حياة المنتج، جرّوا إلى كل مرحلة الثمن البيئي المناسب.</p>`,
    tokens: ['استخدام الكهرباء', 'انبعاث غازات الاحتباس الحراري', 'استخدام الموارد الطبيعية<br>وإضرار محتمل<br>بالموائل الطبيعية', 'النفايات والتلوث', 'استخدام المياه والطاقة'],
    layout: MC_FLOW_LAYOUT,
    zones: [{ correct: 2 }, { correct: 4 }, { correct: 1 }, { correct: 0 }, { correct: 3 }],
    wrapClass: 'mc-flow-dnd',
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { body: `<p>فكّروا في العملية الرئيسية في كل مرحلة: أيّ ثمن بيئي ينشأ عنها؟</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة. هل نحاول مرة أخرى؟',
      correct: { title: 'صحيح جدًا!', body: S12_FB },
      wrong:   { title: FB_FINAL_NONCHOICE, body: S12_FB },
    },
  },

  /* ═══ screen 7 · deck slide 14 · warm-up 1 (SingleChoiceQuestion + table) ═══
     Notes: 2 attempts, hint after the first wrong, no stepper. KEY: the drawn key, the table and
     both feedback bodies = option 4 "נמכרים יותר טלפונים מכיסויים"; the notes say "א" (= option 1,
     which the table contradicts) - built to option 4 (OPEN-QUESTIONS-comp01 #2). Options in the
     RENDERED order. The companion + bubble appear with the feedback (notes; unit.js MC_Q_CHAR). */
  {
    screen: 7,
    type: 'single',
    secClass: 'mc-s7',
    stem: `<p class="mc-q-blue"><strong>تأمّلوا البيانات من عام 2024</strong></p>
      ${MC_SALES_TABLE('الكمية المباعة في عام 2024')}
      <p class="mc-q-ask">أيّ استنتاج تدعمه البيانات في الجدول؟</p>`,
    content: `<img loading="lazy" class="mc-q-photo" src="assets/img/phone-store.jpg" alt="متجر هواتف: طاولات عرض عليها هواتف على حوامل" data-no-zoom>`,
    options: [
      { id: 'a', html: 'يُباع عدد أكبر من الأغطية مقارنةً بالهواتف' },
      { id: 'b', html: 'معظم الناس لديهم هواتف' },
      { id: 'c', html: 'لدى معظم الناس أغطية للهاتف' },
      { id: 'd', html: 'يُباع عدد أكبر من الهواتف مقارنة بالأغطية' },
    ],
    correct: 'd',
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { body: `<p>قارنوا بين العددين الموجودين في الجدول.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة.',
      retryBody: `<p>لا بأس، فنحن نتعلّم من الأخطاء أيضًا.<br>هل نحاول مرة أخرى؟</p>`,
      correct: { title: 'ممتاز!', body: S14_FB },
      wrong:   { title: 'الإجابة غير صحيحة.', body: S14_FB },
    },
  },

  /* ═══ screen 8 · deck slide 15 · warm-up 2 (SingleChoiceQuestion, table LEFT) ═══
     Key = "כ-3 מיליון" (drawn key = feedback 3.4 million = the hint's sum). Notes state only
     "feedback after a first wrong attempt": hint after the first wrong + 2 attempts, as deck 14.
     The feedback's break is ours (the popup render is bidi-scrambled - OPEN-QUESTIONS #9). */
  {
    screen: 8,
    type: 'single',
    secClass: 'mc-s8',
    stem: `<p class="mc-q-blue"><strong>احسبوا بالتقريب</strong></p>
      <p>كم هاتفًا يُباع في العالم في المتوسط كل يوم؟</p>`,
    content: MC_SALES_TABLE('الكمية المباعة في عام 2024'),
    options: [
      { id: 'a', html: 'حوالي 3 ملايين' },
      { id: 'b', html: 'حوالي 30 ألفًا' },
      { id: 'c', html: 'حوالي 30 مليونًا' },
      { id: 'd', html: 'حوالي 300 مليون' },
    ],
    correct: 'a',
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { body: `<p>حساب المتوسط:<br><span dir="ltr">1.24</span> مليار ≈ <span dir="ltr">1,240</span> مليون.<br>اقسموا على 365 وافحصوا أيّ عدد تحصلون عليه.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة.',
      retryBody: `<p>لا بأس، فنحن نتعلّم من الأخطاء أيضًا.<br>هل نحاول مرة أخرى؟</p>`,
      correct: { title: 'ممتاز!', body: S15_FB },
      wrong:   { title: 'الإجابة غير صحيحة.', body: S15_FB },
    },
  },

  /* ═══ component 02 · זמן תרגול · deck slides 17-27 ═════════════════
     Five practice questions on ONE stepper (group c02, 5 stations - the notes' "שאלה N מתוך 5"; the deck
     draws 6 stations, OPEN-QUESTIONS-comp02 #2). Station 3 = deck 21-23: S13 shows it, S14 asks it. */

  /* ═══ screen 10 · deck slide 18 · question 1 (Dropdown Question - Single Paragraph) ═══
     Notes: 2 attempts, hint after the first wrong. Key = notes = the drawn chips. Every select lists the
     four answers of the one drawn open list, in its order. The two blanks of a row are joined by "ו-",
     so they are order-free (`anyOrder`). Final wrong = the house non-choice title + toggle. */
  {
    screen: 10,
    step: { group: 'c02', index: 1, total: 5 },
    type: 'dropdown',
    secClass: 'mc-s10',
    stem: `<p>أمامكم نسخة مختصرة لعملية إنتاج البلاستيك الذي يُصنع منه غطاء الهاتف:</p>
      <p class="mc-chain"><strong>النفط الخام ← تكرير النفط ← إنتاج البلاستيك ← تصنيع الغطاء ← استخدام الغطاء</strong></p>
      <p><strong>ماذا يحدث في العملية؟</strong><br>شركة النفط تبيع لمصافي التكرير، ومنتجو البلاستيك يبيعون مواد خام للمصانع، والمستخدمون يشترون أغطية للهواتف لحماية أجهزتهم.</p>
      <p class="mc-q-blue mc-dd-ask"><strong>أكملوا الجملة:</strong></p>`,
    layout: `<div class="mc-dd-rows">
      <div class="mc-dd-row"><span class="mc-dd-label">فائدة غطاء الهاتف للإنسان:</span>{{0}}<span class="mc-dd-and">و</span>{{1}}</div>
      <div class="mc-dd-row"><span class="mc-dd-label">الثمن البيئي لغطاء الهاتف:</span>{{2}}<span class="mc-dd-and">و</span>{{3}}</div>
    </div>`,
    blanks: [
      { pool: MC_DD18_POOL, placeholder: 'اختاروا إجابة', correct: 'يحمي الجهاز' },
      { pool: MC_DD18_POOL, placeholder: 'اختاروا إجابة', correct: 'يُطيل عمر الهاتف' },
      { pool: MC_DD18_POOL, placeholder: 'اختاروا إجابة', correct: 'يستهلك الطاقة' },
      { pool: MC_DD18_POOL, placeholder: 'اختاروا إجابة', correct: 'استغلال الموارد الطبيعية' },
    ],
    anyOrder: [[0, 1], [2, 3]],
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { title: '<strong>ميزة أم تأثير؟</strong>', body: `<p>ابحثوا عمّا يصف فائدةً للبشر، وعمّا يصف تأثيرًا في البيئة.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة. هل نحاول مرة أخرى؟',
      correct: { title: 'ممتاز!', body: S18_FB },
      wrong:   { title: FB_FINAL_NONCHOICE, body: S18_FB },
    },
  },

  /* ═══ screen 11 · deck slide 19 · question 2 (OrderedDragAndDropQuestion) ═══
     Five numbered slots (right), a bank of six cards (left): five stages + one distractor (the deck's
     "transport to the shop" card is out: component 01 teaches transport as a stage - MOE Monday 13741397138,
     22.12.26; older saved boards are converted, RESUME_LAYOUT in 02/script.js). Key = notes order. Attempts / hint not stated - 2 + after the first wrong, as the other questions
     (OPEN-QUESTIONS #7). The deck draws only the answered state; the bank is mixed so the order is not
     handed over. Skin = Figma 1717:40975 (white cards, bank column beside the slots). */
  {
    screen: 11,
    step: { group: 'c02', index: 2, total: 5 },
    type: 'dnd',
    secClass: 'mc-s11',
    wrapClass: 'mc-order',
    stem: `<p>هيا نحاول بناء مخطط انسيابي لمسار حياة قلم الرصاص.<br>أمامكم ست بطاقات. <strong>اختاروا البطاقات التي تصف مراحل في دورة حياة قلم الرصاص، ورتّبوها في مخطط انسيابي من المرحلة الأولى حتى الأخيرة.</strong></p>
      <p>انتبهوا، لا حاجة لاستخدام جميع البطاقات.</p>`,
    tokens: ['استخدام قلم الرصاص', 'بري قلم الرصاص', 'قطع الأشجار', 'إعادة التدوير', 'نفايات', 'إنتاج أقلام الرصاص'],
    layout: `<div class="mc-order-slots">${[0, 1, 2, 3, 4].map(i =>
      `<div class="mc-order-row${i < 4 ? ' mc-order-row--arrow' : ''}"><span class="mc-order-num">${i + 1}</span>{{${i}}}</div>`).join('')}</div>`,
    zones: [{ correct: 2 }, { correct: 5 }, { correct: 0 }, { correct: 4 }, { correct: 3 }],
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { title: '<strong>مرحلة رئيسية أم إجراء؟</strong>', body: `<p>فكّروا أيّ البطاقات تصف مراحل رئيسية في مسار حياة قلم الرصاص. تذكّروا أن قلم الرصاص مصنوع من الخشب.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة. هل نحاول مرة أخرى؟',
      correct: { title: 'ممتاز!', body: S19_FB },
      wrong:   { title: FB_FINAL_NONCHOICE, body: S19_FB },
    },
  },

  /* ═══ screen 14 · deck slide 23 · question 3 (SingleChoiceQuestion + graph 2) ═══
     Key = 3rd rendered = "6" (notes ג', feedback). Attempts / hint not stated - as the others. The
     feedback = the deck's, its "מ"ל לק"ג" typo corrected to מ"ג (metadata export 01.12.26);
     its breaks are ours (the popup render is bidi-scrambled). */
  {
    screen: 14,
    step: { group: 'c02', index: 3, total: 5 },
    type: 'single',
    secClass: 'mc-s14 mc-study',
    stem: `<p>تأمّلوا الرسم البياني الذي عرضه الذكاء الاصطناعي (والذي تم التحقق منه علميًا) لـ«البحث 2».<br><strong>بكم يقلّ عدد أنواع الكائنات الحية في الماء عندما يرتفع تركيز الزئبق من 10 إلى 155 ملغم/كغم؟</strong></p>`,
    content: MC_STUDY2,
    options: [
      { id: 'a', html: '31' },
      { id: 'b', html: '4' },
      { id: 'c', html: '6' },
      { id: 'd', html: '37' },
    ],
    correct: 'c',
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { title: '<strong>مقارنة القيم في الرسم البياني</strong>', body: `<p>حدّدوا في الرسم البياني عدد الأنواع في تركيزَي الزئبق وقارنوا بينهما.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة.',
      retryBody: MC_RETRY_BODY,
      correct: { title: 'ممتاز!', body: S23_FB },
      wrong:   { title: 'الإجابة غير صحيحة.', body: S23_FB },
    },
  },

  /* ═══ screen 15 · deck slide 24 · question 4 (SingleChoiceQuestion, graph 2 over study 1) ═══
     Notes: 2 attempts, hint after the first wrong, key ג' = 3rd rendered. The deck's hint has no title. */
  {
    screen: 15,
    step: { group: 'c02', index: 4, total: 5 },
    type: 'single',
    secClass: 'mc-s15 mc-study mc-study--two',
    stem: `<p>اقرأوا أيضًا «البحث 1» (في الأسفل) وقارنوه بـ«البحث 2» (في الأعلى).<br><strong>أيّ استنتاج يدعمه البحثان على أفضل وجه؟</strong></p>`,
    content: MC_STUDY2 + MC_STUDY1,
    options: [
      { id: 'a', html: 'كلما بِيعَ عدد أكبر من الهواتف، قلّ عدد الأسماك في العالم' },
      { id: 'b', html: 'النفايات الإلكترونية هي المصدر الوحيد لتلوث الزئبق' },
      { id: 'c', html: 'النفايات الإلكترونية التي لا تُعالَج بشكل صحيح قد تسهم في الإضرار<br>بالكائنات الحية' },
      { id: 'd', html: 'كل النفايات الإلكترونية تسبب بالضرورة تلوث المياه' },
    ],
    correct: 'c',
    maxAttempts: 2,
    hintPolicy: 'always',   /* QA 26.11: the hint is open from the FIRST attempt and recalls that e-waste holds mercury */
    hint: { body: `<p>تذكّروا: النفايات الإلكترونية تحتوي على الزئبق.<br>ابحثوا عن استنتاج يدمج معلومات من البحثين، لكنه لا يتجاوز ما تُظهره البيانات فعلًا.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة.',
      retryBody: MC_RETRY_BODY,
      correct: { title: 'ممتاز!', body: S24_FB },
      wrong:   { title: 'الإجابة غير صحيحة.', body: S24_FB },
    },
  },

  /* ═══ screen 16 · deck slide 25 · question 5 (SingleChoiceQuestion, graph 2 over study 1) ═══
     Notes: 2 attempts, hint after the first wrong, key א = 1st rendered. "ומדוייקת" -> ומדויקת (house
     spelling, one yod). */
  {
    screen: 16,
    step: { group: 'c02', index: 5, total: 5 },
    type: 'single',
    secClass: 'mc-s16 mc-study mc-study--two',
    stem: `<p>بناءً على البحثين، أيّ الادعاءات التالية هو الأكثر حذرًا <strong>والأكثر دقة</strong> من الناحية العلمية؟</p>`,
    content: MC_STUDY2 + MC_STUDY1,
    options: [
      { id: 'a', html: 'النفايات الإلكترونية هي أحد العوامل التي تسهم في الثمن البيئي للهواتف' },
      { id: 'b', html: 'النفايات الإلكترونية هي السبب الرئيسي للإضرار بالكائنات الحية' },
      { id: 'c', html: 'استخدام الهواتف يضر بالكائنات الحية' },
      { id: 'd', html: 'كل هاتف محمول يسبب التلوث البيئي' },
    ],
    correct: 'a',
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { title: '<strong>ما الذي تُظهره البيانات فعلًا؟</strong>', body: `<p>ابحثوا عن الادعاء الذي يستند إلى البيانات، لكنه لا يعمّم أبعد مما فُحص.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة.',
      retryBody: MC_RETRY_BODY,
      correct: { title: 'ممتاز!', body: S25_FB },
      wrong:   { title: 'الإجابة غير صحيحة.', body: S25_FB },
    },
  },

  /* ═══ component 03 · זמן תרגול #2 · deck slides 29-37 ═════════════════
     Two steppers, as the notes count them: "תרגול בסיסי" = c03a, 4 questions (S19-S22); "סטנדרטי ב" = c03b,
     2 questions (S24 + S25 = question 1 sections א / ב sharing station 1, S26 = question 2). The deck draws
     the 6-station picture everywhere (OPEN-QUESTIONS-comp03 #1). */

  /* ═══ screen 19 · deck slide 30 · basic 1/4 (MultipleChoiceQuestion) ═══
     Key א, ג, ד (notes = drawn = feedback). Hint immediately (notes). Attempts not stated - 2. The two
     feedback bodies differ in the deck (correct: bold "אנשים/חברות", wrong: "אנשים") - both verbatim. */
  {
    screen: 19,
    step: { group: 'c03a', index: 1, total: 4 },
    type: 'multi',
    secClass: 'mc-s19',
    stem: `<p class="mc-q-blue"><strong>أمامكم وصف قصير:</strong></p>
      <p><strong>اختاروا جميع الخيارات التي تصف فائدة للإنسان.</strong></p>`,
    /* Elad 30.11 (ds 19): the description is a flow chart on the LEFT, top to bottom */
    content: `<ol class="mc-vflow" aria-label="وصف قصير: ثلاث مراحل، من الأعلى إلى الأسفل" data-persist>
      <li>شركة النفط تبيع النفط لمصافي التكرير</li>
      <li>مُنتجو البلاستيك يبيعون المواد الخام للمصانع</li>
      <li>يشتري المستخدمون أغطية للهاتف<br>لحماية الجهاز المحمول</li>
    </ol>`,
    options: [
      { id: 'a', html: 'شركة نفط تربح من بيع النفط' },
      { id: 'b', html: 'يمكن أن يتحول البلاستيك إلى نفايات في نهاية الاستخدام' },
      { id: 'c', html: 'العمال في المصنع يحصلون على عمل بفضل إنتاج المنتجات' },
      { id: 'd', html: 'غطاء الهاتف يحمي الجهاز من الصدمات' },
      { id: 'e', html: 'استخراج النفط يتطلب استخدام الموارد الطبيعية' },
      { id: 'f', html: 'إنتاج البلاستيك يستهلك كمية كبيرة من الطاقة' },
    ],
    correctSet: ['a', 'c', 'd'],
    maxAttempts: 2,
    hintPolicy: 'always',
    hint: { title: '<strong>ما الذي يفيد البشر؟</strong>', body: `<p>ابحثوا عن خيارات تصف ميزةً أو فائدةً للبشر، لا عن ثمن بيئي.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة.',
      retryBody: MC_RETRY_BODY,
      correct: { title: 'ممتاز!', body: S30_FB_OK },
      wrong:   { title: 'الإجابة غير صحيحة.', body: S30_FB_NO },
    },
  },

  /* ═══ screen 20 · deck slide 31 · basic 2/4 (sort into two columns) ═══
     Notes: 2 attempts, hint immediately; "no exact template" - built as the house text drag into two
     columns. Key = the drawn columns (the notes list 3 events; the deck's 4th `בחירת צלצול לטלפון` sits
     under מעט). The order inside a column is not graded. Headers = live text. */
  {
    screen: 20,
    step: { group: 'c03a', index: 2, total: 4 },
    type: 'dnd',
    secClass: 'mc-s20',
    wrapClass: 'mc-cat-dnd',
    bankFirst: true,
    stem: `<p>أمامكم أحداث في مسار حياة الهاتف.<br><strong>جرّوا كل حدث إلى المكان المناسب.</strong></p>`,
    tokens: ['مكالمة هاتفية مع صديق', 'استخراج الكوبالت من أعماق الأرض', 'اختيار نغمة رنين للهاتف', 'إنتاج مكونات الهاتف في المصنع'],
    layout: `<div class="mc-cat">
      <div class="mc-cat-head"><span class="mc-cat-pill"><span>مرتبط <strong>جدًا</strong> بالثمن البيئي</span></span><span class="mc-cat-scale" aria-hidden="true"></span><span class="mc-cat-pill"><span>مرتبط <strong>قليلًا</strong> بالثمن البيئي</span></span></div>
      <div class="mc-cat-cols"><div class="mc-cat-col">{{0}}{{1}}</div><div class="mc-cat-col">{{2}}{{3}}</div></div>
    </div>`,
    zones: [{ accept: [1, 3] }, { accept: [1, 3] }, { accept: [0, 2] }, { accept: [0, 2] }],
    maxAttempts: 2,
    hintPolicy: 'always',
    hint: { body: `<p>كم من الموارد والطاقة يتطلّب كل حدث وكم من النفايات ينتجها.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة. هل نحاول مرة أخرى؟',
      correct: { title: 'ممتاز!', body: S31_FB },
      wrong:   { title: FB_FINAL_NONCHOICE, body: S31_FB },
    },
  },

  /* ═══ screen 21 · deck slide 32 · basic 3/4 (SingleChoiceQuestionImage - the partial flow chart) ═══
     KEY = ב `כריית חומרי גלם` (drawn + feedback; a resolved comment asked that א not be right - the notes
     still say א, OPEN-QUESTIONS #6). Hint immediately. Attempts not stated - 2. */
  {
    screen: 21,
    step: { group: 'c03a', index: 3, total: 4 },
    type: 'single',
    secClass: 'mc-s21',
    stem: `<p class="mc-q-blue"><strong>أمامكم مخطط انسيابي جزئي لمسار حياة الهاتف</strong></p>
      ${MC_PFLOW}
      <p>أيّ مرحلة هي الأنسب للمكان الناقص؟</p>`,
    options: [
      { id: 'a', html: 'طلب هاتف عبر موقع إنترنت' },
      { id: 'b', html: 'استخراج المواد الخام' },
      { id: 'c', html: 'تجميع المكونات' },
      { id: 'd', html: 'استبدال بطارية الهاتف' },
    ],
    correct: 'b',
    maxAttempts: 2,
    hintPolicy: 'always',
    hint: { body: `<p>ما مصدر المواد التي تُصنع منها مكونات الهاتف؟</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة.',
      retryBody: MC_RETRY_BODY,
      correct: { title: 'ممتاز!', body: S32_FB },
      wrong:   { title: 'الإجابة غير صحيحة.', body: S32_FB },
    },
  },

  /* ═══ screen 22 · deck slide 33 · basic 4/4 (ImageOnlyDragAndDropQuestion) ═══
     Three photo cards (bank, mixed) into three labelled places R -> L: פגיעה בבתי גידול / פליטת גזי חממה /
     זיהום קרקע ומים. Key = the drawn placement. 2 attempts, hint immediately. Factory + landfill = the
     upscaled HQ photos; the mine = the deck's own photo (notes name `קרוסלה 1`, a different photo). */
  {
    screen: 22,
    step: { group: 'c03a', index: 4, total: 4 },
    type: 'dnd',
    secClass: 'mc-s22',
    wrapClass: 'mc-img-dnd',
    bankFirst: true,
    stem: `<p>طابِقوا كل مرحلة في مسار حياة الهاتف مع الأثر البيئي الذي تُسبّبه.</p>`,
    tokens: [
      MC_CARD('card-landfill.jpg', 'شاحنة تفرّغ نفايات فيها هواتف قديمة في موقع طمر', 'رمي الهاتف<br>في النفايات العادية'),
      MC_CARD('card-mining.jpg', 'منجم مكشوف: حفّارة وعمال في حفرة تعدين بتربة حمراء', 'استخراج المعادن<br>في المناطق الطبيعية'),
      MC_CARD('card-factory.jpg', 'مصنع بمداخن تنفث الدخان', 'إنتاج في مصنع<br>باستخدام الطاقة'),
    ],
    layout: `<div class="mc-iz">${['الإضرار بالموائل الطبيعية', 'انبعاث غازات الاحتباس الحراري', 'تلوث التربة والمياه'].map((l, i) =>
      `<div class="mc-iz-col">{{${i}}}<span class="mc-iz-label">${l}</span></div>`).join('')}</div>`,
    zones: [{ correct: 1 }, { correct: 2 }, { correct: 0 }],
    maxAttempts: 2,
    hintPolicy: 'always',
    hint: { body: `<p>فكّروا فيما يحدث للطبيعة أثناء التعدين (استخراج المعادن)، وفيما هو مطلوب في عملية الإنتاج، وفيما قد يحدث عندما لا تُعالَج النفايات الإلكترونية بشكل صحيح.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة. هل نحاول مرة أخرى؟',
      correct: { title: 'صحيح جدًا!', body: S33_FB },
      wrong:   { title: FB_FINAL_NONCHOICE, body: S33_FB },
    },
  },

  /* ═══ screen 24 · deck slide 35 · standard B 1/2, section א (drag the values under the bars) ═══
     Named SingleChoiceQuestionImage, drawn and worded as a drag - built as a drag. The graph is LIVE
     (notes: "לשלב טקסט חי בלבד בגרף ... לעצב גרף"): a vector chart, values 34 / 42 / 62, zoomable. 2 attempts,
     hint after the first wrong. The scroll mock drawn on 35 is not needed - the screen fits. */
  {
    screen: 24,
    step: { group: 'c03b', index: 1, total: 2 },
    type: 'dnd',
    secClass: 'mc-s24',
    wrapClass: 'mc-wg-dnd',
    bankFirst: true,
    stem: `<p class="mc-q-blue"><strong>البند أ</strong></p>
      <p>أمامكم رسم بياني يصف كمية النفايات الإلكترونية في العالم في سنوات مختلفة.<br><strong>جرّوا البطاقات إلى المكان المناسب أسفل كل عمود.</strong></p>`,
    tokens: ['62 مليون<br>طن', '34 مليون<br>طن', '42 مليون<br>طن'],
    layout: `<div class="mc-wg"><img loading="lazy" class="mc-wg-img" src="assets/img/waste-graph.svg?v=2026120120" alt="${MC_WASTE_ALT}" data-zoom>
      <div class="mc-wg-slots mc-wg-under">${[0, 1, 2].map(i => `<div class="mc-wg-slot">{{${i}}}</div>`).join('')}</div></div>`,
    zones: [{ correct: 1 }, { correct: 2 }, { correct: 0 }],
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { body: `<p>العمود المنخفض يناسب الكمية الأصغر، والعمود المرتفع يناسب الكمية الأكبر.<br>افحصوا الأعداد التي على المحور.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة. هل نحاول مرة أخرى؟',
      correct: { title: 'صحيح جدًا!', body: S35_FB },
      wrong:   { title: FB_FINAL_NONCHOICE, body: S35_FB },
    },
  },

  /* ═══ screen 25 · deck slide 36 · standard B 1/2, section ב (SingleChoiceQuestionImage) ═══
     Key ג = 3rd rendered (drawn + feedback; the notes also say א - OPEN-QUESTIONS #9). Same live graph,
     values under the bars. 2 attempts, hint after the first wrong. Wrong title verbatim "הפעם לא צדקת." */
  {
    screen: 25,
    step: { group: 'c03b', index: 1, total: 2 },
    type: 'single',
    secClass: 'mc-s25',
    stem: `<p class="mc-q-blue"><strong>البند ب</strong></p>
      <p>أيّ ادعاء يدعمه الرسم البياني بأفضل صورة؟</p>`,
    content: `<img loading="lazy" class="mc-wg-img" src="assets/img/waste-graph-values.svg?v=2026120120" alt="${MC_WASTE_ALT} 2010 - 34 مليون طن، 2016 - 42 مليون طن، 2022 - 62 مليون طن.">`,
    options: [
      { id: 'a', html: 'ازدياد النفايات يشير إلى استخدام أكثر كفاءة للمواد' },
      { id: 'b', html: 'ارتفاع كمية النفايات يدل على أن الأثر البيئي صغير' },
      { id: 'c', html: 'ازدياد النفايات يشير إلى حاجة متزايدة إلى معالجتها' },
    ],
    correct: 'c',
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { body: `<p>افحصوا أيّ عمود أعلى في الرسم البياني وما الفرق بين الأعمدة.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة.',
      retryBody: MC_RETRY_BODY,
      correct: { title: 'ممتاز!', body: S36_FB },
      wrong:   { title: 'لم تكن إجابتكم صحيحة هذه المرة.', body: S36_FB },
    },
  },

  /* ═══ screen 26 · deck slide 37 · standard B 2/2 (DropdownQuestion) ═══
     Key = notes = drawn: לארגן מידע / כריתת עצים / מים ואנרגיה. One shared list (the drawn open list, its
     order) on every blank. 2 attempts, hint after the first wrong. */
  {
    screen: 26,
    step: { group: 'c03b', index: 2, total: 2 },
    type: 'dropdown',
    secClass: 'mc-s26',
    stem: `<p>دار نقاش في جلسة المجلس حول استخدام الدفاتر الورقية: ادّعى ناشطو البيئة أن للدفاتر ثمنًا بيئيًا، وادّعى التربويون والاقتصاديون أن لها فائدة للإنسان.</p>
      <p class="mc-q-blue mc-dd-ask"><strong>أكملوا كلام المتحدثين بمساعدة القوائم المنسدلة.</strong></p>`,
    layout: `<div class="dd-sentence mc-dd-line">الورق يساعدنا {{0}} لكن إنتاجه قد يؤدي إلى {{1}} وإلى استهلاك كبير من {{2}}.</div>`,
    blanks: [
      { pool: MC_DD37_POOL, placeholder: 'اختاروا إجابة', correct: 'لتنظيم المعلومات' },
      { pool: MC_DD37_POOL, placeholder: 'اختاروا إجابة', correct: 'قطع الأشجار' },
      { pool: MC_DD37_POOL, placeholder: 'اختاروا إجابة', correct: 'الماء والطاقة' },
    ],
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { title: '<strong>فائدة أم ثمن بيئي؟</strong>', body: `<p>فكّروا فيما يصف فائدة للبشر، وفيما يصف ثمنًا بيئيًا أو استخدامًا للموارد الطبيعية.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة. هل نحاول مرة أخرى؟',
      correct: { title: 'ممتاز!', body: S37_FB },
      wrong:   { title: FB_FINAL_NONCHOICE, body: S37_FB },
    },
  },

  /* ═══ component 05 · בואו נאתגר את עצמנו · deck slides 44-47 ═════════════════
     Three advanced questions on ONE stepper (group c05, 3 stations - the notes' "שאלה N מתוך 3"; the deck
     draws the 6-station picture, OPEN-QUESTIONS-comp05 #2). 2 attempts, hint after the first wrong on all. */

  /* ═══ screen 31 · deck slide 45 · question 1/3 (MultipleChoiceQuestion) ═══
     Key א + ב (notes = drawn). The photo `ילדים במחשב` on the left, NO zoom (notes). The hint has no title. */
  {
    screen: 31,
    step: { group: 'c05', index: 1, total: 3 },
    type: 'multi',
    secClass: 'mc-s31 mc-study',
    stem: `<p>من المهم جدًا في المواضيع العلمية بناء الآراء والقرارات على معلومات موثوقة. اليوم يمكن الاستعانة<br>بأنظمة الذكاء الاصطناعي، لكن من المهم التحقق من مدى موثوقية المعلومات التي تقدمها.</p>
      <p class="mc-dy-gap"><strong>اختاروا الإجراءين اللذين يساعدان في التحقق من موثوقية المعلومات.</strong></p>`,
    content: `<img loading="lazy" class="mc-c05-img mc-c05-img--kids" src="assets/img/kids-laptop.jpg" alt="يجلس طالبان أمام حاسوب محمول في المختبر" data-no-zoom>`,
    options: [
      { id: 'a', html: 'طلب مصادر المعلومات التي استند إليها الذكاء الاصطناعي' },
      { id: 'b', html: 'التحقق من النتيجة باستخدام ذكاء اصطناعي (مثل مولّد يُدعى «Consensus»)<br>يعتمد على مصادر علمية فقط' },
      { id: 'c', html: 'طلب إجابة أكثر تفصيلًا من ذكاء اصطناعي آخر' },
      { id: 'd', html: 'فحص ما إذا كانت الإجابة تبدو منطقية' },
    ],
    correctSet: ['a', 'b'],
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { body: `<p>ابحثوا عن إجراءات تفحص المعلومات مقابل مصادر أو أبحاث، وليس مقابل رأي أو إجابة أخرى من الذكاء الاصطناعي.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة.',
      retryBody: MC_RETRY_BODY,
      correct: { title: 'ممتاز!', body: S45_FB },
      wrong:   { title: 'الإجابة غير صحيحة.', body: S45_FB },
    },
  },

  /* ═══ screen 32 · deck slide 46 · question 2/3 (Dropdown Question - Single Paragraph = a 5-step flowchart) ═══
     Two blanks in the flow, one shared list (the drawn open list), order-free (notes: "סדר הבחירה לא משנה").
     The graph = `גרף 2` (the cleaned copy comp 02 uses), zoomable (notes). Live text (notes). */
  {
    screen: 32,
    step: { group: 'c05', index: 2, total: 3 },
    type: 'dropdown',
    secClass: 'mc-s32',
    stem: `<div class="mc-s32-graph"><img loading="lazy" class="mc-c05-img" src="../unit-assets/img/graph-ai-summary.png?v=7" alt="رسم بياني أنشأه الذكاء الاصطناعي. البحث 2: تأثير تركيز الزئبق في الماء في تنوع الكائنات الحية: رسم بياني هابط، 28 نوعًا عند التركيز 0، و21 عند 0.1، و14 عند 1، و8 عند 10، و3 عند 50 ميكروغرام لكل لتر. إطار: النفايات الإلكترونية قد تُطلق الزئبق إلى البيئة عندما لا تُعالَج بشكل صحيح." data-zoom></div>
      <div class="mc-s32-text">
      <p>أمامكم مخطط أنشأه الذكاء الاصطناعي بناءً على أبحاث حقيقية.<br>لاحقًا تبيّن أن البيانات في المخطط اختُلقت لغرض التوضيح.<br>كيف كان يمكن فحص ذلك؟</p>
      <p class="mc-q-blue"><strong>أكملوا المخطط الانسيابي:</strong></p>
      <p>كيف نفحص موثوقية معلومات أنتجها الذكاء الاصطناعي؟<br>اختاروا الإجراءين المناسبين. ترتيب الاختيار غير مهم.</p>
      </div>`,
    layout: MC_FF46,
    blanks: [
      { pool: MC_DD46_POOL, placeholder: 'اختاروا إجابة', correct: 'طلب مصادر من الذكاء الاصطناعي' },
      { pool: MC_DD46_POOL, placeholder: 'اختاروا إجابة', correct: 'التحقق باستخدام ذكاء اصطناعي يعتمد على مصادر علمية' },
    ],
    anyOrder: [[0, 1]],
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { title: '<strong>كيف نتحقق من المعلومات؟</strong>', body: `<p>فضّلوا الإجراءات التي تقارن المعلومات بمصادر خارجية وموثوقة.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة. هل نحاول مرة أخرى؟',
      correct: { title: 'ممتاز!', body: S46_FB },
      wrong:   { title: FB_FINAL_NONCHOICE, body: S46_FB },
    },
  },

  /* ═══ screen 33 · deck slide 47 · question 3/3 (SingleChoiceQuestion) ═══
     KEY = ב (drawn + feedback; the notes say א, the opposite of the feedback - OPEN-QUESTIONS-comp05 #1).
     Picture = `גרף 1`, zoomable. An open comment (08.11) says the picture and the lead text will be replaced
     (OPEN-QUESTIONS #3) - built from the current deck. The hint has no title. */
  {
    screen: 33,
    step: { group: 'c05', index: 3, total: 3 },
    type: 'single',
    secClass: 'mc-s33 mc-study',
    /* NEW DECK 29.11.26 (slide 46): question + options reworded. "שחיים" = the producer's 30.11 QA note, kept. */
    stem: `<p>قارنّا الرسم البياني الذي أنشأه الذكاء الاصطناعي (على اليسار) بنتائج بحث علمي.<br>وجد البحث أنه عندما ارتفع تركيز الزئبق من 0 إلى 155 ملغم/كغم، انخفض عدد الأنواع من 37 إلى 31.<br>يمكن أن يتراكم الزئبق في الكائنات التي تعيش في الماء ويضرّ بها.</p>
      <p class="mc-dy-gap"><strong>ماذا يمكن أن نستنتج من المقارنة بين البحث العلمي والرسم البياني الذي أنشأه الذكاء الاصطناعي؟</strong></p>`,
    content: `<img loading="lazy" class="mc-c05-img mc-c05-img--g1" src="assets/img/graph-1.png?v=3" alt="البحث 2: تأثير تركيز الزئبق في الماء في تنوع الكائنات الحية: رسم بياني هابط، 28 نوعًا عند تركيز 0، و21 عند 0.1، و14 عند 1، و8 عند 10، و3 عند 50 ميكروغرام لكل لتر. المصدر: Frazzoli et al., 2009, Chemosphere, 77, 726-733." data-zoom>`,
    options: [
      { id: 'a', html: 'البحث يؤكّد الاستنتاج العام، ويؤكّد أيضًا البيانات العددية في الرسم البياني' },
      { id: 'b', html: 'البحث يدعم الاستنتاج العام، لكنه لا يؤكّد البيانات العددية في الرسم البياني' },
      { id: 'c', html: 'البحث يؤكّد البيانات العددية، لكنه لا يدعم الاستنتاج العام' },
      { id: 'd', html: 'البحث لا يدعم الاستنتاج العام ولا يؤكّد البيانات العددية في الرسم البياني' },
    ],
    correct: 'b',
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { body: `<p>هل يعرض البحث علاقة عامة فقط بين الزئبق والإضرار بالكائنات التي تعيش في الماء، أم يعرض أيضًا الأعداد الدقيقة التي تظهر في الرسم البياني؟</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة.',
      retryBody: MC_RETRY_BODY,
      correct: { title: 'ممتاز!', body: S47_FB },
      wrong:   { title: 'الإجابة غير صحيحة.', body: S47_FB },
    },
  },
/* ═══ screen 36 · NEW DECK 29.11.26 slide 50 · peak A חלק א' (SingleChoiceQuestion, text only) ═══
     It now comes BEFORE the graphs screen (37 = slide 51). Key = the DRAWN tick, the first rendered option ("לא, חסרים
     נתונים...") - the notes say ג, which is a "כן" option and contradicts the feedback; flagged to Elad. Options in the
     rendered order. 2 attempts, no hint (notes "אין רמז"). No stepper (peak question). */
  {
    screen: 36,
    type: 'single',
    secClass: 'mc-pa1',
    stem: `<p class="mc-q-blue mc-part"><strong>الجزء أ</strong></p>
      <p>لنفترض أنكم تريدون اختيار قنينة يسبّب استخدامها أقل ضرر للبيئة.<br>هل يمكنكم أن تحدّدوا، بناءً على المعلومات التي عُرضت حتى الآن، أيّ قنينة من الأفضل اختيارها؟</p>`,
    options: [
      { id: 'a', html: 'لا، تنقص بيانات عن الثمن البيئي لكل قنينة' },
      { id: 'b', html: 'نعم، قنينة الألومينيوم، لأنه يمكن إعادة تدوير الألومينيوم الذي صُنعت منه' },
      { id: 'c', html: 'نعم، القنينة البلاستيكية للاستعمال مرة واحدة، لأن إنتاجها يتطلب كمية أقل من المادة' },
      { id: 'd', html: 'نعم، قنينة الفولاذ المقاوم للصدأ، لأنه يمكن استخدامها مرات كثيرة' },
    ],
    correct: 'a',
    maxAttempts: 2,
    hintPolicy: 'none',
    fb: {
      retry: 'الإجابة غير صحيحة.',
      retryBody: MC_RETRY_BODY,
      correct: { title: 'ممتاز!', body: S50N_FB },
      wrong:   { title: 'الإجابة غير صحيحة.', body: S50N_FB },
    },
  },

  /* ═══ screen 38 (was 39 until 22.12.26) · NEW DECK 29.11.26 slide 53 · peak A חלק ב' (table, the left column = dropdowns) ═══
     Comes BEFORE the "Kanji finished the calculations" bridge, now S39 (MOE Monday 13741401193). The skin class keeps
     its old name, mc-s39: S44 shares it.
     Producer 01.12.26: a DROPDOWN question, one list for every field: 0.027 / 0.50 / 0.029 (this reverses Elad's
     typed inputs of the same morning; the deck notes name DropdownQuestion). Row 3 (aluminium, 0.024) is plain text.
     The unit "(ק"ג CO₂)" in column 2 = the producer's 30.11 QA note. */
  {
    screen: 38,
    type: 'dropdown',
    secClass: 'mc-s39 mc-ddt-q',
    stem: `<p class="mc-q-blue mc-part"><strong>الجزء ب</strong></p>
      <p>يقترح كانجي استخدام مؤشر جديد: <strong>الثمن البيئي المناخي للاستخدام الواحد</strong>.</p>
      ${MC_FORMULA54}
      <p>استعينوا بالصيغة واحسبوا الثمن البيئي المناخي للاستخدام الواحد لكل حاوية.<br>بعد ذلك أكملوا العمود في الجدول.</p>`,
    layout: MC_DDT(
      ['الحاوية', 'الثمن البيئي المناخي<br>في الإنتاج (كغم <bdi>CO<sub>2</sub></bdi>)', 'عدد الاستخدامات', 'الثمن البيئي<br>المناخي للاستخدام'],
      [
        ['قنينة بلاستيكية للاستعمال مرة واحدة', '0.5', '1', '{{0}}'],
        ['قنينة بلاستيكية متعددة الاستعمال', '2.7', '100', '{{1}}'],
        ['قنينة ألومينيوم متعددة الاستعمال', '12', '500', '<span class="mc-ddt-given">0.024</span>'],
        ['قنينة فولاذ مقاوم للصدأ متعددة الاستعمال', '29', '1000', '{{2}}'],
      ]),
    blanks: [
      { pool: MC_DD39_POOL, placeholder: 'اختاروا', correct: '0.50' },
      { pool: MC_DD39_POOL, placeholder: 'اختاروا', correct: '0.027' },
      { pool: MC_DD39_POOL, placeholder: 'اختاروا', correct: '0.029' },
    ],
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { body: `<p>اقسموا الثمن البيئي على عدد الاستخدامات.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة. هل نحاول مرة أخرى؟',
      correct: { title: 'ممتاز!', body: S54_FB },
      wrong:   { title: FB_FINAL_NONCHOICE, body: S54_FB },
    },
  },

  /* ═══ screen 40 · deck slide 55 · peak A חלק ג' (OrderedDragAndDropQuestion), the component's last screen ═══
     Key (notes = values): rank 1 (top, הגבוה ביותר) = חד פעמי 0.50, 2 = נירוסטה 0.029, 3 = פלסטיק רב פעמי 0.027,
     4 = אלומיניום 0.024. The instruction says "מהנמוך ביותר לגבוה ביותר" against the drawn column - kept verbatim,
     OPEN-QUESTIONS-comp06. No hint (notes "אין רמז"), no stepper (the deck's 6-station one is a template leftover).
     Forward label סיימתי - the end of a peak question (standing 02.11, as func-algebric 65). */
  {
    screen: 40,
    type: 'dnd',
    secClass: 'mc-s40',
    wrapClass: 'mc-order mc-rank',
    stem: `<p class="mc-q-blue mc-part"><strong>الجزء ج</strong></p>
      <p>رتّبوا الحاويات حسب الثمن البيئي للاستخدام الواحد، من الأعلى إلى الأدنى.<br>استعينوا بالقيم التي حسبتموها في الجزء ب. إنها تظهر في مربع التذكير.</p>`,   /* NEW DECK 29.11.26 (slide 54): the order now reads as the column is drawn + the reminder line */
    content: MC_REMIND55,
    tokens: ['قنينة بلاستيكية متعددة الاستعمال', 'قنينة ألومينيوم متعددة الاستعمال', 'قنينة بلاستيكية للاستعمال مرة واحدة', 'قنينة فولاذ مقاوم للصدأ متعددة الاستعمال'],
    layout: `<div class="mc-rank-col"><p class="mc-rank-end">الأعلى</p><div class="mc-order-slots">${[0, 1, 2, 3].map(i =>
      `<div class="mc-order-row"><span class="mc-order-num">${i + 1}</span>{{${i}}}</div>`).join('')}</div><p class="mc-rank-end">الأدنى</p></div>`,
    zones: [{ correct: 2 }, { correct: 3 }, { correct: 0 }, { correct: 1 }],
    maxAttempts: 2,
    hintPolicy: 'none',
    nextLabel: 'انتهيت',
    fb: {
      retry: 'الإجابة غير صحيحة. هل نحاول مرة أخرى؟',
      correct: { title: 'ممتاز!', body: S55_FB },
      wrong:   { title: FB_FINAL_NONCHOICE, body: S55_FB },
    },
  },
/* ═══ screen 43 · NEW DECK 29.11.26 slide 58 · peak B חלק א' (SingleChoiceQuestionImage: two graphs, stacked) ═══
     Key = א (notes + the drawn tick agree; options in the rendered order). 2 attempts, hint after the first error.
     The deck's "גהתבוננו" typo is written "התבוננו". The graphs are the deck's own pictures (2902 px wide). */
  {
    screen: 43,
    type: 'single',
    secClass: 'mc-pb1 mc-study',
    stem: `<p class="mc-q-blue mc-part"><strong>الجزء أ</strong></p>
      <p>تأمّلوا الرسوم البيانية:</p>
      <p>الرسم البياني 1: يعرض كمية الانبعاثات في إنتاج <strong>عبوة شطيرة واحدة</strong> بالغرام.<br>الرسم البياني 2: يعرض عدد الاستخدامات التقديري لكل عبوة.</p>
      <p><strong>لماذا لا يكفي أن نقارن كمية غازات الاحتباس الحراري المنبعثة في إنتاج عبوة واحدة لتحديد أيّ عبوة تسهم بقدر أقل في انبعاث غازات الاحتباس الحراري على المدى الطويل؟</strong></p>`,
    content: `<div class="mc-pb-graphs">
      <img loading="lazy" class="mc-pb-img" src="assets/img/pb-graph-1.jpg" alt="الرسم البياني 1: انبعاثات إنتاج عبوة واحدة، بالغرام من ثاني أكسيد الكربون: كيس بلاستيك 8.3، رقائق ألومينيوم 28.6، علبة طعام متعددة الاستعمال 367." data-zoom data-zoom-label="تكبير الرسم البياني 1">
      <img loading="lazy" class="mc-pb-img" src="assets/img/pb-graph-2.jpg" alt="الرسم البياني 2: عدد الاستخدامات التقديري لكل عبوة: كيس بلاستيك 1، رقائق ألومينيوم 1، علبة طعام متعددة الاستعمال 100." data-zoom data-zoom-label="تكبير الرسم البياني 2">
    </div>`,
    options: [
      { id: 'a', html: 'يجب أن نأخذ في الحسبان أيضًا كم مرة تُستخدم كل عبوة' },
      { id: 'b', html: 'العبوة متعددة الاستعمال تسبّب دائمًا انبعاثات أقل من العبوة للاستعمال مرة واحدة' },
      { id: 'c', html: 'كمية الانبعاثات أثناء الإنتاج تعتمد فقط على نوع المادة التي تُصنع منها العبوة' },
      { id: 'd', html: 'يكفي أن نقارن كمية النفايات التي تنشأ بعد الاستخدام' },
    ],
    correct: 'a',
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { body: `<p>فكّروا في الفرق بين الاستخدام لمرة واحدة والاستخدام المتكرر للعبوة نفسها.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة.',
      retryBody: MC_RETRY_BODY,
      correct: { title: 'ممتاز!', body: S58N_FB },
      wrong:   { title: 'الإجابة غير صحيحة.', body: S58N_FB },
    },
  },

  /* ═══ screen 44 · NEW DECK 29.11.26 slide 59 · peak B חלק ב' (table, the left column = dropdowns) ═══
     Producer 01.12.26: a DROPDOWN question, one list for both fields: 28.6 / 3.67 / 367 (as ds 39). Row 1 (שקית
     פלסטיק, 8.3) is plain text (notes). The deck's "את את" is written once. */
  {
    screen: 44,
    type: 'dropdown',
    secClass: 'mc-s39 mc-pb2 mc-ddt-q',
    stem: `<p class="mc-q-blue mc-part"><strong>الجزء ب</strong></p>
      <p>كي نقارن بين العبوات بطريقة موثوقة، نحسب <strong>انبعاثات الإنتاج للاستخدام الواحد</strong>.</p>
      ${MC_FORMULA_PB}
      <p>استعينوا بالصيغة لحساب انبعاث الإنتاج للاستخدام الواحد لكل عبوة.<br>بعد ذلك أكملوا الجدول، وانتبهوا إلى أن البيانات مقرَّبة.</p>`,
    layout: MC_DDT(
      ['عنصر', 'الانبعاثات في الإنتاج<br>(<bdi>g CO<sub>2</sub></bdi>)', 'عدد الاستخدامات', 'الانبعاثات للاستخدام<br>(<bdi>g CO<sub>2</sub></bdi>)'],
      [
        ['كيس بلاستيك', '8.3', '1', '<span class="mc-ddt-given">8.3</span>'],
        ['رقائق ألومينيوم', '28.6', '1', '{{0}}'],
        ['علبة طعام', '367', '100', '{{1}}'],
      ]),
    blanks: [
      { pool: MC_DD44_POOL, placeholder: 'اختاروا', correct: '28.6' },
      { pool: MC_DD44_POOL, placeholder: 'اختاروا', correct: '3.67' },
    ],
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { body: `<p>انتبهوا إلى العدد الذي يجب أن تُقسَم عليه انبعاثات الإنتاج لكل عبوة.</p>` },
    fb: {
      retry: 'الإجابة غير صحيحة. هل نحاول مرة أخرى؟',
      correct: { title: 'ممتاز!', body: S59N_FB },
      wrong:   { title: FB_FINAL_NONCHOICE, body: S59N_FB },
    },
  },

  /* ═══ screen 45 · NEW DECK 29.11.26 slide 60 · peak B חלק ג' (DropdownQuestion - Multiple Blanks + graph 3) ═══
     The unit's LAST screen: after the feedback the button reads סיימתי (notes). Four blanks, each with its OWN options
     (notes): א packaging · ב stage · ג measure · ד what else to check. 2 attempts, hint after the first error. */
  {
    screen: 45,
    type: 'dropdown',
    secClass: 'mc-pb3 mc-study',
    stem: `<p class="mc-q-blue mc-part"><strong>الجزء ج</strong></p>
      <p>تأمّلوا الرسم البياني الذي يعرض انبعاثات الإنتاج المنسوبة إلى استخدام واحد (غرام <bdi>CO<sub>2</sub></bdi>)<br>وأكملوا الفقرة.</p>`,
    content: `<img loading="lazy" class="mc-pb-img mc-pb-img--3" src="assets/img/pb-graph-3.jpg" alt="رسم بياني: انبعاثات الإنتاج للاستخدام الواحد، بالغرام من ثاني أكسيد الكربون لكل استخدام: كيس بلاستيك 8.3، رقائق ألومينيوم 28.6، علبة طعام متعددة الاستعمال 3.67." data-zoom data-zoom-label="تكبير الرسم البياني">`,
    layout: `<div class="dd-sentence mc-pb3-text">
      <p>وفق البيانات والافتراضات في التمرين، العبوة التي تكون انبعاثات إنتاجها للاستخدام الواحد الأدنى هي {{0}}.</p>
      <p>ومع ذلك، لا يمكن الجزم بأنها العبوة الأفضل للبيئة، لأن البيانات تتعلق بمرحلة {{1}} فقط وبمؤشر بيئي واحد فقط هو انبعاث {{2}}.</p>
      <p>لاتخاذ قرار بيئي مبني على بيانات سليمة، يجب أن نفحص أيضًا {{3}} على امتداد دورة حياة المنتج كلها.</p>
    </div>`,
    blanks: [
      { pool: ['علبة طعام متعددة الاستعمال', 'كيس بلاستيك', 'رقائق ألومينيوم'], placeholder: 'اختاروا إجابة', correct: 'علبة طعام متعددة الاستعمال' },
      { pool: ['الإنتاج', 'النقل', 'الاستخدام'], placeholder: 'اختاروا', correct: 'الإنتاج' },
      { pool: ['غازات الاحتباس الحراري', 'ملوثات المياه'], placeholder: 'اختاروا', correct: 'غازات الاحتباس الحراري' },
      { pool: ['تأثيرات بيئية أخرى', 'أسعار المنتجات'], placeholder: 'اختاروا إجابة', correct: 'تأثيرات بيئية أخرى' },
    ],
    maxAttempts: 2,
    hintPolicy: 'after-wrong',
    hint: { body: `<p>افحصوا أيّ عبوة ممثَّلة في العمود الأدنى في الرسم البياني، وفكّروا في أيّ تأثيرات بيئية لا تظهر فيه.</p>` },
    nextLabel: 'انتهيت',
    fb: {
      retry: 'الإجابة غير صحيحة. هل نحاول مرة أخرى؟',
      correct: { title: 'ممتاز!', body: S60N_FB },
      wrong:   { title: FB_FINAL_NONCHOICE, body: S60N_FB },
    },
  },
];
