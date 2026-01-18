import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { Calendar, Clock, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface Reservation {
    id: string;
    reservation_date: string;
    classes: {
        title: string;
        start_time: string;
        end_time: string;
    };
}

export default function MemberReservations() {
    const { user } = useAuth();
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (user) fetchReservations();
    }, [user]);

    async function fetchReservations() {
        try {
            const { data: memberData } = await supabase
                .from('members')
                .select('id')
                .eq('user_id', user!.id)
                .single();

            if (!memberData) return;

            const { data } = await supabase
                .from('reservations')
                .select(`
          id,
          reservation_date,
          classes (title, start_time, end_time)
        `)
                .eq('member_id', memberData.id)
                .order('reservation_date', { ascending: true });

            setReservations(data as any || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleCancel(id: string) {
        if (!confirm('¿Cancelar esta reservación?')) return;
        try {
            await supabase.from('reservations').delete().eq('id', id);
            fetchReservations();
        } catch (error) {
            console.error('Error:', error);
        }
    }

    const today = new Date().toISOString().split('T')[0];
    const upcoming = reservations.filter(r => r.reservation_date >= today);
    const past = reservations.filter(r => r.reservation_date < today);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="spinner w-10 h-10"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Mis Servicios Agendados</h1>
                <p className="text-gray-500 mt-1">Gestiona tus servicios de limpieza programados</p>
            </div>

            {/* Upcoming */}
            <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Próximos Servicios</h2>
                {upcoming.length === 0 ? (
                    <div className="card p-8 text-center">
                        <Calendar className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500">No tienes servicios programados</p>
                        <a href="/member" className="btn-primary mt-4 inline-flex">
                            Reservar un nuevo servicio
                        </a>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {upcoming.map(res => (
                            <div key={res.id} className="card card-hover p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="badge badge-primary">Confirmada</div>
                                    <button
                                        onClick={() => handleCancel(res.id)}
                                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                                    {res.classes?.title}
                                </h3>
                                <div className="space-y-2 text-sm text-gray-500">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4" />
                                        <span className="capitalize">
                                            {format(parseISO(res.reservation_date), "EEEE d 'de' MMMM", { locale: es })}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4" />
                                        <span>
                                            {res.classes?.start_time?.slice(0, 5)} - {res.classes?.end_time?.slice(0, 5)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Past */}
            {past.length > 0 && (
                <div>
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Historial</h2>
                    <div className="card divide-y divide-gray-100">
                        {past.map(res => (
                            <div key={res.id} className="p-4 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                        <Calendar className="w-5 h-5 text-gray-400" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900">{res.classes?.title}</p>
                                        <p className="text-sm text-gray-500">
                                            {format(parseISO(res.reservation_date), "d 'de' MMMM, yyyy", { locale: es })}
                                        </p>
                                    </div>
                                </div>
                                <span className="badge bg-gray-100 text-gray-500">Completada</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
