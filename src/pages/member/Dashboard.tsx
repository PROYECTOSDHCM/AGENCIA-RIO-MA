import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import {
    ChevronLeft,
    ChevronRight,
    Clock,
    Users as UsersIcon,
    Check,
    X,
    Loader2
} from 'lucide-react';
import {
    format,
    startOfMonth,
    endOfMonth,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    addMonths,
    subMonths,
    getDay,
    startOfWeek,
    endOfWeek
} from 'date-fns';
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
    class_id: string;
    reservation_date: string;
}

interface MemberData {
    id: string;
    membership_status: string;
}

export default function MemberDashboard() {
    const { user, profile } = useAuth();
    const [classes, setClasses] = useState<ClassItem[]>([]);
    const [myReservations, setMyReservations] = useState<Reservation[]>([]);
    const [availability, setAvailability] = useState<Record<string, number>>({});
    const [memberData, setMemberData] = useState<MemberData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [processingId, setProcessingId] = useState<string | null>(null);

    // Calendar state
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    const today = new Date();

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user, currentMonth]);

    async function fetchData() {
        try {
            if (!user) return;

            const monthStart = startOfMonth(currentMonth);
            const monthEnd = endOfMonth(currentMonth);
            const startStr = format(monthStart, 'yyyy-MM-dd');
            const endStr = format(monthEnd, 'yyyy-MM-dd');

            // Get Classes
            const { data: classesData } = await supabase.from('classes').select('*');
            setClasses(classesData as ClassItem[] || []);

            // Get Member Data
            const { data: member } = await supabase
                .from('members')
                .select('id, membership_status')
                .eq('user_id', user.id)
                .single();
            setMemberData(member as MemberData | null);

            // Get My Reservations
            const { data: myRes } = await supabase
                .from('reservations')
                .select('*')
                .gte('reservation_date', startStr)
                .lte('reservation_date', endStr);
            setMyReservations((myRes as Reservation[]) || []);

            // Get Availability Counts
            const { data: counts } = await supabase.rpc('get_weekly_availability', {
                start_date: startStr,
                end_date: endStr
            });

            const availMap: Record<string, number> = {};
            (counts as any)?.forEach((row: any) => {
                const key = `${row.class_id}-${row.reservation_date}`;
                availMap[key] = row.reserved_count;
            });
            setAvailability(availMap);

        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleBook(classId: string, date: Date) {
        if (!user || !memberData) {
            alert('Error: No se encontró tu perfil de miembro.');
            return;
        }

        if (memberData.membership_status !== 'active') {
            alert('Tu membresía no está activa.');
            return;
        }

        const dateStr = format(date, 'yyyy-MM-dd');
        setProcessingId(`${classId}-${dateStr}`);

        try {
            const { error } = await supabase.from('reservations').insert({
                class_id: classId,
                member_id: memberData.id,
                reservation_date: dateStr
            });

            if (error) throw error;
            fetchData();
        } catch (err: any) {
            alert('No se pudo reservar: ' + (err.message || 'Error desconocido'));
        } finally {
            setProcessingId(null);
        }
    }

    async function handleCancel(reservationId: string) {
        if (!confirm('¿Cancelar esta reserva?')) return;
        try {
            const { error } = await supabase.from('reservations').delete().eq('id', reservationId);
            if (error) throw error;
            fetchData();
        } catch (err: any) {
            alert('Error al cancelar: ' + err.message);
        }
    }

    // Calendar helpers
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
    const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

    // Get classes for selected date
    const selectedDayOfWeek = getDay(selectedDate);
    const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
    const classesForSelectedDate = classes
        .filter(c => c.day_of_week === selectedDayOfWeek)
        .sort((a, b) => a.start_time.localeCompare(b.start_time));

    // Check if a date has classes
    const dateHasClasses = (date: Date) => {
        const dow = getDay(date);
        return classes.some(c => c.day_of_week === dow);
    };

    // Check if user has reservation on date
    const hasReservationOnDate = (date: Date) => {
        const dateStr = format(date, 'yyyy-MM-dd');
        return myReservations.some(r => r.reservation_date === dateStr);
    };

    const isActive = memberData?.membership_status === 'active';

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="spinner w-10 h-10"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Welcome Card */}
            <div className="card p-6 bg-gradient-to-r from-primary-600 to-primary-800 text-white">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold mb-2">¡Bienvenido, {profile?.name?.split(' ')[0]}!</h1>
                        <p className="text-white/80">
                            {isActive
                                ? 'Tu membresía está activa. ¡Reserva tus servicios de limpieza!'
                                : 'Tu membresía no está activa. Contacta con la administración.'}
                        </p>
                    </div>
                    <span className={clsx(
                        'px-4 py-2 rounded-full text-sm font-medium',
                        isActive ? 'bg-white/20 text-white' : 'bg-red-500 text-white'
                    )}>
                        {isActive ? '✓ Membresía Activa' : '✗ Inactiva'}
                    </span>
                </div>
            </div>

            {/* Service Info Block */}
            <div className="card p-6 border-l-4 border-l-accent-orange">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Descripción del Servicio de Aseo General</h3>
                <p className="text-gray-600 mb-4">
                    Si quieres tener tu hogar impecable, pero por algún motivo no te puedes encargar de esa labor ¡este es el servicio perfecto para ti! Nuestros especialistas dejarán tus espacios limpios y organizados.
                </p>

                <div className="grid md:grid-cols-2 gap-6 text-sm">
                    <div>
                        <h4 className="font-semibold text-primary-700 mb-2">Tipos de Servicio:</h4>
                        <ul className="list-disc pl-5 space-y-1 text-gray-600">
                            <li><strong>4 horas:</strong> Hogares hasta 60m2.</li>
                            <li><strong>6 horas:</strong> Hogares hasta 90m2.</li>
                            <li><strong>8 horas:</strong> Hogares hasta 130m2.</li>
                        </ul>

                        <h4 className="font-semibold text-primary-700 mt-4 mb-2">Incluye:</h4>
                        <ul className="list-disc pl-5 space-y-1 text-gray-600">
                            <li>Limpieza y aseo general de baños y cocina (lavado de loza, superficies).</li>
                            <li>Aseo general de habitaciones y áreas comunes (barrer, trapear, polvo visible).</li>
                            <li>Limpieza de superficies y muebles de fácil alcance.</li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold text-red-600 mb-2">No Incluye:</h4>
                        <ul className="list-disc pl-5 space-y-1 text-gray-500">
                            <li>Limpieza profunda de electrodomésticos, paredes, techos.</li>
                            <li>Trabajos en alturas o levantamiento de objetos &gt; 25kg.</li>
                            <li>Productos de aseo (deben ser suministrados por el cliente).</li>
                            <li>Cuidado de personas o cocina.</li>
                        </ul>
                        <p className="mt-2 text-xs text-gray-400 italic">
                            * Indique objetos de valor. Garantía cubierta por cada especialista.
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Calendar */}
                <div className="lg:col-span-1 card p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-gray-900 capitalize">
                            {format(currentMonth, 'MMMM yyyy', { locale: es })}
                        </h2>
                        <div className="flex gap-1">
                            <button
                                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <ChevronLeft className="w-5 h-5 text-gray-600" />
                            </button>
                            <button
                                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <ChevronRight className="w-5 h-5 text-gray-600" />
                            </button>
                        </div>
                    </div>

                    {/* Calendar Grid */}
                    <div className="grid grid-cols-7 gap-1 mb-4">
                        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
                            <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                                {day}
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {calendarDays.map((day, idx) => {
                            const isCurrentMonth = isSameMonth(day, currentMonth);
                            const isToday = isSameDay(day, today);
                            const isSelected = isSameDay(day, selectedDate);
                            const hasClasses = dateHasClasses(day);
                            const hasReservation = hasReservationOnDate(day);
                            const isPast = day < today && !isToday;

                            return (
                                <button
                                    key={idx}
                                    onClick={() => !isPast && setSelectedDate(day)}
                                    disabled={isPast || !isCurrentMonth}
                                    className={clsx(
                                        'calendar-day relative',
                                        !isCurrentMonth && 'text-gray-300',
                                        isPast && isCurrentMonth && 'text-gray-400 cursor-not-allowed',
                                        isToday && !isSelected && 'calendar-day-today',
                                        isSelected && 'calendar-day-selected',
                                        hasClasses && isCurrentMonth && !isSelected && 'calendar-day-has-class',
                                        hasReservation && !isSelected && 'bg-primary-100 text-primary-700'
                                    )}
                                >
                                    {format(day, 'd')}
                                </button>
                            );
                        })}
                    </div>

                    {/* Legend */}
                    <div className="mt-6 pt-4 border-t border-gray-100 space-y-2">
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span className="w-3 h-3 rounded-full bg-primary-500"></span>
                            <span>Día con servicios</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span className="w-3 h-3 rounded-full bg-primary-100 border border-primary-300"></span>
                            <span>Servicio agendado</span>
                        </div>
                    </div>
                </div>

                {/* Classes for Selected Date */}
                <div className="lg:col-span-2 card">
                    <div className="p-6 border-b border-gray-100">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Servicios disponibles para {format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}
                        </h2>
                    </div>

                    {classesForSelectedDate.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            <CalendarIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                            <p>No hay servicios programados para este día</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {classesForSelectedDate.map(cls => {
                                const count = availability[`${cls.id}-${selectedDateStr}`] || 0;
                                const spotsLeft = cls.max_capacity - count;
                                const isFull = spotsLeft <= 0;
                                const myRes = myReservations.find(
                                    r => r.class_id === cls.id && r.reservation_date === selectedDateStr
                                );
                                const isReserved = !!myRes;
                                const isProcessing = processingId === `${cls.id}-${selectedDateStr}`;
                                const isPastDate = selectedDate < today;

                                return (
                                    <div key={cls.id} className="p-6 hover:bg-gray-50 transition-colors">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <h3 className="text-lg font-semibold text-gray-900">{cls.title}</h3>
                                                <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="w-4 h-4" />
                                                        {cls.start_time.slice(0, 5)} - {cls.end_time.slice(0, 5)}
                                                    </span>
                                                    <span className={clsx(
                                                        'flex items-center gap-1 font-medium',
                                                        isFull ? 'text-red-600' : 'text-green-600'
                                                    )}>
                                                        <UsersIcon className="w-4 h-4" />
                                                        {isFull ? 'Completo' : `${spotsLeft} lugares`}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="ml-4">
                                                {isPastDate ? (
                                                    <span className="badge badge-warning">Pasado</span>
                                                ) : isReserved ? (
                                                    <button
                                                        onClick={() => handleCancel(myRes!.id)}
                                                        disabled={isProcessing}
                                                        className="btn-secondary text-red-600 border-red-200 hover:bg-red-50"
                                                    >
                                                        {isProcessing ? (
                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                        ) : (
                                                            <>
                                                                <X className="w-4 h-4 mr-1" />
                                                                Cancelar
                                                            </>
                                                        )}
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleBook(cls.id, selectedDate)}
                                                        disabled={isFull || isProcessing || !isActive}
                                                        className={clsx(
                                                            'btn-primary',
                                                            (isFull || !isActive) && 'opacity-50 cursor-not-allowed'
                                                        )}
                                                    >
                                                        {isProcessing ? (
                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                        ) : isFull ? (
                                                            'Sin Cupo'
                                                        ) : (
                                                            <>
                                                                <Check className="w-4 h-4 mr-1" />
                                                                Reservar
                                                            </>
                                                        )}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function CalendarIcon(props: any) {
    return (
        <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
        </svg>
    );
}
