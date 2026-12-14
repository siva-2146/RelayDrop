import { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PackagePlus,
  Package,
  Search,
  MapPin,
  Bell,
  Star,
  UserCheck,
  Compass,
  Route,
  Truck,
  History,
  Wallet,
  Users,
  ShieldCheck,
  AlertTriangle,
  BarChart3,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';

const NAV_BY_ROLE = {
  user: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/dashboard/create-request', label: 'Create Request', icon: PackagePlus },
    { to: '/dashboard/requests', label: 'My Requests', icon: Package },
    { to: '/dashboard/find-travellers', label: 'Find Travellers', icon: Search },
    { to: '/dashboard/tracking', label: 'Delivery Tracking', icon: MapPin },
    { to: '/dashboard/notifications', label: 'Notifications', icon: Bell, badge: true },
    { to: '/dashboard/reviews', label: 'Ratings & Reviews', icon: Star },
    { to: '/dashboard/profile', label: 'Profile & Verification', icon: UserCheck },
  ],
  traveller: [
    { to: '/traveller/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/traveller/publish-journey', label: 'Publish Journey', icon: Compass },
    { to: '/traveller/available-requests', label: 'Available Requests', icon: Package },
    { to: '/traveller/matching-deliveries', label: 'Matching Deliveries', icon: Route },
    { to: '/traveller/active-deliveries', label: 'Active Deliveries', icon: Truck },
    { to: '/traveller/history', label: 'Delivery History', icon: History },
    { to: '/traveller/earnings', label: 'Earnings Summary', icon: Wallet },
    { to: '/traveller/notifications', label: 'Notifications', icon: Bell, badge: true },
    { to: '/traveller/reviews', label: 'Ratings & Reviews', icon: Star },
    { to: '/traveller/profile', label: 'Profile & Verification', icon: UserCheck },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/verifications', label: 'Traveller Verification', icon: ShieldCheck },
    { to: '/admin/deliveries', label: 'Delivery Management', icon: Truck },
    { to: '/admin/complaints', label: 'Complaint Management', icon: AlertTriangle },
    { to: '/admin/analytics', label: 'Reports & Analytics', icon: BarChart3 },
  ],
};

export function DashboardLayout() {
  const { user, logout, socket } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const navItems = NAV_BY_ROLE[user?.role] || NAV_BY_ROLE.user;

  useEffect(() => {
    let active = true;
    if (!user || user.role === 'admin') return undefined;

    api
      .get('/notifications')
      .then((res) => {
        if (active) {
          setUnreadCount(res.data?.data?.unreadCount || 0);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!socket) return undefined;
    const onNewNotification = () => {
      setUnreadCount((c) => c + 1);
    };
    const onCleared = (payload) => {
      if (typeof payload?.unreadCount === 'number') {
        setUnreadCount(payload.unreadCount);
      }
    };
    socket.on('notification:new', onNewNotification);
    socket.on('notification:unreadCount', onCleared);
    return () => {
      socket.off('notification:new', onNewNotification);
      socket.off('notification:unreadCount', onCleared);
    };
  }, [socket]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderLinks = (onSelect) =>
    navItems.map((item) => {
      const Icon = item.icon;
      return (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onSelect}
          className={({ isActive }) =>
            `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-brand-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`
          }
        >
          <span className="flex items-center gap-3">
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </span>
          {item.badge && unreadCount > 0 && (
            <span className="rounded-full bg-emeraldBrand-500 px-2 py-0.5 text-[11px] font-bold text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </NavLink>
      );
    });

  const notifPath =
    user?.role === 'traveller' ? '/traveller/notifications' : '/dashboard/notifications';

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-800 text-white">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-extrabold text-brand-900">
                Relay<span className="text-emeraldBrand-600">Drop</span>
              </span>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {user?.role} portal
              </p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">{renderLinks()}</nav>

        <div className="border-t border-slate-200 p-4">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="truncate text-sm font-bold text-slate-900">{user?.name}</p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
            <div className="mt-2 flex items-center gap-2">
              <StatusBadge status={user?.verificationStatus} />
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
              <span className="text-base font-extrabold text-brand-900">
                Relay<span className="text-emeraldBrand-600">Drop</span>
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {renderLinks(() => setSidebarOpen(false))}
            </nav>
            <div className="border-t border-slate-200 p-4">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-slate-500 capitalize">
              {user?.role === 'user' ? 'Sender / Receiver Workspace' : `${user?.role} Workspace`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {user?.role !== 'admin' && (
              <Link
                to={notifPath}
                className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                title="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emeraldBrand-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}
            <div className="hidden sm:flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-1.5">
              <span className="text-xs font-bold text-slate-800">{user?.name}</span>
              <span className="text-[11px] font-medium uppercase text-brand-700">{user?.role}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
