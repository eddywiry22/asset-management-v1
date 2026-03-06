import { useEffect, useState } from 'react';
import api from '../api/client';

export default function UsersPage() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ name: '', phone_number: '', email: '', password: '', role_id: '', location_id: '', status: 'ACTIVE' });

  const load = async () => {
    const res = await api.get('/users');
    setRows(res.data.data);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    await api.post('/users', { ...form, role_id: Number(form.role_id), location_id: form.location_id ? Number(form.location_id) : null });
    setForm({ name: '', phone_number: '', email: '', password: '', role_id: '', location_id: '', status: 'ACTIVE' });
    load();
  };

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="bg-white p-4 rounded shadow grid md:grid-cols-3 gap-2">
        <input className="border rounded px-2 py-1" placeholder="Name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
        <input className="border rounded px-2 py-1" placeholder="Phone" value={form.phone_number} onChange={(e) => setForm((p) => ({ ...p, phone_number: e.target.value }))} required />
        <input className="border rounded px-2 py-1" placeholder="Email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required />
        <input className="border rounded px-2 py-1" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} required />
        <input className="border rounded px-2 py-1" placeholder="Role ID" value={form.role_id} onChange={(e) => setForm((p) => ({ ...p, role_id: e.target.value }))} required />
        <input className="border rounded px-2 py-1" placeholder="Location ID (optional)" value={form.location_id} onChange={(e) => setForm((p) => ({ ...p, location_id: e.target.value }))} />
        <button className="bg-brand-700 text-white rounded px-3 py-1">Create User</button>
      </form>
      <div className="bg-white rounded shadow overflow-auto">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 text-left"><th className="p-2">ID</th><th className="p-2">Name</th><th className="p-2">Email</th><th className="p-2">Role</th><th className="p-2">Location</th><th className="p-2">Status</th></tr></thead>
          <tbody>
            {rows.map((row) => <tr key={row.id} className="border-t"><td className="p-2">{row.id}</td><td className="p-2">{row.name}</td><td className="p-2">{row.email}</td><td className="p-2">{row.role?.name}</td><td className="p-2">{row.location?.name || '-'}</td><td className="p-2">{row.status}</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
