import { useEffect, useState } from 'react';
import api from '../api/client';

export default function AuditPage() {
  const [rows, setRows] = useState([]);

  const load = async () => {
    const res = await api.get('/audit-logs?limit=50&page=1');
    setRows(res.data.data.rows);
  };

  useEffect(() => { load().catch(() => {}); }, []);

  const exportCsv = async () => {
    const res = await api.get('/audit-logs/export', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', 'audit-log.csv');
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="space-y-3">
      <button className="px-3 py-1 bg-slate-900 text-white rounded" onClick={exportCsv}>Export CSV</button>
      <div className="bg-white rounded shadow overflow-auto">
        <table className="w-full text-sm"><thead><tr className="bg-slate-50 text-left"><th className="p-2">Time</th><th className="p-2">User</th><th className="p-2">Module</th><th className="p-2">Action</th><th className="p-2">Description</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id} className="border-t"><td className="p-2">{new Date(row.created_at).toLocaleString()}</td><td className="p-2">{row.user?.name || row.user_id}</td><td className="p-2">{row.module_name}</td><td className="p-2">{row.action_type}</td><td className="p-2">{row.description}</td></tr>)}</tbody></table>
      </div>
    </div>
  );
}
