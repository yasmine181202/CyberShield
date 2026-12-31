import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
    Server,
    ShieldAlert,
    TriangleAlert,
    Bell,
    RefreshCw,
    ArrowRight,
    Activity
} from 'lucide-react';

import { assetApi } from '../api/assetApi';
import { incidentApi } from '../api/incidentApi';
import { notificationApi } from '../api/notificationApi';

import type { Asset, Incident } from '../types';

export default function Dashboard() {
    const [assets, setAssets] = useState<Asset[]>([]);
    const [incidents, setIncidents] = useState<Incident[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [lastUpdated, setLastUpdated] = useState('');

    // Retrieve data from the three business microservices
    const loadDashboard = async () => {
        setLoading(true);
        setError('');

        try {
            const [assetData, incidentData, notificationCount] =
                await Promise.all([
                    assetApi.getAll(),
                    incidentApi.getAll(),
                    notificationApi.countUnread()
                ]);

            setAssets(assetData);
            setIncidents(incidentData);
            setUnreadCount(notificationCount);
            setLastUpdated(new Date().toLocaleTimeString());

        } catch (err) {
            console.error(err);
            setError('Unable to load dashboard data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadDashboard();
    }, []);

    // Calculate indicators from actual backend data
    const openIncidents = incidents.filter(
        incident =>
            incident.status === 'OPEN' ||
            incident.status === 'IN_PROGRESS'
    );

    const criticalIncidents = openIncidents.filter(
        incident => incident.severity === 'CRITICAL'
    );

    const activeAssets = assets.filter(
        asset => asset.status === 'ACTIVE'
    ).length;

    const activePercentage = assets.length > 0
        ? Math.round(activeAssets / assets.length * 100)
        : 0;

    const recentIncidents = [...incidents]
        .sort((a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        )
        .slice(0, 5);

    const severityLevels = [
        { label: 'CRITICAL', color: '#ef4444' },
        { label: 'HIGH', color: '#f97316' },
        { label: 'MEDIUM', color: '#eab308' },
        { label: 'LOW', color: '#22c55e' }
    ];

    const stats = [
        {
            label: 'Total Assets',
            value: assets.length,
            icon: Server,
            color: '#38bdf8',
            description: 'Registered infrastructure',
            path: '/assets'
        },
        {
            label: 'Open Incidents',
            value: openIncidents.length,
            icon: ShieldAlert,
            color: '#f59e0b',
            description: 'Requiring attention',
            path: '/incidents'
        },
        {
            label: 'Critical Incidents',
            value: criticalIncidents.length,
            icon: TriangleAlert,
            color: '#ef4444',
            description: 'Unresolved critical threats',
            path: '/incidents'
        },
        {
            label: 'Unread Alerts',
            value: unreadCount,
            icon: Bell,
            color: '#a78bfa',
            description: 'Pending notifications',
            path: '/notifications'
        }
    ];

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">
                        Security Overview
                    </h1>
                    <p className="page-description">
                        Monitor your infrastructure and security incidents.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    onClick={loadDashboard}
                    disabled={loading}
                >
                    <RefreshCw
                        size={16}
                        className={loading ? 'spinning' : ''}
                    />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="error-message">{error}</div>
            )}

            {loading && (
                <div className="loading-message">
                    Loading dashboard data...
                </div>
            )}

            {!loading && !error && (
                <>
                    <div className="stats-grid">
                        {stats.map((stat) => (
                            <Link
                                to={stat.path}
                                className="stat-card"
                                key={stat.label}
                            >
                                <div className="stat-header">
                                    <span>{stat.label}</span>

                                    <div
                                        className="stat-icon"
                                        style={{
                                            color: stat.color,
                                            background: `${stat.color}18`
                                        }}
                                    >
                                        <stat.icon size={22} />
                                    </div>
                                </div>

                                <div
                                    className="stat-value"
                                    style={{ color: stat.color }}
                                >
                                    {stat.value}
                                </div>

                                <p className="stat-description">
                                    {stat.description}
                                </p>
                            </Link>
                        ))}
                    </div>

                    <div className="dashboard-grid">
                        <section className="panel">
                            <div className="panel-header">
                                <h2>Infrastructure Status</h2>
                                <Activity size={20} />
                            </div>

                            <div className="infrastructure-value">
                                {activePercentage}%
                            </div>

                            <p className="muted-text">
                                Active infrastructure assets
                            </p>

                            <div className="progress-track">
                                <div
                                    className="progress-fill"
                                    style={{
                                        width: `${activePercentage}%`,
                                        background: '#22c55e'
                                    }}
                                />
                            </div>

                            <div className="status-row">
                                <span>
                                    <i className="status-dot green" />
                                    Active
                                </span>
                                <strong>{activeAssets}</strong>
                            </div>

                            <div className="status-row">
                                <span>
                                    <i className="status-dot orange" />
                                    Other statuses
                                </span>
                                <strong>
                                    {assets.length - activeAssets}
                                </strong>
                            </div>
                        </section>

                        <section className="panel">
                            <div className="panel-header">
                                <h2>Incident Severity</h2>
                                <ShieldAlert size={20} />
                            </div>

                            {severityLevels.map(level => {
                                const count = incidents.filter(
                                    incident =>
                                        incident.severity === level.label
                                ).length;

                                const percentage = incidents.length > 0
                                    ? count / incidents.length * 100
                                    : 0;

                                return (
                                    <div
                                        className="severity-row"
                                        key={level.label}
                                    >
                                        <div className="severity-label">
                                            <span style={{
                                                color: level.color
                                            }}>
                                                {level.label}
                                            </span>
                                            <strong>{count}</strong>
                                        </div>

                                        <div className="progress-track">
                                            <div
                                                className="progress-fill"
                                                style={{
                                                    width: `${percentage}%`,
                                                    background: level.color
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </section>
                    </div>

                    <section className="panel">
                        <div className="panel-header">
                            <h2>Recent Security Incidents</h2>

                            <Link
                                to="/incidents"
                                className="view-all"
                            >
                                View all <ArrowRight size={16} />
                            </Link>
                        </div>

                        {recentIncidents.length === 0 ? (
                            <div className="empty-state">
                                No security incidents reported.
                            </div>
                        ) : (
                            <div className="table-wrapper">
                                <table className="data-table">
                                    <thead>
                                    <tr>
                                        <th>Incident</th>
                                        <th>Asset</th>
                                        <th>Severity</th>
                                        <th>Status</th>
                                        <th>Reported</th>
                                    </tr>
                                    </thead>

                                    <tbody>
                                    {recentIncidents.map(incident => (
                                        <tr key={incident.id}>
                                            <td>{incident.title}</td>

                                            <td>
                                                {assets.find(
                                                        asset =>
                                                            asset.id ===
                                                            incident.assetId
                                                    )?.name ??
                                                    `Asset #${incident.assetId}`}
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
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>

                    <div className="dashboard-footer">
                        <Activity size={14} />
                        Last updated: {lastUpdated}
                    </div>
                </>
            )}
        </div>
    );
}