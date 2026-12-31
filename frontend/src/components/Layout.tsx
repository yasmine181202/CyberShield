import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
    ShieldCheck,
    LayoutDashboard,
    Server,
    ShieldAlert,
    Bell,
    LogOut,
    UserCircle,
    Activity
} from 'lucide-react';

import keycloak from '../auth/keycloak';
import { notificationApi } from '../api/notificationApi';

const navigation = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/assets', label: 'Assets', icon: Server },
    { path: '/incidents', label: 'Incidents', icon: ShieldAlert },
    { path: '/notifications', label: 'Notifications', icon: Bell },
];

export default function Layout() {
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const refreshNotifications = async () => {
            try {
                const count = await notificationApi.countUnread();
                setUnreadCount(count);
            } catch (error) {
                console.error('Unable to fetch notifications', error);
            }
        };

        void refreshNotifications();

        // Refresh unread notifications every five seconds
        const interval = window.setInterval(
            refreshNotifications, 5000
        );

        return () => window.clearInterval(interval);
    }, []);

    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-icon">
                        <ShieldCheck size={28} />
                    </div>
                    <div>
                        <h2>CyberShield</h2>
                        <span>Security Management</span>
                    </div>
                </div>

                <div className="nav-label">WORKSPACE</div>

                <nav className="navigation">
                    {navigation.map(({ path, label, icon: Icon }) => (
                        <NavLink
                            key={path}
                            to={path}
                            end={path === '/'}
                            className={({ isActive }) =>
                                `nav-link ${isActive ? 'active' : ''}`
                            }
                        >
                            <Icon size={20} />
                            <span>{label}</span>

                            {path === '/notifications' &&
                                unreadCount > 0 && (
                                    <span className="notification-count">
                                        {unreadCount}
                                    </span>
                                )}
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <div className="session-status">
                        <Activity size={16} />
                        Authenticated session
                    </div>

                    <button
                        className="logout-button"
                        onClick={() => keycloak.logout({
                            redirectUri: window.location.origin
                        })}
                    >
                        <LogOut size={19} />
                        Sign out
                    </button>
                </div>
            </aside>

            <div className="main-wrapper">
                <header className="topbar">
                    <span className="topbar-title">
                        Security Operations Center
                    </span>

                    <div className="topbar-actions">
                        <NavLink
                            to="/notifications"
                            className="notification-button"
                            aria-label="Notifications"
                        >
                            <Bell size={22} />

                            {unreadCount > 0 && (
                                <span className="notification-count">
                                    {unreadCount}
                                </span>
                            )}
                        </NavLink>

                        <div className="user-profile">
                            <UserCircle size={32} />
                            <div>
                                <strong>
                                    {keycloak.tokenParsed?.preferred_username}
                                </strong>
                                <span>Authenticated user</span>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="main-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}