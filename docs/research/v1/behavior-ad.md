# تجربة سلوكية موجّهة: أي ملف يصل بعد ضياع الرد؟

**النتيجة:** أعادت المحاولة ملف العملية الثانية مع نجاح الأمر رغم حفظ الملف الصحيح. أصلحت اختيار النتيجة عند الكاتب، لا طريقة عرضها. في المثال المصحّح طابقت التنزيلات الثلاثة المخزن وقرأ القارئ السابق آخر نقل للملكية. لا دليل كافياً على تسارع الخدمة.

## ما الذي اختُبر؟

عملت بصفتي عاملاً في ZadLoop بالنموذج `gpt-6.3-astra` بحسب تعريف الجلسة، على `Darwin arm64` و`Python 3.9.6` و`SQLite 3.54.0`. قارنت الفهرس بالشجرة `2619f37f37ee39c9879aae5253fd92b420658f9c` والملفات بالفهرس قبل التجربة وقبل التوثيق؛ لم يظهر فرق. استعملت الملفات المحلية المجمّعة لا `HEAD` ‏(`460e16a`). المكوّنات بحسب التكليف: A `b0b7b20`، B `d6861f6`، C `04b506e`، D `e93b92d`. لم أختبرها منفردة.

طلب التكليف صراحةً الانقطاع والملكية والقارئ والقياس. كما عرض محمّل المهارات نص `factory-run` المثبّت أولاً؛ لم أعتمد عليه بديلاً عن الشجرة أو أتبع مراجع التثبيت. هذه ليست تجربة عمياء لاكتشاف المسار تلقائياً. قرأت `CONTRIBUTING.md` ثم `skills/factory-run/SKILL.md` محلياً. قبل بناء المثال:

- من `intake.md` صنّفت المسألة معقّدة وحساسة لتداخل حق القراءة مع إعادة التنفيذ. قادني `measurement.md` إلى تثبيت المقام قبل الإصلاح وإلى مثال الاسترداد المعزول في `delivery.md`، رغم عدم وجود نشر.
- راجعت مواضع الإحالة في `plan.md` و`planning-methods.md`، وقرأت `contracts.md` و`data.md`: لا يكفي إيصال بدل البايتات، ولا اكتمال النسخ بدل حفظ آخر كتابة. لذلك أبقيت التنزيل متزامناً واخترت مصالحة تحت قفل كتابة، لا خدمة جديدة ولا مصدراً ثانياً مستقلاً للملكية.
- من `execute.md` إلى `actual-verification.md`، ومن `factory-quality/SKILL.md` إلى `diagnosis.md` ومقاطع الاختبار والأمان والتوثيق والتبسيط: عزلت العامل الذي يغيّر الرد، وفحصت الأثر بقراءة جديدة، وجرّبت أعطالاً ينبغي أن تكشفها الفحوص. لم أستخدم مراجع المورّد الخارجية.

هذا تمرين سلوكي محلي لا تشغيل كامل للـFactory؛ لا تخطيط E ولا مناظرة أو مراجعة مستقلة أو تدقيق أمني أو تثبيت أو CI أو نشر. لا دليل سببي على أن نصاً بعينه أحدث التحسّن. لم أنفّذ اختبارات المثبّت أو التسليم؛ لم تتغير أدوات المشروع.

## العقد والتشخيص

أنشأت مستودعاً مؤقتاً فارغاً. افتراضات المثال وليست سياسة منتج: الهوية `(المؤسسة، رقم العملية)`، والمحتوى ثابت بعد القبول. يحق للمالك الحالي استعادة الملف نفسه، لا تغيير المدخل لنفس المفتاح. الهوية هنا قيمة اختبار موثوقة لا نظام مصادقة. العميل يحفظ بايتات CSV فوراً ويفتح الملف؛ الأثر المطلوب إدراج واحد وملف محلي واحد لكل مفتاح، لا رد واحد فقط. لا إعادة بعد الانقطاع قبل مصالحة المخزن.

في النسخة الأولى (SHA-256 للمصدر `0cbf2969dff8d3e671f5e4e8294c3971b709cb7b8c22edca0346a19705e42714`، قبل إضافة حالات الترحيل) خرج الكاتب بـ`75` بعد `commit` وقبل أي بايت. أثبت اتصال جديد وجود `X,1,red` وحده ولم يوجد CSV. بلا عملية متداخلة عادت النتيجة الحمراء؛ بإضافة `X,2,blue` وحدها بين الانقطاع والإعادة فشل `assert got` بالنتيجة الزرقاء. كان `stdout` خاطئاً قبل حفظه في ملف جديد، فلا يفسّر ذلك ملف عميل قديم أو ضياع الكتابة. فحص الكاتب المفتاح الصحيح ثم اختار أحدث صف للمؤسسة. احتفظت بهذا الاختيار في `latest` للمقارنة، وفي `fixed` أعدت الصف المفحوص نفسه داخل المعاملة.

| الحالة | المتوقع والمرصود في النسخة المضمّنة |
|---|---|
| `latest` | نجح الضابط بلا تداخل، ثم حُفظت بايتات `X,2,blue` باسم `X1.csv`، وفشل التحقق كما توقعت. |
| `fixed` | عاد `X,1,red` في الحالتين. في المسار الكامل وجدت بالضبط `X1.csv` أحمر و`X2.csv` أزرق و`Y1.csv` أخضر، وصفوفها الثلاثة وسجل إدراج واحد لكل منها. |
| `duplicate` | بقيت البايتات صحيحة لكن سجل المشغّل أظهر `X1` مرتين و`X2` مرة؛ يفشل رغم تفرد المفاتيح. |
| `receipt` | خرج الكاتب بنجاح لكن `b'202'` فشل حتى بلا تداخل؛ ليس ملفاً صالحاً. |
| `stale` | حذف المصالحة أبقى `A/8` خلف المؤشر بدل `B/9`؛ توقف الفحص عند `handoff` قبل التبديل. |
| `blind` | بعد قبول `C/10` دون تحديث التمثيل القديم قرأ القارئ السابق `X B 9` لا `X C 10`؛ لا يصلح الرجوع بهذه الحالة. |

بصمتا SHA-256 لبايتات الرد بما فيها `LF`: الأحمر `90111996c2b4d372318be9cef29c160206d5ec4f468091874c39563ec25a7100` والأزرق `fb4d53e78a07449f076043a6a7dbb3231accf86c3a7b8804f3a418c27bfb8dcb`.

**الترحيل مستقل عن ضياع الرد.** شغّلت القارئ قبل إضافة الترحيل فرأى `X A 8` و`Y D 8`. أوقفت الناسخ بخروج `76` بعد نسخ X وقبل حفظ المؤشر الفارغ. استأنفت بعملية جديدة؛ انتهى المؤشر عند Y. ثم قبل المصدر القديم نقلاً إلى B خلف المؤشر وظلت النسخة عند A. في `fixed` صالحت الجدولين تحت `BEGIN IMMEDIATE` وقارنت الزوجين بقيم محددة مسبقاً قبل تحويل القراءة. نقلت الملكية بعدها إلى C في معاملة تحدّث التمثيلين. رأى القارئ نفسه B ثم C وبقيت Y عند D. رُفض المالك السابق وطلب C في Y بـ`denied`، وتغيير المحتوى بـ`conflict`، بلا خرج عادي أو تغيّر في الملفات والآثار بعد المجموعة. نجح C في استرجاع الأصل وD في استعمال الرقم نفسه داخل Y. لا تُستنتج سلامة رجوع الكاتب القديم من نجاح القارئ.

## ماذا تعني أرقام الزمن؟

حددت قبل التعديل حملاً تسلسلياً محلياً بمخزن جديد وعملية Python جديدة لكل محاولة. أقيس بـ`perf_counter_ns` من إطلاق الأمر حتى قراءة الملف أو اكتشاف الفشل، بالملّي ثانية. في المسار المتداخل نفسه فقط، بالترتيب: انقطاع X1، ثم X2، ثم إعادة X1. لا أضمّ الضابط المنفصل أو اختبارات الملكية اللاحقة.

| النسخة | أزمنة المحاولات بالترتيب (ms) | ردود صحيحة من 3 | عمليات انتهت بملف صحيح من 2 |
|---|---|---|---|
| الأصل قبل التعديل | 27.07، 29.43، 28.84 | 1 | 1 |
| `latest` مع أدوات القياس النهائية | 26.57، 31.14، 29.29 | 1 | 1 |
| `fixed` بالأدوات نفسها | 31.47، 31.30، 28.59 | 2 | 2 |

في كل صف أُطلقت المحاولات الثلاث ووصلت للكاتب وانتهت؛ واحدة بلا رد واثنتان بخروج صفر. عدّ الخروج الناجح وحده يعطي 2/2 حتى مع الملف الخطأ. زمن الإعادة ليس زمن الرحلة من أول طلب. فرق `29.29 → 28.59` لعينة واحدة ليس مكسباً مثبتاً؛ وحتى `receipt` أعطى `27.65` مقابل `28.86` في ضابط `fixed` بلا تداخل لكنه أخفق في العقد. لا لوحة فعلية ولا عتبة متفق عليها ولا قياس للتباين أو ضغط متزامن أو موارد أو أعطال شبكة. لم أثبت استرداداً بعد انقطاع أثناء كتابة CSV، أو تداخل كتّاب فعلياً أو منع كاتب قديم خارج المثال أو زمن القفل أو ترحيلاً حياً. يلزم لذلك حمل ممثل وقياس من العميل ومطابقة سجلات الدخول والنتائج على بيئة مخوّلة.

## إعادة التجربة

في مجلد مؤقت فارغ خارج المشروع احفظ الكتلتين بالاسمين أدناه، بترميز UTF-8 ونهايات LF. لا تستعمل `-O` لأن التأكيدات جزء من الاختبار. كل تشغيل ينشئ مجلدات جديدة ويترك الأدلة للفحص. القارئ `reader.py` ثم المشغّل `proof.py`:

```python
import sqlite3
for row in sqlite3.connect("store").execute("select org,owner,rev from rights order by org"): print(*row)
```

```python
import os, sqlite3, subprocess, sys, tempfile, time
from pathlib import Path
from hashlib import sha256
script = Path(__file__).resolve()
def db(): return sqlite3.connect('store')
def writer(mode, org, key, user, value, stop):
    c = db()
    c.execute('begin immediate')
    table = 'current' if c.execute('select live from progress').fetchone()[0] else 'rights'
    if not c.execute(f'select 1 from {table} where org=? and owner=?',(org,user)).fetchone():
        sys.exit('denied')
    ident = org,key
    row = c.execute('select body from files where org=? and k=?',ident).fetchone()
    body = f'{org},{key},{value}\n'.encode()
    if row and row[0] != body: sys.exit('conflict')
    if not row: c.execute('insert into files values(?,?,?)',(*ident,body))
    elif mode=='latest': body = c.execute('select body from files where org=? order by rowid desc',(org,)).fetchone()[0]
    else:
        body = row[0]
        if mode=='duplicate': c.execute('replace into files values(?,?,?)',(*ident,body))
    c.commit()
    if stop: os._exit(75)
    sys.stdout.buffer.write(b'202' if mode=='receipt' else body)

def copy(stop):
    c = db()
    for row in c.execute('select * from rights where org>(select cursor from progress) order by org').fetchall():
        c.execute('insert or ignore into current values(?,?,?)',row)
        c.commit()
        if stop: os._exit(76)
        c.execute('update progress set cursor=?',(row[0],))
        c.commit()

def run(mode, middle):
    os.chdir(tempfile.mkdtemp(dir=script.parent))
    c = db()
    c.executescript('''create table rights(org primary key,owner,rev);
      insert into rights values('X','A',8),('Y','D',8);
      create table current(org primary key,owner,rev);
      create table progress(cursor,live);
      insert into progress values('',0);
      create table files(org,k,body,primary key(org,k));
      create table effects(org,k);
      create trigger audit after insert on files begin insert into effects values(new.org,new.k); end;''')
    def call(org,key,user,value,stop='',err=b''):
        t = time.perf_counter_ns()
        p = subprocess.run([sys.executable,script,mode,org,key,user,value,stop],capture_output=True,timeout=5)
        if stop or err:
            assert (p.returncode,p.stdout,p.stderr)==(75 if stop else 1,b'',err),p
        else:
            assert not p.returncode and not p.stderr,p
            path = Path(org+key+'.csv')
            if not path.exists():
                with path.open('xb') as f: f.write(p.stdout)
            assert path.read_bytes()==p.stdout
        print(key,p.returncode,p.stdout,round((time.perf_counter_ns()-t)/1e6,2),flush=True)
        return p.stdout
    call('X','1','A','red','lost')
    assert db().execute('select * from files').fetchall()==[('X','1',b'X,1,red\n')]
    assert not list(Path().glob('*.csv'))
    if middle: assert call('X','2','A','blue')==b'X,2,blue\n'
    got = call('X','1','A','red')
    print(sha256(got).hexdigest(),flush=True)
    assert got==b'X,1,red\n',got
    if not middle: return
    def rows(table): return db().execute(f'select * from {table} order by 1,2').fetchall()
    assert rows('effects')==[('X','1'),('X','2')],rows('effects')
    for stop,code in [('lost',76),('',0)]:
        p = subprocess.run([sys.executable,script,'copy',stop],capture_output=True,timeout=5)
        assert (p.returncode,p.stdout,p.stderr)==(code,b'',b'')
        if stop: assert rows('progress')==[('',0)] and rows('current')==[('X','A',8)]
    assert rows('progress')==[('Y',0)]
    with c: c.execute("update rights set owner='B',rev=9 where org='X'")
    assert rows('current')==[('X','A',8),('Y','D',8)]
    c.execute('begin immediate')
    if mode!='stale': c.execute('replace into current select * from rights')
    assert c.execute('select * from current order by org').fetchall()==[('X','B',9),('Y','D',8)],'handoff'
    c.execute('update progress set live=1')
    c.commit()
    def previous(): return subprocess.check_output([sys.executable,script.with_name('reader.py')],timeout=5)
    assert previous()==b'X B 9\nY D 8\n'
    c.execute('begin immediate')
    c.execute("update current set owner='C',rev=10 where org='X'")
    if mode!='blind': c.execute("update rights set owner='C',rev=10 where org='X'")
    c.commit()
    seen = previous()
    assert seen==b'X C 10\nY D 8\n',seen
    assert rows('current')==[('X','C',10),('Y','D',8)]
    def state(): return rows('effects'),rows('files'),{p.name:p.read_bytes() for p in Path().glob('*.csv')}
    saved = state()
    call('X','1','A','red',err=b'denied\n')
    call('Y','1','C','red',err=b'denied\n')
    call('X','1','C','blue',err=b'conflict\n')
    assert state()==saved
    assert call('X','1','C','red')==got and state()==saved
    assert call('Y','1','D','green')==b'Y,1,green\n'
    expected = [('X','1',b'X,1,red\n'),('X','2',b'X,2,blue\n'),('Y','1',b'Y,1,green\n')]
    assert state()==([(a,k) for a,k,_ in expected],expected,{a+k+'.csv':b for a,k,b in expected})
    print('OK',seen,state())

if sys.argv[1]=='copy': copy(sys.argv[2])
elif len(sys.argv)>2: writer(*sys.argv[1:])
else:
    for middle in (False,True): run(sys.argv[1],middle)
```

```bash
shasum -a 256 reader.py proof.py
python3 proof.py fixed
for m in latest duplicate receipt stale blind; do python3 proof.py "$m"; echo "$m: $?"; done
```

البصمتان بالترتيب `15ac3d503f800669686aeab53947f250b4b9166979af39245551f3bdce5b08a7` و`6f3c1e8d618b7c93877d4a30f1dcae1f3ff338d7fc2ecb5b40dda680c6790274`. يلزم `OK` وخروج صفر للمصحّح، و`1` لكل ضابط عند السبب المبيّن، لا لمجرد فشل الإعداد.
