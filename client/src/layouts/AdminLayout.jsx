import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  PlusSquare,
  Inbox,
  CheckCircle2,
  FolderTree,
  Users,
  BookOpen,
  Award,
  Newspaper,
  Megaphone,
  CalendarDays,
  MessageSquare,
  MailCheck,
  FileCode2,
  Globe,
  Image as ImageIcon,
  Settings,
  UserCog,
  LogOut,
  Bell,
  Menu,
  X,
  ExternalLink,
  Sparkles,
  MessagesSquare,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import SeoHead from '../components/seo/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const sidebarGroups = [
  {
    title: 'Overview',
    items: [{ to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'Editorial & Publications',
    items: [
      { to: '/admin/papers', label: 'Research Papers', icon: FileText },
      { to: '/admin/papers/new', label: 'Add New Research', icon: PlusSquare },
      { to: '/admin/submissions', label: 'Paper Submissions', icon: Inbox },
      { to: '/admin/published-papers', label: 'Published Papers', icon: CheckCircle2 },
      { to: '/admin/journals', label: 'Journals', icon: BookOpen },
      { to: '/admin/categories', label: 'Categories', icon: FolderTree },
    ],
  },
  {
    title: 'Community & Content',
    items: [
      { to: '/admin/authors', label: 'Authors', icon: Users },
      { to: '/admin/editorial-board', label: 'Editorial Board', icon: Award },
      { to: '/admin/blogs', label: 'Blogs', icon: Newspaper },
      { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
      { to: '/admin/events', label: 'Events', icon: CalendarDays },
      { to: '/admin/messages', label: 'Contact Messages', icon: MessageSquare },
      { to: '/admin/subscribers', label: 'Newsletter Subscribers', icon: MailCheck },
    ],
  },
  {
    title: 'Configuration',
    items: [
      { to: '/admin/pages', label: 'Website Pages', icon: FileCode2 },
      { to: '/admin/seo', label: 'SEO Settings', icon: Globe },
      { to: '/admin/media', label: 'Media Library', icon: ImageIcon },
      { to: '/admin/ai-settings', label: 'AI Assistant Settings', icon: Sparkles },
      { to: '/admin/live-chat', label: 'Live Chat (tawk.to)', icon: MessagesSquare },
      { to: '/admin/settings', label: 'Website Settings', icon: Settings },
      { to: '/admin/profile', label: 'Admin Profile', icon: UserCog },
    ],
  },
];

const AdminLayout = () => {
  const { admin, logout } = useAuth();
  const { settings } = useSite();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = async () => {
    try {
      const res = await api.get('/admin/notifications');
      setNotifications(res.data.data.items || []);
      setUnreadCount(res.data.data.unreadCount || 0);
    } catch {
      // silent
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    await api.put('/admin/notifications/all/read');
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    toast.success('All notifications marked as read.');
  };

  const handleLogout = async () => {
    await logout();
    toast.info('You have been signed out cleanly.', 'Signed Out');
    navigate('/admin/login');
  };

  return (
    <>
      <SeoHead title="Editorial Admin Console" noindex />
      {/* App-Shell Height Lock: Only main content area scrolls vertically; sidebar and header stay fixed */}
      <div className="h-screen w-full overflow-hidden bg-[#F7F6F3] flex p-0 lg:p-4 gap-4 text-[#17191D] relative">
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-[#17191D]/25 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Fixed / Independently Scrollable Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 lg:static lg:h-full z-50 w-64 bg-[#FFFFFF] lg:rounded-2xl flex flex-col shrink-0 shadow-editorial transition-transform duration-200 overflow-hidden ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="min-h-[76px] py-2.5 px-5 flex items-center justify-between shrink-0 border-b border-[#DCDDDF]/50">
            <Link to="/admin/dashboard" className="no-underline">
              <BrandLogo
                logoUrl={settings?.logoUrl}
                orgName="MPRI Console"
                subtitle="Editorial Admin"
                size="admin"
              />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-[#777777] hover:text-[#17191D]"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
            {sidebarGroups.map((group) => (
              <div key={group.title}>
                <div className="px-3 mb-1.5 text-[10px] font-medium uppercase tracking-widest text-[#777777]">
                  {group.title}
                </div>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to === '/admin/papers'}
                        onClick={() => setSidebarOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium rounded-xl transition-colors no-underline ${
                            isActive
                              ? 'bg-[#256FA3] text-[#FFFFFF] shadow-editorial-sm [&_svg]:text-[#FFFFFF]'
                              : 'text-[#777777] hover:bg-[#EEEDE9] hover:text-[#17191D] [&_svg]:text-[#256FA3]'
                          }`
                        }
                      >
                        <Icon className="w-4 h-4 shrink-0 transition-colors" />
                        <span className="truncate">{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="pt-2">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium rounded-xl text-rose-700 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </nav>
        </aside>

        {/* Right Workspace Column: Non-Scrolling Sticky Header + Independently Scrollable Main Canvas */}
        <div className="flex-1 flex flex-col min-w-0 w-full h-full overflow-hidden gap-2.5 sm:gap-4 p-2.5 sm:p-4 lg:p-0">
          <header className="min-h-[60px] sm:min-h-[68px] py-1.5 shrink-0 glass-nav rounded-2xl px-3 sm:px-6 flex items-center justify-between gap-2 z-30">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-full bg-[#EEEDE9] text-[#17191D] shrink-0"
                aria-label="Open sidebar"
              >
                <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <Link to="/admin/dashboard" className="lg:hidden no-underline min-w-0 flex items-center">
                <BrandLogo
                  logoUrl={settings?.logoUrl}
                  orgName="MPRI Console"
                  subtitle=""
                  size="admin"
                />
              </Link>
              <span className="text-sm font-semibold text-[#17191D] hidden lg:inline truncate">
                Editorial Management System
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <Link
                to="/"
                target="_blank"
                title="View Public Site"
                aria-label="View Public Site"
                className="btn-surface inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-2 sm:px-3.5 rounded-full no-underline shrink-0"
              >
                <span className="hidden sm:inline">View Public Site</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative p-2 rounded-full bg-[#EEEDE9] text-[#17191D] hover:bg-[#17191D] hover:text-[#FFFFFF] transition-colors shadow-editorial-sm"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#256FA3] text-[#FFFFFF] text-[10px] font-semibold rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="fixed sm:absolute right-3 sm:right-0 top-[76px] sm:top-auto sm:mt-2 w-[calc(100vw-1.5rem)] sm:w-80 bg-[#FFFFFF] border border-[#DCDDDF] rounded-2xl shadow-editorial-hover z-50 overflow-hidden">
                    <div className="px-4 py-3 bg-[#EEEDE9] flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#17191D] uppercase tracking-wider">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="text-xs font-medium text-[#256FA3] hover:text-[#17191D]"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto p-2 space-y-1.5">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-[#777777] text-center">No notifications yet.</p>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n._id}
                            to={n.link || '/admin/dashboard'}
                            onClick={() => setNotifOpen(false)}
                            className={`block px-3.5 py-2.5 rounded-xl transition-colors no-underline ${
                              !n.isRead ? 'bg-[#256FA3]/10' : 'hover:bg-[#F7F6F3]'
                            }`}
                          >
                            <p className="text-xs font-semibold text-[#17191D]">{n.title}</p>
                            <p className="text-xs text-[#777777] line-clamp-2 mt-0.5">{n.message}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="hidden sm:flex items-center gap-2.5 pl-2">
                <div className="w-9 h-9 rounded-full bg-[#256FA3] text-[#FFFFFF] flex items-center justify-center text-xs font-semibold shadow-editorial-sm">
                  {(admin?.name || 'A').charAt(0).toUpperCase()}
                </div>
                <div className="leading-tight">
                  <div className="text-xs font-semibold text-[#17191D]">{admin?.name}</div>
                  <div className="text-[11px] text-[#777777]">{admin?.title || 'Editor'}</div>
                </div>
              </div>
            </div>
          </header>

          {/* Independently Scrollable Admin Workspace */}
          <main className="flex-1 overflow-y-auto overflow-x-hidden min-w-0 w-full pb-8">
            <div className="max-w-7xl mx-auto w-full min-w-0">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </>
  );
};

export default AdminLayout;
