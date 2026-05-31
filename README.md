# نظام مواعيد عيادة تغذية

تطبيق React + Tailwind CSS عربي RTL لإدارة مواعيد عيادة تغذية، مع Supabase Auth/PostgreSQL، صلاحيات حسب الدور، تقارير يومية وأسبوعية وشهرية، تصدير PDF/Excel، ورسائل واتساب جاهزة.

## التشغيل

1. ثبّت الحزم:

```bash
npm install
```

2. انسخ ملف البيئة:

```bash
cp .env.example .env
```

3. ضع قيم Supabase:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_CLINIC_NAME=عيادة التوازن للتغذية
VITE_CLINIC_PHONE=966500000000
VITE_MANAGEMENT_WHATSAPP=966500000000
```

4. شغّل التطبيق:

```bash
npm run dev
```

إذا لم تضف مفاتيح Supabase يعمل التطبيق بوضع تجريبي ببيانات داخلية.

## تجهيز Supabase

1. أنشئ مشروعًا جديدًا في Supabase.
2. افتح SQL Editor.
3. نفّذ الملف [schema.sql](supabase/schema.sql).
4. أنشئ المستخدمين من Authentication.
5. أضف كل مستخدم في جدول `profiles` بنفس `auth.users.id` وحدد الدور:
   - `admin`
   - `staff`
   - `doctor`
   - `manager`

## الصلاحيات

- Admin: يرى ويدير كل شيء.
- Staff: يضيف ويعدل المواعيد ويدير المرضى والتقارير اليومية.
- Doctor: يرى مواعيده وملفات المرضى والتقارير الخاصة به.
- Manager: يرى التقارير والإحصائيات والسجلات.

## أهم الصفحات

- لوحة التحكم: مواعيد اليوم، الحضور، الغياب، الإلغاءات، الالتزام، الموعد القادم، تنبيهات قريبة.
- المواعيد: إضافة وتعديل الموعد ورسالة واتساب للحجز.
- التقارير: يومي، أسبوعي، شهري، وإحصائي مع حفظ وتصدير وطباعة.
- المرضى: تفاصيل المريض وسجل زياراته.
- الأطباء والخدمات والموظفون.
- أرشيف المواعيد وسجل رسائل واتساب.
- إعدادات العيادة.

## البنية

```text
src/
  components/
  hooks/
  lib/
  pages/
  reports/
  services/
  types/
supabase/
  schema.sql
```

## ملاحظات واتساب

التطبيق يستخدم رابط `wa.me` لفتح واتساب برسالة جاهزة، ويسجل الرسالة في `whatsapp_logs`. لإرسال تلقائي كامل لاحقًا يمكن إضافة مزود رسمي مثل WhatsApp Cloud API عبر Edge Functions.
