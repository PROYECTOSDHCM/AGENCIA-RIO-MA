import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Loader2, CalendarDays, Users, ChevronDown, X } from 'lucide-react';
import { format, parseISO, addDays, startOfToday } from 'date-fns';
import { es } from 'date-fns/locale';
import clsx from 'clsx';

interface ClassItem {
    id: string;
    title: string;
    day_of_week: number;
    start_time: string;
    end_time: string;
    max_capacity: number;
}

interface Reservation {
    id: string;
    reservation_date: string;
    class_id: string;
    member: {
        id: string;
        user: {
            name: string;
            email: string;
        };
    };
}

export default function AdminReservations() {
    const [classes, setClasses] = useState<ClassItem[]>([]);
    const [selectedClass, setSelectedClass] = useState<ClassItem | null>(null);
    const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingReservations, setIsLoadingReservations] = useState(false);

    useEffect(() => {
        fetchClasses();
    }, []);

    useEffect(() => {
        if (selectedClass && selectedDate) {
            fetchReservationsForClass();
        }
    }, [selectedClass, selectedDate]);

    async function fetchClasses() {
        try {
            const { data } = await supabase.from('classes').select('*').order('title');
            setClasses(data as ClassItem[] || []);
            if (data && data.length > 0) {
                setSelectedClass(data[0] as ClassItem);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setIsLoading(false);
        }
    }

    async function fetchReservationsForClass() {
        if (!selectedClass) return;

        setIsLoadingReservations(true);
        try {
            const { data, error } = await supabase
                .from('reservations')
                .select(`
          id,
          reservation_date,
          class_id,
          member:member_id (
            id,
            user:user_id (name, email)
          )
        `)
                .eq('class_id', selectedClass.id)
                .eq('reservation_date', selectedDate);

            if (error) throw error;

            // Transform data
            const transformed = (data || []).map((r: any) => ({
                id: r.id,
                reservation_date: r.reservation_date,
                class_id: r.class_id,
                member: {
                    id: r.member?.id,
                    user: r.member?.user || { name: 'N/A', email: 'N/A' }
                }
            }));

            setReservations(transformed);
        } catch (error) {
            console.error('Error fetching reservations:', error);
        } finally {
            setIsLoadingReservations(false);
        }
    }

    async function handleCancelReservation(id: string) {
        if (!confirm('¿Cancelar esta reservación?')) return;
        try {
            await supabase.from('reservations').delete().eq('id', id);
            fetchReservationsForClass();
        } catch (error) {
            console.error('Error:', error);
        }
    }

    // Generate next 14 days for quick date selection
    const quickDates = Array.from({ length: 14 }).map((_, i) => addDays(startOfToday(), i));

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="spinner w-10 h-10"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Reservaciones por Clase</h1>
                <p className="text-gray-500 mt-1">Visualiza quién está registrado en cada clase</p>
            </div>

            {/* Filters */}
            <div className="card p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Class Selector */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Seleccionar Clase
                        </label>
                        <div className="relative">
                            <select
                                value={selectedClass?.id || ''}
                                onChange={(e) => {
                                    const cls = classes.find(c => c.id === e.target.value);
                                    setSelectedClass(cls || null);
                                }}
                                className="input-field pr-10 appearance-none cursor-pointer"
                            >
                                {classes.map(cls => (
                                    <option key={cls.id} value={cls.id}>
                                        {cls.title} ({cls.start_time.slice(0, 5)} - {cls.end_time.slice(0, 5)})
                                    </option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        </div>
                    </div>

                    {/* Date Selector */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Fecha
                        </label>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="input-field"
                        />
                    </div>
                </div>

                {/* Quick Date Buttons */}
                <div className="mt-4">
                    <p className="text-sm text-gray-500 mb-2">Fechas rápidas:</p>
                    <div className="flex gap-2 overflow-x-auto pb-2">
                        {quickDates.slice(0, 7).map(date => {
                            const dateStr = format(date, 'yyyy-MM-dd');
                            const isSelected = dateStr === selectedDate;
                            return (
                                <button
                                    key={dateStr}
                                    onClick={() => setSelectedDate(dateStr)}
                                    className={clsx(
                                        'flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all',
                                        isSelected
                                            ? 'bg-primary-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    )}
                                >
                                    <span className="block text-xs opacity-70">
                                        {format(date, 'EEE', { locale: es })}
                                    </span>
                                    <span>{format(date, 'd')}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Results */}
            <div className="card">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                            {selectedClass?.title || 'Selecciona una clase'}
                        </h3>
                        <p className="text-sm text-gray-500">
                            {format(parseISO(selectedDate), "EEEE d 'de' MMMM, yyyy", { locale: es })}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-gray-400" />
                        <span className="text-lg font-semibold text-gray-900">
                            {reservations.length} / {selectedClass?.max_capacity || 0}
                        </span>
                    </div>
                </div>

                {isLoadingReservations ? (
                    <div className="p-8 flex justify-center">
                        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
                    </div>
                ) : reservations.length === 0 ? (
                    <div className="p-8 text-center">
                        <CalendarDays className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500">No hay reservaciones para esta clase en esta fecha</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="table-modern">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Miembro</th>
                                    <th>Email</th>
                                    <th className="text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reservations.map((res, index) => (
                                    <tr key={res.id}>
                                        <td className="font-medium text-gray-500">{index + 1}</td>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="avatar">
                                                    {res.member.user.name?.charAt(0) || '?'}
                                                </div>
                                                <span className="font-medium">{res.member.user.name}</span>
                                            </div>
                                        </td>
                                        <td className="text-gray-500">{res.member.user.email}</td>
                                        <td className="text-right">
                                            <button
                                                onClick={() => handleCancelReservation(res.id)}
                                                className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <X className="w-4 h-4" />
                                                Cancelar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
