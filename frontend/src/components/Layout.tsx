import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { DashboardIcon, ListIcon, PlusIcon, MenuIcon, ChartIcon } from './Icons';
import { useAuth } from '../context/useAuth';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="app-layout">
      <button className="mobile-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
        <MenuIcon />
      </button>
      <div
        className={`mobile-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-title">Job Tracker</div>
          <div className="sidebar-subtitle">Track your applications</div>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          <NavLink
            to="/dashboard"
            className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <DashboardIcon /> Dashboard
          </NavLink>
          <NavLink
            to="/jobs"
            className={`nav-link ${isActive('/jobs') ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <ListIcon /> All Jobs
          </NavLink>
          <NavLink
            to="/jobs/new"
            className={`nav-link ${isActive('/jobs/new') ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <PlusIcon /> Add Job
          </NavLink>
          <NavLink
            to="/success"
            className={`nav-link ${isActive('/success') ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <ChartIcon /> Success Rate
          </NavLink>
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">{user?.email}</div>
          <button className="btn btn-sm btn-logout" onClick={logout}>Logout</button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
