export interface Asset {
    id: number;
    name: string;
    type: string;
    ipAddress: string;
    status: string;
    location: string | null;
}

export interface Incident {
    id: number;
    title: string;
    description: string;
    severity: string;
    status: string;
    assetId: number;
    createdAt: string;
}

export interface Notification {
    id: number;
    message: string;
    incidentId: number;
    read: boolean;
    createdAt: string;
}

export type AssetInput = Omit<Asset, 'id'>;

export type IncidentInput = Omit<
    Incident, 'id' | 'createdAt'
>;