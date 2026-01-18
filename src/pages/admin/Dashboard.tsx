import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Users, CalendarDays, TrendingUp, Activity } from 'lucide-react';

interface Stats {
    totalMembers: number;
    activeMembers: number;
    totalClasses: number;
    todayReservations: number;
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<Stats>({
        totalMembers: 0,
        activeMembers: 0,
        totalClasses: 0,
        todayReservations: 0
    });
    const [recentReservations, setRecentReservations] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    async function fetchDashboardData() {
        try {
            // Get members count
            const { count: totalMembers } = await supabase
                .from('members')
                .select('*', { count: 'exact', head: true });

            const { count: activeMembers } = await supabase
                .from('members')
                .select('*', { count: 'exact', head: true })
                .eq('membership_status', 'active');

            // Get classes count
            const { count: totalClasses } = await supabase
                .from('classes')
                .select('*', { count: 'exact', head: true });

            // Get today's reservations
            const today = new Date().toISOString().split('T')[0];
            const { count: todayReservations } = await supabase
                .from('reservations')
                .select('*', { count: 'exact', head: true })
                .eq('reservation_date', today);

            setStats({
                totalMembers: totalMembers || 0,
                activeMembers: activeMembers || 0,
                totalClasses: totalClasses || 0,
                todayReservations: todayReservations || 0
            });

            // Get recent reservations
            const { data: reservations } = await supabase
                .from('reservations')
                .select(`
          id,
          reservation_date,
          created_at,
          classes (title),
          members (users (name))
        `)
                .order('created_at', { ascending: false })
                .limit(5);

            setRecentReservations(reservations || []);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setIsLoading(false);
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="spinner w-10 h-10"></div>
            </div>
        );
    }

    const statCards = [
        {
            label: 'Total Miembros',
            value: stats.totalMembers,
            icon: Users,
            color: 'bg-blue-500',
            bgColor: 'bg-blue-50'
        },
        {
            label: 'Miembros Activos',
            value: stats.activeMembers,
            icon: Activity,
            color: 'bg-green-500',
            bgColor: 'bg-green-50'
        },
        {
            label: 'Clases Programadas',
            value: stats.totalClasses,
            icon: CalendarDays,
            color: 'bg-purple-500',
            bgColor: 'bg-purple-50'
        },
        {
            label: 'Reservas Hoy',
            value: stats.todayReservations,
            icon: TrendingUp,
            color: 'bg-orange-500',
            bgColor: 'bg-orange-50'
        }
    ];

    return (
        <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, index) => (
                    <div
                        key={stat.label}
                        className="card card-hover p-6"
                        style={{ animationDelay: `${index * 100}ms` }}
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
                                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                            </div>
                            <div className={`${stat.bgColor} p-3 rounded-xl`}>
                                <stat.icon className={`w-6 h-6 ${stat.color.replace('bg-', 'text-')}`} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Reservations */}
                <div className="card">
                    <div className="p-6 border-b border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900">Reservas Recientes</h3>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {recentReservations.length === 0 ? (
                            <div className="p-6 text-center text-gray-500">
                                No hay reservas recientes
                            </div>
                        ) : (
                            recentReservations.map((res: any) => (
                                <div key={res.id} className="p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                                    <div className="avatar">
                                        {res.members?.users?.name?.charAt(0) || '?'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-gray-900 truncate">
                                            {res.members?.users?.name || 'Usuario'}
                                        </p>
                                        <p className="text-sm text-gray-500 truncate">
                                            {res.classes?.title} • {new Date(res.reservation_date).toLocaleDateString('es-MX')}
                                        </p>
                                    </div>
                                    <span className="badge badge-primary">Confirmada</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-6">Acciones Rápidas</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <a
                            href="/admin/members"
                            className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors text-center"
                        >
                            <Users className="w-8 h-8 mx-auto mb-2 text-primary-600" />
                            <p className="text-sm font-medium text-gray-900">Nuevo Miembro</p>
                        </a>
                        <a
                            href="/admin/classes"
                            className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors text-center"
                        >
                            <CalendarDays className="w-8 h-8 mx-auto mb-2 text-primary-600" />
                            <p className="text-sm font-medium text-gray-900">Nueva Clase</p>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
