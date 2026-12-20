# سجل المصادر الخارجية للتقارير الأربعة

تاريخ المطابقة: **2026-12-18** · خط الأساس [460e16a](https://github.com/AhmedAbdelfattah0/agentic-dev-factory/commit/460e16af3e514cca513a9565412b143288145cec). مفاتيح الإحالة: [الجودة Q1–Q7](engineering-quality.md)، [المعمارية والخلفية A1–A8](architecture-backend.md)، [الواجهة والمنتج F1–F14](frontend-product.md)، [موثوقية الإنتاج P1–P6](production-reliability.md).

**35 معرّفًا، 30 لقطة، 29 مستودعًا.** وحدة العدّ هي المستودع مع SHA: يتكرر المصدر نفسه في `Q1/A1` و`F1/P1` و`Q4/A3/F2/P2`؛ أما `Q3` و`A2` فلقطتان لمستودع واحد. لا تُحسب الاختبارات أو الاعتماديات أو تكرار الاستشهاد أدلة مستقلة. هذه فهرسة للبحوث لا دراسة جديدة أو قرار تبنٍّ. قُرئت المصادر والرخص دون تشغيل كود المنبع أو اختباراته.

## ما الموجود فعلًا؟

- **يثبّته المثبّت:** من بين هذه اللقطات اثنتان فقط في [قائمة المثبّت](https://github.com/AhmedAbdelfattah0/agentic-dev-factory/blob/460e16af3e514cca513a9565412b143288145cec/scripts/cli.mjs#L19-L25). الثلاث الأخرى في [سجل المكونات](https://github.com/AhmedAbdelfattah0/agentic-dev-factory/blob/460e16af3e514cca513a9565412b143288145cec/THIRD_PARTY.md#L3-L13) ليست مصادر مرقّمة هنا. هذا وصف لخط الأساس، لا جرد لجهاز بعينه.
- **مقتطفات أو أفكار سابقة:** [سجل التخطيط](https://github.com/AhmedAbdelfattah0/agentic-dev-factory/blob/460e16af3e514cca513a9565412b143288145cec/skills/factory-run/upstream/MANIFEST.md#L3-L11) يقتبس من `Q2` و`Q4` في التخطيط، لا التشخيص؛ يذكر `F9` للأفكار فقط ولقطة [أقدم](https://github.com/mattpocock/skills/commit/0cf239c83ccd814b53e8d526dd7bef0e9a49aca3) غير `Q3/A2`. [سجل Hillclimb](https://github.com/AhmedAbdelfattah0/agentic-dev-factory/blob/460e16af3e514cca513a9565412b143288145cec/skills/factory-hillclimb/upstream/MANIFEST.md#L10-L15) يخص `claude-api/shared/evals` لا مهارتي `F10`. لا يعني الاقتباس تثبيت الحزمة.
- **مسح فقط:** سائر الاستخدامات أدناه خيارات مشروطة بأدوات المشروع وإذنه؛ `P6` مثال تاريخي متعمّد. [أصول الأرشيف](PROVENANCE.md) ليست نتائج اختبار على هذا الخط. يُرجع إلى كل تقرير لتفصيل المقارنة، لا إلى عدد الإحالات.

## قراءة السجل

رابط SHA يحدّد النسخة بدقة حتى عند غياب رقم إصدار. رقم الحزمة من تعريفها في اللقطة، وليس بالضرورة إصدارًا منشورًا أو محلولًا في مشروع بعينه. التاريخ هو يوم `committedDate` بإزاحته الأصلية إلا حيث نوسم تاريخ المؤلف. إنه قرينة صيانة للّقطة لا لآخر تعديل للملف ولا لاستمرار الدعم. قبل إعادة الاستخدام تُطابق نسخة المشروع ويُراجع تغير السلوك والاختبار والاعتماديات والإشعارات؛ إصدارات أدوات البناء ليست متطلبات لتشغيل ملف تنفيذي جاهز.

اختلاف اليوم ليس اختلاف نسخة: `57d90c8` في `A3/P2` بتاريخ `2026-12-02 21:46:18 -08:00` أي 3 ديسمبر بتوقيت UTC كما في `Q4/F2`؛ و`522986d` بتاريخ `2026-12-11 16:00:15 -08:00` أي 12 ديسمبر كما في `Q2`. نشاط المستودع اللاحق في `F5/F6/F8/F10` لا يغيّر تاريخ اللقطة. تاريخ المؤلف في `F12/P3` من ترويسة التغيير، لا إثبات لنشاط الفرع الحالي.

عند التوزيع تُراجع الرخص المرتبطة كاملة: احتفظ بإشعارات الحقوق والإذن في MIT، وبالشروط وإخلاء المسؤولية ومنع التزكية في BSD-3-Clause. في Apache-2.0 راعِ تعليم التغييرات وإشعارات `NOTICE` المنطبقة مع الرخصة؛ وفي MPL-2.0 راجع إتاحة مصدر الملفات المشمولة وتعديلاتها. لا تمتد رخصة الجذر تلقائيًا إلى مكوّن مستقل أو خدمة أو أصل مرفق. لا يتضمن السجل نقل كود أو منح إذن.

## مصدران يثبّتهما المصنع

### Q1/A1 — `amElnagdy/guard-skills`

[`95a54f2e366aafa0c2fd5fb7ee7e9c18e6779bee`](https://github.com/amElnagdy/guard-skills/commit/95a54f2e366aafa0c2fd5fb7ee7e9c18e6779bee) · 2026-11-24 · [MIT](https://github.com/amElnagdy/guard-skills/blob/95a54f2e366aafa0c2fd5fb7ee7e9c18e6779bee/LICENSE)

[حدود الاختبار](https://github.com/amElnagdy/guard-skills/blob/95a54f2e366aafa0c2fd5fb7ee7e9c18e6779bee/skills/test-guard/SKILL.md#L38-L104) · [التبسيط](https://github.com/amElnagdy/guard-skills/blob/95a54f2e366aafa0c2fd5fb7ee7e9c18e6779bee/skills/clean-code-guard/SKILL.md#L78-L131) · [تدقيق الادعاء](https://github.com/amElnagdy/guard-skills/blob/95a54f2e366aafa0c2fd5fb7ee7e9c18e6779bee/skills/docs-guard/references/verification.md#L12-L51). قراءة مباشرة مع مشغّل اختبارات المشروع. أمثلة سلوك لا حزمة تنفيذية مثبتة؛ لا توريث للحدود العددية أو صلاحيات النشر.

### F1/P1 — `amElnagdy/design-hillclimb`

[`b339976333ea47fb85fc8483bb823443a765912c`](https://github.com/amElnagdy/design-hillclimb/commit/b339976333ea47fb85fc8483bb823443a765912c) · 2026-12-12 · [MIT](https://github.com/amElnagdy/design-hillclimb/blob/b339976333ea47fb85fc8483bb823443a765912c/LICENSE)

[السلوك](https://github.com/amElnagdy/design-hillclimb/blob/b339976333ea47fb85fc8483bb823443a765912c/skills/design-hillclimb/references/behavior-pass.md#L3-L10) · [المجلس اليدوي](https://github.com/amElnagdy/design-hillclimb/blob/b339976333ea47fb85fc8483bb823443a765912c/skills/design-hillclimb/scripts/council.mjs#L245-L285) · [اختبار التعمية](https://github.com/amElnagdy/design-hillclimb/blob/b339976333ea47fb85fc8483bb823443a765912c/test/council.test.mjs#L118-L151) · [المقارنة](https://github.com/amElnagdy/design-hillclimb/blob/b339976333ea47fb85fc8483bb823443a765912c/skills/design-hillclimb/scripts/council.mjs#L497-L516) · [اختبار التراجع](https://github.com/amElnagdy/design-hillclimb/blob/b339976333ea47fb85fc8483bb823443a765912c/test/council.test.mjs#L108-L116). أدوات المتصفح للسلوك وNode للمجلس؛ المسار اليدوي لا يتطلب تحميل مفوّضين. إبقاء الاستخدام القائم؛ خروج المقارنة بصفر لا ينفي تراجع معيار ولا يقيس أداء الخدمة.

## المناهج المشتركة ولقطتا التشخيص والتصميم

### Q4/A3/F2/P2 — `addyosmani/agent-skills`

[`57d90c8b288b6d87787e6451f24af6e095ef4488`](https://github.com/addyosmani/agent-skills/commit/57d90c8b288b6d87787e6451f24af6e095ef4488) · 2026-12-02 · Codex `0.6.19` · [MIT](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/LICENSE)

[التعريف](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/.codex-plugin/plugin.json#L1-L12) · [التشخيص](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/debugging-and-error-recovery/SKILL.md#L23-L138) · [اختبار التقرير](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/scripts/quality-gate-test.js#L4-L59) · [التوسعة والتقليص](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/deprecation-and-migration/SKILL.md#L169-L192) · [حالات التفعيل](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/evals/cases/deprecation-and-migration.json#L1-L22) · [رموز التصميم](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/frontend-ui-engineering/SKILL.md#L168-L184) · [فحص الإتاحة](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/accessibility-engineering/scripts/audit-a11y.sh#L12-L87) · [التقييم](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/evals/cases/accessibility-engineering.json#L37-L52) · [الرصد](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/observability-and-instrumentation/SKILL.md#L224-L238) · [الرجوع](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/shipping-and-launch/SKILL.md#L264-L285) · [تقييم الإطلاق](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/evals/cases/shipping-and-launch.json#L3-L16). تكييف أسئلة الإثبات لا تثبيت الإضافة. القراءة نصية؛ فحص الإتاحة يستخدم Bash وNode وaxe CLI وpa11y، والرصد يحتاج أدوات المشروع. التقرير الاصطناعي واختيار المهارة لا يثبتان سلامة ترحيل أو نجاح إطلاق أو تجربة قارئ شاشة.

### Q3 — `mattpocock/skills`

[`dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf`](https://github.com/mattpocock/skills/commit/dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf) · 2026-12-13 · `1.3.2` · [MIT](https://github.com/mattpocock/skills/blob/dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf/LICENSE)

[الحزمة](https://github.com/mattpocock/skills/blob/dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf/package.json#L1-L23) · [التشخيص](https://github.com/mattpocock/skills/blob/dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf/skills/engineering/diagnosing-bugs/SKILL.md#L8-L66) · [قالب يدوي](https://github.com/mattpocock/skills/blob/dc4eb4d7e5e8c7a6720fb10d7823984ad11b49bf/skills/engineering/diagnosing-bugs/scripts/hitl-loop.template.sh#L1-L44). تكييف اختبار يميّز العرض ثم إعادة الحالة الأصلية. القالب يحتاج Bash ومشغّلًا بشريًا؛ لا حكم آلي أو حزمة اختبارات للتشخيص في العينة.

### A2 — `mattpocock/skills`

[`61703f8f71d668e40369940cc95e0d758d02e67b`](https://github.com/mattpocock/skills/commit/61703f8f71d668e40369940cc95e0d758d02e67b) · 2026-12-17 · `1.3.2` · [MIT](https://github.com/mattpocock/skills/blob/61703f8f71d668e40369940cc95e0d758d02e67b/LICENSE)

[الحزمة](https://github.com/mattpocock/skills/blob/61703f8f71d668e40369940cc95e0d758d02e67b/package.json) · [تصميم الواجهة](https://github.com/mattpocock/skills/blob/61703f8f71d668e40369940cc95e0d758d02e67b/skills/engineering/codebase-design/SKILL.md#L8-L28). نص بلا اعتماد تشغيلي؛ اسأل من يملك سياسة الفشل دون فرض تقسيم الخدمات. لا اختبار أثر هنا. رغم ثبات رقم الحزمة، يسجّل Q3 تطابق نص التشخيص والقالب والرخصة فقط ضمن المقارنة وتغيّر `code-review`.

## جودة الهندسة — مصادر المسح الأخرى

### Q2 — `obra/superpowers`

[`522986dabe61efd8bee711a6ffe30df679cf6195`](https://github.com/obra/superpowers/commit/522986dabe61efd8bee711a6ffe30df679cf6195) · 2026-12-11 · `v7.1.0` · [MIT](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/LICENSE)

[الحزمة](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/package.json#L1-L23) · [التشخيص](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/systematic-debugging/SKILL.md#L14-L118) · [مساعد العزل](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/systematic-debugging/find-polluter.sh#L21-L72) · [اختبار ببديل](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/tests/systematic-debugging/test-find-polluter.sh#L37-L90). تكييف تتبّع السبب لا ترتيب TDD أو سقف المحاولات. المساعد مسح خطي بـBash و`npm test`؛ بديل npm يختبر المخرجات لا سبب العيب.

### Q5 — `boxed/mutmut`

[`551a736487ee0b6ae724b6c4ce589154e0904d61`](https://github.com/boxed/mutmut/commit/551a736487ee0b6ae724b6c4ce589154e0904d61) · 2026-12-14 · `3.10.0` · [BSD-3-Clause](https://github.com/boxed/mutmut/blob/551a736487ee0b6ae724b6c4ce589154e0904d61/LICENSE)

[التعريف](https://github.com/boxed/mutmut/blob/551a736487ee0b6ae724b6c4ce589154e0904d61/pyproject.toml#L1-L35) · [التصنيف](https://github.com/boxed/mutmut/blob/551a736487ee0b6ae724b6c4ce589154e0904d61/src/mutmut/stats.py#L19-L39) · [اختبار الوصول](https://github.com/boxed/mutmut/blob/551a736487ee0b6ae724b6c4ce589154e0904d61/tests/test_reachability.py#L528-L544). عند الطلب لمشروع Python ≥3.10 مع pytest وcoverage وlibcst. افصل غياب التغطية والمهلة؛ قد يُصنّف خطأ pytest الداخلي `killed` فلا يُعدّ دليلًا على قوة التحقق.

### Q6 — `astral-sh/ruff`

[`4bb0bf2b762d48aa6c0b4e900fb934d7f9da2ccf`](https://github.com/astral-sh/ruff/commit/4bb0bf2b762d48aa6c0b4e900fb934d7f9da2ccf) · 2026-12-18 · ruff `0.17.8` · [MIT](https://github.com/astral-sh/ruff/blob/4bb0bf2b762d48aa6c0b4e900fb934d7f9da2ccf/LICENSE)

[البناء](https://github.com/astral-sh/ruff/blob/4bb0bf2b762d48aa6c0b4e900fb934d7f9da2ccf/Cargo.toml#L5-L22) · [SIM102](https://github.com/astral-sh/ruff/blob/4bb0bf2b762d48aa6c0b4e900fb934d7f9da2ccf/crates/ruff_linter/src/rules/flake8_simplify/rules/collapsible_if.rs#L119-L165) · [العينة](https://github.com/astral-sh/ruff/blob/4bb0bf2b762d48aa6c0b4e900fb934d7f9da2ccf/crates/ruff_linter/resources/test/fixtures/flake8_simplify/SIM102.py#L1-L5) · [التوقع](https://github.com/astral-sh/ruff/blob/4bb0bf2b762d48aa6c0b4e900fb934d7f9da2ccf/crates/ruff_linter/src/rules/flake8_simplify/snapshots/ruff_linter__rules__flake8_simplify__tests__collapsible-if_SIM102.py.snap#L4-L46) · [إشعار flake8-simplify](https://github.com/astral-sh/ruff/blob/4bb0bf2b762d48aa6c0b4e900fb934d7f9da2ccf/LICENSE#L154-L179). Rust 1.98 للبناء. قراءة تشخيص المشروع لا تطبيق تعديل `unsafe` تلقائيًا. يتضمن ملف الرخصة إشعارات لمصادر مشتقة، منها أصل القاعدة؛ لا تقتصر على صدره.

### Q7 — `lycheeverse/lychee`

[`c9b8dba1727a48887c93a491323a8e46548417f3`](https://github.com/lycheeverse/lychee/commit/c9b8dba1727a48887c93a491323a8e46548417f3) · 2026-12-14 · `0.24.2` · `Apache-2.0 OR MIT` · [Apache-2.0](https://github.com/lycheeverse/lychee/blob/c9b8dba1727a48887c93a491323a8e46548417f3/LICENSE-APACHE) · [MIT](https://github.com/lycheeverse/lychee/blob/c9b8dba1727a48887c93a491323a8e46548417f3/LICENSE-MIT)

[الإصدار](https://github.com/lycheeverse/lychee/blob/c9b8dba1727a48887c93a491323a8e46548417f3/Cargo.toml#L1-L6) · [الثنائي](https://github.com/lycheeverse/lychee/blob/c9b8dba1727a48887c93a491323a8e46548417f3/lychee-bin/Cargo.toml#L8-L21) · [المكتبة](https://github.com/lycheeverse/lychee/blob/c9b8dba1727a48887c93a491323a8e46548417f3/lychee-lib/Cargo.toml) · [الشبكة](https://github.com/lycheeverse/lychee/blob/c9b8dba1727a48887c93a491323a8e46548417f3/lychee-lib/src/checker/website.rs#L145-L183) · [المحلي](https://github.com/lycheeverse/lychee/blob/c9b8dba1727a48887c93a491323a8e46548417f3/lychee-lib/src/checker/file.rs#L246-L295) · [اختبار الروابط](https://github.com/lycheeverse/lychee/blob/c9b8dba1727a48887c93a491323a8e46548417f3/lychee-bin/tests/cli.rs#L2676-L2725). اختيار إحدى الرخصتين. Rust 1.89.0 وclap وlychee-lib للبناء؛ الشبكة للروابط الخارجية المأذونة فقط. قد يُتخطّى فحص الجزء؛ الوصول لا يصدّق الادعاء.

## المعمارية والخلفية — مصادر المسح الأخرى

### A4 — `oasdiff/oasdiff`

[`1a645e0e09b956ad73911653393ef2d37023b28c`](https://github.com/oasdiff/oasdiff/commit/1a645e0e09b956ad73911653393ef2d37023b28c) · 2026-12-18 · [Apache-2.0](https://github.com/oasdiff/oasdiff/blob/1a645e0e09b956ad73911653393ef2d37023b28c/LICENSE)

[الوحدة](https://github.com/oasdiff/oasdiff/blob/1a645e0e09b956ad73911653393ef2d37023b28c/go.mod#L1-L15) · [الإلزام](https://github.com/oasdiff/oasdiff/blob/1a645e0e09b956ad73911653393ef2d37023b28c/checker/check_request_property_required_updated.go#L14-L38) · [اختبار allOf](https://github.com/oasdiff/oasdiff/blob/1a645e0e09b956ad73911653393ef2d37023b28c/checker/check_request_property_required_updated_test.go#L41-L66). Go 1.26.0 وkin-openapi. فحص فرق عقد OpenAPI عند الطلب؛ لا يثبت سلوك الخادم أو العميل.

### A5 — `Sony/gobreaker`

[`fed8e9eb35f9cd3e5c2a67842c924346c3e1fbdd`](https://github.com/Sony/gobreaker/commit/fed8e9eb35f9cd3e5c2a67842c924346c3e1fbdd) · 2026-02-07 · وحدة `v2` · [MIT](https://github.com/Sony/gobreaker/blob/fed8e9eb35f9cd3e5c2a67842c924346c3e1fbdd/LICENSE)

[الوحدة](https://github.com/Sony/gobreaker/blob/fed8e9eb35f9cd3e5c2a67842c924346c3e1fbdd/v2/go.mod#L1-L7) · [التنفيذ](https://github.com/Sony/gobreaker/blob/fed8e9eb35f9cd3e5c2a67842c924346c3e1fbdd/v2/gobreaker.go#L217-L270) · [اختبار الجيل](https://github.com/Sony/gobreaker/blob/fed8e9eb35f9cd3e5c2a67842c924346c3e1fbdd/v2/gobreaker_test.go#L436-L451). Go 1.22.0 وtestify للاختبار. تكييف سؤال النتيجة المتأخرة؛ إسقاطها من العدادات لا يلغي أثرها التجاري.

### A6 — `casbin/casbin`

[`a357acb2b90c28092a797ab776247e6148b7a19d`](https://github.com/casbin/casbin/commit/a357acb2b90c28092a797ab776247e6148b7a19d) · 2026-12-15 · [Apache-2.0](https://github.com/casbin/casbin/blob/a357acb2b90c28092a797ab776247e6148b7a19d/LICENSE)

[الوحدة](https://github.com/casbin/casbin/blob/a357acb2b90c28092a797ab776247e6148b7a19d/go.mod#L1-L9) · [دمج القرارات](https://github.com/casbin/casbin/blob/a357acb2b90c28092a797ab776247e6148b7a19d/effector/default_effector.go#L52-L84) · [اختبار السياسات](https://github.com/casbin/casbin/blob/a357acb2b90c28092a797ab776247e6148b7a19d/policy_index_test.go#L286-L312) · [MIT لإعداد lint](https://github.com/casbin/casbin/blob/a357acb2b90c28092a797ab776247e6148b7a19d/LICENSE#L203-L229). توجيه `go 1.13` وgovaluate. إشعار MIT يخص `.golangci.yml` لا المحرّك. تمييز غياب المنع من السماح الصريح، لا استبدال سياسة المشروع أو إثبات العزل.

### A7 — `ankane/strong_migrations`

[`6556c578a895a585af27d0d5ed29acfda201c25f`](https://github.com/ankane/strong_migrations/commit/6556c578a895a585af27d0d5ed29acfda201c25f) · 2026-12-06 · `3.0.0` · [MIT](https://github.com/ankane/strong_migrations/blob/6556c578a895a585af27d0d5ed29acfda201c25f/LICENSE.txt)

[الإصدار](https://github.com/ankane/strong_migrations/blob/6556c578a895a585af27d0d5ed29acfda201c25f/lib/strong_migrations/version.rb) · [المتطلبات](https://github.com/ankane/strong_migrations/blob/6556c578a895a585af27d0d5ed29acfda201c25f/strong_migrations.gemspec#L16-L18) · [حذف العمود](https://github.com/ankane/strong_migrations/blob/6556c578a895a585af27d0d5ed29acfda201c25f/lib/strong_migrations/checks.rb#L428-L457) · [الاختبار](https://github.com/ankane/strong_migrations/blob/6556c578a895a585af27d0d5ed29acfda201c25f/test/remove_column_test.rb#L3-L29). Ruby ≥3.3 وActiveRecord ≥8. عند الطلب لتحذيرات الترحيل؛ لا يثبت توقف المستهلك القديم أو إمكان استعادة البيانات.

### A8 — `Shopify/job-iteration`

[`e72d7d5fd4c5c1f52057b9b0b101b8ef07dc355b`](https://github.com/Shopify/job-iteration/commit/e72d7d5fd4c5c1f52057b9b0b101b8ef07dc355b) · 2026-12-11 · `1.20.0` · [MIT](https://github.com/Shopify/job-iteration/blob/e72d7d5fd4c5c1f52057b9b0b101b8ef07dc355b/LICENSE.txt)

[الإصدار](https://github.com/Shopify/job-iteration/blob/e72d7d5fd4c5c1f52057b9b0b101b8ef07dc355b/lib/job-iteration/version.rb) · [المتطلبات](https://github.com/Shopify/job-iteration/blob/e72d7d5fd4c5c1f52057b9b0b101b8ef07dc355b/job-iteration.gemspec#L8-L29) · [حلقة العمل](https://github.com/Shopify/job-iteration/blob/e72d7d5fd4c5c1f52057b9b0b101b8ef07dc355b/lib/job-iteration/iteration.rb#L216-L235) · [اختبار المؤشر](https://github.com/Shopify/job-iteration/blob/e72d7d5fd4c5c1f52057b9b0b101b8ef07dc355b/test/unit/iteration_test.rb#L327-L343). Ruby ≥3.1 وActiveJob ≥7.1. استكمال A7 بسؤال ترتيب الأثر وحفظ المؤشر؛ اختبار الاستئناف ليس ضمان ذرّية، ولا حاجة لطابور في المصنع.

## الواجهة والمنتج — مصادر المسح الأخرى

### F3 — `radix-ui/primitives`

[`72b4895e768dd6d54ba7e737413b0e48baad43a3`](https://github.com/radix-ui/primitives/commit/72b4895e768dd6d54ba7e737413b0e48baad43a3) · 2026-12-17 · `@radix-ui/react-dialog 1.3.6` · [MIT](https://github.com/radix-ui/primitives/blob/72b4895e768dd6d54ba7e737413b0e48baad43a3/LICENSE)

[الحزمة](https://github.com/radix-ui/primitives/blob/72b4895e768dd6d54ba7e737413b0e48baad43a3/packages/react/dialog/package.json#L41-L65) · [الحوار](https://github.com/radix-ui/primitives/blob/72b4895e768dd6d54ba7e737413b0e48baad43a3/packages/react/dialog/src/dialog.tsx#L322-L386) · [اختبار التركيز](https://github.com/radix-ui/primitives/blob/72b4895e768dd6d54ba7e737413b0e48baad43a3/packages/react/dialog/src/dialog.test.tsx#L42-L75) · [اختبار الاسم](https://github.com/radix-ui/primitives/blob/72b4895e768dd6d54ba7e737413b0e48baad43a3/packages/react/dialog/src/dialog.test.tsx#L131-L172). مباشر إن كان المشروع يستخدم React وFocusScope وDismissableLayer. لا يُفرض على غيره ولا يثبت التخطيط أو تجربة التقنيات المساعدة.

### F4 — `dequelabs/axe-core`

[`a2d21d2becd4d3c6fe391b5b54f48b71119e744d`](https://github.com/dequelabs/axe-core/commit/a2d21d2becd4d3c6fe391b5b54f48b71119e744d) · 2026-12-17 · `4.14.1` · [MPL-2.0](https://github.com/dequelabs/axe-core/blob/a2d21d2becd4d3c6fe391b5b54f48b71119e744d/LICENSE)

[الحزمة](https://github.com/dequelabs/axe-core/blob/a2d21d2becd4d3c6fe391b5b54f48b71119e744d/package.json#L1-L17) · [التباين](https://github.com/dequelabs/axe-core/blob/a2d21d2becd4d3c6fe391b5b54f48b71119e744d/lib/checks/color/color-contrast-evaluate.js#L124-L187) · [اختبار عدم الحسم](https://github.com/dequelabs/axe-core/blob/a2d21d2becd4d3c6fe391b5b54f48b71119e744d/test/integration/full/incomplete/color-contrast.js#L19-L46). تكامل DOM ومشغّل المشروع عند الطلب، لا نسخ ملفات MPL إلى نص MIT. ليس CLI في F2؛ صفر مخالفات قد يصاحبه `incomplete`.

### F5 — `microsoft/playwright`

[`90e43c2c7d0559e7841e429b743885a8757661f9`](https://github.com/microsoft/playwright/commit/90e43c2c7d0559e7841e429b743885a8757661f9) · 2026-12-14 · `1.67.0-next` · [Apache-2.0](https://github.com/microsoft/playwright/blob/90e43c2c7d0559e7841e429b743885a8757661f9/LICENSE)

[الحزمة](https://github.com/microsoft/playwright/blob/90e43c2c7d0559e7841e429b743885a8757661f9/packages/playwright/package.json#L1-L13) · [مرجع مفقود](https://github.com/microsoft/playwright/blob/90e43c2c7d0559e7841e429b743885a8757661f9/packages/playwright/src/matchers/toMatchSnapshot.ts#L189-L208) · [اختبار الأبعاد](https://github.com/microsoft/playwright/blob/90e43c2c7d0559e7841e429b743885a8757661f9/tests/playwright-test/to-have-screenshot.spec.ts#L596-L612) · [التتبّع](https://github.com/microsoft/playwright/blob/90e43c2c7d0559e7841e429b743885a8757661f9/packages/playwright/src/worker/testTracing.ts#L75-L107) · [اختبار العارض](https://github.com/microsoft/playwright/blob/90e43c2c7d0559e7841e429b743885a8757661f9/tests/library/trace-viewer.spec.ts#L336-L378). Node ≥20 وcore مطابق ومتصفح. استخدام اختبارات المشروع؛ قد يُنشأ المتوقع بدل إثبات التطابق مع تصميم معتمد. تُراجع حساسية المرفقات.

### F6 — `mobile-dev-inc/Maestro`

[`7c7f4bc7affc80020b6fa14389fe23415c7530da`](https://github.com/mobile-dev-inc/Maestro/commit/7c7f4bc7affc80020b6fa14389fe23415c7530da) · 2026-12-14 · [Apache-2.0](https://github.com/mobile-dev-inc/Maestro/blob/7c7f4bc7affc80020b6fa14389fe23415c7530da/LICENSE)

[بناء CLI](https://github.com/mobile-dev-inc/Maestro/blob/7c7f4bc7affc80020b6fa14389fe23415c7530da/maestro-cli/build.gradle.kts#L14-L24) · [Android](https://github.com/mobile-dev-inc/Maestro/blob/7c7f4bc7affc80020b6fa14389fe23415c7530da/maestro-client/src/main/java/maestro/drivers/AndroidDriver.kt#L503-L508) · [iOS](https://github.com/mobile-dev-inc/Maestro/blob/7c7f4bc7affc80020b6fa14389fe23415c7530da/maestro-client/src/main/java/maestro/drivers/IOSDriver.kt#L431-L435) · [اختبار FakeDriver](https://github.com/mobile-dev-inc/Maestro/blob/7c7f4bc7affc80020b6fa14389fe23415c7530da/maestro-test/src/test/kotlin/maestro/test/IntegrationTest.kt#L171-L191) · [المقارنة](https://github.com/mobile-dev-inc/Maestro/blob/7c7f4bc7affc80020b6fa14389fe23415c7530da/maestro-orchestra/src/main/java/maestro/orchestra/ScreenshotMatch.kt#L35-L71) · [اختبارها](https://github.com/mobile-dev-inc/Maestro/blob/7c7f4bc7affc80020b6fa14389fe23415c7530da/maestro-orchestra/src/test/java/maestro/orchestra/AssertScreenshotMatchTest.kt#L29-L98). Kotlin/JVM ونسخة تطبيق وهدف مأذون؛ Android يستخدم gRPC وdadb. عند الطلب للأجهزة المدعومة؛ البديل ليس جهازًا والعتبة ليست موافقة تصميم.

### F7 — `amElnagdy/ui-review-loop`

[`de1854621ac067d1cf9a81953813e217061af0c7`](https://github.com/amElnagdy/ui-review-loop/commit/de1854621ac067d1cf9a81953813e217061af0c7) · 2026-07-22 · `1.0.0` · `private` · [Apache-2.0](https://github.com/amElnagdy/ui-review-loop/blob/de1854621ac067d1cf9a81953813e217061af0c7/LICENSE)

[الحزمة](https://github.com/amElnagdy/ui-review-loop/blob/de1854621ac067d1cf9a81953813e217061af0c7/package.json#L1-L13) · [الخلفية](https://github.com/amElnagdy/ui-review-loop/blob/de1854621ac067d1cf9a81953813e217061af0c7/SKILL.md#L19-L33) · [تنقيح HAR](https://github.com/amElnagdy/ui-review-loop/blob/de1854621ac067d1cf9a81953813e217061af0c7/scripts/round.mjs#L2229-L2268) · [الاختبار](https://github.com/amElnagdy/ui-review-loop/blob/de1854621ac067d1cf9a81953813e217061af0c7/test/self-test.mjs#L1851-L1883). Node ≥22 وagent-browser؛ البديل يزيد relay وextension وffmpeg. تكييف توثيق العارض الزمني دون نقل المشغّل. التنقيح لا يضمن سرية الفيديو أو DOM.

### F8 — `microsoft/playwright-cli`

[`08f3db174ac08d6145de6de675a1837315724b27`](https://github.com/microsoft/playwright-cli/commit/08f3db174ac08d6145de6de675a1837315724b27) · 2026-12-14 · `0.1.26` · [Apache-2.0](https://github.com/microsoft/playwright-cli/blob/08f3db174ac08d6145de6de675a1837315724b27/LICENSE)

[الحزمة](https://github.com/microsoft/playwright-cli/blob/08f3db174ac08d6145de6de675a1837315724b27/package.json#L9-L29) · [المشغّل](https://github.com/microsoft/playwright-cli/blob/08f3db174ac08d6145de6de675a1837315724b27/playwright-cli.js#L20-L34) · [التحديث](https://github.com/microsoft/playwright-cli/blob/08f3db174ac08d6145de6de675a1837315724b27/playwright-cli.js#L60-L97) · [اختباره](https://github.com/microsoft/playwright-cli/blob/08f3db174ac08d6145de6de675a1837315724b27/tests/integration.spec.ts#L204-L229). Node ≥20 وPlaywright/core `1.67.0-alpha-2026-12-14` لا نسخة F5. استطلاع مأذون عند الحاجة؛ قد يتصل بالسجل ولا يستبدل اختبارات النتيجة.

### F9 — `ytvee-dev/webdev-agent-kit`

[`170504cdabf24269e62fca3009229750351ac3cf`](https://github.com/ytvee-dev/webdev-agent-kit/commit/170504cdabf24269e62fca3009229750351ac3cf) · 2026-11-03 · [Apache-2.0](https://github.com/ytvee-dev/webdev-agent-kit/blob/170504cdabf24269e62fca3009229750351ac3cf/LICENSE)

[السياسة](https://github.com/ytvee-dev/webdev-agent-kit/blob/170504cdabf24269e62fca3009229750351ac3cf/common/rendered-visual-verification-policy.md#L24-L82) · [المهارة](https://github.com/ytvee-dev/webdev-agent-kit/blob/170504cdabf24269e62fca3009229750351ac3cf/skills/frontend-visual-qa/SKILL.md#L71-L95). إرشاد Browser/Playwright MCP مع Visual Diff MCP اختياري؛ لا اختبار تنفيذي للسياسة في العينة. تكييف ربط الأداة بالأثر دون استيراد استثناء يعطل `BR-142`.

### F10 — `anthropics/skills`

[`c82f95bc9d46711013adb11f692bcd915f559ce0`](https://github.com/anthropics/skills/commit/c82f95bc9d46711013adb11f692bcd915f559ce0) · 2026-12-04 · [frontend-design: Apache-2.0](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design/LICENSE.txt) · [webapp-testing: Apache-2.0](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/webapp-testing/LICENSE.txt)

[التصميم](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design/SKILL.md#L9-L17) · [فحص الجاهزية](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/webapp-testing/scripts/with_server.py#L17-L32) · [مثال الاكتشاف](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/webapp-testing/examples/element_discovery.py#L1-L14) · [إشعارات الغير](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/THIRD_PARTY_NOTICES.md). ترخيص بحسب المهارة لا المستودع. إرشاد عند غياب مرجع معتمد؛ مساعد Python بالمكتبة القياسية يفحص اتصال TCP، والمثال يحتاج Playwright وChromium. ليس اختبارًا لنتيجة المستخدم أو جاهزية التطبيق.

### F11 — `ChromeDevTools/chrome-devtools-mcp`

[`111def7863257b7a41e67f84f6a59dbb005f639a`](https://github.com/ChromeDevTools/chrome-devtools-mcp/commit/111def7863257b7a41e67f84f6a59dbb005f639a) · 2026-12-14 · `1.16.0` · [BSD-3-Clause](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/111def7863257b7a41e67f84f6a59dbb005f639a/LICENSE)

[الحزمة](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/111def7863257b7a41e67f84f6a59dbb005f639a/package.json#L48-L93) · [الشجرة](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/111def7863257b7a41e67f84f6a59dbb005f639a/src/tools/snapshot.ts#L14-L55) · [الاختبار](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/111def7863257b7a41e67f84f6a59dbb005f639a/tests/tools/snapshot.test.ts#L26-L55) · [التتبّع](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/111def7863257b7a41e67f84f6a59dbb005f639a/src/tools/performance.ts#L77-L122). Node وMCP وPuppeteer وChrome في جلسة معزولة مأذونة. للتشخيص عند الطلب؛ طلب شجرة الإتاحة ليس صورة أو تجربة قارئ شاشة. قد يعيد التتبّع تحميل الصفحة.

### F12 — `vercel-labs/agent-skills`

[`18e8440f8e9eebe072fe1617bf19af957e942a97`](https://github.com/vercel-labs/agent-skills/commit/18e8440f8e9eebe072fe1617bf19af957e942a97) · [المؤلف 2026-12-11](https://github.com/vercel-labs/agent-skills/commit/18e8440f8e9eebe072fe1617bf19af957e942a97.patch) · `web-design-guidelines 1.1.0` · **ترخيصها غير مثبت** · [MIT لـ composition-patterns](https://github.com/vercel-labs/agent-skills/blob/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/composition-patterns/SKILL.md) · [MIT لـ react-best-practices](https://github.com/vercel-labs/agent-skills/blob/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/react-best-practices/SKILL.md)

[المهارة](https://github.com/vercel-labs/agent-skills/blob/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/web-design-guidelines/SKILL.md#L1-L29) · [القواعد](https://github.com/vercel-labs/agent-skills/blob/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/web-design-guidelines/references/command.md#L12-L35). مرجع فقط؛ لا رخصة ظاهرة للجذر أو لهذه المهارة في الشجرة المفحوصة، ولا تسري رخصتا الجارتين عليها بالاستنتاج. قراءة محلية لا اختبار تشغيل؛ لا نسخ.

### F13 — `vercel-labs/agent-browser`

[`d0f06133e8e30f699c6ac7d435e4dd04c899beea`](https://github.com/vercel-labs/agent-browser/commit/d0f06133e8e30f699c6ac7d435e4dd04c899beea) · 2026-12-13 · `0.45.1` · [Apache-2.0](https://github.com/vercel-labs/agent-browser/blob/d0f06133e8e30f699c6ac7d435e4dd04c899beea/LICENSE)

[الحزمة](https://github.com/vercel-labs/agent-browser/blob/d0f06133e8e30f699c6ac7d435e4dd04c899beea/package.json#L1-L33) · [إرشاد التوثيق](https://github.com/vercel-labs/agent-browser/blob/d0f06133e8e30f699c6ac7d435e4dd04c899beea/skill-data/dogfood/SKILL.md#L124-L152) · [اختبارات المراجع](https://github.com/vercel-labs/agent-browser/blob/d0f06133e8e30f699c6ac7d435e4dd04c899beea/cli/src/native/snapshot.rs#L70-L103). Node ≥22 وثنائي أصلي يُبنى بـCargo. عند الطلب إن كان المتصفح المعتمد؛ ثبات المراجع لا يثبت نتيجة الرحلة أو توافق نسخة F7.

### F14 — `openai/skills`

[`49f948faa9258a0c61caceaf225e179651397431`](https://github.com/openai/skills/commit/49f948faa9258a0c61caceaf225e179651397431) · 2026-06-23 · [Figma Developer Terms · Beta](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/figma-create-design-system-rules/LICENSE.TXT)

[مهارة Figma](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/figma-create-design-system-rules/SKILL.md#L35-L64). تسري [شروط Figma](https://www.figma.com/legal/developer-terms/) على المواد المعنية بما فيها الوصول الآلي؛ ليست رخصة مفتوحة. تتطلب Figma MCP، ولا اختبار تنفيذي في العينة. لا نسخ أو إدخال في المسار؛ قد تتوقف الميزة دون إشعار.

## موثوقية الإنتاج — مصادر المسح الأخرى

### P3 — `prometheus/client_golang`

[`07a649b587de471c21cbd692ed2a9164a445ff9f`](https://github.com/prometheus/client_golang/commit/07a649b587de471c21cbd692ed2a9164a445ff9f) · [المؤلف 2026-12-17](https://github.com/prometheus/client_golang/commit/07a649b587de471c21cbd692ed2a9164a445ff9f.patch) · [Apache-2.0](https://github.com/prometheus/client_golang/blob/07a649b587de471c21cbd692ed2a9164a445ff9f/LICENSE)

[الوحدة](https://github.com/prometheus/client_golang/blob/07a649b587de471c21cbd692ed2a9164a445ff9f/go.mod#L1-L18) · [اختيار الحاوية](https://github.com/prometheus/client_golang/blob/07a649b587de471c21cbd692ed2a9164a445ff9f/prometheus/histogram.go#L903-L927) · [اختبار الحدود](https://github.com/prometheus/client_golang/blob/07a649b587de471c21cbd692ed2a9164a445ff9f/prometheus/histogram_test.go#L1730-L1760). Go 1.26.0 للبناء. استخدام عميل المشروع إن وُجد؛ تصنيف المشاهدة لا يثبت دقة المئين أو اكتمال التسجيل. راجع الوحدات والحدود قبل المقارنة.

### P4 — `cli/cli`

[`e76c5f02e39f3936b0ac215b4f6594fea3b7ab6f`](https://github.com/cli/cli/commit/e76c5f02e39f3936b0ac215b4f6594fea3b7ab6f) · 2026-12-17 · [MIT](https://github.com/cli/cli/blob/e76c5f02e39f3936b0ac215b4f6594fea3b7ab6f/LICENSE)

[الوحدة](https://github.com/cli/cli/blob/e76c5f02e39f3936b0ac215b4f6594fea3b7ab6f/go.mod#L1-L14) · [قراءة الفحوص](https://github.com/cli/cli/blob/e76c5f02e39f3936b0ac215b4f6594fea3b7ab6f/pkg/cmd/pr/checks/checks.go#L285-L309) · [اختبار المطلوب](https://github.com/cli/cli/blob/e76c5f02e39f3936b0ac215b4f6594fea3b7ab6f/pkg/cmd/pr/checks/checks_test.go#L444-L479). Go 1.27.3 للبناء ووصول GitHub مأذون للقراءة. استخدام `gh` القائم وفق حماية الفرع؛ فراغ المجموعة لا يثبت غياب CI أو ثبات الرأس.

### P5 — `argoproj/argo-rollouts`

[`0c1c2cd923e07bb3b64cd8f3c0d61d8a66198d32`](https://github.com/argoproj/argo-rollouts/commit/0c1c2cd923e07bb3b64cd8f3c0d61d8a66198d32) · 2026-12-15 · [Apache-2.0](https://github.com/argoproj/argo-rollouts/blob/0c1c2cd923e07bb3b64cd8f3c0d61d8a66198d32/LICENSE)

[الوحدة](https://github.com/argoproj/argo-rollouts/blob/0c1c2cd923e07bb3b64cd8f3c0d61d8a66198d32/go.mod#L1-L18) · [تقييم النتيجة](https://github.com/argoproj/argo-rollouts/blob/0c1c2cd923e07bb3b64cd8f3c0d61d8a66198d32/utils/evaluate/evaluate.go#L18-L57) · [اختبارات الشروط](https://github.com/argoproj/argo-rollouts/blob/0c1c2cd923e07bb3b64cd8f3c0d61d8a66198d32/utils/evaluate/evaluate_test.go#L41-L83). Go 1.26.10 للبناء. عند وجود Argo راجع شروط التحليل ونسخة المتحكم؛ غياب الشرطين ليس كتعريفهما دون تحققهما. لا حكم نهائي على النشر ولا استيراد Kubernetes.

### P6 — `helm/helm`

[`3d8990f0836691f0229297773f3524598f46bda6`](https://github.com/helm/helm/commit/3d8990f0836691f0229297773f3524598f46bda6) · 2025-09-04 · `v3.19.0` · تاريخي · [Apache-2.0](https://github.com/helm/helm/blob/3d8990f0836691f0229297773f3524598f46bda6/LICENSE)

[الوحدة](https://github.com/helm/helm/blob/3d8990f0836691f0229297773f3524598f46bda6/go.mod#L1-L12) · [تحضير الرجوع](https://github.com/helm/helm/blob/3d8990f0836691f0229297773f3524598f46bda6/pkg/action/rollback.go#L108-L157) · [اختبار المراجعة](https://github.com/helm/helm/blob/3d8990f0836691f0229297773f3524598f46bda6/cmd/helm/rollback_test.go#L127-L164) · [عميل العنقود](https://github.com/helm/helm/blob/3d8990f0836691f0229297773f3524598f46bda6/pkg/action/rollback.go#L162-L191). Go 1.24.0 للبناء وسجل إصدارات وKubeClient للتنفيذ. مثال فقط: الرجوع ينشئ مراجعة جديدة؛ لا يعيد كتابة محذوفة ولا يعمّم على إصدار رئيسي آخر أو GitOps.
