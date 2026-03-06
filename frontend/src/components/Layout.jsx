import { NavLink, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import useAuthStore from '../context/authStore';

const menuItems = [
  { path: '/', label: 'Dashboard', module: 'dashboard' },
  { path: '/movements', label: 'Movements', module: 'movement', badge: true },
  { path: '/goods', label: 'Goods', module: 'goods' },
  { path: '/stock', label: 'Stock', module: 'stock' },
  { path: '/locations', label: 'Locations', module: 'location' },
  { path: '/users', label: 'Users', module: 'users' },
  { path: '/roles', label: 'Roles', module: 'roles' },
  { path: '/audit', label: 'Audit Log', module: 'audit' }
];

export default function Layout({ children }) {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const notificationCount = useAuthStore((state) => state.notificationCount);
  const refreshNotifications = useAuthStore((state) => state.refreshNotifications);
  const navigate = useNavigate();

  useEffect(() => {
    refreshNotifications().catch(() => {});
  }, [refreshNotifications]);

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-brand-700 text-white px-6 py-4 flex items-center justify-between">
        <div>
          <p className="font-semibold">Asset Management System</p>
          <p className="text-xs opacity-80">{user?.name} - {user?.role}</p>
        </div>
        <button className="bg-white/20 px-3 py-1 rounded" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
      </header>
      <div className="grid grid-cols-12 gap-4 p-4">
        <aside className="col-span-12 md:col-span-3 lg:col-span-2 bg-white rounded-lg shadow p-3 space-y-1 h-fit">
          {menuItems.filter((item) => hasPermission(item.module, 'view')).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2 rounded ${isActive ? 'bg-brand-100 text-brand-700' : 'hover:bg-slate-100'}`
              }
            >
              <span>{item.label}</span>
              {item.badge && notificationCount > 0 ? (
                <span className="bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">{notificationCount}</span>
              ) : null}
            </NavLink>
          ))}
        </aside>
        <main className="col-span-12 md:col-span-9 lg:col-span-10">{children}</main>
      </div>
    </div>
  );
}
