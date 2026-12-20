# Requirements

مرجع v1: خط الأساس v0.3 في 14 ديسمبر 2026 (`460e16a`) وقرارات المالك في 18 و20 ديسمبر 2026. التغيير `ac7a703` / PR #23 هو خط أساس تاريخي لسلوك FLOW/CLEAN/STATE الذي تفحصه الحالات C2 وM3 وM4: قراءة التذكرة من جديد وتحرير الخانة والتنظيف عند آخر استخدام. المتطلبات 143 (BR-001 إلى BR-143) بمواصفات ومعايير قبول بنفس الأرقام. OD-01 إلى OD-53 محفوظة؛ اعتمد OD-54 نطاق المجموعة الخامسة E — Product Experimentation & Measurement. وفي 18 ديسمبر 2026 اعتمد المالك بقرار منفصل (OD-56) خطة تنفيذ E كاملةً، بما فيها المنهجيات والتكامل والتفعيل التلقائي عند الانطباق وحالات E1–E6 الست، للمضي في تنفيذها إلى جانب A–D. في 20 ديسمبر 2026 اعتمد المالك نطاق التسليم التكيّفي (OD-55)، ثم اعتمد خطة تنفيذه كاملةً، بما فيها نتائج نقاش التخطيط والتسليم بنمط Full Ship. لا تثبت هذه الوثائق تنفيذًا أو سلوكًا ولا تعلن إصدارًا أو قبولًا. RW1 وRW2 وRW3 هي اختبارات القبول الحقيقية المعتمدة لـv1؛ RW4 مؤجلة لحين وجود مشروع حقيقي مناسب وليست عائقًا للإصدار.

- [01 Business requirements](01-business-requirements.md)
- [02 Decision register](02-decisions.md)
- [03 Functional and non-functional requirements](03-functional-requirements.md)
- [04 Acceptance and traceability](04-acceptance.md)
- [05 v1 acceptance plan](05-v1-acceptance-plan.md) · [Historical observations](../ACCEPTANCE.md)
- [06 خطة القبول في العمل الحقيقي](06-real-world-acceptance.md) — للمقيّم فقط، إثبات مكمّل منفصل.

| قرار v1 | مسار التتبع الرئيسي إلى AC بنفس الرقم | سيناريوهات الخطة |
|---|---|---|
| OD-48, OD-50 — المجموعات الأربع والتحسين التلقائي | NFR-058, FR-066, FR-071–083, FR-142 | Q1–Q4, C1–C3 |
| OD-49 — تأجيل تحسينات الـAgent دون تراجع | GOV-011, FR-068, DEV-135, DEV-137, FR-139 | C4 |
| OD-51 — تشغيل المنتج وإثبات النتيجة | FR-057, FR-063, FR-113, FR-119, GOV-120 | R1–R7, C2 |
| OD-52 — كل الأوضاع والتكامل | FR-016, FR-045, FR-063, FR-103, FR-141 | M1–M5 |
| OD-53 — المصدر وطبقات الإثبات | GOV-106, DEV-129–130, DEV-133, DEV-138 | C5–C6 وكل تشغيل |
| OD-54 — دورة تجارب المنتج وقياس أثره | BR-143 → FR-143 → AC-143؛ FR-016, FR-074, GOV-106, DEV-127, DEV-129–130 | E1–E6، M1–M5، C4 |
| OD-55 — التسليم التكيّفي (ASTF-258) | FR-107, GOV-110, FR-114 | M3، C2 |

Internal quotations and references to private material are removed. English translations are welcome.
