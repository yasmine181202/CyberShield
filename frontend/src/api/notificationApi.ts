import api from './axios';
import type { Notification } from '../types';

const BASE = '/notification-service/api/notifications';

export const notificationApi = {
    getAll: async () =>
        (await api.get<Notification[]>(BASE)).data,

    getUnread: async () =>
        (await api.get<Notification[]>(`${BASE}/unread`)).data,

    countUnread: async () =>
        (await api.get<{ count: number }>(
            `${BASE}/unread/count`
        )).data.count,

    markAsRead: async (id: number) =>
        (await api.patch<Notification>(
            `${BASE}/${id}/read`
        )).data,

    delete: async (id: number) =>
        api.delete(`${BASE}/${id}`),
};