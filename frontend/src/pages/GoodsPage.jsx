import { useEffect, useState } from 'react';
import api from '../api/client';

export default function GoodsPage() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ product_id: '', name: '', category: '', vendor: '', description: '', status: 'ACTIVE' });

  const load = async () => {
    const res = await api.get('/goods');
    setRows(res.data.data);
  };

  useEffect(() => { load().catch(() => {}); }, []);

  const submit = async (e) => {
    e.preventDefault();
    await api.post('/goods', form);
    setForm({ product_id: '', name: '', category: '', vendor: '', description: '', status: 'ACTIVE' });
    load();
  };

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="bg-white p-4 rounded shadow grid md:grid-cols-3 gap-2">
        <input className="border rounded px-2 py-1" placeholder="Product ID" value={form.product_id} onChange={(e) => setForm((p) => ({ ...p, product_id: e.target.value }))} required />
        <input className="border rounded px-2 py-1" placeholder="Name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
        <input className="border rounded px-2 py-1" placeholder="Category" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} required />
        <input className="border rounded px-2 py-1" placeholder="Vendor" value={form.vendor} onChange={(e) => setForm((p) => ({ ...p, vendor: e.target.value }))} required />
        <input className="border rounded px-2 py-1" placeholder="Description" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
        <select className="border rounded px-2 py-1" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}><option>ACTIVE</option><option>INACTIVE</option></select>
        <button className="bg-brand-700 text-white rounded px-3 py-1">Create Goods</button>
      </form>
      <div className="bg-white rounded shadow overflow-auto">
        <table className="w-full text-sm"><thead><tr className="bg-slate-50 text-left"><th className="p-2">ID</th><th className="p-2">Product ID</th><th className="p-2">Name</th><th className="p-2">Category</th><th className="p-2">Vendor</th><th className="p-2">Status</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id} className="border-t"><td className="p-2">{row.id}</td><td className="p-2">{row.product_id}</td><td className="p-2">{row.name}</td><td className="p-2">{row.category}</td><td className="p-2">{row.vendor}</td><td className="p-2">{row.status}</td></tr>)}</tbody></table>
      </div>
    </div>
  );
}
