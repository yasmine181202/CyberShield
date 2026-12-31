import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Server,
    X,
    RefreshCw
} from 'lucide-react';

import { assetApi } from '../api/assetApi';
import { incidentApi } from '../api/incidentApi';
import type { Asset, AssetInput } from '../types';

const initialForm: AssetInput = {
    name: '',
    type: 'SERVER',
    ipAddress: '',
    status: 'ACTIVE',
    location: ''
};

export default function Assets() {
    const [assets, setAssets] = useState<Asset[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<AssetInput>({ ...initialForm });

    // Retrieve registered assets from Asset Service
    const loadAssets = async () => {
        setLoading(true);

        try {
            setAssets(await assetApi.getAll());
        } catch (err) {
            console.error(err);
            setError('Unable to load assets.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadAssets();
    }, []);

    const openCreate = () => {
        setEditingId(null);
        setForm({ ...initialForm });
        setError('');
        setSuccess('');
        setShowModal(true);
    };

    const openEdit = (asset: Asset) => {
        setEditingId(asset.id);

        setForm({
            name: asset.name,
            type: asset.type,
            ipAddress: asset.ipAddress,
            status: asset.status,
            location: asset.location ?? ''
        });

        setError('');
        setSuccess('');
        setShowModal(true);
    };

    // Create or update an asset through the secured Gateway
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            if (editingId !== null) {
                await assetApi.update(editingId, form);
                setSuccess('Asset updated successfully.');
            } else {
                await assetApi.create(form);
                setSuccess('Asset created successfully.');
            }

            setShowModal(false);
            await loadAssets();

        } catch (err) {
            console.error(err);
            setError('Unable to save asset. Please check the information.');
        } finally {
            setSaving(false);
        }
    };

    // Prevent deletion of assets referenced by existing incidents
    const handleDelete = async (asset: Asset) => {
        if (!window.confirm(`Delete asset "${asset.name}"?`)) {
            return;
        }

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const incidents = await incidentApi.getAll();

            if (incidents.some(incident => incident.assetId === asset.id)) {
                setError(
                    'This asset cannot be deleted because it is linked to existing incidents.'
                );
                return;
            }

            await assetApi.delete(asset.id);
            setSuccess('Asset deleted successfully.');
            await loadAssets();

        } catch (err) {
            console.error(err);
            setError('Unable to delete asset.');
        } finally {
            setSaving(false);
        }
    };

    // Client-side search and filtering
    const filteredAssets = assets.filter(asset => {
        const query = search.toLowerCase();

        const matchesSearch = [
            asset.name,
            asset.type,
            asset.ipAddress,
            asset.location ?? ''
        ].some(value => value.toLowerCase().includes(query));

        const matchesStatus =
            statusFilter === 'ALL' || asset.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Assets</h1>

                    <p className="page-description">
                        Manage your IT infrastructure and network devices.
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={openCreate}
                    disabled={saving}
                >
                    <Plus size={18} />
                    Add Asset
                </button>
            </div>

            {error && !showModal && (
                <div className="error-message">{error}</div>
            )}

            {success && (
                <div className="success-message">{success}</div>
            )}

            <section className="panel">
                <div className="panel-header">
                    <h2>Asset Inventory ({assets.length})</h2>

                    <button
                        className="secondary-button"
                        onClick={() => {
                            setError('');
                            void loadAssets();
                        }}
                        disabled={loading || saving}
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? 'spinning' : ''}
                        />
                        Refresh
                    </button>
                </div>

                <div className="table-toolbar">
                    <div className="search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search assets..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        className="filter-select"
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                    >
                        <option value="ALL">All statuses</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                        <option value="MAINTENANCE">Maintenance</option>
                    </select>
                </div>

                {loading ? (
                    <div className="loading-message">
                        Loading assets...
                    </div>
                ) : filteredAssets.length === 0 ? (
                    <div className="empty-state">
                        <Server size={36} />
                        <p>No assets found.</p>
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table className="data-table">
                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Asset Name</th>
                                <th>Type</th>
                                <th>IP Address</th>
                                <th>Location</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredAssets.map(asset => (
                                <tr key={asset.id}>
                                    <td>#{asset.id}</td>

                                    <td>
                                        <div className="entity-name">
                                            <Server size={18} />
                                            <strong>{asset.name}</strong>
                                        </div>
                                    </td>

                                    <td>{asset.type}</td>

                                    <td>
                                            <span className="ip-address">
                                                {asset.ipAddress}
                                            </span>
                                    </td>

                                    <td>{asset.location || '—'}</td>

                                    <td>
                                            <span className={
                                                `status-badge ${asset.status.toLowerCase()}`
                                            }>
                                                {asset.status}
                                            </span>
                                    </td>

                                    <td>
                                        <div className="table-actions">
                                            <button
                                                className="icon-button edit"
                                                title="Edit asset"
                                                aria-label="Edit asset"
                                                disabled={saving}
                                                onClick={() => openEdit(asset)}
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                className="icon-button delete"
                                                title="Delete asset"
                                                aria-label="Delete asset"
                                                disabled={saving}
                                                onClick={() => handleDelete(asset)}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="table-footer">
                    Showing {filteredAssets.length} of {assets.length} assets
                </div>
            </section>

            {showModal && (
                <div className="modal-overlay">
                    <div
                        className="modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="asset-modal-title"
                    >
                        <div className="modal-header">
                            <h2 id="asset-modal-title">
                                {editingId !== null
                                    ? 'Edit Asset'
                                    : 'Add New Asset'}
                            </h2>

                            <button
                                className="icon-button"
                                disabled={saving}
                                onClick={() => setShowModal(false)}
                                aria-label="Close"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        {error && (
                            <div className="error-message">{error}</div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Asset Name *</label>

                                <input
                                    required
                                    maxLength={100}
                                    placeholder="e.g. Web-Server-02"
                                    value={form.name}
                                    onChange={e => setForm({
                                        ...form,
                                        name: e.target.value
                                    })}
                                />
                            </div>

                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Asset Type *</label>

                                    <select
                                        value={form.type}
                                        onChange={e => setForm({
                                            ...form,
                                            type: e.target.value
                                        })}
                                    >
                                        <option value="SERVER">Server</option>
                                        <option value="FIREWALL">Firewall</option>
                                        <option value="ROUTER">Router</option>
                                        <option value="SWITCH">Switch</option>
                                        <option value="WORKSTATION">Workstation</option>
                                        <option value="DATABASE">Database</option>
                                        <option value="OTHER">Other</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Status *</label>

                                    <select
                                        value={form.status}
                                        onChange={e => setForm({
                                            ...form,
                                            status: e.target.value
                                        })}
                                    >
                                        <option value="ACTIVE">Active</option>
                                        <option value="INACTIVE">Inactive</option>
                                        <option value="MAINTENANCE">Maintenance</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>IP Address *</label>

                                <input
                                    required
                                    maxLength={45}
                                    placeholder="192.168.1.10"
                                    value={form.ipAddress}
                                    onChange={e => setForm({
                                        ...form,
                                        ipAddress: e.target.value
                                    })}
                                />
                            </div>

                            <div className="form-group">
                                <label>Location</label>

                                <input
                                    maxLength={150}
                                    placeholder="e.g. Data Center"
                                    value={form.location ?? ''}
                                    onChange={e => setForm({
                                        ...form,
                                        location: e.target.value
                                    })}
                                />
                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="secondary-button"
                                    disabled={saving}
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Saving...'
                                        : editingId !== null
                                            ? 'Save Changes'
                                            : 'Create Asset'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}