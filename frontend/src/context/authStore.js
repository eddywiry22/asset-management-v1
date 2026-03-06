import { create } from 'zustand';
import api from '../api/client';

const useAuthStore = create((set, get) => ({
  token: localStorage.getItem('token'),
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  notificationCount: 0,

  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user } = res.data.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    set({ token, user });
    await get().refreshNotifications();
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ token: null, user: null, notificationCount: 0 });
  },

  hasPermission: (module, action) => {
    const user = get().user;
    if (!user) return false;
    const permission = user.permissions.find((item) => item.module_name === module);
    if (!permission) return false;
    return Boolean(permission[`can_${action}`]);
  },

  refreshNotifications: async () => {
    if (!get().token) return;
    const res = await api.get('/movements/notifications');
    set({ notificationCount: res.data.data.requires_action_count });
  }
}));

export default useAuthStore;
