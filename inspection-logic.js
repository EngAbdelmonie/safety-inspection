/* منطق عين السلامة | HSEye — v6 (ثنائي اللغة عربي/إنجليزي، 12 قسمًا × 15 بندًا = 180 بندًا، ترخيص بأكواد موقعة ECDSA)
   قوائم فحص، حساب نتيجة، تصنيف خطورة، إجراءات تصحيحية، توليد تقرير بلغتين،
   + سجلات رصد بالكاميرا: دورة حياة ملاحظة/مخالفة، مهل، تصعيد تلقائي، تحليل نتائج AI.
   القيم الداخلية المحفوظة (حالات/أولويات/أنواع) تبقى بالعربية دائمًا لتوافق البيانات،
   والعرض يُترجم عبر دوال التسميات. يعمل في المتصفح (window.InspectionLogic) وفي Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.InspectionLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* بنود تفتيش عامة مساعدة — لا تحل محل أنظمة صاحب العمل ولا اشتراطات الجهات المختصة */
  const CATEGORIES = [
    { id: 'scaffolding', name: 'السقالات', nameEn: 'Scaffolding', items: [
      'قاعدة السقالة ثابتة على أرض مستوية ومثبتة جيدًا',
      'بطاقة فحص السقالة (حمراء/خضراء) محدثة ومعلقة',
      'حواجز حماية ومنصات عمل كاملة بلا فتحات خطرة',
      'وسيلة صعود آمنة (سلم مثبت) ولا يُتسلق على الإطار',
      'الوصلات والمثبتات والدعامات مشدودة وكاملة وبلا تلف ظاهر أو أجزاء مفقودة'
    ], itemsEn: [
      'Scaffold base is stable on level ground and properly secured',
      'Scaffold inspection tag (red/green) is up to date and displayed',
      'Guardrails and working platforms are complete with no hazardous openings',
      'Safe means of access (secured ladder) is provided; climbing on the frame is not used',
      'Couplers, ties and bracing are tight and complete, with no visible damage or missing parts'
    ]},
    { id: 'lifting', name: 'أعمال الرفع', nameEn: 'Lifting Operations', items: [
      'خطة رفع موثقة للأحمال الحرجة ومعتمدة',
      'ثلاث ورقات قبل الرفعة: معايرة سارية من جهة مستقلة معتمدة، رخصة مشغّل على نفس نوع الرافعة، وجدول أحمال مقروء عند طول البوم ونصف القطر الفعليين (مركز الدوران إلى مركز الحمل) لا السعة الاسمية',
      'منطقة الرفع محاطة بحواجز ويمنع المرور أسفل الحمل',
      'مشغّل ومشرف إشارة مؤهلان والاتصال بينهما واضح',
      'علامات الحمولة الآمنة للعمل (SWL/WLL) واضحة ومقروءة على الرافعة وملحقات الرفع ولا يُتجاوز حدها'
    ], itemsEn: [
      'A documented lifting plan for critical lifts is in place and approved',
      'Three papers before the lift: valid independent accredited calibration, operator licence for this crane type, and load chart read at actual boom length/radius (rotation centre to load centre), not nominal capacity',
      'The lifting zone is barricaded and passage under the load is prohibited',
      'Operator and signaller are competent and communication between them is clear',
      'Safe working load (SWL/WLL) markings are legible on the crane and lifting accessories and are never exceeded'
    ]},
    { id: 'confined', name: 'الأماكن المغلقة', nameEn: 'Confined Spaces', items: [
      'تصريح عمل للأماكن المغلقة ساري ومعلق عند المدخل',
      'قياس غازات موثق قبل الدخول وأثناء العمل',
      'مراقب خارجي معين وخطة إنقاذ ومعداتها جاهزة',
      'تهوية كافية ومصدر هواء آمن',
      'وسيلة اتصال وإنذار مجربة وشغالة بين العمال بالداخل والمراقب الخارجي قبل الدخول'
    ], itemsEn: [
      'A valid confined-space entry permit is in place and displayed at the entrance',
      'Gas testing is documented before entry and during the work',
      'A trained attendant is posted outside and a rescue plan with equipment is ready',
      'Adequate ventilation and a safe air supply are provided',
      'Communication and alarm means between entrants and the outside attendant are tested and working before entry'
    ]},
    { id: 'electrical', name: 'الكهرباء والعزل (LOTO)', nameEn: 'Electrical & LOTO', items: [
      'بطاقات عزل وقفل مطبقة على مصادر الطاقة أثناء الصيانة',
      'كابلات وتوصيلات بلا تلف وعزل سليم',
      'لوحات كهرباء مغلقة ومميزة بعلامات تحذير',
      'قواطع حماية من التسرب الأرضي (ELCB) مختبرة',
      'كابلات التوزيع المؤقت مرفوعة أو مغطاة بحماية ولا تمر دون حماية عبر الماء أو الممرات'
    ], itemsEn: [
      'Lockout/tagout (LOTO) is applied to energy sources during maintenance',
      'Cables and connections are free of damage with sound insulation',
      'Electrical panels are closed and marked with warning signs',
      'Earth-leakage protection devices (ELCB/RCD) are tested',
      'Temporary distribution cables are elevated or covered with protection and do not run unprotected through water or walkways'
    ]},
    { id: 'housekeeping', name: 'النظام والترتيب العام', nameEn: 'Housekeeping', items: [
      'ممرات ومخارج طوارئ خالية من العوائق',
      'مواد البناء مخزنة بثبات وبعيدًا عن الحواف',
      'معدات إطفاء ظاهرة وسارية الفحص ونقاط تجمع مميزة',
      'العمال يرتدون مهمات الوقاية الشخصية المناسبة للعمل',
      'الإضاءة كافية في مناطق العمل والممرات والسلالم أثناء العمل'
    ], itemsEn: [
      'Walkways and emergency exits are free of obstructions',
      'Materials are stored stably and away from edges',
      'Fire-fighting equipment is visible, in valid inspection, and assembly points are marked',
      'Workers wear the personal protective equipment (PPE) appropriate to the task',
      'Lighting is adequate in work areas, walkways and stairways during operations'
    ]},
    { id: 'height', name: 'العمل على ارتفاعات والحماية من السقوط', nameEn: 'Working at Height & Fall Protection', items: [
      'كل عامل على ارتفاع دون حماية جماعية يرتدي حزام أمان كامل الجسم مربوطًا بنقطة تثبيت معتمدة',
      'فتحات الأرضيات والحواف مكشوفة الجوانب مغطاة أو محمية بحواجز ثابتة وموسومة',
      'السلالم سليمة ومثبتة وتمتد فوق مستوى الصعود ولا تُستخدم سلالم تالفة',
      'أنظمة إيقاف السقوط (خطوط حياة/ممتصات صدمات) مفحوصة قبل الاستخدام وبلا تلف ظاهر',
      'لا عمل على ارتفاعات أثناء رياح قوية أو أمطار أو إضاءة غير كافية'
    ], itemsEn: [
      'Every worker at height without collective protection wears a full-body harness secured to a certified anchor point',
      'Floor openings and open-sided edges are covered or protected with fixed, marked guardrails',
      'Ladders are sound, secured and extend above the landing level; damaged ladders are not used',
      'Fall-arrest systems (lifelines / shock absorbers) are inspected before use and free of visible damage',
      'No work at height is carried out during high winds, rain or inadequate lighting'
    ]},
    { id: 'hotwork', name: 'الأعمال الساخنة واللحام', nameEn: 'Hot Work & Welding', items: [
      'تصريح أعمال ساخنة ساري ومعلق في مكان العمل قبل بدء اللحام أو القطع',
      'محيط العمل خالٍ من المواد القابلة للاشتعال في حدود 11 مترًا أو مغطى ببطانيات مقاومة للحريق',
      'طفاية حريق مناسبة جاهزة ومراقب حريق معيّن موجود أثناء العمل ولمدة 30 دقيقة على الأقل بعده',
      'أسطوانات الغاز مثبتة في وضع قائم والأكسجين مفصول عن غازات الوقود وأغطية الصمامات مركبة عند النقل والتخزين',
      'اللحّام يرتدي خوذة لحام وقفازات مناسبة وحاجز/شاشة تحجب الشرر والوهج عن العمال والمارة'
    ], itemsEn: [
      'A valid hot work permit is in place and displayed at the work location before welding or cutting starts',
      'The work area is clear of combustible materials within 11 metres, or they are covered with fire-resistant blankets',
      'A suitable fire extinguisher is at hand and a designated fire watch is present during the work and for at least 30 minutes after it',
      'Gas cylinders are secured upright, oxygen is separated from fuel gases, and valve caps are fitted during transport and storage',
      'The welder wears a welding helmet and suitable gloves, and a screen/barrier shields sparks and glare from other workers and passers-by'
    ]},
    { id: 'excavation', name: 'الحفر والخنادق', nameEn: 'Excavation & Trenching', items: [
      'تصريح حفر ساري وكشف موثق للمرافق تحت الأرض (كابلات/مواسير) قبل بدء الحفر',
      'أي حفر أعمق من 1.5 متر محمي بتدعيم أو تسليح جوانب أو ميل آمن للتربة وبلا انهيارات ظاهرة',
      'ناتج الحفر موضوع على بعد متر واحد على الأقل من حافة الحفر',
      'سلم أو منحدر آمن للخروج متوفر بحيث لا يبعد أكثر من 7.5 متر عن أي عامل داخل الخندق',
      'حواجز وعلامات تحذير ثابتة حول الحفر ولا معدات ثقيلة متوقفة قرب الحافة دون حماية'
    ], itemsEn: [
      'A valid excavation permit is in place and underground utilities (cables/pipes) are documented as checked before digging starts',
      'Any excavation deeper than 1.5 metres is protected by shoring, trench boxes or safe battering of the sides, with no visible collapses',
      'Excavated spoil is placed at least 1 metre away from the edge of the excavation',
      'A ladder or safe ramp for exit is provided so that no worker in the trench is more than 7.5 metres from it',
      'Fixed barriers and warning signs are in place around the excavation and no heavy plant is parked near the edge without protection'
    ]},
    { id: 'machinery', name: 'الآلات والأدوات والمعدات', nameEn: 'Machinery, Tools & Equipment', items: [
      'واقيات الآلات مركبة في أماكنها على الأجزاء الدوارة وأدوات القطع ولا تُزال أثناء التشغيل',
      'الأدوات الكهربائية المحمولة مفحوصة وموسومة وكابلاتها سليمة بلا وصلات مكشوفة',
      'أقراص القطع والجلخ مطابقة لنوع وسرعة الآلة وبلا شروخ ومركبة بالاتجاه الصحيح',
      'لا تُشغَّل أي معدة موسومة بأنها خارج الخدمة أو مقفلة بقفل عزل (LOTO)',
      'أزرار إيقاف الطوارئ ظاهرة ومتاحة ومجربة ولا شيء يعيق الوصول إليها'
    ], itemsEn: [
      'Machine guards are fitted in place over rotating parts and cutting tools and are not removed during operation',
      'Portable electric tools are inspected and tagged, with sound cables and no exposed joints',
      'Cutting and grinding discs match the machine type and speed rating, are free of cracks and fitted in the correct direction',
      'No equipment tagged as out of service or locked out (LOTO) is operated',
      'Emergency stop buttons are visible, accessible and tested, with nothing blocking access to them'
    ]},
    { id: 'chemicals', name: 'المواد الكيميائية والخطرة', nameEn: 'Chemicals & Hazardous Materials', items: [
      'كل حاوية مادة كيميائية موسومة باسم المادة وطبيعة خطورتها ولا توجد حاويات مجهولة',
      'صحائف بيانات السلامة (SDS) متاحة في مكان الاستخدام ويعرف العمال مكانها',
      'المواد القابلة للاشتعال مخزنة بعيدًا عن مصادر الاشتعال في منطقة مهواة مخصصة',
      'مواد غير متوافقة مخزنة مفصولة عن بعضها ولا تُنقل مواد كيميائية في حاويات طعام أو شراب',
      'عدة احتواء الانسكاب ومحطة غسل عيون متاحة وقريبة من مناطق استخدام المواد الكيميائية'
    ], itemsEn: [
      'Every chemical container is labelled with the substance name and its hazards; there are no unlabelled containers',
      'Safety data sheets (SDS) are available at the point of use and workers know where they are',
      'Flammable materials are stored away from ignition sources in a designated ventilated area',
      'Incompatible materials are stored segregated from each other, and chemicals are never carried in food or drink containers',
      'A spill containment kit and an eyewash station are available close to chemical use areas'
    ]},
    { id: 'emergency', name: 'الحريق والطوارئ والإسعافات الأولية', nameEn: 'Fire, Emergency & First Aid', items: [
      'خطة إخلاء معلنة في الموقع ونقطة تجمع موسومة ومعروفة للعمال',
      'إنذار الحريق مجرب ومسجل وصوته مسموع في جميع مناطق العمل',
      'مخارج الطوارئ مضيئة وعلاماتها ظاهرة وأبوابها تفتح باتجاه الخروج دون عوائق',
      'محطة/حقيبة إسعافات أولية مكتملة وسارية ومسعِف أولي معيّن ومعروف في كل وردية',
      'أرقام ووسيلة الاتصال بالطوارئ معلنة ومتاحة ومجربة في الموقع'
    ], itemsEn: [
      'An evacuation plan is displayed on site and the assembly point is marked and known to the workers',
      'The fire alarm is tested and recorded, and its sound is audible in all work areas',
      'Emergency exits are illuminated with visible signage and their doors open in the direction of escape without obstruction',
      'A first aid station/kit is complete and in date, and a designated first aider is appointed and known on every shift',
      'Emergency contact numbers and a means of calling for help are displayed, available and tested on site'
    ]},
    { id: 'ppe', name: 'معدات الوقاية الشخصية (PPE)', nameEn: 'Personal Protective Equipment (PPE)', items: [
      'الخوذة وحذاء السلامة ونظارة وقفاز الحماية المناسبة للمهمة مستخدمة من كل عامل في المناطق المطلوبة',
      'معدات الوقاية مفحوصة قبل الاستخدام ولا تُستخدم معدات تالفة أو منتهية الصلاحية',
      'واقيات السمع مستخدمة في مناطق الضوضاء العالية الموسومة بعلامات تحذير',
      'حماية التنفس المناسبة مستخدمة ومحكمة الإغلاق على الوجه في أعمال الغبار والأبخرة والرش',
      'سترات عاكسة عالية الوضوح مستخدمة قرب حركة المركبات والمعدات الثقيلة'
    ], itemsEn: [
      'Helmet, safety footwear, eye protection and gloves suitable for the task are worn by every worker in the areas where they are required',
      'PPE is inspected before use; damaged or expired equipment is not used',
      'Hearing protection is worn in marked high-noise areas',
      'Suitable respiratory protection is worn with a tight face seal during dust, fume and spraying work',
      'High-visibility reflective vests are worn near vehicle movements and heavy plant'
    ]}
  ];

  /* توسعة مالك 2026-12-29: فحص شامل 15 بندًا لكل مجال، دون حذف البنود الأصلية. */
  const EXTRA_ITEMS = {
    scaffolding: [
      ['ألواح المنصة مثبتة وبلا بروز خطر أو فراغات بينها','Platform boards are secured with no hazardous overhang or gaps between them'],
      ['لوح القدم موجود على كل منصة عمل مفتوحة الجانب','Toe boards are fitted on every open-sided working platform'],
      ['لا أحمال أو مواد مخزنة على السقالة فوق طاقتها المصممة','No loads or materials are stored on the scaffold beyond its designed capacity'],
      ['منطقة أسفل السقالة محمية من سقوط الأدوات والمواد','The area below the scaffold is protected from falling tools and materials'],
      ['لا تعديل أو فك لأي جزء دون إشراف شخص كفء','No part is altered or dismantled without competent supervision'],
      ['قواعد وجاكات التسوية سليمة وموزعة على ألواح تحمل مناسبة','Base plates and levelling jacks are sound and spread on suitable sole boards'],
      ['السقالة مربوطة بالمبنى أو مدعومة ضد الانقلاب حسب تصميمها','The scaffold is tied to the structure or braced against overturning as designed'],
      ['لا أسلاك كهرباء مكشوفة تلامس أجزاء السقالة المعدنية','No exposed electrical cables contact the metal scaffold parts'],
      ['فحص موثق بعد أي طقس شديد أو صدمة أو تعديل قبل إعادة الاستخدام','A documented inspection is done after severe weather, impact or alteration before reuse'],
      ['بطاقة حمراء ومنع استخدام واضحان عند وجود عيب مؤثر في السلامة','A red tag and clear prohibition are applied when a safety-critical defect exists']
    ],
    lifting: [
      ['وزن الحمل ومركز ثقله معروفان وموثقان قبل الرفع','Load weight and centre of gravity are known and documented before the lift'],
      ['نقاط الربط وزوايا الأحزمة مناسبة ولا تتلف الحمل أو الحزام','Rigging points and sling angles are suitable and will not damage the load or sling'],
      ['حبال التوجيه مستخدمة للتحكم في دوران الحمل عند الحاجة','Tag lines are used to control load rotation where needed'],
      ['لفة فحص: دعامات على أرضية صلبة مصمتة وفرش سليم، ولحام بوم بلا شرخ، وواير بلا شعرات مقطوعة — أي ساقطة توقف الونش','Walkaround: outriggers on firm solid ground with sound mats, boom welds uncracked, rope with no broken strands — any fail stops the crane'],
      ['لا رفع فوق أشخاص أو مناطق مأهولة أو خطوط كهرباء دون خطة خاصة','No lift passes over people, occupied areas or power lines without a specific plan'],
      ['حدود الرياح والطقس المسموحة معروفة ويتوقف الرفع عند تجاوزها','Permitted wind and weather limits are known and lifting stops if exceeded'],
      ['إشارات اليد أو اللاسلكي متفق عليها ومجربة قبل بدء الرفع','Hand signals or radio communication are agreed and tested before lifting'],
      ['خطاف الرافعة مزلاجه يقفل لوحده والفرامل تمسك في الرفع التجريبي','Hook latch closes by itself and the brake holds in the trial lift'],
      ['الحمل مستقر ومؤمن قبل فك أحزمة الرفع عنه','The load is stable and secured before slings are removed'],
      ['رفع تجريبي قصير للتحقق من التوازن قبل الرفع الكامل عند الحاجة','A short trial lift verifies balance before the full lift where needed']
    ],
    confined: [
      ['تقييم مخاطر خاص بالمكان والمهمة معتمد قبل الدخول','A task- and space-specific risk assessment is approved before entry'],
      ['عزل وفصل مصادر الطاقة والمواد عن المكان موثقان قبل الدخول','Isolation of energy and material sources from the space is documented before entry'],
      ['معايرة جهاز قياس الغازات سارية وفحصه قبل الاستخدام موثق','Gas detector calibration is current and pre-use checking is documented'],
      ['ترتيب قياس الأكسجين ثم الغازات القابلة للاشتعال ثم السامة مطبق','Oxygen, then flammable, then toxic gases are tested in the correct order'],
      ['معدات إنقاذ واسترجاع مركبة وجاهزة عند المدخل','Rescue and retrieval equipment is rigged and ready at the entrance'],
      ['عدد الداخلين وأسماؤهم مسجلون لدى المراقب الخارجي','Entrant numbers and names are recorded with the outside attendant'],
      ['لا يدخل المراقب الخارجي للإنقاذ ويستدعي فريق الإنقاذ المختص','The attendant does not enter for rescue and summons the competent rescue team'],
      ['إضاءة ومعدات كهربائية مناسبة لأجواء المكان الخطرة','Lighting and electrical equipment suit the hazardous atmosphere of the space'],
      ['تنظيف وتطهير المكان من الرواسب الخطرة قبل الدخول عند الحاجة','Hazardous residues are cleaned from the space before entry where needed'],
      ['إلغاء التصريح وإخلاء المكان فورًا عند أي قراءة أو حالة غير آمنة','The permit is cancelled and the space evacuated immediately on any unsafe reading or condition']
    ],
    electrical: [
      ['شخص مؤهل فقط ينفذ أعمال الكهرباء وفتح اللوحات','Only a competent person performs electrical work and opens panels'],
      ['التحقق من غياب الجهد بجهاز مجرب قبل لمس الموصلات','Absence of voltage is verified with a tested device before touching conductors'],
      ['تأريض مؤقت مطبق حيث تتطلب خطة العزل ذلك','Temporary earthing is applied where the isolation plan requires it'],
      ['كل قفل عزل له صاحب معروف ولا يزيله إلا صاحبه أو إجراء معتمد','Every lock has a known owner and is removed only by that owner or an approved procedure'],
      ['مسافات أمان واضحة حول المعدات والخطوط الحية','Clear safe distances are maintained around live equipment and lines'],
      ['أدوات معزولة ومهمات قوس كهربائي مناسبة للجهد المستخدم','Insulated tools and arc-flash PPE suit the voltage in use'],
      ['لا توصيلات مؤقتة مكشوفة أو مشتركات محملة فوق طاقتها','No exposed temporary joints or overloaded multi-way adapters are in use'],
      ['مخططات الدوائر ووسم القواطع محدثة ومطابقة للواقع','Circuit diagrams and breaker labelling are current and match reality'],
      ['بطاريات وشواحن في مكان مهوى وبعيد عن مصادر الاشتعال','Batteries and chargers are ventilated and away from ignition sources'],
      ['فحص حراري أو بصري للوصلات الساخنة والروائح والشرر ضمن الصيانة','Hot connections, smells and sparking are checked within maintenance']
    ],
    housekeeping: [
      ['نفايات حادة ومسامير بارزة مزالة أو مثنية فورًا','Sharp waste and protruding nails are removed or bent over immediately'],
      ['انسكابات الزيت والماء منظفة وموسومة حتى زوال خطر الانزلاق','Oil and water spills are cleaned and marked until slip risk is gone'],
      ['أسلاك وخراطيم لا تعبر الممرات دون غطاء حماية','Cables and hoses do not cross walkways without protective covers'],
      ['أدوات ومواد لا تسد السلالم أو منصات الوصول','Tools and materials do not block stairs or access platforms'],
      ['حاويات نفايات مصنفة وغير ممتلئة فوق طاقتها','Waste containers are segregated and not overfilled'],
      ['مناطق تخزين موسومة وحدودها واضحة على الأرض','Storage areas are marked with clear floor boundaries'],
      ['مياه شرب وأماكن راحة وظل متاحة ونظيفة','Drinking water, rest areas and shade are available and clean'],
      ['مرافق صحية نظيفة ومزودة بالماء والصابون','Sanitary facilities are clean and supplied with water and soap'],
      ['غبار متراكم على الأسطح والمعدات يزال بطريقة لا تنشره في الهواء','Accumulated dust is removed by methods that do not spread it into the air'],
      ['فحص نهاية الوردية يترك منطقة العمل آمنة للوردية التالية','End-of-shift checks leave the work area safe for the next shift']
    ],
    height: [
      ['خطة إنقاذ من السقوط جاهزة ومعداتها متاحة قبل بدء العمل','A fall-rescue plan and its equipment are ready before work starts'],
      ['نقاط التثبيت معروفة ومفحوصة ولا تستخدم مواسير أو أجزاء ضعيفة','Anchor points are identified and inspected; pipes or weak parts are not used'],
      ['طول حبل الأمان يمنع الاصطدام بمستوى أدنى أو عائق','Lanyard length prevents striking a lower level or obstruction'],
      ['أدوات ومواد مربوطة أو محفوظة ضد السقوط من الارتفاع','Tools and materials are tethered or contained against falling from height'],
      ['منطقة أسفل العمل محاطة وممنوعة على غير العاملين','The area below the work is barricaded and closed to others'],
      ['سلالم محمولة بزاوية آمنة وممسوكة أو مثبتة عند الصعود','Portable ladders are at a safe angle and footed or secured when climbed'],
      ['أسطح هشة موسومة ومغطاة أو محمية قبل الاقتراب منها','Fragile surfaces are marked and covered or protected before approach'],
      ['لا وقوف على الدرجة العليا أو استخدام سلم كمنصة عمل طويلة','No standing on the top rung or using a ladder as a long-duration work platform'],
      ['فحص الحزام والحبل والممتص قبل كل استخدام موثق عند وجود عيب','Harness, lanyard and absorber are checked before each use and defects recorded'],
      ['توقف العمل عند برق أو رياح أو سطح زلق غير آمن','Work stops during lightning, high wind or unsafe slippery surfaces']
    ],
    hotwork: [
      ['فحص ما بعد العمل يشمل الجوانب الأخرى للجدار أو الأرضية','Post-work checks include the other side of walls or floors'],
      ['لا أعمال ساخنة على حاويات أو مواسير بها مواد خطرة دون تطهير موثق','No hot work on vessels or pipes with hazardous contents without documented cleaning'],
      ['منظمات وخراطيم الغاز سليمة وبها صمامات منع ارتداد لهب','Gas regulators and hoses are sound with flashback arrestors fitted'],
      ['كابلات اللحام ووصلة الأرضي سليمة وقريبة من نقطة العمل','Welding cables and the earth clamp are sound and close to the work point'],
      ['تهوية أو شفط أبخرة اللحام كافٍ خاصة في الأماكن المغلقة','Welding fume ventilation or extraction is adequate, especially in enclosed areas'],
      ['أقراص قطع مناسبة ومحمية ولا تستخدم أقراص تالفة','Cutting discs are suitable and guarded; damaged discs are not used'],
      ['مواد قابلة للاشتعال داخل فراغات مخفية مفحوصة قبل العمل','Combustibles in hidden voids are checked before work'],
      ['طفاية من نوع مناسب ومفحوصة في متناول مراقب الحريق','A suitable inspected extinguisher is within the fire watch reach'],
      ['شرر وخبث ساخن محتوى ولا يسقط على مستويات أدنى','Sparks and hot slag are contained and do not fall to lower levels'],
      ['إغلاق التصريح بعد فحص نهائي وتوقيع مراقب الحريق','The permit is closed after a final check signed by the fire watch']
    ],
    excavation: [
      ['فحص يومي موثق لجوانب الحفر بواسطة شخص كفء قبل دخول العمال','A competent person documents daily inspection of excavation sides before entry'],
      ['مياه جوفية أو أمطار مسيطر عليها ولا تقوض جوانب الحفر','Groundwater or rain is controlled and does not undermine excavation sides'],
      ['اهتزاز معدات قريبة مقيم ولا يهدد ثبات الحفر','Nearby plant vibration is assessed and does not threaten excavation stability'],
      ['مرافق مكشوفة مدعومة وموسومة ومحمية من الصدمات','Exposed utilities are supported, marked and protected from impact'],
      ['لا دخول لحفر غير مدعوم أو بعد انهيار جزئي قبل إعادة تقييم','No entry into unsupported excavation or after partial collapse before reassessment'],
      ['معدات حفر لا تعمل فوق عمال داخل الخندق','Excavating plant does not operate over workers inside the trench'],
      ['حواف الحفر مضيئة أو عاكسة عند العمل الليلي أو ضعف الرؤية','Excavation edges are lit or reflective at night or in poor visibility'],
      ['مواد ومواسير لا تخزن قرب الحافة بما يزيد حمل الانهيار','Materials and pipes are not stored near the edge adding collapse load'],
      ['هواء الخندق مفحوص عند وجود محركات أو مواد خطرة قريبة','Trench air is tested where engines or hazardous materials are nearby'],
      ['ردم الحفر أو حمايته عند ترك الموقع دون مراقبة','Excavations are backfilled or protected when the site is left unattended']
    ],
    machinery: [
      ['تشغيل المعدة بواسطة مشغل مؤهل ومصرح له فقط','Plant is operated only by a competent authorised operator'],
      ['فحص ما قبل التشغيل اليومي موثق والعيوب المؤثرة تمنع الاستخدام','Daily pre-start checks are documented and safety defects prevent use'],
      ['أحزمة وبكرات وأعمدة دوارة محمية بالكامل','Belts, pulleys and rotating shafts are fully guarded'],
      ['لا ملابس فضفاضة أو مجوهرات قرب أجزاء دوارة','No loose clothing or jewellery near rotating parts'],
      ['عزل الطاقة وتفريغ الضغط قبل الصيانة أو إزالة انسداد','Energy is isolated and pressure released before maintenance or clearing blockages'],
      ['أجهزة إنذار الرجوع والمرايا والكاميرات تعمل في المعدات المتحركة','Reversing alarms, mirrors and cameras work on mobile plant'],
      ['مسارات مشاة منفصلة عن مسارات المعدات بعلامات وحواجز','Pedestrian routes are separated from plant routes by markings and barriers'],
      ['رفع الأشخاص بمعدات غير مخصصة لذلك ممنوع','Lifting people with equipment not designed for that purpose is prohibited'],
      ['ضوضاء واهتزاز المعدات مقيمان ووسائل التحكم مطبقة','Plant noise and vibration are assessed and controls applied'],
      ['مفاتيح تشغيل المعدات المتوقفة مؤمنة ضد الاستخدام غير المصرح','Keys of parked plant are secured against unauthorised use']
    ],
    chemicals: [
      ['سجل مواد كيميائية محدث بمواقع التخزين والكميات','A current chemical register records storage locations and quantities'],
      ['أحواض احتواء ثانوي سليمة وخالية من التسرب أو الامتلاء بالماء','Secondary containment bunds are sound and free of leaks or accumulated water'],
      ['نقل المواد بأدوات مناسبة ولا رفع يدوي لأحمال خطرة ثقيلة','Chemicals are moved with suitable aids, not manual lifting of heavy hazardous loads'],
      ['قفازات ونظارات وحماية تنفس مطابقة لصحيفة بيانات السلامة','Gloves, eye and respiratory protection match the safety data sheet'],
      ['لا أكل أو شرب أو تدخين في مناطق استخدام المواد الخطرة','No eating, drinking or smoking in hazardous chemical use areas'],
      ['غسل اليدين والوجه متاح بعد التعامل مع المواد','Hand and face washing is available after handling chemicals'],
      ['نفايات كيميائية مصنفة وموسومة ومخزنة منفصلة حتى التخلص المعتمد','Chemical waste is segregated, labelled and stored separately pending approved disposal'],
      ['تسربات صغيرة تعالج فورًا وتسجل ولا تترك لتنتشر','Small leaks are dealt with immediately, recorded and not left to spread'],
      ['تهوية مخزن المواد كافية ودرجة حرارته ضمن حدود المنتج','Chemical store ventilation and temperature stay within product limits'],
      ['تدريب العمال على مخاطر المادة وإجراءات الطوارئ موثق','Worker training on substance hazards and emergency actions is documented']
    ],
    emergency: [
      ['تدريب إخلاء دوري منفذ ومسجل وملاحظاته مصححة','Periodic evacuation drills are run, recorded and findings corrected'],
      ['عدّ العمال عند نقطة التجمع بواسطة مسؤول معروف','Worker headcount at the assembly point is done by a named person'],
      ['طفايات مناسبة لنوع الحريق وموزعة دون عوائق','Extinguishers suit the fire type and are distributed without obstruction'],
      ['خراطيم وبكرات حريق مفحوصة وضغطها متاح عند الحاجة','Fire hoses and reels are inspected with pressure available when needed'],
      ['إضاءة طوارئ تعمل عند انقطاع الكهرباء في مسارات الخروج','Emergency lighting works on power failure along escape routes'],
      ['لا تخزين مواد قابلة للاشتعال قرب مخارج أو لوحات كهرباء','Flammables are not stored near exits or electrical panels'],
      ['خطة تعامل مع تسرب أو إصابة خطيرة معلنة ومجربة','Plans for spills and serious injury are displayed and practised'],
      ['وصول مركبات الطوارئ للموقع خالٍ وموسوم','Emergency vehicle access to site is clear and marked'],
      ['أجهزة إزالة رجفان القلب متاحة ومعروفة إن وجدت بالموقع','Defibrillators, where provided, are available and their location known'],
      ['تحقيق ومتابعة بعد كل حادث أو وشك حادث موثقان','Investigation and follow-up after every incident or near miss are documented']
    ],
    ppe: [
      ['مقاسات مهمات الوقاية مناسبة لكل عامل ولا تعيق الحركة أو الرؤية','PPE sizes fit each worker without restricting movement or vision'],
      ['خوذة بها حزام ذقن عند العمل على ارتفاع أو رياح','Helmets have chin straps for work at height or in wind'],
      ['نظارات وواقيات وجه مناسبة للشرر والغبار والمواد الكيميائية','Eye and face protection suits sparks, dust and chemicals'],
      ['قفازات مطابقة لخطر القطع أو الحرارة أو الكهرباء أو الكيمياء','Gloves match cut, heat, electrical or chemical hazards'],
      ['أحذية سلامة بنعل ومقدمة مناسبين لطبيعة الأرض والمهمة','Safety footwear sole and toe protection suit ground and task'],
      ['اختبار إحكام كمامة التنفس موثق لكل مستخدم','Respirator fit testing is documented for every user'],
      ['استبدال مهمات تالفة فورًا دون تحميل العامل تكلفة السلامة','Damaged PPE is replaced immediately without charging the worker for safety'],
      ['تخزين مهمات الوقاية نظيفًا وجافًا وبعيدًا عن الشمس والمواد','PPE is stored clean, dry and away from sun and chemicals'],
      ['تدريب عملي على ارتداء وخلع وفحص كل مهمة موثق','Practical training in wearing, removing and checking each PPE item is documented'],
      ['مشرفون يرتدون نفس مهمات الوقاية المطلوبة قدوة والتزامًا','Supervisors wear the same required PPE as an example and for compliance']
    ]
  };
  for (const cat of CATEGORIES) {
    const extra = EXTRA_ITEMS[cat.id] || [];
    for (const pair of extra) { cat.items.push(pair[0]); cat.itemsEn.push(pair[1]); }
  }

  const TOTAL_ITEMS = CATEGORIES.reduce((n, c) => n + c.items.length, 0);

  /* نطاق التفتيش (مالك 2026-12-30): المهندس يختار المجالات اللي هيفتشها بس
     (سقالات فقط / أعمال رفع فقط / أي مجموعة) فتطلع النتيجة والتقرير والتحذير
     على بنودها هي بس، مش على الـ180 كلهم. scope=null يعني الكل (توافق قديم)،
     ومصفوفة معرّفات تعني المجالات دي فقط بترتيب القائمة. إجابات المجالات
     خارج النطاق محفوظة كما هي (صفر حذف) وتعود عند توسيع النطاق. */
  function scopedCategories(scope) {
    if (!Array.isArray(scope)) return CATEGORIES.slice();
    const wanted = new Set(scope);
    return CATEGORIES.filter(c => wanted.has(c.id));
  }
  function normalizeScope(scope) {
    if (!Array.isArray(scope)) return null;
    const ids = scopedCategories(scope).map(c => c.id);
    return ids.length === CATEGORIES.length ? null : ids;
  }
  function scopeLabel(scope, lang) {
    const cats = scopedCategories(scope);
    if (cats.length === CATEGORIES.length) return lang2(lang) === 'en' ? 'All sections' : 'كل الأقسام';
    if (cats.length === 0) return lang2(lang) === 'en' ? 'None selected' : 'لا شيء مختار';
    return cats.map(c => catName(c, lang)).join(lang2(lang) === 'en' ? ', ' : '، ');
  }
  const PRIORITIES = ['عالية', 'متوسطة', 'منخفضة'];
  const PRIORITY_EN = { 'عالية': 'High', 'متوسطة': 'Medium', 'منخفضة': 'Low' };

  function lang2(l) { return l === 'en' ? 'en' : 'ar'; }
  function catName(cat, lang) { return lang2(lang) === 'en' ? (cat.nameEn || cat.name) : cat.name; }
  function itemText(cat, i, lang) { return lang2(lang) === 'en' ? ((cat.itemsEn && cat.itemsEn[i]) || cat.items[i]) : cat.items[i]; }
  function priorityLabel(p, lang) { return lang2(lang) === 'en' ? (PRIORITY_EN[p] || '—') : (p || '—'); }

  function computeScore(answers, scope) {
    answers = answers || {};
    const cats = scopedCategories(scope);
    let applicable = 0, compliant = 0, answered = 0;
    for (const cat of cats) {
      for (let i = 0; i < cat.items.length; i++) {
        const v = answers[cat.id + ':' + i];
        if (v) answered++;
        if (v === 'ok') { applicable++; compliant++; }
        else if (v === 'no') { applicable++; }
      }
    }
    const percent = applicable === 0 ? null : Math.round((compliant / applicable) * 100);
    const total = cats.reduce((n, c) => n + c.items.length, 0);
    return { applicable, compliant, nonCompliant: applicable - compliant, percent, answered, total,
      complete: total > 0 && answered === total, scope: normalizeScope(scope) };
  }

  function computeCategoryScores(answers, scope) {
    answers = answers || {};
    return scopedCategories(scope).map(cat => {
      let applicable = 0, compliant = 0, answered = 0;
      cat.items.forEach((_, i) => {
        const v = answers[cat.id + ':' + i];
        if (v) answered++;
        if (v === 'ok') { applicable++; compliant++; }
        else if (v === 'no') applicable++;
      });
      return { id: cat.id, name: cat.name, nameEn: cat.nameEn, applicable, compliant, answered, total: cat.items.length,
        percent: applicable === 0 ? null : Math.round((compliant / applicable) * 100) };
    });
  }

  /* مرحلة ٤: إكمال كل مجال (للفهرس اللاصق) + «الكل مطابق» الآمن.
     قرار السلامة: «الكل مطابق» يملأ البنود غير المقيّمة فقط ولا يكتب فوق أي
     تقييم قائم أبدًا — «غير مطابق»/«لا ينطبق» قرار مهندس موثق بإجراء تصحيحي،
     ومسحه بضغطة جماعية يفقد سجل الخطر. من صحّح بندًا يغيّره بنفسه من البند. */
  function categoryCompletion(answers, scope) {
    answers = answers || {};
    return scopedCategories(scope).map(cat => {
      let answered = 0, compliant = 0, nonCompliant = 0, na = 0;
      cat.items.forEach((_, i) => {
        const v = answers[cat.id + ':' + i];
        if (v === 'ok') { answered++; compliant++; }
        else if (v === 'no') { answered++; nonCompliant++; }
        else if (v === 'na') { answered++; na++; }
      });
      const total = cat.items.length;
      return { id: cat.id, name: cat.name, nameEn: cat.nameEn, answered, total,
        unanswered: total - answered, compliant, nonCompliant, na,
        percent: total === 0 ? 100 : Math.round((answered / total) * 100),
        complete: answered === total };
    });
  }

  function planMarkAllCompliant(catId, answers) {
    const cat = CATEGORIES.find(c => c.id === catId);
    if (!cat) return null;
    answers = answers || {};
    const fillKeys = [], preserved = [];
    let preservedOk = 0, preservedNo = 0, preservedNa = 0;
    cat.items.forEach((_, i) => {
      const key = cat.id + ':' + i, v = answers[key];
      if (v === 'ok' || v === 'no' || v === 'na') {
        preserved.push({ key, value: v });
        if (v === 'ok') preservedOk++; else if (v === 'no') preservedNo++; else preservedNa++;
      } else fillKeys.push(key);
    });
    return { catId: cat.id, fillKeys, fillCount: fillKeys.length,
      preserved, preservedCount: preserved.length, preservedOk, preservedNo, preservedNa,
      total: cat.items.length };
  }

  function applyMarkAllCompliant(catId, answers) {
    const plan = planMarkAllCompliant(catId, answers);
    if (!plan) return null;
    const next = Object.assign({}, answers || {});
    plan.fillKeys.forEach(k => { next[k] = 'ok'; });
    return { answers: next, filled: plan.fillCount, preserved: plan.preservedCount,
      preservedNo: plan.preservedNo, preservedNa: plan.preservedNa, plan };
  }

  const RISK = {
    ar: [
      { level: 'غير مصنف', advice: 'لم يتم تقييم أي بند بعد.' },
      { level: 'ممتاز', advice: 'حافظ على نفس المستوى وأغلق أي ملاحظات بسيطة.' },
      { level: 'جيد مع ملاحظات', advice: 'عالج البنود غير المطابقة في مواعيدها المحددة.' },
      { level: 'مقبول — يحتاج تحسينًا', advice: 'خطة تصحيحية موثقة ومتابعة خلال أسبوع.' },
      { level: 'ضعيف — تحسين عاجل', advice: 'إجراءات تصحيحية فورية وإعادة تفتيش قبل استمرار الأعمال المتأثرة.' },
      { level: 'خطر مرتفع', advice: 'يُنصح بإيقاف الأعمال المتأثرة فورًا حتى تصحيح المخالفات واعتماد مهندس سلامة مختص.' }
    ],
    en: [
      { level: 'Not classified', advice: 'No items have been assessed yet.' },
      { level: 'Excellent', advice: 'Maintain this standard and close out any minor observations.' },
      { level: 'Good, with observations', advice: 'Correct the non-compliant items by their due dates.' },
      { level: 'Acceptable — improvement required', advice: 'Documented corrective action plan with follow-up within one week.' },
      { level: 'Weak — urgent improvement', advice: 'Immediate corrective actions and re-inspection before the affected works continue.' },
      { level: 'High risk', advice: 'It is recommended to stop the affected works immediately until the violations are corrected and approved by a competent safety engineer.' }
    ]
  };
  /* تصنيف إرشادي فقط — القرار النهائي لمهندس السلامة المختص في الموقع */
  function riskLevel(percent, nonCompliant, lang) {
    const T = RISK[lang2(lang)];
    if (percent === null) return T[0];
    if (percent >= 90 && nonCompliant === 0) return T[1];
    if (percent >= 90) return T[2];
    if (percent >= 75) return T[3];
    if (percent >= 50) return T[4];
    return T[5];
  }
  function riskBand(percent, nonCompliant) {
    if (percent === null) return 'none';
    if (percent >= 90 && nonCompliant === 0) return 'excellent';
    if (percent >= 90) return 'good';
    if (percent >= 75) return 'fair';
    if (percent >= 50) return 'weak';
    return 'high';
  }

  function missingActions(answers, actions, scope) {
    answers = answers || {};
    const missing = [];
    for (const cat of scopedCategories(scope)) cat.items.forEach((item, i) => {
      const k = cat.id + ':' + i;
      if (answers[k] === 'no' && !(actions && actions[k] && actions[k].action && actions[k].action.trim())) missing.push({ key: k, category: cat.name, categoryEn: cat.nameEn, item, itemEn: cat.itemsEn ? cat.itemsEn[i] : item });
    });
    return missing;
  }

  /* ============ v3: سجلات الرصد بالكاميرا (ملاحظات ومخالفات) ============ */

  const SEVERITIES = ['عالية', 'متوسطة', 'منخفضة'];
  const SEVERITY_EN = { 'عالية': 'High', 'متوسطة': 'Medium', 'منخفضة': 'Low' };
  const DEADLINE_HOURS = { 'عالية': 24, 'متوسطة': 72, 'منخفضة': 168 };
  const RECORD_STATUSES = ['مفتوحة', 'قيد التصحيح', 'مغلقة', 'متأخرة'];
  const STATUS_EN = { 'مفتوحة': 'Open', 'قيد التصحيح': 'In Progress', 'مغلقة': 'Closed', 'متأخرة': 'Overdue' };

  function severityLabel(s, lang) { return lang2(lang) === 'en' ? (SEVERITY_EN[s] || '—') : (s || '—'); }
  function statusLabel(s, lang) { return lang2(lang) === 'en' ? (STATUS_EN[s] || '—') : (s || '—'); }
  function recordTypeLabel(r, lang) {
    if (lang2(lang) === 'en') return r.escalated ? 'Violation (Overdue)' : (r.kind === 'violation' ? 'Violation' : 'Observation');
    return r.escalated ? 'مخالفة (متأخرة)' : r.type;
  }

  function allItems(lang) {
    const out = [];
    CATEGORIES.forEach(cat => cat.items.forEach((text, i) => {
      out.push({ key: cat.id + ':' + i, category: cat.name, categoryEn: cat.nameEn, text, textEn: cat.itemsEn ? cat.itemsEn[i] : text, index: out.length + 1 });
    }));
    if (lang2(lang) === 'en') return out.map(x => ({ key: x.key, category: x.categoryEn, text: x.textEn, index: x.index, categoryAr: x.category, textAr: x.text }));
    return out;
  }
  const ITEMS_FLAT = allItems();

  function itemByKey(key) { return ITEMS_FLAT.find(x => x.key === key) || null; }

  function deadlineFor(severity, createdAtISO) {
    const h = DEADLINE_HOURS[severity] != null ? DEADLINE_HOURS[severity] : DEADLINE_HOURS['متوسطة'];
    const t = new Date(createdAtISO).getTime();
    if (isNaN(t)) return null;
    return new Date(t + h * 3600 * 1000).toISOString();
  }

  function createRecordFromFinding(finding, ctx) {
    ctx = ctx || {};
    const type = finding.type === 'مخالفة' ? 'مخالفة' : 'ملاحظة';
    const severity = SEVERITIES.includes(finding.severity) ? finding.severity : 'متوسطة';
    const createdAt = ctx.createdAt || new Date().toISOString();
    const item = finding.itemKey ? itemByKey(finding.itemKey) : null;
    return {
      id: ctx.id || ('rec-' + createdAt + '-' + Math.floor(Math.random() * 1e6)),
      kind: type === 'مخالفة' ? 'violation' : 'observation',
      type,
      description: (finding.description || '').trim(),
      severity,
      itemKey: item ? item.key : (finding.itemKey || null),
      itemText: item ? item.text : (finding.itemText || null),
      itemTextEn: item ? item.textEn : (finding.itemTextEn || null),
      category: item ? item.category : (finding.category || null),
      categoryEn: item ? item.categoryEn : (finding.categoryEn || null),
      owner: ctx.owner || '',
      frameId: ctx.frameId || null,
      frameHash: ctx.frameHash || null,
      source: ctx.source || 'manual',
      createdAt,
      dueAt: type === 'ملاحظة' ? deadlineFor(severity, createdAt) : null,
      status: 'مفتوحة',
      escalated: false,
      closedAt: null,
      afterFrameId: null,
      afterFrameHash: null
    };
  }

  function refreshRecord(record, nowISO) {
    const r = Object.assign({}, record);
    const now = new Date(nowISO || new Date().toISOString()).getTime();
    if (r.status !== 'مغلقة' && r.kind === 'observation' && r.dueAt && !isNaN(now) && now > new Date(r.dueAt).getTime()) {
      r.escalated = true;
      r.status = 'متأخرة';
    }
    r.effectiveKind = (r.kind === 'violation' || r.escalated) ? 'violation' : 'observation';
    r.displayType = r.escalated ? 'مخالفة (متأخرة)' : r.type;
    r.displayTypeEn = r.escalated ? 'Violation (Overdue)' : (r.kind === 'violation' ? 'Violation' : 'Observation');
    return r;
  }
  function refreshRecords(records, nowISO) { return (records || []).map(r => refreshRecord(r, nowISO)); }

  function setRecordStatus(record, status) {
    if (!RECORD_STATUSES.includes(status) || status === 'متأخرة') return null;
    if (record.status === 'مغلقة') return null;
    return Object.assign({}, record, { status });
  }

  function closeRecord(record, ctx) {
    ctx = ctx || {};
    if (!ctx.afterFrameId) return { ok: false, error: 'الإغلاق يتطلب صورة «بعد» موثقة.', errorEn: 'Closing requires a documented "after" photo.' };
    if (record.status === 'مغلقة') return { ok: false, error: 'السجل مغلق بالفعل.', errorEn: 'This record is already closed.' };
    return { ok: true, record: Object.assign({}, record, {
      status: 'مغلقة', closedAt: ctx.closedAt || new Date().toISOString(),
      afterFrameId: ctx.afterFrameId, afterFrameHash: ctx.afterFrameHash || null
    }) };
  }

  function summarizeRecords(records, nowISO) {
    const list = refreshRecords(records, nowISO);
    const obs = list.filter(r => r.effectiveKind === 'observation');
    const vio = list.filter(r => r.effectiveKind === 'violation');
    const count = (arr, st) => arr.filter(r => r.status === st).length;
    return {
      total: list.length,
      observations: { total: obs.length, open: count(obs, 'مفتوحة'), inProgress: count(obs, 'قيد التصحيح'), closed: count(obs, 'مغلقة') },
      violations: { total: vio.length, open: count(vio, 'مفتوحة') + count(vio, 'متأخرة'), inProgress: count(vio, 'قيد التصحيح'), closed: count(vio, 'مغلقة'), escalated: vio.filter(r => r.escalated).length }
    };
  }


  /* إعادة الصياغة مرحلة ٢: قائمة إجراءات موحدة مجمعة متأخرة←مستحقة قريبًا←مفتوحة←مغلقة.
     من بيانات الجهاز فقط: سجلات الملاحظات/المخالفات + بنود الفحص غير المطابقة بخطط تصحيحها.
     المتأخر: سجل مصعّد/تجاوز مهلته، أو بند تصحيح تجاوز تاريخ استحقاقه. المستحق قريبًا: مخالفة فورية
     بلا مهلة، أو استحقاق خلال ٤٨ ساعة. الفرز داخل المجموعة بالاستحقاق الأقرب أولًا. */
  function groupActions(records, answers, actions, nowISO) {
    const now = new Date(nowISO || new Date().toISOString()).getTime();
    const SOON = 48 * 3600 * 1000;
    const groups = { overdue: [], soon: [], open: [], closed: [] };
    for (const r of refreshRecords(records, nowISO)) {
      const dueMs = r.dueAt ? new Date(r.dueAt).getTime() : null;
      let g;
      if (r.status === 'مغلقة') g = 'closed';
      else if (r.escalated || r.status === 'متأخرة' || (dueMs != null && dueMs < now)) g = 'overdue';
      else if (r.kind === 'violation' || (dueMs != null && dueMs - now <= SOON)) g = 'soon';
      else g = 'open';
      groups[g].push({ kind: 'record', record: r, dueMs: dueMs == null ? (g === 'soon' ? now : Number.MAX_SAFE_INTEGER) : dueMs });
    }
    const missKeys = new Set(missingActions(answers || {}, actions || {}).map(m => m.key));
    for (const cat of CATEGORIES) cat.items.forEach((item, i) => {
      const k = cat.id + ':' + i;
      if (!answers || answers[k] !== 'no') return;
      const a = (actions || {})[k] || {};
      const dueMs = a.due ? new Date(a.due + 'T23:59:59').getTime() : null;
      let g;
      if (dueMs != null && !isNaN(dueMs) && dueMs < now) g = 'overdue';
      else if (dueMs != null && !isNaN(dueMs) && dueMs - now <= SOON) g = 'soon';
      else g = 'open';
      groups[g].push({ kind: 'corr', key: k, cat, index: i, action: a, documented: !missKeys.has(k),
        dueMs: (dueMs == null || isNaN(dueMs)) ? Number.MAX_SAFE_INTEGER : dueMs });
    });
    for (const g of Object.keys(groups)) groups[g].sort((x, y) => x.dueMs - y.dueMs);
    return { groups, overdueCount: groups.overdue.length,
      total: groups.overdue.length + groups.soon.length + groups.open.length + groups.closed.length };
  }

  /* مرحلة ٣: بطاقة «يحتاج انتباهك» في الشاشة الأولى — المتأخرة أولًا ثم المستحقة اليوم/غدًا
     (مجموعة soon = مخالفة فورية أو استحقاق خلال ٤٨ ساعة)، أخطر ٣ بنود افتراضيًا.
     من بيانات الجهاز فقط — لا خادم ولا إشعارات. */
  function attentionItems(records, answers, actions, nowISO, limit) {
    const res = groupActions(records, answers, actions, nowISO);
    const tagged = res.groups.overdue.map(it => Object.assign({ attention: 'overdue' }, it))
      .concat(res.groups.soon.map(it => Object.assign({ attention: 'soon' }, it)));
    const n = limit == null ? 3 : limit;
    return { items: tagged.slice(0, n), overdueCount: res.groups.overdue.length,
      soonCount: res.groups.soon.length, totalAttention: tagged.length,
      openCount: res.groups.open.length, closedCount: res.groups.closed.length };
  }

  const SEV_FROM_EN = { high: 'عالية', medium: 'متوسطة', moderate: 'متوسطة', low: 'منخفضة' };
  function normalizeFinding(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const typeRaw = raw.type != null ? raw.type : raw['نوع'];
    const descRaw = raw.description != null ? raw.description : raw['وصف'];
    const sevRaw = raw.severity != null ? raw.severity : raw['خطورة'];
    const itemRaw = raw.item != null ? raw.item : (raw.itemKey != null ? raw.itemKey : raw['بند']);
    const description = typeof descRaw === 'string' ? descRaw.trim() : '';
    if (!description) return null;
    let item = null;
    if (typeof itemRaw === 'number' && itemRaw >= 1 && itemRaw <= ITEMS_FLAT.length) item = ITEMS_FLAT[itemRaw - 1];
    else if (typeof itemRaw === 'string') {
      const q = itemRaw.trim();
      item = ITEMS_FLAT.find(x => x.key === q) || ITEMS_FLAT.find(x => x.text === q) || ITEMS_FLAT.find(x => x.textEn === q) || null;
    }
    const sev = SEVERITIES.includes(sevRaw) ? sevRaw : (SEV_FROM_EN[String(sevRaw || '').toLowerCase()] || 'متوسطة');
    const isVio = typeRaw === 'مخالفة' || String(typeRaw || '').toLowerCase() === 'violation';
    return {
      type: isVio ? 'مخالفة' : 'ملاحظة',
      description,
      severity: sev,
      itemKey: item ? item.key : null,
      itemText: item ? item.text : null,
      itemTextEn: item ? item.textEn : null,
      category: item ? item.category : null,
      categoryEn: item ? item.categoryEn : null
    };
  }

  function parseAiFindings(text) {
    if (!text || typeof text !== 'string') return { findings: [], rejected: 0, error: 'رد فارغ', errorEn: 'empty response' };
    let jsonStr = text.trim();
    const fence = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fence) jsonStr = fence[1].trim();
    else {
      const s = jsonStr.indexOf('['), e = jsonStr.lastIndexOf(']');
      if (s >= 0 && e > s) jsonStr = jsonStr.slice(s, e + 1);
    }
    let parsed;
    try { parsed = JSON.parse(jsonStr); } catch (err) { return { findings: [], rejected: 0, error: 'تعذر تحليل JSON', errorEn: 'could not parse JSON' }; }
    if (parsed && !Array.isArray(parsed) && Array.isArray(parsed.findings)) parsed = parsed.findings;
    if (!Array.isArray(parsed)) return { findings: [], rejected: 0, error: 'الرد ليس قائمة', errorEn: 'response is not a list' };
    const findings = [];
    let rejected = 0;
    for (const raw of parsed) { const n = normalizeFinding(raw); if (n) findings.push(n); else rejected++; }
    return { findings, rejected, error: null };
  }

  function recordLine(r, lang) {
    const en = lang2(lang) === 'en';
    const flat = r.itemKey ? itemByKey(r.itemKey) : null;
    const itemTxt = en ? (r.itemTextEn || (flat ? flat.textEn : null)) : r.itemText;
    const catTxt = en ? (r.categoryEn || (flat ? flat.categoryEn : null)) : r.category;
    const parts = [];
    if (en) {
      parts.push('- [' + recordTypeLabel(r, 'en') + ' — Severity ' + severityLabel(r.severity, 'en') + ' — Status: ' + statusLabel(r.status, 'en') + '] ' + r.description);
      if (itemTxt) parts.push('    Item: [' + (catTxt || '') + '] ' + itemTxt);
      parts.push('    Detected: ' + (r.createdAt || '—') + (r.dueAt ? ' | Correction deadline: ' + r.dueAt : ' | Immediate danger — no deadline') + (r.owner ? ' | Responsible: ' + r.owner : ''));
      if (r.frameHash) parts.push('    Capture photo fingerprint: ' + String(r.frameHash).slice(0, 16) + '…');
      if (r.status === 'مغلقة') parts.push('    Closed: ' + (r.closedAt || '—') + (r.afterFrameHash ? ' | "After" photo fingerprint: ' + String(r.afterFrameHash).slice(0, 16) + '…' : ''));
    } else {
      parts.push('- [' + r.displayType + ' — خطورة ' + r.severity + ' — الحالة: ' + r.status + '] ' + r.description);
      if (r.itemText) parts.push('    البند: [' + (r.category || '') + '] ' + r.itemText);
      parts.push('    رُصدت: ' + (r.createdAt || '—') + (r.dueAt ? ' | مهلة التصحيح حتى: ' + r.dueAt : ' | خطر مباشر فوري — بلا مهلة') + (r.owner ? ' | المسؤول: ' + r.owner : ''));
      if (r.frameHash) parts.push('    بصمة صورة الرصد: ' + String(r.frameHash).slice(0, 16) + '…');
      if (r.status === 'مغلقة') parts.push('    أُغلقت: ' + (r.closedAt || '—') + (r.afterFrameHash ? ' | بصمة صورة «بعد»: ' + String(r.afterFrameHash).slice(0, 16) + '…' : ''));
    }
    return parts.join('\n');
  }

  function buildObservationReport(records, nowISO, lang) {
    const en = lang2(lang) === 'en';
    const list = refreshRecords(records, nowISO);
    const sum = summarizeRecords(records, nowISO);
    const obs = list.filter(r => r.effectiveKind === 'observation');
    const vio = list.filter(r => r.effectiveKind === 'violation');
    const out = [];
    if (en) {
      out.push('Camera monitoring — observations & violations:');
      out.push('Total records: ' + sum.total + ' — Observations: ' + sum.observations.total + ' — Violations: ' + sum.violations.total + ' (of which escalated from overdue observations: ' + sum.violations.escalated + ')');
      out.push('');
      out.push('Observations list (' + obs.length + '):');
      if (obs.length) obs.forEach(r => out.push(recordLine(r, 'en'))); else out.push('- None');
      out.push('');
      out.push('Violations list (' + vio.length + '):');
      if (vio.length) vio.forEach(r => out.push(recordLine(r, 'en'))); else out.push('- None');
    } else {
      out.push('رصد الكاميرا — الملاحظات والمخالفات:');
      out.push('إجمالي السجلات: ' + sum.total + ' — ملاحظات: ' + sum.observations.total + ' — مخالفات: ' + sum.violations.total + ' (منها مصعّدة من ملاحظات متأخرة: ' + sum.violations.escalated + ')');
      out.push('');
      out.push('قائمة الملاحظات (' + obs.length + '):');
      if (obs.length) obs.forEach(r => out.push(recordLine(r))); else out.push('- لا شيء');
      out.push('');
      out.push('قائمة المخالفات (' + vio.length + '):');
      if (vio.length) vio.forEach(r => out.push(recordLine(r))); else out.push('- لا شيء');
    }
    return out.join('\n');
  }

  /* ============ v6: ترخيص HSEye — أكواد موقعة ECDSA P-256 ============
     الكود: HSEYE-XXXXXX-XXXXXX-... مقاطع Base32-Crockford من 6 أحرف.
     البنية: حمولة 6 بايتات [إصدار=1، فئة، 4 بايتات رقم تسلسلي] + توقيع ECDSA خام (64 بايتًا).
     التوقيع الحقيقي لا يُضغط في 12 حرفًا؛ أول مقطعين هما معرّف الترخيص الظاهر الحامل للفئة
     والرقم التسلسلي، وبقية المقاطع هي التوقيع. المفتاح الخاص خارج التطبيق نهائيًا (أداة توليد محلية). */
  const LICENCE_PUBLIC_JWK = { kty: 'EC', crv: 'P-256', x: 'MQos_Y63QRZE65foMJoXwSg3hq3Hc4pU3D0i2sBRhjU', y: 'b9vJkxYMmwu8AL24QsMs40emfErNZfw9Q9yRWjfRdqU' };
  const LICENCE_TIERS = {
    basic: { code: 1, ar: 'الأساسية', en: 'Basic' },
    pro: { code: 2, ar: 'الاحترافية', en: 'Professional' },
    consultant: { code: 3, ar: 'الاستشارية', en: 'Consultant' }
  };
  const LICENCE_TIER_BY_CODE = { 1: 'basic', 2: 'pro', 3: 'consultant' };
  const DEMO_RECORD_LIMIT = 10;
  /* Two paid plans only (2026-12-28): Basic + Professional.
     Legacy consultant codes/records (tier code 3) convert to Professional
     with everything included — no module or data is deleted. */
  function normalizeTier(tier) {
    if (tier === 'basic') return 'basic';
    if (tier === 'pro' || tier === 'consultant') return 'pro';
    return 'demo';
  }
  const B32_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

  function b32decode(str) {
    let bits = 0, val = 0; const out = [];
    for (const ch of str) {
      const v = B32_ALPHABET.indexOf(ch);
      if (v < 0) return null;
      val = (val << 5) | v; bits += 5;
      if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; }
    }
    return new Uint8Array(out);
  }
  function normalizeLicenceCode(code) {
    if (typeof code !== 'string') return '';
    /* Engineers paste the code with surrounding text (generator comment,
       WhatsApp line) — extract the HSEYE token itself, never reject the
       paste for extra words around a valid code. */
    const m = code.toUpperCase().match(/HSEYE(?:-[0-9A-Z]{1,6})+/);
    const raw = m ? m[0] : code;
    return raw.toUpperCase().replace(/[\s-]/g, '').replace(/^HSEYE/, '');
  }
  /* v1 payload: [1, tier, serial4] = annual buyer code, plan devices.
     v2 payload: [2, tier, serial4, durationDays u16, deviceLimit u8] —
     duration/devices are inside the signature, so a trainer trial code
     (Pro, 30 days, 1 device) cannot be edited into a buyer code.
     The shared link alone never opens the full program: no valid signed
     code on this device = limited stamped demo (see tierFeatures). */
  function parseLicenceCode(code) {
    const clean = normalizeLicenceCode(code);
    if (!clean || (clean.length !== 112 && clean.length !== 117)) return null;
    const bytes = b32decode(clean);
    if (!bytes) return null;
    const tier = LICENCE_TIER_BY_CODE[bytes[1]];
    if (!tier) return null;
    const serial = Array.from(bytes.slice(2, 6)).map(b => b.toString(16).padStart(2, '0')).join('');
    if (bytes[0] === 1 && bytes.length === 70) {
      return { tier, effectiveTier: normalizeTier(tier), serial, durationDays: 365,
        deviceLimit: normalizeTier(tier) === 'basic' ? 2 : 3,
        payload: bytes.slice(0, 6), signature: bytes.slice(6, 70) };
    }
    if (bytes[0] === 2 && bytes.length === 73) {
      const durationDays = (bytes[6] << 8) | bytes[7];
      const deviceLimit = bytes[8];
      // durationDays 0 = permanent owner licence (signed by owner key only).
      if (!((durationDays === 0 || (durationDays >= 1 && durationDays <= 3660))) || !(deviceLimit >= 1 && deviceLimit <= 10)) return null;
      return { tier, effectiveTier: normalizeTier(tier), serial, durationDays, permanent: durationDays === 0, deviceLimit,
        payload: bytes.slice(0, 9), signature: bytes.slice(9, 73) };
    }
    return null;
  }
  let _licPubKeyPromise = null;
  function licencePublicKey() {
    const c = globalThis.crypto;
    if (!c || !c.subtle) return Promise.reject(new Error('WebCrypto unavailable'));
    if (!_licPubKeyPromise) {
      _licPubKeyPromise = c.subtle.importKey('jwk',
        { kty: LICENCE_PUBLIC_JWK.kty, crv: LICENCE_PUBLIC_JWK.crv, x: LICENCE_PUBLIC_JWK.x, y: LICENCE_PUBLIC_JWK.y, ext: true },
        { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    }
    return _licPubKeyPromise;
  }
  async function verifyLicenceCode(code) {
    const p = parseLicenceCode(code);
    if (!p) return { valid: false, reason: 'format' };
    try {
      const key = await licencePublicKey();
      const ok = await globalThis.crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, p.signature, p.payload);
      return ok ? { valid: true, tier: p.tier, effectiveTier: p.effectiveTier, serial: p.serial, durationDays: p.durationDays, permanent: !!p.permanent, deviceLimit: p.deviceLimit } : { valid: false, reason: 'signature' };
    } catch (e) { return { valid: false, reason: 'crypto' }; }
  }
  async function activateLicence(code, deviceFp, nowISO, existing) {
    const v = await verifyLicenceCode(code);
    if (!v.valid) return { ok: false, error: 'invalid' };
    if (existing && existing.serial === v.serial && existing.deviceFp && deviceFp && existing.deviceFp !== deviceFp) {
      return { ok: false, error: 'device' };
    }
    const activatedAt = nowISO || new Date().toISOString();
    const permanent = !!v.permanent;
    const durationDays = permanent ? 0 : (v.durationDays || 365);
    const exp = permanent ? null : new Date(new Date(activatedAt).getTime() + durationDays * 86400000);
    return { ok: true, record: { tier: v.effectiveTier, issuedTier: v.tier, serial: v.serial, deviceFp: deviceFp || null,
      durationDays, permanent, deviceLimit: v.deviceLimit || (v.effectiveTier === 'basic' ? 2 : 3),
      activatedAt, expiresAt: exp ? exp.toISOString() : null } };
  }
  function licenceStatus(record, deviceFp, nowISO) {
    if (!record || !record.tier || !LICENCE_TIERS[record.tier]) return { active: false, tier: 'demo', reason: 'none' };
    const effectiveTier = normalizeTier(record.tier);
    if (record.deviceFp && deviceFp && record.deviceFp !== deviceFp) return { active: false, tier: 'demo', reason: 'device', savedTier: effectiveTier, issuedTier: record.tier, expiresAt: record.expiresAt || null };
    const now = new Date(nowISO || new Date().toISOString()).getTime();
    if (!record.permanent && record.expiresAt && !isNaN(now) && now > new Date(record.expiresAt).getTime()) return { active: false, tier: 'demo', reason: 'expired', savedTier: effectiveTier, issuedTier: record.tier, expiresAt: record.expiresAt };
    return { active: true, tier: effectiveTier, issuedTier: record.tier, reason: 'active', permanent: !!record.permanent, expiresAt: record.permanent ? null : (record.expiresAt || null) };
  }
  /* Basic: daily inspection + name/logo/signature + own forms up to 5 +
     3 projects + 2 devices for the same person; no AI, no advanced
     modules, no analytics. Professional (incl. legacy consultant):
     everything + 3 devices. Demo keeps its existing trial limits/stamp
     and never deletes or blocks reading/exporting existing data. */
  function tierFeatures(tier) {
    const t = normalizeTier(tier);
    if (t === 'basic') return { tier: t, dailyInspection: true, ai: false, whiteLabel: true, brand: true, signature: true,
      advancedModules: false, analytics: false, projectLimit: 3, formLimit: 5, deviceLimit: 2,
      recordLimit: null, demoStamp: false, readExportLegacy: true };
    if (t === 'pro') return { tier: t, dailyInspection: true, ai: true, whiteLabel: true, brand: true, signature: true,
      advancedModules: true, analytics: true, projectLimit: null, formLimit: null, deviceLimit: 3,
      recordLimit: null, demoStamp: false, readExportLegacy: true };
    /* Link-only demo (owner gate 2026-12-29): daily inspection, camera,
       actions and a stamped report only. Advanced modules, documents
       library, AI and analytics stay locked until a signed activation
       code for this buyer/trainer is entered; older data stays readable. */
    return { tier: 'demo', dailyInspection: true, ai: false, whiteLabel: false, brand: false, signature: true,
      advancedModules: false, analytics: false, projectLimit: 1, formLimit: 1, deviceLimit: 0,
      recordLimit: DEMO_RECORD_LIMIT, demoStamp: true, readExportLegacy: true };
  }
  function featureAllowed(tier, feature) { return tierFeatures(tier)[feature] === true; }
  /* count = existing items. Over-limit legacy data stays readable/exportable;
     only adding a new item is refused. */
  function planLimitState(tier, kind, count) {
    const f = tierFeatures(tier);
    const limit = kind === 'projects' ? f.projectLimit : kind === 'forms' ? f.formLimit
      : kind === 'devices' ? f.deviceLimit : kind === 'records' ? f.recordLimit : null;
    const used = Math.max(0, parseInt(count, 10) || 0);
    return { tier: f.tier, kind, limit, used, remaining: limit == null ? null : Math.max(0, limit - used),
      over: limit != null && used > limit, canAdd: limit == null || used < limit, readExportLegacy: true };
  }
  function tierLabel(tier, lang) {
    const t = normalizeTier(tier);
    if (lang2(lang) === 'en') return t === 'demo' ? 'Demo' : LICENCE_TIERS[t].en;
    return t === 'demo' ? 'تجريبية' : LICENCE_TIERS[t].ar;
  }

  /* ============ التقرير الكامل (بلغة الواجهة) ============ */
  function buildReport(info, answers, notes, actions, records, nowISO, lang, opts) {
    const en = lang2(lang) === 'en';
    opts = opts || {};
    actions = actions || {};
    const scopeCats = scopedCategories(opts.scope);
    const s = computeScore(answers, opts.scope);
    const risk = riskLevel(s.percent, s.nonCompliant, en ? 'en' : 'ar');
    const cats = computeCategoryScores(answers, opts.scope);
    const out = [];
    if (en) {
      if (opts.companyName) out.push(String(opts.companyName));
      out.push('Safety Inspection Report — HSEye (Assistive tool — does not replace the employer\u2019s safety system)');
      if (opts.demo) out.push('*** DEMO — HSEye Demo: this report was produced with the demo version — not an official record ***');
      out.push('Site / Project: ' + (info.site || '—'));
      out.push('Date: ' + (info.date || '—'));
      out.push('Inspector: ' + (info.inspector || '—'));
      out.push('Inspection scope: ' + scopeLabel(opts.scope, 'en') + ' (' + s.total + ' items)');
      out.push('');
      out.push('Score: ' + (s.percent === null ? 'No items assessed yet' : s.percent + '%') +
        ' — Compliant items: ' + s.compliant + ' of ' + s.applicable + ', Non-compliant: ' + s.nonCompliant +
        ', Assessed items: ' + s.answered + ' of ' + s.total + (s.complete ? '' : ' (incomplete inspection)'));
      out.push('Overall rating (indicative): ' + risk.level + ' — ' + risk.advice);
      out.push('');
      out.push('Section results:');
      for (const c of cats) out.push('- ' + c.nameEn + ': ' + (c.percent === null ? '—' : c.percent + '%') + ' (' + c.compliant + '/' + c.applicable + ')');
      out.push('');
      out.push('Non-compliant items & corrective action plan:');
      let any = false;
      for (const cat of scopeCats) {
        for (let i = 0; i < cat.items.length; i++) {
          const k = cat.id + ':' + i;
          if (answers[k] === 'no') {
            any = true;
            out.push('- [' + cat.nameEn + '] ' + cat.itemsEn[i]);
            const a = actions[k];
            if (a && (a.action || a.priority || a.due || a.owner)) {
              out.push('    Corrective action: ' + (a.action || '—') + ' | Priority: ' + priorityLabel(a.priority, 'en') + ' | Responsible: ' + (a.owner || '—') + ' | Due: ' + (a.due || '—'));
            } else {
              out.push('    Corrective action: Not documented yet — must be documented before closing this report.');
            }
          }
        }
      }
      if (!any) out.push('- None');
      out.push('');
      out.push('Details by section:');
      for (const cat of scopeCats) {
        out.push('[' + cat.nameEn + ']');
        for (let i = 0; i < cat.items.length; i++) {
          const v = answers[cat.id + ':' + i];
          const label = v === 'ok' ? 'Compliant' : v === 'no' ? 'Non-compliant' : v === 'na' ? 'Not applicable' : 'Not assessed';
          out.push('  - ' + cat.itemsEn[i] + ' → ' + label);
        }
      }
      if (notes && notes.trim()) { out.push(''); out.push('Inspector notes:'); out.push(notes.trim()); }
      if (records) { out.push(''); out.push(buildObservationReport(records, nowISO, 'en')); }
      if (opts.demo) { out.push(''); out.push('*** DEMO — HSEye Demo: this report was produced with the demo version — not an official record ***'); }
      out.push('');
      out.push('Disclaimer: This tool is an aid for documentation and training. It does not replace the approval of a competent safety engineer, the employer\u2019s safety management system, or the requirements of the competent authorities.');
      return out.join('\n') + '\n';
    }
    if (opts.companyName) out.push(String(opts.companyName));
    out.push('تقرير تفتيش سلامة — عين السلامة HSEye (أداة مساعدة — لا يحل محل نظام صاحب العمل)');
    if (opts.demo) out.push('*** نسخة تجريبية — HSEye Demo: هذا التقرير صادر من النسخة التجريبية — ليس سجلًا رسميًا ***');
    out.push('الموقع: ' + (info.site || '—'));
    out.push('التاريخ: ' + (info.date || '—'));
    out.push('المفتش: ' + (info.inspector || '—'));
    out.push('نطاق التفتيش: ' + scopeLabel(opts.scope, 'ar') + ' (' + s.total + ' بندًا)');
    out.push('');
    out.push('النتيجة: ' + (s.percent === null ? 'لا بنود مقيمة بعد' : s.percent + '%') +
      ' — بنود مطابقة: ' + s.compliant + ' من ' + s.applicable + '، غير مطابقة: ' + s.nonCompliant +
      '، بنود مقيمة: ' + s.answered + ' من ' + s.total + (s.complete ? '' : ' (تفتيش غير مكتمل)'));
    out.push('تصنيف الحالة (إرشادي): ' + risk.level + ' — ' + risk.advice);
    out.push('');
    out.push('نتائج الأقسام:');
    for (const c of cats) out.push('- ' + c.name + ': ' + (c.percent === null ? '—' : c.percent + '%') + ' (' + c.compliant + '/' + c.applicable + ')');
    out.push('');
    out.push('البنود غير المطابقة وخطة التصحيح:');
    let any = false;
    for (const cat of scopeCats) {
      for (let i = 0; i < cat.items.length; i++) {
        const k = cat.id + ':' + i;
        if (answers[k] === 'no') {
          any = true;
          out.push('- [' + cat.name + '] ' + cat.items[i]);
          const a = actions[k];
          if (a && (a.action || a.priority || a.due || a.owner)) {
            out.push('    الإجراء التصحيحي: ' + (a.action || '—') + ' | الأولوية: ' + (a.priority || '—') + ' | المسؤول: ' + (a.owner || '—') + ' | الاستحقاق: ' + (a.due || '—'));
          } else {
            out.push('    الإجراء التصحيحي: غير موثق بعد — يجب توثيقه قبل إغلاق التقرير.');
          }
        }
      }
    }
    if (!any) out.push('- لا شيء');
    out.push('');
    out.push('التفاصيل حسب القسم:');
    for (const cat of scopeCats) {
      out.push('[' + cat.name + ']');
      for (let i = 0; i < cat.items.length; i++) {
        const v = answers[cat.id + ':' + i];
        const label = v === 'ok' ? 'مطابق' : v === 'no' ? 'غير مطابق' : v === 'na' ? 'لا ينطبق' : 'غير مقيم';
        out.push('  - ' + cat.items[i] + ' ← ' + label);
      }
    }
    if (notes && notes.trim()) { out.push(''); out.push('ملاحظات المفتش:'); out.push(notes.trim()); }
    if (records) { out.push(''); out.push(buildObservationReport(records, nowISO, 'ar')); }
    if (opts.demo) { out.push(''); out.push('*** نسخة تجريبية — HSEye Demo: هذا التقرير صادر من النسخة التجريبية — ليس سجلًا رسميًا ***'); }
    out.push('');
    out.push('تنبيه: هذه الأداة مساعدة للتوثيق والتدريب، ولا تغني عن اعتماد مهندس سلامة مختص ولا عن أنظمة صاحب العمل واشتراطات الجهات المختصة.');
    return out.join('\n') + '\n';
  }

  /* ============ التقرير المصمم v2 (QC-2026-269 معتمد من المالك 2026-12-19) ============
     بنية تقارير الشركات المعتمدة مطبقة أصلًا: ضبط مستند، هدف/نطاق/معايير، مؤشرات،
     استنتاج، ملاحظات OBS بصيغة متطلب/دليل/فجوة/إجراء/مسؤول/موعد/تحقق، نتائج فئات،
     تفاصيل، سلسلة اعتماد، توزيع وسرية. الشعار أعلى، ختم التجريبي في الديمو،
     والمرفقات تبقى آخر صفحة خارج هذا الجزء. كل مدخلات المستخدم مهربة. */
  function escHtml(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function buildReportHtml(info, answers, notes, actions, records, nowISO, lang, opts) {
    const en = lang2(lang) === 'en';
    opts = opts || {}; actions = actions || {}; info = info || {}; answers = answers || {};
    const scopeCats = scopedCategories(opts.scope);
    const s = computeScore(answers, opts.scope);
    const risk = riskLevel(s.percent, s.nonCompliant, en ? 'en' : 'ar');
    const cats = computeCategoryScores(answers, opts.scope);
    const t = en ? {
      brand: 'HSEye', tag: 'The safety engineer\u2019s eye on site — capture it, document it, close it.',
      stamp: 'DEMO — HSEye Demo', title: 'Site Safety Inspection Report',
      sub: 'Assistive tool — does not replace the employer\u2019s safety system or competent-engineer approval.',
      site: 'Site / Project', date: 'Inspection date', inspector: 'Inspector', rev: 'Revision',
      status: 'Status', complete: 'Complete inspection', incomplete: 'Incomplete inspection',
      type: 'Report type', typeVal: 'Safety inspection', company: 'Company',
      objective: 'Objective, scope & criteria',
      objectiveVal: 'Verify site safety controls against the inspection checklist criteria, record evidence-based findings, and agree corrective actions with owners and due dates. Scope: the assessed checklist sections below; unassessed items are shown as such and are not claimed compliant.',
      kScore: 'Compliance score', kOk: 'Compliant', kBad: 'Non-compliant', kOpen: 'Assessed items',
      conclusion: 'Conclusion', rating: 'Overall rating (indicative)',
      cats: 'Section results', section: 'Section', result: 'Result', counts: 'Compliant / applicable',
      findings: 'Findings & corrective action plan', none: 'No non-compliant items recorded.',
      requirement: 'Requirement', evidence: 'Evidence', gap: 'Gap',
      evidenceVal: 'Item assessed non-compliant during this inspection.',
      action: 'Corrective action', actionMissing: 'Not documented yet — must be documented before closing this report.',
      priority: 'Priority', owner: 'Responsible', due: 'Due date',
      verification: 'Verification method', verificationVal: 'Field re-inspection / after-photo at closure.',
      details: 'Details by section', item: 'Item', verdict: 'Verdict',
      ok: 'Compliant', no: 'Non-compliant', na: 'Not applicable', un: 'Not assessed',
      notes: 'Inspector notes', observations: 'Observation records',
      approval: 'Approval chain', role: 'Role', name: 'Name', sign: 'Signature / date',
      roles: ['Prepared by — Safety Engineer', 'Reviewed by — HSE Manager',
        'Acknowledged — Project / Site Manager', 'Follow-up approved — Consultant HSE Engineer',
        'Seen by — Client Representative (when required)'],
      distribution: 'Distribution & confidentiality',
      distributionVal: 'Distribution: project management, HSE department and the parties named in the approval chain. This report documents the inspection at its date and location; statutory incident notifications, where required, remain a separate duty and are not replaced by this report.',
      demoNote: '*** DEMO — HSEye Demo: this report was produced with the demo version — not an official record ***',
      disclaimer: 'Disclaimer: This tool is an aid for documentation and training. It does not replace the approval of a competent safety engineer, the employer\u2019s safety management system, or the requirements of the competent authorities.'
    } : {
      brand: 'عين السلامة | HSEye', tag: 'عين مهندس السلامة في الموقع: صوّر، وثّق، وتابع حتى الإغلاق',
      stamp: 'نسخة تجريبية — HSEye Demo', title: 'تقرير تفتيش سلامة موقع',
      sub: 'أداة مساعدة — لا تحل محل نظام صاحب العمل ولا اعتماد مهندس سلامة مختص.',
      site: 'الموقع / المشروع', date: 'تاريخ التفتيش', inspector: 'المفتش', rev: 'المراجعة',
      status: 'الحالة', complete: 'تفتيش مكتمل', incomplete: 'تفتيش غير مكتمل',
      type: 'نوع التقرير', typeVal: 'تفتيش سلامة', company: 'الشركة',
      objective: 'الهدف والنطاق والمعايير',
      objectiveVal: 'التحقق من ضوابط السلامة في الموقع مقابل معايير قائمة التفتيش، وتسجيل الملاحظات بالأدلة، والاتفاق على إجراءات تصحيحية بمسؤول وموعد إغلاق. النطاق: أقسام القائمة المقيمة أدناه؛ والبنود غير المقيمة تظهر كما هي ولا تُدعى مطابقتها.',
      kScore: 'نسبة المطابقة', kOk: 'بنود مطابقة', kBad: 'غير مطابقة', kOpen: 'بنود مقيمة',
      conclusion: 'الاستنتاج', rating: 'تصنيف الحالة (إرشادي)',
      cats: 'نتائج الأقسام', section: 'القسم', result: 'النتيجة', counts: 'مطابق / منطبق',
      findings: 'الملاحظات وخطة الإجراءات التصحيحية', none: 'لا بنود غير مطابقة مسجلة.',
      requirement: 'المتطلب', evidence: 'الدليل', gap: 'الفجوة',
      evidenceVal: 'بند قُيّم غير مطابق أثناء هذا التفتيش.',
      action: 'الإجراء التصحيحي', actionMissing: 'غير موثق بعد — يجب توثيقه قبل إغلاق هذا التقرير.',
      priority: 'الأولوية', owner: 'المسؤول', due: 'موعد الإغلاق',
      verification: 'طريقة التحقق', verificationVal: 'إعادة فحص ميداني / صورة بعد عند الإغلاق.',
      details: 'التفاصيل حسب القسم', item: 'البند', verdict: 'الحكم',
      ok: 'مطابق', no: 'غير مطابق', na: 'لا ينطبق', un: 'غير مقيم',
      notes: 'ملاحظات المفتش', observations: 'سجلات الملاحظات',
      approval: 'سلسلة الاعتماد', role: 'الدور', name: 'الاسم', sign: 'التوقيع / التاريخ',
      roles: ['أعدّه — مهندس السلامة', 'راجعه — مدير السلامة',
        'استلمه وأقرّ بالإجراءات — مدير المشروع / الموقع', 'راجع واعتمد المتابعة — مهندس سلامة الاستشاري',
        'اطّلع عليه — ممثل المالك عند الحاجة'],
      distribution: 'التوزيع والسرية',
      distributionVal: 'التوزيع: إدارة المشروع وقسم السلامة والأطراف المذكورة في سلسلة الاعتماد. يوثق هذا التقرير التفتيش في تاريخه وموقعه؛ والإخطارات القانونية عن الحوادث عند وجوبها واجب منفصل لا يحل هذا التقرير محله.',
      demoNote: '*** نسخة تجريبية — HSEye Demo: هذا التقرير صادر من النسخة التجريبية — ليس سجلًا رسميًا ***',
      disclaimer: 'تنبيه: هذه الأداة مساعدة للتوثيق والتدريب، ولا تغني عن اعتماد مهندس سلامة مختص ولا عن أنظمة صاحب العمل واشتراطات الجهات المختصة.'
    };
    const dash = '—';
    const meta = [
      [t.site, info.site || dash], [t.date, info.date || dash],
      [t.inspector, info.inspector || dash], [t.type, t.typeVal],
      [t.status, s.complete ? t.complete : t.incomplete], [t.rev, '1']
    ];
    if (opts.companyName) meta.unshift([t.company, opts.companyName]);
    meta.splice(meta.length - 2, 0, [en ? 'Inspection scope' : 'نطاق التفتيش',
      scopeLabel(opts.scope, en ? 'en' : 'ar') + ' (' + s.total + (en ? ' items' : ' بندًا') + ')']);
    let h = '<div class="rpt" dir="' + (en ? 'ltr' : 'rtl') + '">';
    h += '<div class="rpt-head"><img class="rpt-logo" src="logo-full-2026.svg" alt="">' +
      '<div class="rpt-brandwrap"><div class="rpt-brand">' + escHtml(t.brand) + '</div>' +
      '<div class="rpt-tag">' + escHtml(t.tag) + '</div></div>' +
      (opts.demo ? '<span class="rpt-stamp">' + escHtml(t.stamp) + '</span>' : '') + '</div>';
    h += '<h2 class="rpt-title">' + escHtml(t.title) + '</h2><p class="rpt-sub">' + escHtml(t.sub) + '</p>';
    if (opts.demo) h += '<p class="rpt-demo">' + escHtml(t.demoNote) + '</p>';
    h += '<div class="rpt-meta">' + meta.map(m =>
      '<div><b>' + escHtml(m[0]) + '</b><span>' + escHtml(m[1]) + '</span></div>').join('') + '</div>';
    h += '<h3 class="rpt-h">' + escHtml(t.objective) + '</h3><p class="rpt-p">' + escHtml(t.objectiveVal) + '</p>';
    h += '<div class="rpt-kpi">' +
      '<div class="rpt-k-green"><strong>' + (s.percent === null ? dash : s.percent + '%') + '</strong><span>' + escHtml(t.kScore) + '</span></div>' +
      '<div class="rpt-k-green"><strong>' + s.compliant + '</strong><span>' + escHtml(t.kOk) + '</span></div>' +
      '<div class="rpt-k-red"><strong>' + s.nonCompliant + '</strong><span>' + escHtml(t.kBad) + '</span></div>' +
      '<div class="rpt-k-amber"><strong>' + s.answered + '/' + s.total + '</strong><span>' + escHtml(t.kOpen) + '</span></div></div>';
    h += '<h3 class="rpt-h">' + escHtml(t.conclusion) + '</h3><p class="rpt-p"><b>' + escHtml(t.rating) +
      ':</b> ' + escHtml(risk.level) + ' — ' + escHtml(risk.advice) + '</p>';
    h += '<h3 class="rpt-h">' + escHtml(t.cats) + '</h3><table class="rpt-table"><thead><tr><th>' +
      escHtml(t.section) + '</th><th>' + escHtml(t.result) + '</th><th>' + escHtml(t.counts) +
      '</th></tr></thead><tbody>' + cats.map(c =>
        '<tr><td>' + escHtml(en ? c.nameEn : c.name) + '</td><td>' +
        (c.percent === null ? dash : c.percent + '%') + '</td><td>' + c.compliant + '/' + c.applicable +
        '</td></tr>').join('') + '</tbody></table>';
    h += '<h3 class="rpt-h">' + escHtml(t.findings) + '</h3>';
    let obs = 0;
    for (const cat of scopeCats) {
      for (let i = 0; i < cat.items.length; i++) {
        const k = cat.id + ':' + i;
        if (answers[k] !== 'no') continue;
        obs++;
        const a = actions[k] || {};
        const hasAction = !!(a.action || a.priority || a.due || a.owner);
        h += '<div class="rpt-finding"><p class="rpt-fhead"><span class="rpt-obs">OBS-' +
          String(obs).padStart(3, '0') + '</span> <span class="rpt-pill rpt-bad">' + escHtml(t.no) +
          '</span> <b>' + escHtml(en ? cat.nameEn : cat.name) + '</b></p>' +
          '<p><b>' + escHtml(t.requirement) + ':</b> ' + escHtml(en ? cat.itemsEn[i] : cat.items[i]) + '</p>' +
          '<p><b>' + escHtml(t.evidence) + ':</b> ' + escHtml(t.evidenceVal) + '</p>' +
          '<p><b>' + escHtml(t.gap) + ':</b> ' + escHtml(en ? cat.itemsEn[i] : cat.items[i]) + '</p>' +
          '<p><b>' + escHtml(t.action) + ':</b> ' + escHtml(hasAction ? (a.action || dash) : t.actionMissing) + '</p>' +
          '<p><b>' + escHtml(t.priority) + ':</b> ' + escHtml(priorityLabel(a.priority, en ? 'en' : 'ar') || a.priority || dash) +
          ' &nbsp;|&nbsp; <b>' + escHtml(t.owner) + ':</b> ' + escHtml(a.owner || dash) +
          ' &nbsp;|&nbsp; <b>' + escHtml(t.due) + ':</b> ' + escHtml(a.due || dash) + '</p>' +
          '<p><b>' + escHtml(t.verification) + ':</b> ' + escHtml(t.verificationVal) + '</p></div>';
      }
    }
    if (!obs) h += '<p class="rpt-p">' + escHtml(t.none) + '</p>';
    h += '<h3 class="rpt-h">' + escHtml(t.details) + '</h3>';
    for (const cat of scopeCats) {
      h += '<h4 class="rpt-cat">' + escHtml(en ? cat.nameEn : cat.name) + '</h4>' +
        '<table class="rpt-table"><thead><tr><th>' + escHtml(t.item) + '</th><th>' + escHtml(t.verdict) +
        '</th></tr></thead><tbody>';
      for (let i = 0; i < cat.items.length; i++) {
        const v = answers[cat.id + ':' + i];
        const label = v === 'ok' ? t.ok : v === 'no' ? t.no : v === 'na' ? t.na : t.un;
        const cls = v === 'ok' ? 'rpt-ok' : v === 'no' ? 'rpt-bad' : v === 'na' ? 'rpt-info' : 'rpt-warn';
        h += '<tr><td>' + escHtml(en ? cat.itemsEn[i] : cat.items[i]) +
          '</td><td><span class="rpt-pill ' + cls + '">' + escHtml(label) + '</span></td></tr>';
      }
      h += '</tbody></table>';
    }
    if (notes && String(notes).trim())
      h += '<h3 class="rpt-h">' + escHtml(t.notes) + '</h3><p class="rpt-p">' + escHtml(String(notes).trim()) + '</p>';
    if (records && records.length)
      h += '<h3 class="rpt-h">' + escHtml(t.observations) + '</h3><pre class="rpt-obs-pre">' +
        escHtml(buildObservationReport(records, nowISO, en ? 'en' : 'ar')) + '</pre>';
    h += '<h3 class="rpt-h">' + escHtml(t.approval) + '</h3><table class="rpt-table rpt-sig"><thead><tr><th>' +
      escHtml(t.role) + '</th><th>' + escHtml(t.name) + '</th><th>' + escHtml(t.sign) + '</th></tr></thead><tbody>' +
      t.roles.map((r, idx) => '<tr><td>' + escHtml(r) + '</td><td>' +
        (idx === 0 ? escHtml(info.inspector || '') : '') + '</td><td></td></tr>').join('') + '</tbody></table>';
    h += '<h3 class="rpt-h">' + escHtml(t.distribution) + '</h3><p class="rpt-p">' + escHtml(t.distributionVal) + '</p>';
    if (opts.demo) h += '<p class="rpt-demo">' + escHtml(t.demoNote) + '</p>';
    h += '<p class="rpt-note">' + escHtml(t.disclaimer) + '</p></div>';
    return h;
  }


  /* ============ قفل PIN اختياري (2026-12-12، ترقية PBKDF2 ‏2026-12-13) — منطق نقي قابل للاختبار ============
     الاشتقاق PBKDF2-HMAC-SHA-256 ‏150,000 جولة + ملح عشوائي 16 بايت (WebCrypto)؛ لا يُحفظ النص الصريح أبدًا.
     بلا ترحيل: القفل لم يُنشر قط قبل هذه الترقية، فلا بصمة قديمة (SHA-256×500) لدى أي مستخدم؛
     أي سجل v1 تجريبي محلي يُرفض كغير صالح ويبدأ القفل من جديد.
     لا خادم ولا استرجاع سحابي: نسيان PIN يعني فقدان الوصول للسجلات المحلية. */
  const PIN_MIN_LEN = 4, PIN_MAX_LEN = 6;
  const PIN_TIMEOUTS_MIN = [0, 1, 5, 15];
  const PIN_PBKDF2_ITERATIONS = 150000;
  const PIN_ALGO = 'PBKDF2-SHA256';
  function pinHexToBytes(hex) {
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
    return out;
  }
  function pinBytesToHex(bytes) {
    return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  /* اشتقاق PBKDF2 — saltHex ملح عشوائي بصيغة hex (32 حرفًا = 16 بايت) */
  async function derivePinHash(pin, saltHex, iterations) {
    const subtle = globalThis.crypto && globalThis.crypto.subtle;
    if (!subtle || typeof pin !== 'string' || !/^[0-9a-f]{32}$/.test(saltHex || '')) return null;
    const iter = Math.floor(Number(iterations)) || PIN_PBKDF2_ITERATIONS;
    if (iter < PIN_PBKDF2_ITERATIONS) return null;
    const key = await subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
    const bits = await subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: pinHexToBytes(saltHex), iterations: iter }, key, 256);
    return pinBytesToHex(new Uint8Array(bits));
  }
  /* مقارنة ثابتة الزمن لبصمتين hex */
  function pinHashEquals(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length || !a.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  }
  async function verifyPinHash(pin, rec) {
    if (!pinRecordLooksValid(rec) || !validPinFormat(pin) || pin.length !== rec.len) return false;
    const h = await derivePinHash(pin, rec.salt, rec.iter);
    return !!h && pinHashEquals(h, rec.hash);
  }
  function validPinFormat(pin) {
    return typeof pin === 'string' && pin.length >= PIN_MIN_LEN && pin.length <= PIN_MAX_LEN && /^[0-9]+$/.test(pin);
  }
  /* تصعيد التأخير بعد المحاولات الخاطئة — بلا حذف بيانات أبدًا */
  function pinLockDelayMs(failures) {
    const f = Math.max(0, Math.floor(Number(failures) || 0));
    if (f < 3) return 0;
    return Math.min(300000, 5000 * Math.pow(2, f - 3));
  }
  function pinRecordLooksValid(rec) {
    return !!(rec && rec.v === 2 && rec.algo === PIN_ALGO
      && Number(rec.iter) >= PIN_PBKDF2_ITERATIONS
      && typeof rec.salt === 'string' && /^[0-9a-f]{32}$/.test(rec.salt)
      && typeof rec.hash === 'string' && /^[0-9a-f]{64}$/.test(rec.hash)
      && rec.len >= PIN_MIN_LEN && rec.len <= PIN_MAX_LEN
      && PIN_TIMEOUTS_MIN.indexOf(rec.timeoutMin) >= 0);
  }
  function registerPinFailure(rec, nowMs) {
    const failures = Math.max(0, Math.floor(Number(rec && rec.failures) || 0)) + 1;
    const delay = pinLockDelayMs(failures);
    return Object.assign({}, rec, { failures, lockedUntil: delay ? nowMs + delay : 0 });
  }
  function registerPinSuccess(rec) {
    return Object.assign({}, rec, { failures: 0, lockedUntil: 0 });
  }
  function pinWaitRemainingMs(rec, nowMs) {
    const until = Number(rec && rec.lockedUntil) || 0;
    return Math.max(0, until - nowMs);
  }
  /* هل يجب القفل عند العودة من الخلفية؟ timeoutMin=0 يعني فورًا */
  function pinShouldRelock(rec, hiddenAtMs, nowMs) {
    if (!pinRecordLooksValid(rec) || !hiddenAtMs) return false;
    return (nowMs - hiddenAtMs) >= rec.timeoutMin * 60000;
  }

  /* ============ قاموس واجهة المستخدم (i18n) — مفاتيح متماثلة في اللغتين ============ */
  const I18N = {
    ar: {
      brand: 'عين السلامة', tagline: 'عين مهندس السلامة في الموقع: صوّر، وثّق، وتابع حتى الإغلاق.',
      ownerBadge: 'تجريبي', more: 'المزيد', m_licence: 'الترخيص والتفعيل',
      tab_overview: 'الرئيسية', tab_inspect: 'الفحص', tab_camera: 'الكاميرا', tab_report: 'التقرير', tab_actions: 'الإجراءات', m_report: 'التقرير', m_ai_settings: 'إعدادات الذكاء الاصطناعي',
      m_demo: 'تعبئة تجريبية للمعاينة', m_print: 'طباعة / حفظ PDF', m_download: 'تنزيل Word', m_clear: 'مسح الكل والبدء من جديد',
      ov_data_title: 'بيانات التفتيش', ov_site: 'الموقع / المشروع', ov_date: 'التاريخ', ov_inspector: 'اسم المفتش',
      ov_score_title: 'نتيجة التفتيش', cnt_answered: 'بنود مقيّمة', cnt_obs_open: 'ملاحظات مفتوحة', cnt_violations: 'مخالفات',
      progress_text: 'قيّمت {a} من {t} بند في النطاق المختار', score_explain: 'النسبة = {ok} مطابق ÷ {app} منطبق (مطابق + {bad} غير مطابق). «لا ينطبق» وغير المقيّم لا يدخلان النسبة. التقدم {a}/{t} يعني ما قيّمته من بنود النطاق المختار فقط.', score_explain_none: 'لا نسبة بعد: قيّم بندًا واحدًا على الأقل «مطابق» أو «غير مطابق» في النطاق المختار وستظهر النسبة وشرحها هنا.', overdue_cancel_hint: 'لإلغاء أي إجراء متأخر نهائيًا: اضغط زر الإلغاء الأحمر داخل بطاقته بالأسفل، وسيختفي من المتأخرات فورًا بعد التأكيد. الإغلاق يكون بزر الإغلاق بصورة «بعد» الموثقة.', saved_local: 'تم الحفظ تلقائيًا على جهازك ✓',
      ov_disclaimer: 'أداة مساعدة للتوثيق والتدريب — لا تحل محل نظام صاحب العمل ولا اعتماد مهندس سلامة مختص. بياناتك وصورك تُحفظ في جهازك فقط، وتعمل دون اتصال بعد أول فتح (تحليل الذكاء الاصطناعي يحتاج اتصالًا ومفتاحًا خاصًا بك).',
      btn_start_inspect: 'ابدأ الفحص', btn_go_camera: 'الكاميرا والرصد',
      today_title: 'اليوم في الموقع', ctx_no_site: 'لم يُدخل الموقع بعد — اضغط لإدخال بيانات التفتيش',
      attn_title: 'يحتاج انتباهك', attn_overdue_n: '{n} متأخرة', attn_soon_n: '{n} مستحقة قريبًا',
      attn_empty: 'لا شيء متأخر أو مستحق قريبًا — الموقع تحت السيطرة.',
      attn_all: 'عرض كل الإجراءات', attn_due: 'المهلة', attn_owner: 'المسؤول',
      attn_immediate: 'خطر فوري — بلا مهلة',
      btn_camera_tour: 'جولة كاميرا', btn_checklist: 'فحص القائمة', journey_title: 'ابدأ من هنا', journey_1: '١ صوّر الخطر', journey_2: '٢ اكتب الملاحظة والمسؤول والمهلة', journey_3: '٣ تابع وأغلق بصورة بعد الإصلاح', journey_4: '٤ اطبع أو شارك التقرير',
      sum_open: 'مفتوحة', sum_overdue: 'متأخرة', sum_closed: 'مغلقة',
      rec_summary: 'رصد الكاميرا: {o} ملاحظة و{v} مخالفة{esc} — التفاصيل في شاشة «الإجراءات».', rec_summary_esc: ' (منها {n} مصعّدة لتأخر التصحيح)',
      ans_ok: 'مطابق', ans_no: 'غير مطابق', ans_na: 'لا ينطبق',
      cat_index_label: 'فهرس مجالات الفحص', chip_completion: '{a} من {t} بندًا مقيّمًا',
      scope_title: 'بنود التفتيش اللي هتفتشها', scope_note: 'اختار المجالات اللي عايزها بس — سقالات بس أو أعمال رفع بس أو أي مجموعة — والنتيجة والتقرير هيطلعوا على بنودها هي بس، مش على الكل. إجاباتك بره الاختيار محفوظة وترجع لو وسّعت الاختيار.',
      scope_all: 'الكل (180 بندًا)', scope_only: '{cat} بس', scope_summary: 'النطاق الحالي: {cats} — {n} بندًا',
      scope_none: 'اختار مجال واحد على الأقل عشان يظهر التفتيش.',
      all_ok_btn: 'الكل مطابق', all_ok_title: 'تأكيد: الكل مطابق — {cat}',
      all_ok_body: 'سيُقيَّم {n} بندًا غير مقيّم في هذا المجال «مطابق».',
      all_ok_preserve: 'تقييماتك القائمة ({m}) لن تُمسّ — ومنها {k} «غير مطابق» و{j} «لا ينطبق» تبقى كما هي. من صحّحتَه بنفسك غيّره من البند نفسه.',
      all_ok_confirm: 'تأكيد التطبيق', all_ok_cancel: 'إلغاء',
      empty_frames_btn: 'التقط صورة', empty_sugg_btn: 'حلّل كل اللقطات', act_clear_search: 'مسح البحث',
      insp_action_required: 'الإجراء التصحيحي المطلوب', insp_action_ph: 'ماذا سيتم لتصحيح هذا البند؟',
      f_priority: 'الأولوية', f_owner: 'المسؤول عن التنفيذ', f_due: 'تاريخ الاستحقاق', opt_none: '—',
      warn_incomplete: 'التفتيش غير مكتمل: باقي {n} بندًا بلا تقييم.', warn_missing_actions: '{n} بند غير مطابق بلا إجراء تصحيحي موثق.',
      cam_title: 'التقاط موثّق — صورة أو جولة فيديو',
      cam_intro: 'كل لقطة تُختم مرئيًا بالتاريخ والوقت (محلي الجهاز) والموقع الجغرافي عند الالتقاط، وتُحسب لها بصمة SHA-256، وتُحفظ في جهازك (IndexedDB). لو تعذّر تحديد الموقع يُسجَّل «غير متاح» بصراحة ولا يُمنع التوثيق. إشعار: صوّر بيئة العمل والمخاطر فقط، وتجنّب تصوير وجوه العمال ما أمكن.',
      btn_photo: 'صورة واحدة', btn_live: 'جولة فيديو مباشرة', btn_live_stop: 'إيقاف الجولة واستخراج اللقطات', btn_video_upload: 'رفع فيديو مسجل', hint_video_upload: 'لأفضل توافق، صوّر الجولة مباشرة من داخل التطبيق',
      frames_title: 'اللقطات الموثقة', btn_analyze_all: 'حلّل كل اللقطات بالذكاء الاصطناعي', frames_empty: 'لا لقطات بعد — التقط صورة أو سجّل جولة فيديو لبدء الرصد.',
      sugg_title: 'نتائج مقترحة بانتظار مراجعة المهندس', sugg_intro: 'اقتراحات الذكاء الاصطناعي ليست سجلات رسمية. لا تصبح ملاحظة/مخالفة إلا باعتمادك أنت — ويمكنك تعديلها أو رفضها.', sugg_empty: 'لا اقتراحات معلّقة — حلّل لقطاتك وستظهر النتائج المقترحة هنا لمراجعتك واعتمادك.',
      obs_title: 'قائمة الملاحظات', obs_note: 'مهلة التصحيح حسب الخطورة: عالية 24 ساعة · متوسطة 3 أيام · منخفضة 7 أيام. تجاوز المهلة دون إغلاق يحوّل الملاحظة تلقائيًا إلى «مخالفة (متأخرة)».',
      vio_title: 'قائمة المخالفات', vio_note: 'مخالفة = خطر مباشر فوري بلا مهلة. الإغلاق في القائمتين يتطلب صورة «بعد» موثقة بنفس طريقة التوثيق.',
      obs_empty: 'لا ملاحظات.', vio_empty: 'لا مخالفات.',
      corr_title: 'خطة التصحيح (بنود الفحص)', corr_intro: 'كل بند «غير مطابق» في قائمة الفحص يظهر هنا. اضغط أي بند ناقص للانتقال إليه وتوثيق إجرائه داخل البند نفسه في شاشة الفحص.',
      corr_none: 'لا بنود غير مطابقة حتى الآن. أي بند تقيّمه «غير مطابق» هيظهر هنا بخطة تصحيحه.', corr_undocumented: 'الإجراء التصحيحي غير موثق بعد — اضغط للتوثيق', corr_count: '— {n} بند غير مطابق',
      act_title: 'الإجراءات', act_intro: 'قائمة موحدة من بيانات هذا الجهاز: الملاحظات والمخالفات وخطة تصحيح بنود الفحص، المتأخر أولًا. مهلة الملاحظة حسب الخطورة (عالية 24 ساعة · متوسطة 3 أيام · منخفضة 7 أيام)، والمخالفة خطر فوري بلا مهلة، والإغلاق بصورة «بعد» موثقة.', act_search_ph: 'ابحث في الإجراءات…', grp_overdue: 'متأخرة', grp_soon: 'مستحقة قريبًا', grp_open: 'مفتوحة', grp_closed: 'مغلقة', act_empty: 'لا إجراءات بعد. صوّر جولة بالكاميرا أو قيّم بندًا «غير مطابق» وسيظهر هنا بمهلته ومسؤوله.', act_go_camera: 'ابدأ جولة كاميرا', act_no_match: 'لا نتائج مطابقة لبحثك — جرّب كلمة أخرى أو امسح البحث لعرض الكل.', act_overdue_badge: 'إجراءات متأخرة',
      notes_title: 'ملاحظات المفتش', notes_ph: 'ملاحظات عامة...',
      ai_title: 'إعدادات الذكاء الاصطناعي (Gemini Vision)',
      ai_intro: 'التحليل اختياري ويعمل بمفتاحك أنت: أدخل مفتاح Google Gemini API الخاص بك — يُحفظ في هذا الجهاز فقط (localStorage) ولا يُرسل لأي جهة إلا Google عند التحليل، ولا يدخل في أي تقرير أو نسخة احتياطية، ويُرسل في ترويسة الطلب فقط لا في الرابط. لا تشارك جهازًا عليه مفتاحك. بدون مفتاح أو اتصال، تبقى اللقطات الموثقة قابلة لإضافة النتائج يدويًا.',
      ai_key: 'مفتاح API', ai_model: 'اسم النموذج', btn_save_settings: 'حفظ الإعدادات على الجهاز', btn_remove_key: 'إزالة المفتاح',
      rep_title: 'التقرير', rep_entry_title: 'إدخال بيانات التقرير', rep_entry_note: 'اكتب بيانات التقرير هنا مباشرة — الموقع والتاريخ والمفتش والملاحظات — والتقرير تحت يتحدث وانت بتكتب، وبيتحفظ على جهازك.', btn_update_report: 'تحديث التقرير', btn_print: 'طباعة / حفظ PDF', btn_download: 'تنزيل Word', btn_share_word: 'مشاركة ملف Word',
      fr_source: 'المصدر', src_photo: 'صورة واحدة', src_after: 'صورة «بعد» للإغلاق', src_video: 'فيديو — ثانية {n}',
      fr_hash: 'البصمة', fr_hash_na: 'غير متاحة', loc_unavailable: 'غير متاح',
      btn_analyze: 'حلّل', btn_manual: 'نتيجة يدوية', btn_delete: 'حذف',
      mf_type: 'النوع', mf_desc: 'الوصف', mf_desc_ph: 'صف الخطر/المخالفة كما يظهر في اللقطة', mf_severity: 'الخطورة', mf_item: 'البند المقترح من بنود الفحص', mf_item_none: '— بلا بند محدد —', mf_owner: 'المسؤول عن التصحيح', btn_approve_record: 'اعتماد كسجل رسمي',
      sg_ai: 'اقتراح ذكاء اصطناعي', sg_from_frame: 'من لقطة', sg_desc: 'الوصف', sg_type: 'النوع', sg_severity: 'الخطورة', sg_item: 'البند المقترح', sg_owner: 'المسؤول عن التصحيح', sg_owner_ph: 'اسم/جهة التصحيح', btn_approve: 'اعتماد كسجل رسمي', btn_reject: 'رفض',
      type_observation: 'ملاحظة', type_violation: 'مخالفة',
      rc_item: 'البند', rc_observed: 'رُصدت', rc_due: 'مهلة التصحيح حتى', rc_immediate: 'خطر مباشر فوري', rc_responsible: 'المسؤول', rc_source: 'المصدر', rc_hash: 'بصمة صورة الرصد', rc_closed: 'أُغلقت', rc_after_hash: 'بصمة صورة «بعد»', rc_loc: 'موقع الرصد',
      src_manual: 'يدوي من المهندس', src_ai: 'ذكاء اصطناعي — معتمد من المهندس',
      btn_start_corr: 'بدء التصحيح', btn_close_after: 'إغلاق بصورة «بعد» موثقة', btn_delete_rec: 'إلغاء هذا السجل نهائيًا', btn_open_item: 'فتح البند', btn_cancel_action: 'إلغاء هذا الإجراء',
      st_documenting_photo: 'جارٍ توثيق الصورة (الموقع + الختم + البصمة)…', st_frame_saved: 'تم حفظ لقطة موثقة ✓ — الوقت: {t} · الموقع: {l}', st_frame_saved_hash: ' · البصمة: {h}…', st_frame_saved_nohash: ' · البصمة: غير متاحة في هذا المتصفح',
      st_photo_fail: 'تعذّر توثيق الصورة: {e}', st_live_unsupported: 'هذا المتصفح لا يدعم التسجيل المباشر (MediaRecorder). استخدم «رفع فيديو مسجل» بكاميرا الجوال بدلًا منه.',
      st_recording: 'الجولة جارية — لفّ بالموقع وصوّر الأخطار، ثم اضغط «إيقاف الجولة». تُلتقط لقطة موثقة من البث الحي كل ٣ ثوانٍ تقريبًا أثناء الجولة نفسها وتُحفظ فورًا — لا تعتمد على فكّ ملف الفيديو.',
      st_camera_fail: 'تعذّر فتح الكاميرا: {e}', st_err_no_camera: 'لا توجد كاميرا متاحة على هذا الجهاز — استخدم «صورة واحدة» أو ارفع فيديو مسجلًا', st_err_camera_denied: 'إذن الكاميرا مرفوض — اسمح بالكاميرا من إعدادات المتصفح ثم حاول مجددًا', st_err_camera_busy: 'الكاميرا مشغولة بتطبيق آخر — أغلقه ثم حاول مجددًا', st_err_camera_unsupported: 'إعدادات الكاميرا المطلوبة غير مدعومة على هذا الجهاز', st_err_generic: 'حدث خطأ غير متوقع — حاول مجددًا', st_extracting: 'جارٍ استخراج لقطات الفيديو وتوثيقها (قد يستغرق وقتًا حسب طول الفيديو)…', st_extract_progress: 'جارٍ الاستخراج والتوثيق… {a} / {t} لقطة',
      st_extracted: 'تم استخراج وتوثيق {n} لقطة من الفيديو ✓ (لقطة كل ٣ ثوانٍ، بحد أقصى {m} لقطة). الموقع المسجل: {l}', st_video_fail: 'تعذّر استخراج اللقطات: {e}',
      st_video_read_fail: 'تعذّرت قراءة هذا الفيديو — قد يكون الملف تالفًا أو بصيغة/ترميز لا يدعمه هذا المتصفح. جرّب فيديو آخر، أو سجّل الجولة مباشرة من داخل التطبيق.',
      st_video_duration_fail: 'تعذّر تحديد مدة الفيديو حتى بعد محاولة الإصلاح التلقائي والاستخراج أثناء التشغيل (بعض تسجيلات WebM لا تحمل مدة مدمجة). جرّب تسجيلًا جديدًا من داخل التطبيق أو ارفع الفيديو بصيغة MP4.',
      st_video_codec_fail: 'هذا الفيديو بصيغة/ترميز لا يستطيع هذا المتصفح فكّه — غالبًا ترميز HEVC/H.265 الافتراضي في كاميرات الهواتف الحديثة. الحل: افتح إعدادات كاميرا الهاتف وغيّر صيغة الفيديو إلى «الأكثر توافقًا / H.264» ثم ارفع الفيديو من جديد، أو سجّل الجولة مباشرة من داخل التطبيق — لقطاتها تُلتقط من البث الحي ولا تعتمد على فكّ أي ملف.',
      st_live_captured: 'انتهت الجولة ✓ — وُثّقت {n} لقطة مباشرة أثناء التسجيل نفسه (بحد أقصى {m}) دون الاعتماد على فكّ ملف الفيديو. الموقع المسجل: {l}',
      st_extract_playback: 'المدة غير مسجلة في الفيديو — جارٍ استخراج اللقطات أثناء التشغيل الفعلي للفيديو…',
      st_manual_desc_required: 'اكتب وصف النتيجة اليدوية أولًا.', st_record_added: 'تم اعتماد سجل رسمي من اللقطة ✓ — ظهر في قائمة {l}.', list_observations: 'الملاحظات', list_violations: 'المخالفات',
      st_ai_no_key: 'لا يوجد مفتاح Gemini محفوظ. أدخل مفتاحك في «إعدادات الذكاء الاصطناعي» أسفل هذه الشاشة واحفظه — أو أضف النتائج يدويًا من كل لقطة. لم يتم أي تحليل.',
      st_ai_offline: 'لا يوجد اتصال بالإنترنت الآن — التحليل يحتاج اتصالًا. اللقطات موثقة ومحفوظة ويمكنك إضافة نتائج يدوية.',
      st_ai_analyzing: 'جارٍ تحليل اللقطة {a} من {t} عبر Gemini Vision…', st_ai_stopped: 'توقف التحليل عند اللقطة {a}: {e} — الاقتراحات التي وصلت قبل ذلك محفوظة أدناه إن وجدت، ويمكنك الإضافة يدويًا.',
      st_ai_done_found: 'اكتمل التحليل ✓ — {n} نتيجة مقترحة بانتظار مراجعتك واعتمادك أدناه. لا شيء منها رسمي قبل اعتمادك.',
      st_ai_done_none: 'اكتمل التحليل — لم يجد النموذج مخاطر واضحة في اللقطات. هذا لا يعني سلامة الموقع؛ راجع اللقطات بنفسك وأضف يدويًا ما تراه.',
      st_ai_no_frames: 'لا لقطات لتحليلها بعد.', st_sugg_empty_desc: 'وصف الاقتراح فارغ — عدّله أو ارفضه.', st_ai_approved: 'تم الاعتماد ✓ — أُضيف السجل إلى قائمة {l}.',
      st_key_saved: 'تم حفظ المفتاح على هذا الجهاز فقط ✓', st_key_removed: 'تمت إزالة المفتاح من الجهاز.',
      st_after_documenting: 'جارٍ توثيق صورة «بعد»…', st_closed_ok: 'تم إغلاق السجل بصورة «بعد» موثقة ✓', st_close_fail: 'تعذّر الإغلاق: {e}',
      confirm_delete_frame: 'حذف هذه اللقطة الموثقة نهائيًا؟', confirm_delete_record: 'إلغاء هذا السجل نهائيًا؟ سيختفي من الإجراءات والمتأخرات فورًا ولا يمكن التراجع.', confirm_cancel_action: 'إلغاء هذا الإجراء نهائيًا؟ سيختفي من الإجراءات والمتأخرات ويرجع البند بلا تقييم.',
      confirm_clear: 'مسح كل بيانات التفتيش واللقطات والسجلات والبدء من جديد؟ (مفتاح الذكاء الاصطناعي وقفل PIN يبقيان كما هما)',
      stamp_brand: 'توثيق عين السلامة HSEye', stamp_location: 'الموقع', stamp_location_na: 'الموقع: غير متاح', stamp_video: 'لقطة فيديو عند الثانية {n}',
      demo_site: 'موقع تجريبي — برج سكني (بيانات وهمية)', demo_inspector: 'مفتش تجريبي',
      demo_action_1: 'تحديث بطاقة فحص السقالة وتعليق البطاقة الخضراء بعد إعادة الفحص', demo_owner_1: 'مشرف السقالات',
      demo_action_2: 'تطبيق أقفال وبطاقات العزل على جميع مصادر الطاقة قبل الصيانة القادمة', demo_owner_2: 'فني الكهرباء المسؤول',
      demo_notes: 'ملاحظة تجريبية: متابعة إغلاق الإجراءين التصحيحيين في مواعيدهما.',
      m_pin: 'قفل PIN',
      pin_title: 'قفل PIN الاختياري',
      pin_intro: 'قفل اختياري يحمي سجلات التفتيش والصور على هذا الجهاز: عند تفعيله يُطلب رمز PIN عند فتح التطبيق وبعد العودة من الخلفية. يُحفظ الرمز مجزّأً بملح على جهازك فقط — لا يُحفظ نصه الصريح أبدًا ولا يغادر الجهاز.',
      pin_warn_forget: 'تحذير مهم: لا يوجد خادم ولا استرجاع سحابي. إذا نسيت رمز PIN فلن تستطيع فتح سجلاتك المحلية ولا نستطيع نحن استرجاعه لك. احفظ الرمز في مكان آمن، وصدّر تقريرك (طباعة / حفظ PDF أو تنزيل Word) قبل التفعيل إن أردت نسخة احتياطية.',
      pin_status_off: 'الحالة: القفل غير مفعّل — من يفتح هذا الجهاز يرى سجلات التفتيش والصور.',
      pin_status_on: 'الحالة: القفل مفعّل على هذا الجهاز.',
      pin_new: 'رمز PIN جديد (4–6 أرقام)', pin_confirm: 'تأكيد رمز PIN', pin_current: 'رمز PIN الحالي',
      pin_timeout: 'القفل بعد العودة من الخلفية', pin_timeout_now: 'فورًا', pin_timeout_1: 'بعد دقيقة', pin_timeout_5: 'بعد 5 دقائق', pin_timeout_15: 'بعد 15 دقيقة',
      pin_enable_btn: 'تفعيل القفل', pin_change_btn: 'تغيير الرمز', pin_disable_btn: 'إلغاء القفل',
      pin_lock_now_btn: 'اقفل الآن للتجربة',
      pin_err_format: 'رمز PIN يجب أن يكون من 4 إلى 6 أرقام فقط.',
      pin_err_mismatch: 'الرمزان غير متطابقين — أعد الإدخال.',
      pin_err_current: 'رمز PIN الحالي غير صحيح.',
      pin_ok_enabled: 'تم تفعيل قفل PIN ✓ سيُطلب الرمز عند فتح التطبيق.',
      pin_ok_changed: 'تم تغيير رمز PIN ✓',
      pin_ok_disabled: 'تم إلغاء قفل PIN.',
      pin_lock_title: 'أدخل رمز PIN', pin_lock_sub: 'سجلات التفتيش محمية على هذا الجهاز.',
      pin_wrong: 'رمز غير صحيح — حاول مرة أخرى.', pin_wait: 'محاولات خاطئة متكررة — انتظر {n} ثانية ثم حاول.',
      pin_clear: 'مسح', pin_back: 'حذف',
      lic_title: 'الترخيص والتفعيل — HSEye',
      lic_status_demo: 'الحالة الحالية: تجريبية محدودة — الفحص اليومي والكاميرا والإجراءات وتقرير مختوم «نسخة تجريبية» بحد 10 سجلات ومشروع واحد. الوحدات المتقدمة والمستندات والذكاء الاصطناعي مقفولة حتى تدخل كود تفعيل موقّع خاص بك من «المزيد ← الترخيص والتفعيل». الرابط وحده لا يفتح النسخة الكاملة.',
      lic_status_active: 'الحالة الحالية: فئة {tier} — مفعّلة على هذا الجهاز حتى {date}.',
      lic_status_expired: 'انتهت صلاحية ترخيص فئة {tier} المحفوظ على هذا الجهاز بتاريخ {date} — جدّد الاشتراك وأدخل كودًا جديدًا.',
      lic_status_device: 'يوجد ترخيص فئة {tier} لكنه مرتبط بجهاز آخر — على هذا الجهاز تعمل النسخة التجريبية. تواصل مع المالك لنقل التفعيل.',
      lic_code_label: 'كود التفعيل', lic_code_ph: 'الصق كود التفعيل كاملًا هنا (يبدأ بـ HSEYE-)',
      lic_activate_btn: 'تفعيل الكود على هذا الجهاز',
      lic_overview_demo: 'الفئة: تجريبية (Demo) — فعّل ترخيصك من «المزيد ← الترخيص والتفعيل» لرفع ختم التجريبي وحد السجلات.',
      lic_overview_active: 'الفئة: {tier} · صالحة حتى {date}',
      lic_features_title: 'الفئات والمزايا',
      lic_features_text: 'تجريبية محدودة بالرابط وحده: فحص يومي وكاميرا وإجراءات وتقرير مختوم، 10 سجلات ومشروع واحد، والوحدات المتقدمة والمستندات والذكاء مقفولة. الكامل بكود تفعيل موقّع خاص بك مرتبط بمدة وأجهزة (مدرب تجريبي: احترافي 30 يومًا جهاز واحد)، وبياناتك لا تُحذف. · الأساسية: فحص يومي وتقارير نظيفة بلا ختم، واسم وشعار وتوقيع، ونماذجك حتى 5، و3 مشروعات، وجهازان لنفس الشخص؛ بلا ذكاء اصطناعي ولا وحدات متقدمة ولا تحليلات، وبياناتك القديمة تبقى للقراءة والتصدير. · الاحترافية: كل شيء بلا حدود الباقة الأساسية، شامل الذكاء الاصطناعي والوحدات المتقدمة والتحليلات، و3 أجهزة. أكواد الاستشارية القديمة تتحول تلقائيًا إلى الاحترافية. مدة التفعيل وعدد الأجهزة داخل الكود الموقّع نفسه: المشتري سنة، والتجريبي للمدرب 30 يومًا. الأسعار السنوية: مصر الأساسية 1,499 جنيه والاحترافية 3,900 جنيه؛ السعودية والخليج 249 و899 ريال؛ العالم 69 و249 دولار.',
      lic_activating: 'جارٍ التحقق من توقيع الكود…',
      lic_ok: 'تم التفعيل بنجاح ✓ — فئة {tier} صالحة حتى {date}.',
      lic_status_permanent: 'الحالة الحالية: فئة {tier} — مفتوحة دائمًا على هذا الجهاز بلا تاريخ انتهاء.',
      lic_overview_permanent: 'الفئة: {tier} · مفتوحة دائمًا بلا انتهاء',
      lic_ok_permanent: 'تم التفعيل بنجاح ✓ — فئة {tier} مفتوحة دائمًا بلا تاريخ انتهاء.',
      lic_err_invalid: 'الكود غير صحيح أو مزوّر أو ناقص — انسخ الكود كاملًا كما وصلك وحاول مجددًا. لم يتم أي تفعيل.',
      lic_err_device: 'هذا الكود مفعّل على جهاز آخر. تواصل مع المالك لنقل التفعيل.',
      lic_demo_limit: 'وصلت لحد النسخة التجريبية: 10 سجلات رصد كحد أقصى. فعّل ترخيصًا من «المزيد ← الترخيص» لإضافة المزيد.',
      lic_ai_locked_basic: '🔒 تحليل الذكاء الاصطناعي مقفول في التجريبية والأساسية — متاح في الاحترافية بكود تفعيل. فحصك اليومي ولقطاتك وبياناتك القديمة كما هي، ويمكنك إضافة النتائج يدويًا أو الترقية من «الترخيص والتفعيل».',
      lic_brand_title: 'اسم وشعار شركتك على التقارير (الأساسية والاحترافية)',
      lic_brand_name: 'اسم الشركة', lic_brand_logo: 'شعار الشركة (صورة اختيارية)', lic_brand_save: 'حفظ الهوية', lic_brand_saved: 'تم حفظ هوية الشركة على هذا الجهاز ✓',
      lic_brand_locked: '🔒 إظهار اسم/شعار شركتك على التقارير متاح في الأساسية والاحترافية. فعّل باقة أو رقِّ من «الترخيص والتفعيل» — بياناتك الحالية لا تُحذف.',
      lic_locked_title: '🔒 متاح في الاحترافية',
      lic_locked_text: 'هذه الوحدة المتقدمة أو التحليلات غير مشمولة في الأساسية. بياناتك القديمة محفوظة ويمكنك قراءتها وتصديرها، والترقية تفتح كل شيء دون حذف أي بيانات.',
      lic_upgrade_btn: 'الترقية إلى الاحترافية',
      lic_device_note: 'التفعيل مرتبط ببصمة هذا الجهاز ويعمل دون اتصال. مسح بيانات المتصفح/التطبيق قد يمحو التفعيل — احتفظ بكودك، وعند الحاجة تواصل مع المالك.'
    },
    en: {
      brand: 'HSEye', tagline: 'The safety engineer\u2019s eye on site — capture it, document it, close it.',
      ownerBadge: 'Demo', more: 'More', m_licence: 'Licence & activation',
      tab_overview: 'Home', tab_inspect: 'Inspection', tab_camera: 'Camera', tab_report: 'Report', tab_actions: 'Actions', m_report: 'Report', m_ai_settings: 'AI settings',
      m_demo: 'Fill demo data (preview)', m_print: 'Print / Save PDF', m_download: 'Download Word', m_clear: 'Clear all & start over',
      ov_data_title: 'Inspection details', ov_site: 'Site / Project', ov_date: 'Date', ov_inspector: 'Inspector name',
      ov_score_title: 'Inspection score', cnt_answered: 'Items assessed', cnt_obs_open: 'Open observations', cnt_violations: 'Violations',
      progress_text: 'Assessed {a} of {t} items in the selected scope', score_explain: 'Score = {ok} compliant / {app} applicable (compliant + {bad} non-compliant). Not-applicable and unassessed items are excluded. Progress {a}/{t} is what you assessed within the selected scope only.', score_explain_none: 'No score yet: assess at least one item compliant or non-compliant in the selected scope and the score with its explanation will appear here.', overdue_cancel_hint: 'To cancel any overdue action permanently, press the red cancel button inside its card below; after confirmation it leaves Overdue at once. Closing uses the documented after-photo close button.', saved_local: 'Saved automatically on your device ✓',
      ov_disclaimer: 'An assistive tool for documentation and training — it does not replace the employer\u2019s safety system or the approval of a competent safety engineer. Your data and photos stay on your device only, and it works offline after the first open (AI analysis needs a connection and your own key).',
      btn_start_inspect: 'Start inspection', btn_go_camera: 'Camera & Monitoring',
      today_title: 'Today on site', ctx_no_site: 'No site entered yet — tap to add inspection details',
      attn_title: 'Needs your attention', attn_overdue_n: '{n} overdue', attn_soon_n: '{n} due soon',
      attn_empty: 'Nothing overdue or due soon — the site is under control.',
      attn_all: 'View all actions', attn_due: 'Due', attn_owner: 'Owner',
      attn_immediate: 'Immediate danger — no deadline',
      btn_camera_tour: 'Camera tour', btn_checklist: 'Checklist inspection', journey_title: 'Start here', journey_1: '1 Photograph the hazard', journey_2: '2 Record the note, owner and deadline', journey_3: '3 Follow up and close with an after photo', journey_4: '4 Print or share the report',
      sum_open: 'Open', sum_overdue: 'Overdue', sum_closed: 'Closed',
      rec_summary: 'Camera monitoring: {o} observations and {v} violations{esc} — details on the “Actions” screen.', rec_summary_esc: ' ({n} escalated for overdue correction)',
      ans_ok: 'Compliant', ans_no: 'Non-compliant', ans_na: 'N/A',
      cat_index_label: 'Inspection category index', chip_completion: '{a} of {t} items assessed',
      scope_title: 'Sections you will inspect', scope_note: 'Pick only the sections you want — scaffolding only, lifting only, or any set — and the score and report will cover those items only, not everything. Answers outside the selection are kept and return if you widen it.',
      scope_all: 'All (180 items)', scope_only: '{cat} only', scope_summary: 'Current scope: {cats} — {n} items',
      scope_none: 'Pick at least one section to show the inspection.',
      all_ok_btn: 'All compliant', all_ok_title: 'Confirm: all compliant — {cat}',
      all_ok_body: '{n} unassessed item(s) in this category will be marked “Compliant”.',
      all_ok_preserve: 'Your existing assessments ({m}) will not be touched — including {k} “Non-compliant” and {j} “N/A”, which stay as they are. Change a corrected item on the item itself.',
      all_ok_confirm: 'Confirm and apply', all_ok_cancel: 'Cancel',
      empty_frames_btn: 'Take a photo', empty_sugg_btn: 'Analyze all frames', act_clear_search: 'Clear search',
      insp_action_required: 'Required corrective action', insp_action_ph: 'What will be done to correct this item?',
      f_priority: 'Priority', f_owner: 'Responsible person', f_due: 'Due date', opt_none: '—',
      warn_incomplete: 'Incomplete inspection: {n} items are still unassessed.', warn_missing_actions: '{n} non-compliant items have no documented corrective action.',
      cam_title: 'Documented capture — photo or video tour',
      cam_intro: 'Every frame is visibly stamped with the date & time (device local time) and the GPS location at capture, given a SHA-256 fingerprint, and stored on your device (IndexedDB). If location cannot be determined it is honestly recorded as “Unavailable” and documentation is not blocked. Notice: photograph the work environment and hazards only, and avoid workers\u2019 faces where possible.',
      btn_photo: 'Single photo', btn_live: 'Live video tour', btn_live_stop: 'Stop tour & extract frames', btn_video_upload: 'Upload recorded video', hint_video_upload: 'For best compatibility, record the tour inside the app',
      frames_title: 'Documented frames', btn_analyze_all: 'Analyze all frames with AI', frames_empty: 'No frames yet — take a photo or record a video tour to start monitoring.',
      sugg_title: 'Suggested findings awaiting engineer review', sugg_intro: 'AI suggestions are not official records. Nothing becomes an observation/violation until you approve it — you can edit or reject any suggestion.', sugg_empty: 'No pending suggestions — analyze your frames and the suggested findings will appear here for your review and approval.',
      obs_title: 'Observations list', obs_note: 'Correction deadline by severity: High 24 hours · Medium 3 days · Low 7 days. Exceeding the deadline without closure automatically escalates the observation to a “Violation (Overdue)”.',
      vio_title: 'Violations list', vio_note: 'A violation is an immediate direct danger with no deadline. Closing items in either list requires a documented “after” photo stamped the same way.',
      obs_empty: 'No observations.', vio_empty: 'No violations.',
      corr_title: 'Corrective action plan (checklist items)', corr_intro: 'Every “Non-compliant” checklist item appears here. Tap an undocumented item to jump to it and record its action inside the item on the Inspection screen.',
      corr_none: 'No non-compliant items yet. Any item you mark “Non-compliant” will appear here with its corrective plan.', corr_undocumented: 'Corrective action not documented yet — tap to document', corr_count: '— {n} non-compliant items',
      act_title: 'Actions', act_intro: 'One unified list from this device: observations, violations and the checklist corrective plan, overdue first. Observation deadlines by severity (high 24 hours, medium 3 days, low 7 days); a violation is an immediate danger with no deadline; closing requires a documented “after” photo.', act_search_ph: 'Search actions…', grp_overdue: 'Overdue', grp_soon: 'Due soon', grp_open: 'Open', grp_closed: 'Closed', act_empty: 'No actions yet. Capture a camera tour or mark an item “Non-compliant” and it will appear here with its deadline and owner.', act_go_camera: 'Start a camera tour', act_no_match: 'No actions match your search — try another word or clear the search to show everything.', act_overdue_badge: 'Overdue actions',
      notes_title: 'Inspector notes', notes_ph: 'General notes...',
      ai_title: 'AI settings (Gemini Vision)',
      ai_intro: 'Analysis is optional and runs with your own key: enter your Google Gemini API key — it is stored on this device only (localStorage), sent to no one except Google during analysis, never appears in any report or backup, and is sent in the request header only, never in the URL. Do not share a device holding your key. Without a key or connection, documented frames can still receive manual findings.',
      ai_key: 'API key', ai_model: 'Model name', btn_save_settings: 'Save settings on this device', btn_remove_key: 'Remove key',
      rep_title: 'Report', rep_entry_title: 'Enter report data', rep_entry_note: 'Type the report data here directly — site, date, inspector and notes — the report below updates as you type and is saved on your device.', btn_update_report: 'Refresh report', btn_print: 'Print / Save PDF', btn_download: 'Download Word', btn_share_word: 'Share Word file',
      fr_source: 'Source', src_photo: 'Single photo', src_after: '“After” closure photo', src_video: 'Video — second {n}',
      fr_hash: 'Fingerprint', fr_hash_na: 'Unavailable', loc_unavailable: 'Unavailable',
      btn_analyze: 'Analyze', btn_manual: 'Manual finding', btn_delete: 'Delete',
      mf_type: 'Type', mf_desc: 'Description', mf_desc_ph: 'Describe the hazard/violation as seen in the frame', mf_severity: 'Severity', mf_item: 'Suggested checklist item', mf_item_none: '— No specific item —', mf_owner: 'Responsible for correction', btn_approve_record: 'Approve as official record',
      sg_ai: 'AI suggestion', sg_from_frame: 'From frame', sg_desc: 'Description', sg_type: 'Type', sg_severity: 'Severity', sg_item: 'Suggested item', sg_owner: 'Responsible for correction', sg_owner_ph: 'Name / party responsible', btn_approve: 'Approve as official record', btn_reject: 'Reject',
      type_observation: 'Observation', type_violation: 'Violation',
      rc_item: 'Item', rc_observed: 'Detected', rc_due: 'Correction deadline', rc_immediate: 'Immediate direct danger', rc_responsible: 'Responsible', rc_source: 'Source', rc_hash: 'Capture photo fingerprint', rc_closed: 'Closed', rc_after_hash: '“After” photo fingerprint', rc_loc: 'Capture location',
      src_manual: 'Manual by the engineer', src_ai: 'AI — approved by the engineer',
      btn_start_corr: 'Start correction', btn_close_after: 'Close with documented “after” photo', btn_delete_rec: 'Cancel this record permanently', btn_open_item: 'Open item', btn_cancel_action: 'Cancel this action',
      st_documenting_photo: 'Documenting the photo (location + stamp + fingerprint)…', st_frame_saved: 'Documented frame saved ✓ — Time: {t} · Location: {l}', st_frame_saved_hash: ' · Fingerprint: {h}…', st_frame_saved_nohash: ' · Fingerprint: unavailable in this browser',
      st_photo_fail: 'Could not document the photo: {e}', st_live_unsupported: 'This browser does not support live recording (MediaRecorder). Use “Upload recorded video” with the phone camera instead.',
      st_recording: 'Tour in progress — walk the site and film the hazards, then press “Stop tour”. A documented frame is captured from the live stream roughly every 3 seconds during the tour itself and saved immediately — it never depends on decoding the video file.',
      st_camera_fail: 'Could not open the camera: {e}', st_err_no_camera: 'No camera is available on this device — use “Single photo” or upload a recorded video', st_err_camera_denied: 'Camera permission was denied — allow the camera in browser settings and try again', st_err_camera_busy: 'The camera is busy in another app — close it and try again', st_err_camera_unsupported: 'The requested camera settings are not supported on this device', st_err_generic: 'An unexpected error occurred — please try again', st_extracting: 'Extracting and documenting video frames (this may take a while depending on video length)…', st_extract_progress: 'Extracting & documenting… frame {a} / {t}',
      st_extracted: 'Extracted and documented {n} frames from the video ✓ (one frame every 3 seconds, max {m} frames). Recorded location: {l}', st_video_fail: 'Could not extract frames: {e}',
      st_video_read_fail: 'Could not read this video — the file may be damaged or in a format/codec this browser does not support. Try another video, or record the tour directly inside the app.',
      st_video_duration_fail: 'Could not determine the video duration even after the automatic repair attempt and playback extraction (some WebM recordings carry no embedded duration). Try a new recording from inside the app, or upload the video as MP4.',
      st_video_codec_fail: 'This video uses a format/codec this browser cannot decode — most likely the HEVC/H.265 codec that modern phone cameras record by default. Fix: open the phone camera settings, switch the video format to “Most Compatible / H.264”, then upload the video again — or record the tour directly inside the app, whose frames are captured from the live stream and never depend on decoding any file.',
      st_live_captured: 'Tour finished ✓ — {n} frames were documented live during the recording itself (max {m}), without relying on decoding the video file. Recorded location: {l}',
      st_extract_playback: 'No duration is embedded in this video — extracting frames during actual playback…',
      st_manual_desc_required: 'Write the manual finding description first.', st_record_added: 'Official record approved from the frame ✓ — it now appears in the {l} list.', list_observations: 'Observations', list_violations: 'Violations',
      st_ai_no_key: 'No saved Gemini key. Enter your key under “AI settings” at the bottom of this screen and save it — or add findings manually on each frame. No analysis was performed.',
      st_ai_offline: 'No internet connection right now — analysis requires a connection. Frames are documented and saved, and you can add findings manually.',
      st_ai_analyzing: 'Analyzing frame {a} of {t} via Gemini Vision…', st_ai_stopped: 'Analysis stopped at frame {a}: {e} — any suggestions received before that are saved below, and you can add findings manually.',
      st_ai_done_found: 'Analysis complete ✓ — {n} suggested findings awaiting your review and approval below. None of them is official before your approval.',
      st_ai_done_none: 'Analysis complete — the model found no clear hazards in the frames. This does not mean the site is safe; review the frames yourself and add anything you see manually.',
      st_ai_no_frames: 'No frames to analyze yet.', st_sugg_empty_desc: 'The suggestion description is empty — edit it or reject it.', st_ai_approved: 'Approved ✓ — the record was added to the {l} list.',
      st_key_saved: 'Key saved on this device only ✓', st_key_removed: 'Key removed from this device.',
      st_after_documenting: 'Documenting the “after” photo…', st_closed_ok: 'Record closed with a documented “after” photo ✓', st_close_fail: 'Could not close: {e}',
      confirm_delete_frame: 'Permanently delete this documented frame?', confirm_delete_record: 'Permanently cancel this record? It will leave Actions and Overdue at once and cannot be undone.', confirm_cancel_action: 'Permanently cancel this action? It will leave Actions and Overdue, and the item returns to unrated.',
      confirm_clear: 'Clear all inspection data, frames and records and start over? (The AI key and PIN lock stay as they are)',
      stamp_brand: 'HSEye — documented capture', stamp_location: 'Location', stamp_location_na: 'Location: Unavailable', stamp_video: 'Video frame at second {n}',
      demo_site: 'Demo site — Residential tower (fictitious data)', demo_inspector: 'Demo inspector',
      demo_action_1: 'Update the scaffold inspection tag and hang the green tag after re-inspection', demo_owner_1: 'Scaffold supervisor',
      demo_action_2: 'Apply locks and tags on all energy sources before the next maintenance', demo_owner_2: 'Responsible electrician',
      demo_notes: 'Demo note: follow up closing both corrective actions by their due dates.',
      m_pin: 'PIN lock',
      pin_title: 'Optional PIN lock',
      pin_intro: 'An optional lock that protects inspection records and photos on this device: once enabled, a PIN is required when the app opens and after returning from the background. The PIN is stored only as a salted hash on your device — its plain text is never stored and never leaves the device.',
      pin_warn_forget: 'Important warning: there is no server and no cloud recovery. If you forget your PIN you will not be able to open your local records, and we cannot recover it for you. Keep the PIN somewhere safe, and export your report (Print / Save PDF or download Word) before enabling if you want a backup copy.',
      pin_status_off: 'Status: lock is off — anyone who opens this device can see the inspection records and photos.',
      pin_status_on: 'Status: lock is enabled on this device.',
      pin_new: 'New PIN (4-6 digits)', pin_confirm: 'Confirm PIN', pin_current: 'Current PIN',
      pin_timeout: 'Lock after returning from background', pin_timeout_now: 'Immediately', pin_timeout_1: 'After 1 minute', pin_timeout_5: 'After 5 minutes', pin_timeout_15: 'After 15 minutes',
      pin_enable_btn: 'Enable lock', pin_change_btn: 'Change PIN', pin_disable_btn: 'Disable lock',
      pin_lock_now_btn: 'Lock now to try it',
      pin_err_format: 'The PIN must be 4 to 6 digits only.',
      pin_err_mismatch: 'The two PINs do not match — enter them again.',
      pin_err_current: 'The current PIN is incorrect.',
      pin_ok_enabled: 'PIN lock enabled \u2713 The PIN will be required when the app opens.',
      pin_ok_changed: 'PIN changed \u2713',
      pin_ok_disabled: 'PIN lock disabled.',
      pin_lock_title: 'Enter your PIN', pin_lock_sub: 'Inspection records are protected on this device.',
      pin_wrong: 'Incorrect PIN — try again.', pin_wait: 'Repeated wrong attempts — wait {n} seconds, then try again.',
      pin_clear: 'Clear', pin_back: 'Delete',
      lic_title: 'Licence & activation — HSEye',
      lic_status_demo: 'Current status: limited demo — daily inspection, camera, actions and a stamped “Demo” report, up to 10 records and one project. Advanced modules, documents and AI stay locked until you enter your own signed activation code via “More → Licence & activation”. The link alone never opens the full version.',
      lic_status_active: 'Current status: {tier} plan — active on this device until {date}.',
      lic_status_expired: 'The saved {tier} licence on this device expired on {date} — renew your subscription and enter a new code.',
      lic_status_device: 'A {tier} licence exists but is bound to another device — this device runs the Demo version. Contact the owner to transfer the activation.',
      lic_code_label: 'Activation code', lic_code_ph: 'Paste the full activation code here (starts with HSEYE-)',
      lic_activate_btn: 'Activate the code on this device',
      lic_overview_demo: 'Plan: Demo — activate your licence via “More → Licence & activation” to remove the demo stamp and the record limit.',
      lic_overview_active: 'Plan: {tier} · valid until {date}',
      lic_features_title: 'Plans & features',
      lic_features_text: 'Limited demo from the link alone: daily inspection, camera, actions and a stamped report, 10 records and one project, with advanced modules, documents and AI locked. The full version needs your own signed activation code tied to a duration and device limit (trainer trial: Professional 30 days, 1 device); your data is never deleted. · Basic: daily inspection and clean unstamped reports, name/logo/signature, up to 5 of your own forms, 3 projects and 2 devices for the same person; no AI, advanced modules or analytics, and older data stays readable and exportable. · Professional: everything with no Basic limits, including AI, advanced modules and analytics, on 3 devices. Legacy Consultant codes convert automatically to Professional. Duration and device limit are inside the signed code itself: one year for buyers, 30 days for a trainer trial. Annual prices: Egypt Basic EGP 1,499 and Professional EGP 3,900; Saudi/Gulf SAR 249 and 899; World USD 69 and 249.',
      lic_activating: 'Verifying the code signature…',
      lic_ok: 'Activated successfully ✓ — {tier} plan, valid until {date}.',
      lic_status_permanent: 'Current status: {tier} plan — permanently open on this device with no expiry date.',
      lic_overview_permanent: 'Plan: {tier} · permanently open, no expiry',
      lic_ok_permanent: 'Activated successfully ✓ — {tier} plan, permanently open with no expiry date.',
      lic_err_invalid: 'The code is incorrect, forged or incomplete — copy the code exactly as received and try again. Nothing was activated.',
      lic_err_device: 'This code is already activated on another device. Contact the owner to transfer the activation.',
      lic_demo_limit: 'You reached the Demo limit: a maximum of 10 monitoring records. Activate a licence via “More → Licence” to add more.',
      lic_ai_locked_basic: '🔒 AI analysis is locked in Demo and Basic — it is available in Professional with an activation code. Your daily inspection, frames and older data stay as they are; add findings manually or upgrade via Licence & activation.',
      lic_brand_title: 'Your company name and logo on reports (Basic and Professional)',
      lic_brand_name: 'Company name', lic_brand_logo: 'Company logo (optional image)', lic_brand_save: 'Save identity', lic_brand_saved: 'Company identity saved on this device ✓',
      lic_brand_locked: '🔒 Showing your company name/logo on reports is available on Basic and Professional. Activate or upgrade via Licence & activation — your current data is not deleted.',
      lic_locked_title: '🔒 Available in Professional',
      lic_locked_text: 'This advanced module or analytics view is not included in Basic. Your older data is kept and can be read and exported; upgrading opens everything without deleting any data.',
      lic_upgrade_btn: 'Upgrade to Professional',
      lic_device_note: 'Activation is bound to this device\u2019s local fingerprint and works offline. Clearing the browser/app data may erase the activation — keep your code, and contact the owner if needed.'
    }
  };

  return { CATEGORIES, TOTAL_ITEMS, scopedCategories, normalizeScope, scopeLabel, PRIORITIES, PRIORITY_EN, computeScore, computeCategoryScores, categoryCompletion, planMarkAllCompliant, applyMarkAllCompliant, riskLevel, riskBand, missingActions, buildReport, buildReportHtml,
    SEVERITIES, SEVERITY_EN, DEADLINE_HOURS, RECORD_STATUSES, STATUS_EN, allItems, itemByKey, deadlineFor, createRecordFromFinding,
    refreshRecord, refreshRecords, setRecordStatus, closeRecord, summarizeRecords, groupActions, attentionItems, parseAiFindings, buildObservationReport,
    catName, itemText, priorityLabel, severityLabel, statusLabel, recordTypeLabel, I18N,
    LICENCE_PUBLIC_JWK, LICENCE_TIERS, DEMO_RECORD_LIMIT, normalizeTier, parseLicenceCode, verifyLicenceCode, activateLicence, licenceStatus, tierFeatures, featureAllowed, planLimitState, tierLabel, PIN_MIN_LEN, PIN_MAX_LEN, PIN_TIMEOUTS_MIN, PIN_PBKDF2_ITERATIONS, PIN_ALGO, validPinFormat, derivePinHash, pinHashEquals, verifyPinHash, pinLockDelayMs, pinRecordLooksValid, registerPinFailure, registerPinSuccess, pinWaitRemainingMs, pinShouldRelock };
});
