import { useEffect, useState } from 'react';
import api from '../api/client';

export default function StockPage() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ goods_id: '', location_id: '', quantity_delta: '', reason: '' });

  const load = async () => {
    const res = await api.get('/stocks');
    setRows(res.data.data);
  };

  useEffect(() => { load().catch(() => {}); }, []);

  const requestAdjustment = async (e) => {
    e.preventDefault();
    await api.post('/stocks/adjustments', { ...form, goods_id: Number(form.goods_id), location_id: Number(form.location_id), quantity_delta: Number(form.quantity_delta) });
    setForm({ goods_id: '', location_id: '', quantity_delta: '', reason: '' });
    load();
  };

  return (
    <div className="space-y-4">
      <form onSubmit={requestAdjustment} className="bg-white p-4 rounded shadow grid md:grid-cols-4 gap-2">
        <input className="border rounded px-2 py-1" placeholder="Goods ID" value={form.goods_id} onChange={(e) => setForm((p) => ({ ...p, goods_id: e.target.value }))} required />
        <input className="border rounded px-2 py-1" placeholder="Location ID" value={form.location_id} onChange={(e) => setForm((p) => ({ ...p, location_id: e.target.value }))} required />
        <input className="border rounded px-2 py-1" placeholder="Qty Delta (+/-)" value={form.quantity_delta} onChange={(e) => setForm((p) => ({ ...p, quantity_delta: e.target.value }))} required />
        <input className="border rounded px-2 py-1" placeholder="Reason" value={form.reason} onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))} required />
        <button className="bg-brand-700 text-white rounded px-3 py-1">Request Adjustment</button>
      </form>
      <div className="bg-white rounded shadow overflow-auto">
        <table className="w-full text-sm"><thead><tr className="bg-slate-50 text-left"><th className="p-2">Goods</th><th className="p-2">Location</th><th className="p-2">Quantity</th><th className="p-2">Updated</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id} className="border-t"><td className="p-2">{row.goods?.name || row.goods_id}</td><td className="p-2">{row.location?.name || row.location_id}</td><td className="p-2">{row.quantity}</td><td className="p-2">{new Date(row.last_updated_at).toLocaleString()}</td></tr>)}</tbody></table>
      </div>
    </div>
  );
}
