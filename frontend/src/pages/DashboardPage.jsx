import { useEffect, useState } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import api from '../api/client';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend);

export default function DashboardPage() {
  const [stockOverview, setStockOverview] = useState([]);
  const [movementReport, setMovementReport] = useState([]);
  const [summary, setSummary] = useState([]);

  const load = async () => {
    const [stockRes, movementRes, summaryRes] = await Promise.all([
      api.get('/dashboard/stock-overview'),
      api.get('/dashboard/movement-report'),
      api.get('/dashboard/movement-summary')
    ]);
    setStockOverview(stockRes.data.data);
    setMovementReport(movementRes.data.data);
    setSummary(summaryRes.data.data);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const stockChart = {
    labels: stockOverview.map((row) => `${row.good?.name || row.goods?.name || row.goods_id}@${row.location?.name || row.location_id}`),
    datasets: [{ label: 'Stock Qty', data: stockOverview.map((row) => row.quantity), backgroundColor: '#0284c7' }]
  };

  const movementCountByDate = movementReport.reduce((acc, row) => {
    const date = row.created_at.slice(0, 10);
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {});

  const movementChart = {
    labels: Object.keys(movementCountByDate),
    datasets: [{ label: 'Movement Requests', data: Object.values(movementCountByDate), borderColor: '#0369a1', backgroundColor: '#0369a1' }]
  };

  const download = async (endpoint, filename) => {
    const res = await api.get(endpoint, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-3 gap-4">
        {summary.map((row) => (
          <div key={row.status} className="bg-white rounded shadow p-4">
            <p className="text-sm text-slate-500">{row.status}</p>
            <p className="text-2xl font-bold">{row.total}</p>
          </div>
        ))}
      </div>
      <div className="bg-white rounded shadow p-4">
        <div className="flex justify-between items-center mb-2">
          <h2 className="font-semibold">Stock Overview</h2>
          <button className="text-sm bg-slate-900 text-white px-2 py-1 rounded" onClick={() => download('/dashboard/stock-overview/export', 'stock-overview.csv')}>Export CSV</button>
        </div>
        <Bar data={stockChart} />
      </div>
      <div className="bg-white rounded shadow p-4">
        <div className="flex justify-between items-center mb-2">
          <h2 className="font-semibold">Movement Report</h2>
          <button className="text-sm bg-slate-900 text-white px-2 py-1 rounded" onClick={() => download('/dashboard/movement-report/export', 'movement-report.csv')}>Export CSV</button>
        </div>
        <Line data={movementChart} />
      </div>
    </div>
  );
}
