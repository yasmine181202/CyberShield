import api from './axios';
import type { Asset, AssetInput } from '../types';

const BASE = '/asset-service/api/assets';

export const assetApi = {
    getAll: async () =>
        (await api.get<Asset[]>(BASE)).data,

    getById: async (id: number) =>
        (await api.get<Asset>(`${BASE}/${id}`)).data,

    create: async (data: AssetInput) =>
        (await api.post<Asset>(BASE, data)).data,

    update: async (id: number, data: AssetInput) =>
        (await api.put<Asset>(`${BASE}/${id}`, data)).data,

    delete: async (id: number) =>
        api.delete(`${BASE}/${id}`),
};