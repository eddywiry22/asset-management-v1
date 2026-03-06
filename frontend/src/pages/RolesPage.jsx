import { useEffect, useState } from 'react';
import api from '../api/client';

export default function RolesPage() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    api.get('/roles').then((res) => setRows(res.data.data)).catch(() => {});
  }, []);

  return (
    <div className="bg-white rounded shadow overflow-auto">
      <table className="w-full text-sm">
        <thead><tr className="bg-slate-50 text-left"><th className="p-2">Role</th><th className="p-2">Description</th><th className="p-2">Permissions</th></tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t align-top">
              <td className="p-2">{row.name}</td>
              <td className="p-2">{row.description}</td>
              <td className="p-2 text-xs">{row.permissions?.map((p) => `${p.module_name}: v${p.can_view}/c${p.can_create}/e${p.can_edit}/d${p.can_delete}/a${p.can_approve}`).join(' | ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
