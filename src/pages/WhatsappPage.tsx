import { useClinic } from '../components/providers/ClinicDataProvider';
import { PageHeader } from '../components/ui/PageHeader';

export function WhatsappPage() {
  const { whatsappLogs } = useClinic();
  return (
    <div className="space-y-6">
      <PageHeader title="سجل رسائل واتساب" subtitle="توثيق الرسائل المرسلة للمرضى والأطباء والإدارة." />
      <div className="panel overflow-x-auto p-0">
        <table className="w-full min-w-[850px]">
          <thead className="bg-white/50 dark:bg-white/5">
            <tr>
              <th className="table-th">المستلم</th>
              <th className="table-th">الجوال</th>
              <th className="table-th">السياق</th>
              <th className="table-th">الرسالة</th>
              <th className="table-th">التاريخ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/10">
            {whatsappLogs.map((log) => (
              <tr key={log.id}>
                <td className="table-td">{log.recipient_name}</td>
                <td className="table-td" dir="ltr">{log.recipient_phone}</td>
                <td className="table-td">{log.context_type}</td>
                <td className="table-td max-w-md truncate">{log.message}</td>
                <td className="table-td">{new Date(log.created_at).toLocaleString('ar-SA')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
