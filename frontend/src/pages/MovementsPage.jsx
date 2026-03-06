import { useEffect, useState } from 'react';
import api from '../api/client';
import useAuthStore from '../context/authStore';

export default function MovementsPage() {
  const [rows, setRows] = useState([]);
  const [myActionsOnly, setMyActionsOnly] = useState(false);
  const [form, setForm] = useState({ origin_location_id: '', destination_location_id: '', items: [{ goods_id: '', quantity: '' }] });
  const refreshNotifications = useAuthStore((state) => state.refreshNotifications);

  const load = async () => {
    const endpoint = myActionsOnly ? '/movements/my-actions' : '/movements';
    const res = await api.get(endpoint);
    setRows(res.data.data);
  };

  useEffect(() => { load().catch(() => {}); }, [myActionsOnly]);

  const addItem = () => setForm((p) => ({ ...p, items: [...p.items, { goods_id: '', quantity: '' }] }));
  const updateItem = (idx, key, value) => setForm((p) => ({ ...p, items: p.items.map((item, i) => (i === idx ? { ...item, [key]: value } : item)) }));

  const submit = async (e) => {
    e.preventDefault();
    await api.post('/movements', {
      origin_location_id: Number(form.origin_location_id),
      destination_location_id: Number(form.destination_location_id),
      items: form.items.map((item) => ({ goods_id: Number(item.goods_id), quantity: Number(item.quantity) }))
    });
    setForm({ origin_location_id: '', destination_location_id: '', items: [{ goods_id: '', quantity: '' }] });
    await load();
    await refreshNotifications();
  };

  const action = async (id, type) => {
    if (type === 'reject') {
      const reason = window.prompt('Rejection reason is required');
      if (!reason) return;
      await api.post(`/movements/${id}/reject`, { reason });
    } else {
      await api.post(`/movements/${id}/${type}`);
    }
    await load();
    await refreshNotifications();
  };

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="bg-white rounded shadow p-4 space-y-2">
        <div className="grid md:grid-cols-2 gap-2">
          <input className="border rounded px-2 py-1" placeholder="Origin Location ID" value={form.origin_location_id} onChange={(e) => setForm((p) => ({ ...p, origin_location_id: e.target.value }))} required />
          <input className="border rounded px-2 py-1" placeholder="Destination Location ID" value={form.destination_location_id} onChange={(e) => setForm((p) => ({ ...p, destination_location_id: e.target.value }))} required />
        </div>
        {form.items.map((item, idx) => (
          <div key={idx} className="grid md:grid-cols-2 gap-2">
            <input className="border rounded px-2 py-1" placeholder="Goods ID" value={item.goods_id} onChange={(e) => updateItem(idx, 'goods_id', e.target.value)} required />
            <input className="border rounded px-2 py-1" placeholder="Quantity" value={item.quantity} onChange={(e) => updateItem(idx, 'quantity', e.target.value)} required />
          </div>
        ))}
        <div className="flex gap-2">
          <button type="button" className="px-3 py-1 border rounded" onClick={addItem}>Add Item</button>
          <button className="px-3 py-1 bg-brand-700 text-white rounded">Create Movement</button>
        </div>
      </form>

      <label className="text-sm flex items-center gap-2"><input type="checkbox" checked={myActionsOnly} onChange={(e) => setMyActionsOnly(e.target.checked)} /> Show Requests Requiring My Action</label>

      <div className="bg-white rounded shadow overflow-auto">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 text-left"><th className="p-2">Request</th><th className="p-2">Status</th><th className="p-2">Requester</th><th className="p-2">Contact</th><th className="p-2">Items</th><th className="p-2">Actions</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t align-top">
                <td className="p-2">{row.request_number}<div className="text-xs text-slate-500">{row.origin?.name} to {row.destination?.name}</div></td>
                <td className="p-2">{row.status}</td>
                <td className="p-2">{row.requester?.name}</td>
                <td className="p-2 text-xs">{row.requester?.phone_number}<br />{row.requester?.email}</td>
                <td className="p-2 text-xs">{row.details?.map((d) => `${d.goods?.name || d.goods_id} (${d.quantity})`).join(', ')}</td>
                <td className="p-2 space-x-1 whitespace-nowrap">
                  <button className="px-2 py-1 bg-slate-800 text-white rounded text-xs" onClick={() => action(row.id, 'approve-head')}>Head</button>
                  <button className="px-2 py-1 bg-slate-800 text-white rounded text-xs" onClick={() => action(row.id, 'approve-destination')}>Destination</button>
                  <button className="px-2 py-1 bg-green-700 text-white rounded text-xs" onClick={() => action(row.id, 'finalize')}>Finalize</button>
                  <button className="px-2 py-1 bg-red-700 text-white rounded text-xs" onClick={() => action(row.id, 'reject')}>Reject</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
