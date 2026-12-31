import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    ShieldAlert,
    X,
    RefreshCw,
    Eye
} from 'lucide-react';

import { incidentApi } from '../api/incidentApi';
import { assetApi } from '../api/assetApi';

import type { Asset, Incident, IncidentInput } from '../types';

const initialForm: IncidentInput = {
    title: '',
    description: '',
    severity: 'MEDIUM',
    status: 'OPEN',
    assetId: 0
};

export default function Incidents() {
    const [incidents, setIncidents] = useState<Incident[]>([]);
    const [assets, setAssets] = useState<Asset[]>([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [search, setSearch] = useState('');
    const [severityFilter, setSeverityFilter] = useState('ALL');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [selectedIncident, setSelectedIncident] =
        useState<Incident | null>(null);

    const [form, setForm] = useState<IncidentInput>({
        ...initialForm
    });

    // Retrieve incidents and assets from independent microservices
    const loadData = async () => {
        setLoading(true);

        try {
            const [incidentData, assetData] = await Promise.all([
                incidentApi.getAll(),
                assetApi.getAll()
            ]);

            setIncidents(incidentData);
            setAssets(assetData);

        } catch (err) {
            console.error(err);
            setError('Unable to load incidents or assets.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadData();
    }, []);

    const getAssetName = (id: number) =>
        assets.find(asset => asset.id === id)?.name ??
        `Asset #${id}`;

    const openCreate = () => {
        setEditingId(null);

        setForm({
            ...initialForm,
            assetId: assets[0]?.id ?? 0
        });

        setError('');
        setSuccess('');
        setShowModal(true);
    };

    const openEdit = (incident: Incident) => {
        setEditingId(incident.id);

        setForm({
            title: incident.title,
            description: incident.description,
            severity: incident.severity,
            status: incident.status,
            assetId: incident.assetId
        });

        setError('');
        setSuccess('');
        setShowModal(true);
    };

    // Incident creation triggers asset validation through OpenFeign
    // and asynchronous notification delivery through RabbitMQ.
    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setError('');
        setSuccess('');

        if (form.assetId <= 0) {
            setError('Please select a valid asset.');
            return;
        }

        setSaving(true);

        try {
            if (editingId !== null) {
                await incidentApi.update(editingId, form);

                setSuccess('Incident updated successfully.');
            } else {
                await incidentApi.create(form);

                setSuccess(
                    'Incident reported successfully. Notification event published.'
                );
            }

            setShowModal(false);
            await loadData();

        } catch (err) {
            console.error(err);

            setError(
                'Unable to save incident. Check the selected asset and service availability.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (incident: Incident) => {
        if (!window.confirm(
            `Delete incident "${incident.title}"?`
        )) {
            return;
        }

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            await incidentApi.delete(incident.id);
            setSuccess('Incident deleted successfully.');
            await loadData();

        } catch (err) {
            console.error(err);
            setError('Unable to delete incident.');
        } finally {
            setSaving(false);
        }
    };

    const filteredIncidents = incidents
        .filter(incident => {
            const query = search.toLowerCase();

            const matchesSearch = [
                incident.title,
                incident.description,
                getAssetName(incident.assetId)
            ].some(value =>
                value.toLowerCase().includes(query)
            );

            const matchesSeverity =
                severityFilter === 'ALL' ||
                incident.severity === severityFilter;

            const matchesStatus =
                statusFilter === 'ALL' ||
                incident.status === statusFilter;

            return matchesSearch &&
                matchesSeverity &&
                matchesStatus;
        })
        .sort((a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">
                        Security Incidents
                    </h1>

                    <p className="page-description">
                        Report, investigate and track security incidents.
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={openCreate}
                    disabled={saving || loading || assets.length === 0}
                >
                    <Plus size={18} />
                    Report Incident
                </button>
            </div>

            {error && !showModal && (
                <div className="error-message">{error}</div>
            )}

            {success && (
                <div className="success-message">{success}</div>
            )}

            {!loading && assets.length === 0 && (
                <div className="error-message">
                    Register an asset before reporting an incident.
                </div>
            )}

            <section className="panel">
                <div className="panel-header">
                    <h2>Incident Registry ({incidents.length})</h2>

                    <button
                        className="secondary-button"
                        disabled={loading || saving}
                        onClick={() => {
                            setError('');
                            void loadData();
                        }}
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
                            placeholder="Search incidents..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        className="filter-select"
                        value={severityFilter}
                        onChange={e =>
                            setSeverityFilter(e.target.value)
                        }
                    >
                        <option value="ALL">All severities</option>
                        <option value="CRITICAL">Critical</option>
                        <option value="HIGH">High</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="LOW">Low</option>
                    </select>

                    <select
                        className="filter-select"
                        value={statusFilter}
                        onChange={e =>
                            setStatusFilter(e.target.value)
                        }
                    >
                        <option value="ALL">All statuses</option>
                        <option value="OPEN">Open</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="RESOLVED">Resolved</option>
                        <option value="CLOSED">Closed</option>
                    </select>
                </div>

                {loading ? (
                    <div className="loading-message">
                        Loading incidents...
                    </div>
                ) : filteredIncidents.length === 0 ? (
                    <div className="empty-state">
                        <ShieldAlert size={36} />
                        <p>No incidents found.</p>
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table className="data-table">
                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Incident</th>
                                <th>Affected Asset</th>
                                <th>Severity</th>
                                <th>Status</th>
                                <th>Reported</th>
                                <th>Actions</th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredIncidents.map(incident => (
                                <tr key={incident.id}>
                                    <td>#{incident.id}</td>

                                    <td>
                                        <div className="entity-name">
                                            <ShieldAlert size={18} />
                                            <strong>{incident.title}</strong>
                                        </div>
                                    </td>

                                    <td>
                                        {getAssetName(incident.assetId)}
                                    </td>

                                    <td>
                                            <span className={
                                                `status-badge ${incident.severity.toLowerCase()}`
                                            }>
                                                {incident.severity}
                                            </span>
                                    </td>

                                    <td>
                                            <span className={
                                                `status-badge ${incident.status.toLowerCase()}`
                                            }>
                                                {incident.status.replaceAll('_', ' ')}
                                            </span>
                                    </td>

                                    <td>
                                        {new Date(
                                            incident.createdAt
                                        ).toLocaleDateString()}
                                    </td>

                                    <td>
                                        <div className="table-actions">
                                            <button
                                                className="icon-button"
                                                title="View details"
                                                aria-label="View details"
                                                onClick={() =>
                                                    setSelectedIncident(incident)
                                                }
                                            >
                                                <Eye size={16} />
                                            </button>

                                            <button
                                                className="icon-button edit"
                                                title="Edit incident"
                                                aria-label="Edit incident"
                                                disabled={saving}
                                                onClick={() =>
                                                    openEdit(incident)
                                                }
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                className="icon-button delete"
                                                title="Delete incident"
                                                aria-label="Delete incident"
                                                disabled={saving}
                                                onClick={() =>
                                                    handleDelete(incident)
                                                }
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
                    Showing {filteredIncidents.length} of {incidents.length} incidents
                </div>
            </section>

            {showModal && (
                <div className="modal-overlay">
                    <div
                        className="modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="incident-modal-title"
                    >
                        <div className="modal-header">
                            <h2 id="incident-modal-title">
                                {editingId !== null
                                    ? 'Edit Incident'
                                    : 'Report Security Incident'}
                            </h2>

                            <button
                                className="icon-button"
                                aria-label="Close"
                                disabled={saving}
                                onClick={() => setShowModal(false)}
                            >
                                <X size={22} />
                            </button>
                        </div>

                        {error && (
                            <div className="error-message">{error}</div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Incident Title *</label>

                                <input
                                    required
                                    maxLength={150}
                                    placeholder="e.g. Suspicious network activity"
                                    value={form.title}
                                    onChange={e => setForm({
                                        ...form,
                                        title: e.target.value
                                    })}
                                />
                            </div>

                            <div className="form-group">
                                <label>Description *</label>

                                <textarea
                                    required
                                    placeholder="Describe the security incident..."
                                    value={form.description}
                                    onChange={e => setForm({
                                        ...form,
                                        description: e.target.value
                                    })}
                                />
                            </div>

                            <div className="form-group">
                                <label>Affected Asset *</label>

                                <select
                                    required
                                    value={form.assetId || ''}
                                    onChange={e => setForm({
                                        ...form,
                                        assetId: Number(e.target.value)
                                    })}
                                >
                                    <option value="">
                                        Select an asset
                                    </option>

                                    {assets.map(asset => (
                                        <option
                                            key={asset.id}
                                            value={asset.id}
                                        >
                                            {asset.name} ({asset.ipAddress})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Severity *</label>

                                    <select
                                        value={form.severity}
                                        onChange={e => setForm({
                                            ...form,
                                            severity: e.target.value
                                        })}
                                    >
                                        <option value="LOW">Low</option>
                                        <option value="MEDIUM">Medium</option>
                                        <option value="HIGH">High</option>
                                        <option value="CRITICAL">Critical</option>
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
                                        <option value="OPEN">Open</option>
                                        <option value="IN_PROGRESS">
                                            In Progress
                                        </option>
                                        <option value="RESOLVED">Resolved</option>
                                        <option value="CLOSED">Closed</option>
                                    </select>
                                </div>
                            </div>

                            {editingId === null && (
                                <div className="info-message">
                                    <ShieldAlert size={18} />
                                    Reporting an incident automatically
                                    triggers a security notification.
                                </div>
                            )}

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
                                            : 'Report Incident'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {selectedIncident && (
                <div className="modal-overlay">
                    <div
                        className="modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="details-title"
                    >
                        <div className="modal-header">
                            <h2 id="details-title">Incident Details</h2>

                            <button
                                className="icon-button"
                                aria-label="Close"
                                onClick={() =>
                                    setSelectedIncident(null)
                                }
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <h3 className="incident-detail-title">
                            {selectedIncident.title}
                        </h3>

                        <div className="detail-row">
                            <span>Incident ID</span>
                            <strong>#{selectedIncident.id}</strong>
                        </div>

                        <div className="detail-row">
                            <span>Affected Asset</span>
                            <strong>
                                {getAssetName(selectedIncident.assetId)}
                            </strong>
                        </div>

                        <div className="detail-row">
                            <span>Severity</span>

                            <span className={
                                `status-badge ${selectedIncident.severity.toLowerCase()}`
                            }>
                                {selectedIncident.severity}
                            </span>
                        </div>

                        <div className="detail-row">
                            <span>Status</span>

                            <span className={
                                `status-badge ${selectedIncident.status.toLowerCase()}`
                            }>
                                {selectedIncident.status.replaceAll('_', ' ')}
                            </span>
                        </div>

                        <div className="detail-row">
                            <span>Reported At</span>

                            <strong>
                                {new Date(
                                    selectedIncident.createdAt
                                ).toLocaleString()}
                            </strong>
                        </div>

                        <div className="detail-description">
                            <h3>Description</h3>
                            <p>{selectedIncident.description}</p>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="secondary-button"
                                onClick={() =>
                                    setSelectedIncident(null)
                                }
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}