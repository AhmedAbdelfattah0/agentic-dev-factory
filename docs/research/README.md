# أبحاث Agentic Dev Factory وأرشيفها
**الحالة الحالية · 20 ديسمبر 2026:** A–D منفّذة في الطلبات [#18](https://github.com/AhmedAbdelfattah0/agentic-dev-factory/pull/18) و[#19](https://github.com/AhmedAbdelfattah0/agentic-dev-factory/pull/19) و[#20](https://github.com/AhmedAbdelfattah0/agentic-dev-factory/pull/20) و[#21](https://github.com/AhmedAbdelfattah0/agentic-dev-factory/pull/21) وE · ASTF-254 في [#22](https://github.com/AhmedAbdelfattah0/agentic-dev-factory/pull/22) بعد اعتماد المالك [خطتها](experimentation/plan.md)؛ كلها مفتوحة وغير مدمجة. [مراجعة A–D](v1/review-final-ad.md) و[مراجعة E](experimentation/review-e.md) تخصان النسخ المذكورة فيهما ولا تثبتان القبول. أرقام E المسجلة من تشغيل واحد غير معمّى لكل ذراع على إيداعات سابقة للتصحيح، ولا تُنسب إلى E وحدها، ولا يمكن إعادة إنتاجها كاملة من Git: المنشور مواد اصطناعية جزئية فقط ([الأدلة](experimentation/evidence/README.md))، وتُحجب مفاتيح المقيّم. RW1 وRW2 وRW3 هي اختبارات القبول الحقيقية المعتمدة لـv1 ([الخطة](v1/real-world-acceptance.md))، وRW4 مؤجلة لحين وجود مشروع حقيقي مناسب وليست عائقًا للإصدار؛ وهي مستقلة عن اختبارات الحزم ومعايير قبول BRD. لا دمج أو تثبيت أو إصدار أو عمل حي. وصف الانتظار والنطاق السابق أدناه تاريخي.
**18 ديسمبر 2026 · `main@460e16a` · `PR #16@91f66cf` (خط أساس البحث).** [تقارير المجموعات](README.md#L61) وأرشيف `7b8dcb6` يحتفظان بخطوطهما التاريخية. «دُمج» تعني وجود التغيير في تاريخ Git حتى خط الأساس، لا إصدارًا أو تثبيتًا أو قبول `v1.0.0` أو إغلاق تذكرة.

[مصادر النسخ الكاملة](PROVENANCE.md) · [مصادر النسخ الجزئية ونطاقات الحجب](EXCERPTS.md) · [SHA256SUMS](SHA256SUMS) · [BRD وOwner Decisions ومعايير القبول](../requirements/README.md) · [Design Decisions](../DESIGN-DECISIONS.md) · [حالة القبول الموثّقة](../ACCEPTANCE.md) · [الاعتماديات وتراخيصها](../../THIRD_PARTY.md)

النسخ الكاملة مطابقة للأصول بالبايت. النسخ الجزئية تجمع الأسطر القابلة للمشاركة كما كُتبت، وليست ملخصات أو نسخًا كاملة؛ [نطاقات الحجب وأسبابها](EXCERPTS.md) خارج النص المنسوخ. لم تُنسخ سجلات تشغيل `.factory` أو الوثائق الموسومة للاستخدام المحلي أو الخاص. بقيت الأصول في أماكنها، ونتائج الاختبارات والقياسات تاريخية لم تُعَد هنا. الإحالات الأصلية إلى مواد خارج الأرشيف لا تعني إتاحتها.

## BRD Compliance Audit وBeta Stabilization

**15–16 ديسمبر 2026 · `ASTF-222` و`ASTF-244`، والمعالجات `ASTF-241`–`ASTF-248`.** التدقيق الموحد قارن نصوص مرشح `beta.5` عند `d3c6e57` بمتطلبات معتمدة، وفصلها عن مخالفات تشغيل رُصدت على `beta.4` عند `bd8f3e9`. «Hold v1.0.0» توصية التدقيق آنذاك وليست إصدارًا أو قرار قبول. [حالة القبول](../ACCEPTANCE.md) هي المصدر المنشور لحدود الإثبات.

**دُمج:** صياغة إجراءات التسليم والمراجعة والاستقلالية في `0bfbe06` (#1) و`92941b3` (#4)، ومنها RCA بحسب السبب، والمناظرة للخطط الحسّاسة، وإعادة المراجعة المستهدفة. **المتبقي:** تشغيل حقيقي مؤهل يثبت التصحيحات، بما في ذلك متطلبات التسليم والفجوات المثبتة في المراجعة. التدقيق على النص لا يثبت التزام الوكيل به أثناء التشغيل.

**نسخ جزئية:** [تدقيق Claude](brd-audit/BRD-COMPLIANCE-AUDIT-CLAUDE.md)، [التقرير الموحد](brd-audit/BRD-COMPLIANCE-AUDIT-FINAL.md)، [مناظرة المصالحة](brd-audit/debate.md) و[جولتها الثانية](brd-audit/ROUND2.md). حُجب تدقيق Codex كاملًا لأنه موسوم `Private owner copy`. لم تُنسخ جداول الأدلة الخاصة أو خطة تشغيل `ASTF-222` أو سجلات المعالجة.

## External Open-source Skills Assessment

**14 ديسمبر 2026 · `54e5eb0` لـ revision 2؛ فُحص `dfb07b6` أيضًا في revision 1 · مرتبط بـ `ASTF-221` وبدراسة الدمج اللاحقة.** Revision 2 سحب استنتاج revision 1 القائل بعدم إعادة استخدام أي Skill؛ اقترح إعادة استخدام الأساليب الهندسية مع إبقاء orchestration وOwner Decisions للمصنع. لم ينفّذ هذا التقييم تجربة أو تثبيتًا؛ ما دُمج لاحقًا تتبعه دراسة Upstream أدناه و[الاعتماديات](../../THIRD_PARTY.md).

**الحجب:** الحزمة بأكملها موسومة `Local only`، بما فيها Source manifest والتقرير وإصداراته والملاحظات والأدلة. لا توجد نسخة منها في الأرشيف.

## Design Hillclimb وASTF-221

**14 ديسمبر 2026 · `29cda23` → checkpoint `3dfe7b4`.** الأصول: [مقارنة الأساليب](hillclimb/2026-12-14/HILLCLIMB-COMPARISON.md)، [إعادة تقييم المصادر](hillclimb/2026-12-14/SOURCES.md)، [القيود المعتمدة للتجربة](hillclimb/2026-12-14/RED-LINES.md)، [الأهداف والنتائج الجزئية](hillclimb/2026-12-14/TARGETS.md)، [قواعد X0](hillclimb/2026-12-14/X0-pass-rules.md) و[المصادر المثبتة](hillclimb/2026-12-14/pins.txt). [Provenance](PROVENANCE.md) يربط أيضًا بالنسخ الأقدم للأهداف والـ pins. التجربة توقفت قبل اكتمال قياس end-to-end؛ سجّلت المقارنة تعادلًا ضمن نطاقها، لا حكمًا على دورة upstream الكاملة. القيود العددية في الأصول تخص التجربة، لا Factory runtime.

**15 ديسمبر 2026 · `ASTF-221` · Baseline `bd8f3e9`.** [التقرير النهائي `98a47f3`](hillclimb/astf-221/README.md) و[المنهج وتعديلاته](hillclimb/astf-221/methodology.md)؛ [التقرير الأول `bd7c023`](hillclimb/astf-221/initial/README.md) و[المنهج الأول](hillclimb/astf-221/initial/methodology.md). الأدلة القابلة للمشاركة: [Baseline أولي غير حاسم](hillclimb/astf-221/baseline.md)، [Fixtures](hillclimb/astf-221/fixtures.md)، ومدخلات التطوير [parser](hillclimb/astf-221/development/parser) و[SQLite report](hillclimb/astf-221/development/report) و[cache](hillclimb/astf-221/development/final/cache) و[queue](hillclimb/astf-221/development/final/queue). وفر التكييف الأقصر 13.6% من التوكنز في المقارنات الناجحة، دون هدف 30%، ولم يتأهل للـ holdout. انتهت مراجعة التقرير اللاحقة دون حكم؛ هذه النتيجة لا تسند تبنّي أي بديل.

**دُمج على مسار منفصل:** تركيب `factory-hillclimb` في `ce668bb` (#2)، ثم دعم `design-hillclimb` كمرجع متخصص للمقارنات البصرية في `78fe7c2` (#8، `ASTF-252`)، مع إبقاء سلوك pending منفصلًا عن الخسارة. هذا ليس تبنيًا لبديل تجربة `ASTF-221`. المصادر في [Hillclimb upstream manifest](../../skills/factory-hillclimb/upstream/MANIFEST.md)؛ [حالة القبول](../ACCEPTANCE.md) لا تثبت تحسنًا حيًا، ولا تشغيل Hillclimb بقيادة Codex أو إكمال `BR-135`.

**خطط جزئية:** [خطة التجربة الأولى](hillclimb/plans/20261214-skills-hillclimb.md)، [بروتوكول ASTF-221](hillclimb/plans/20261215-114343-ASTF-221.md) و[مقترح تركيب الـ Skill](hillclimb/plans/20261215-ASTF-221-composition.md). بقيت سجلات التشغيل والـ checkpoint التشغيلي والمخرجات الخام والـ holdout وملفات التحقق التي تتضمن مدخلاته المختومة خارج الأرشيف.

## Upstream Skills Assessment & Integration

**16 ديسمبر 2026 · `bd8f3e9` في التقييم الأول؛ `92941b3` في مناظرة الخطة؛ `78fe7c2` بعد الدمج.** [المناظرة المستقلة للخطة الأولى](upstream-reuse/plan-debate.md) تحتفظ بالتوصيات والاعتراضات قبل الموافقة، ولا تمثل قرارًا نهائيًا. [الاعتماديات المثبتة](../../THIRD_PARTY.md) تسجل `delegate-skills` و`review-skills` و`guard-skills` و`design-hillclimb` مع المصادر والتراخيص.

**اعتمد المالك revision 4:** تثبيت المستودعات الأربعة كاملة عند commits محددة؛ استخدام طرق مختارة مع إبقاء قواعد Factory، وعزل المراجع عند الحاجة مع الحفاظ على تعليمات المشروع والتحقق؛ لا timeouts اعتباطية، ولا بوابة جديدة لردود PR أو Hillclimb. **دُمج:** pins والتوفيق مع التثبيتات القديمة `ASTF-251` (#12)، إعادة استخدام طرق الـ relay وrouting `ASTF-225` (#5 و#7)، طريقة البحث والمراجعة والعزل `ASTF-226` (#11)، مراجع الجودة `ASTF-228`/`ASTF-229`/`ASTF-237` (#9)، Design Hillclimb `ASTF-252` (#8)، وتصحيح التفعيل غير المقصود لدور Lead `ASTF-253` (#6). هذه تغييرات مدمجة وليست إثباتًا لإغلاق التذاكر أو لإصدار. الفائدة العامة على الجودة والوقت والتكلفة غير مثبتة بتجارب المصدر والـ probes المحدودة.

**نسخ جزئية:** [التقرير المركّب](upstream-reuse/CONSOLIDATED.md) وتقارير [Delegate](upstream-reuse/delegate.md) و[Review](upstream-reuse/review.md) و[Guard](upstream-reuse/guard.md) و[Hillclimb](upstream-reuse/hillclimb.md)، و[مناظرة revision 3](upstream-reuse/plan-debate-rev3.md). إصدارات الخطة الجزئية: [المسودة الأولى](upstream-reuse/plans/20261216-upstream-reuse-integration.draft-1154.md)، [revision 2](upstream-reuse/plans/20261216-upstream-reuse-integration.rev2-1207.md)، [revision 3](upstream-reuse/plans/20261216-upstream-reuse-integration.rev3-1220.md) و[revision 4](upstream-reuse/plans/20261216-upstream-reuse-integration.md). حُجبت الأدلة والإعدادات الخاصة من هذه الوثائق؛ لم تُنسخ ملفات RCA التشغيلية أو مراجعات الحزم أو سجلات الـ relay.

## Capability-based Model Routing

**16 ديسمبر 2026 · التقييم ضمن دراسة Upstream؛ `ASTF-225` · دمج `a8acb4c` (#7).** القرار المعتمد: profile مشترك اختياري وlanes اختيارية، اختيار لكل عمل بحسب قدراته وقيود المالك، دون أدوار دائمة للمزوّدين. [Routing](../../skills/factory-run/references/routing.md) هو مرجع ما دُمج؛ يشمل التحقق من ملاءمة المسار وfallback المسموح، وعدم اعتبار التكلفة أو التوافر المجهول رقمًا موثوقًا. [المناظرة](upstream-reuse/plan-debate.md) تسجل ملاحظات على صياغات أقدم، لا مواصفات السلوك الحالي.

**المتبقي وحدود الأدلة:** [تقرير Delegate الجزئي](upstream-reuse/delegate.md) يحفظ تحليل §7 لـ Capability-based Model Routing دون نتائجه وإعداداته الخاصة. الـ probes التاريخية لا تثبت أفضلية عامة عبر native وrelay وresume؛ ولا تثبت تكلفة أو quota فعلية. المقارنة المستقبلية للـ briefs والاسترجاع جزء من مسار Context. بقيت ملفات إعداد وتجارب WP2 ومراجعاته التشغيلية ونتائجه الخام خارج الأرشيف.

## Planning & Goal-driven Execution

**17 ديسمبر 2026 · `78fe7c2` (`beta.5` غير موسوم وقت الدراسة).** اعتمد المالك تنفيذ `ASTF-250` أولًا، ثم `ASTF-230`، ثم نطاق الاستمرارية المحدد في `ASTF-249`، وليس كامل `ASTF-239`، بطريقة Manual Merge. **دُمج:** عرض الخطة كاملة قبل طلب الموافقة في `7ba967a` (#13)، [طرق التخطيط](../../skills/factory-run/references/planning-methods.md) مع [أمثلة ومصادر مثبتة](../../skills/factory-run/upstream/MANIFEST.md) في `46128c6` (#14)، ومتابعة النتائج غير المثبتة والاستئناف في [Continuity](../../skills/factory-run/references/continuity.md) في `a7b4625` (#15). `ASTF-242` له إصلاح نصي سابق في `92941b3`؛ الإثبات في تشغيل فعلي بقي مطلوبًا.

**المتبقي وحدود الأدلة:** المحاولات المقارنة والمحاكاة ليست إثباتًا لـ live compaction أو اعتماد آلي لـ `/goal` أو تحسن عام. **الحجب:** تقرير البحث، خطة الموافقة الكاملة، المناظرة المضمّنة وأدلة التسليم خاصة ولم يُنشر منها أي مقتطف.

## Context, Memory & Execution Efficiency

**17 ديسمبر 2026 UTC · `460e16a` · `ASTF-220` و`ASTF-223` و`ASTF-239`؛ يتقاطع مع `ASTF-225` و`ASTF-226` و`ASTF-238` و`ASTF-245`.** القرار: إبقاء stable والـ Session Record وعدم إدخال runtime جديد. Lab أو طرح تغييرات يحتاج قبول `v1.0.0`، وتأكيد جاهزية `ASTF-221`، واختيارًا وموافقة منفصلين من المالك. ترتيب startup ثم recovery توصية بحثية، لا تنفيذ معتمد. ما كان مدمجًا بالفعل موضح في [Continuity](../../skills/factory-run/references/continuity.md) و[Routing](../../skills/factory-run/references/routing.md)؛ لا دمج جديد من هذه الدراسة.

**مصادر مقارنة مثبتة:** [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness/commit/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b)، [OpenCode](https://github.com/anomalyco/opencode/commit/853d4fed003e1aa476f1ae32c7c17945ce27fd8d)، [Pi](https://github.com/earendil-works/pi/commit/8d5a6dba51956f400db5a933b082e229cfa98405)، [Mem0](https://github.com/mem0ai/mem0/commit/01e71093f862b7a76d83384433f7be3a955da06e) و[LangGraph](https://github.com/langchain-ai/langgraph/commit/4748a0f968a89d49985f1a5fdada93897e687afe). قراءة الكود والتوقعات في upstream tests ليست تشغيلًا لها. لا تُساوى cumulative tokens بحجم context أو التكلفة أو quota. انتظار CI المتعلق بكفاءة الوكيل منفصل عن اعتمادية التطبيقات والنشر.

**الحجب:** أدلة baseline المحلية، تقارير Native وRetrieval وFit التي تشير إلى بيئة محلية، وتقرير Continuity الموسوم للأبحاث الخاصة، والمقترح والمناظرة والقرار والـ roadmap ولقطة Jira. لا تتضمن الأرشفة الأدلة الخام ولا تُسوّي إشارة من دليل خاص بنتيجة قابلة لإعادة الإنتاج.

## الدراسات الأربع — 2026-12-18 عند `460e16a`

في لقطة PR #16 وحدها كانت التذاكر الإحدى عشرة `To Do`؛ لا تحديث Jira هنا. توسّع النطاق بعد البحث: مبادرة تلقائية بإصلاح الضروري والتحقق منه، وإثبات فعلي لكل مهمة عند الانطباق عبر Direct وSingle وWave وSprint وNight، بلا اشتراط قبول الإصدار أو إتمام `ASTF-221` أولًا.

| التقرير | التذاكر | المدمج ← ما بقي فرضية |
|---|---|---|
| [جودة الهندسة](engineering-quality.md) | `ASTF-227` التشخيص، `ASTF-228` اختبار التراجع، `ASTF-229` التبسيط، `ASTF-237` الوثائق والمصادر | RCA وطرق Guard وبدائلها المحلية ← اختيار دليل سببي ووصول الطريقة إلى المستخدم وأثرها على قراره. |
| [المعمارية والخلفية](architecture-backend.md) | `ASTF-231` العقود و[تصميم النظام واختيار التقنية والبنية التحتية](v1/design-gap.md)، `ASTF-232` الأمان، `ASTF-233` البيانات والترحيل | مقارنة البدائل والتفويض والتعايش ← تمييز عقد المستهلك وتوقيت السماح وآخر كتابة. |
| [الواجهة والمنتج](frontend-product.md) | `ASTF-234` التصميم والإتاحة، `ASTF-235` [التحقق الوظيفي على أي منصة](v1/verification-gap.md) | المقارنة والسلوك التفاعلي ← فصل الإتاحة والوظيفة والمطابقة وإثبات الأثر عبر سبع عائلات. |
| [اعتمادية الإنتاج](production-reliability.md) | `ASTF-236` الأداء والرصد، `ASTF-238` التسليم وCI/CD | مقارنة القياسات وقواعد التسليم ← كشف العينة الناقصة وربط النسخة بأثرها والتعافي. |

[المقترح](v1/proposal.md) ثم [مناظرة التخطيط](v1/planning-debate.md) ثم [الحسم وخطة القبول](v1/plan.md). وللسياق التاريخي: [التقرير الموحّد](final.md) و[المناظرة](debate.md) و[الأحكام البحثية](decisions.md) و[سجل المصادر](sources.md) و[الخريطة الأصلية](https://github.com/AhmedAbdelfattah0/agentic-dev-factory/blob/91f66cf821abc7ffbb5a7e70d84058648ddf566a/docs/research/roadmap.md). التوثيق الرسمي منفصل في `docs/v1-engineering-requirements`.

**الحدود:** تبقى [قرارات المالك](../requirements/02-decisions.md) نافذة: قدرات المشروع أولًا، جودة عامة ومراجعة مستقلة وتفويض التسليم و`BR-142`، بلا مرحلة أو موافقة روتينية جديدة. الملاحظة الفارقة في التخطيط أصلًا. لا قياس أثر جديد أو Lab أو اعتماد حزمة. [البصمات](SHA256SUMS) تخص اللقطات التاريخية المدرجة فقط، لا هذا الفهرس ولا مخرجات 18 ديسمبر. إحالة الوثائق في [الخطة القديمة](upstream-reuse/plans/20261216-upstream-reuse-integration.md#L49-L60) تُقرأ [AC-067 لا AC-078](https://github.com/AhmedAbdelfattah0/agentic-dev-factory/blob/460e16af3e514cca513a9565412b143288145cec/docs/requirements/04-acceptance.md#L78-L89) دون تغيير الأصل.

## السياق التاريخي لدراسة E — 2026-12-18

[Product Experimentation & Measurement: كيف نعرف أن التغيير أفاد المستخدم؟](experimentation/README.md) — دراسة قرار تميّز صحة التنفيذ وتحسين المرشح عن الأثر السببي للمنتج، بمثال دفع قابل لإعادة الحساب وملاحق المنهج والإحصاء والمنصات. لا تنفيذ قبل قبول المالك للنتائج، ولا تفويض بتجربة أو جمع بيانات.

## متابعة A–D: مقارنة القيمة فوق الأساس

[المنهج وفهرس القرار](v1/value-ad.md) · [تفصيل A وB](v1/value-ab.md) · [تفصيل C وD](v1/value-cd.md) — مقارنة محلية معماة الحكم، لا قبول للإصدار.
