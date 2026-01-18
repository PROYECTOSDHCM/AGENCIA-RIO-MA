import { useState, useEffect } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    Users,
    CalendarDays,
    ClipboardList,
    LogOut,
    Menu,
    X,
    Bell,
    Search,
    ChevronDown,
    User
} from 'lucide-react';
import clsx from 'clsx';

const adminNavigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Miembros', href: '/admin/members', icon: Users },
    { name: 'Servicios', href: '/admin/classes', icon: CalendarDays },
    { name: 'Agenda', href: '/admin/reservations', icon: ClipboardList },
];

const memberNavigation = [
    { name: 'Inicio', href: '/member', icon: LayoutDashboard },
    { name: 'Mis Servicios', href: '/member/reservations', icon: ClipboardList },
    { name: 'Mi Perfil', href: '/member/profile', icon: User },
];

export default function DashboardLayout() {
    const { user, profile, isLoading, isAdmin, signOut } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (!isLoading && !user) {
            navigate('/login');
        }
    }, [isLoading, user, navigate]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="spinner w-12 h-12"></div>
            </div>
        );
    }

    if (!user) return null;

    const navigation = isAdmin ? adminNavigation : memberNavigation;

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('es-MX', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={clsx(
                    'fixed inset-y-0 left-0 z-50 w-72 sidebar-gradient transform transition-transform duration-300 ease-out lg:translate-x-0 lg:static lg:inset-0',
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                )}
            >
                <div className="flex flex-col h-full p-6">
                    {/* Logo Text - Clean & Professional */}
                    <div className="flex flex-col items-center justify-center mb-10 text-center relative">
                        <h1 className="text-4xl font-black text-white tracking-widest leading-none">RIO MA</h1>
                        <span className="text-blue-200 text-[10px] sm:text-xs tracking-[0.2em] font-medium uppercase mt-1">
                            Agencia de Limpieza
                        </span>

                        <button
                            className="lg:hidden absolute top-0 right-0 text-white/70 hover:text-white"
                            onClick={() => setSidebarOpen(false)}
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 space-y-2">
                        {navigation.map((item) => {
                            const isActive = location.pathname === item.href;
                            return (
                                <Link
                                    key={item.name}
                                    to={item.href}
                                    className={clsx('nav-item', isActive && 'nav-item-active')}
                                    onClick={() => setSidebarOpen(false)}
                                >
                                    <item.icon className="w-5 h-5" />
                                    <span>{item.name}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* User Profile Card */}
                    <div className="mt-auto">
                        <div className="bg-white/10 rounded-2xl p-4 mb-4">
                            <div className="flex items-center gap-3">
                                <div className="avatar">
                                    {profile?.name?.charAt(0).toUpperCase() || 'U'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-white font-medium truncate">{profile?.name}</p>
                                    <p className="text-white/60 text-sm truncate">
                                        {isAdmin ? 'Administrador' : 'Miembro'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={signOut}
                            className="nav-item w-full text-white/70 hover:text-white hover:bg-white/10"
                        >
                            <LogOut className="w-5 h-5" />
                            <span>Cerrar Sesión</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-h-screen">
                {/* Top Header */}
                <header className="bg-white border-b border-gray-100 px-6 py-4 sticky top-0 z-30">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                className="lg:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors"
                                onClick={() => setSidebarOpen(true)}
                            >
                                <Menu className="w-6 h-6 text-gray-600" />
                            </button>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">
                                    ¡Hola, {profile?.name?.split(' ')[0]}! 👋
                                </h1>
                                <p className="text-sm text-gray-500 capitalize">{formatDate(currentTime)}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            {/* Search (hidden on mobile) */}
                            <div className="hidden md:flex items-center bg-gray-50 rounded-xl px-4 py-2 gap-2">
                                <Search className="w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Buscar..."
                                    className="bg-transparent border-none outline-none text-sm w-48 placeholder:text-gray-400"
                                />
                            </div>

                            {/* Notifications */}
                            <button className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors">
                                <Bell className="w-6 h-6 text-gray-600" />
                                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                            </button>

                            {/* Profile Dropdown */}
                            <button className="flex items-center gap-2 p-2 rounded-xl hover:bg-gray-100 transition-colors">
                                <div className="avatar w-8 h-8 text-sm">
                                    {profile?.name?.charAt(0).toUpperCase() || 'U'}
                                </div>
                                <ChevronDown className="w-4 h-4 text-gray-400 hidden sm:block" />
                            </button>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-6 overflow-auto">
                    <div className="max-w-7xl mx-auto animate-fade-in">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
