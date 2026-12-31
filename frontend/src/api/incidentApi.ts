import api from './axios';
import type { Incident, IncidentInput } from '../types';

const BASE = '/incident-service/api/incidents';

export const incidentApi = {
    getAll: async () =>
        (await api.get<Incident[]>(BASE)).data,

    getById: async (id: number) =>
        (await api.get<Incident>(`${BASE}/${id}`)).data,

    create: async (data: IncidentInput) =>
        (await api.post<Incident>(BASE, data)).data,

    update: async (id: number, data: IncidentInput) =>
        (await api.put<Incident>(`${BASE}/${id}`, data)).data,

    delete: async (id: number) =>
        api.delete(`${BASE}/${id}`),
};