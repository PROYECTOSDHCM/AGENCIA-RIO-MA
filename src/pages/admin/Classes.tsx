import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Loader2, Plus, Trash2, Clock, Users } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import clsx from 'clsx';

interface ClassItem {
    id: string;
    title: string;
    day_of_week: number;
    start_time: string;
    end_time: string;
    max_capacity: number;
}

const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const dayColors = [
    'bg-red-100 text-red-700',
    'bg-blue-100 text-blue-700',
    'bg-green-100 text-green-700',
    'bg-yellow-100 text-yellow-700',
    'bg-purple-100 text-purple-700',
    'bg-pink-100 text-pink-700',
    'bg-orange-100 text-orange-700'
];

export default function Services() {
    const [classes, setClasses] = useState<ClassItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [title, setTitle] = useState('');
    const [dayOfWeek, setDayOfWeek] = useState(1);
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('10:00');
    const [maxCapacity, setMaxCapacity] = useState(10);
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        fetchClasses();
    }, []);

    async function fetchClasses() {
        try {
            const { data, error } = await supabase
                .from('classes')
                .select('*')
                .order('day_of_week')
                .order('start_time');

            if (error) throw error;
            setClasses(data as ClassItem[]);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault();
        setIsCreating(true);
        try {
            const { error } = await supabase.from('classes').insert({
                title,
                day_of_week: dayOfWeek,
                start_time: startTime,
                end_time: endTime,
                max_capacity: maxCapacity
            });

            if (error) throw error;

            setIsModalOpen(false);
            setTitle('');
            setDayOfWeek(1);
            setStartTime('09:00');
            setEndTime('10:00');
            setMaxCapacity(10);
            fetchClasses();
        } catch (err: any) {
            alert('Error: ' + err.message);
        } finally {
            setIsCreating(false);
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('¿Eliminar este servicio? Se eliminarán también las reservaciones asociadas.')) return;
        try {
            await supabase.from('classes').delete().eq('id', id);
            fetchClasses();
        } catch (error) {
            console.error('Error:', error);
        }
    }

    // Group classes by day
    const classesByDay = classes.reduce((acc, cls) => {
        const day = cls.day_of_week;
        if (!acc[day]) acc[day] = [];
        acc[day].push(cls);
        return acc;
    }, {} as Record<number, ClassItem[]>);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Servicios</h1>
                    <p className="text-gray-500 mt-1">Administra la disponibilidad de servicios de limpieza</p>
                </div>
                <button onClick={() => setIsModalOpen(true)} className="btn-primary">
                    <Plus className="w-5 h-5 mr-2" />
                    Nuevo Servicio
                </button>
            </div>

            {isLoading ? (
                <div className="flex justify-center p-8">
                    <div className="spinner w-10 h-10"></div>
                </div>
            ) : (
                <div className="space-y-6">
                    {[1, 2, 3, 4, 5, 6, 0].map(day => {
                        const dayClasses = classesByDay[day] || [];
                        if (dayClasses.length === 0) return null;

                        return (
                            <div key={day} className="card overflow-hidden">
                                <div className={clsx('px-6 py-3 font-semibold', dayColors[day])}>
                                    {dayNames[day]}
                                </div>
                                <div className="divide-y divide-gray-100">
                                    {dayClasses.map(cls => (
                                        <div key={cls.id} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                            <div className="flex items-center gap-6">
                                                <div>
                                                    <h3 className="font-semibold text-gray-900 text-lg">{cls.title}</h3>
                                                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                                                        <span className="flex items-center gap-1">
                                                            <Clock className="w-4 h-4" />
                                                            {cls.start_time.slice(0, 5)} - {cls.end_time.slice(0, 5)}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Users className="w-4 h-4" />
                                                            {cls.max_capacity} lugares
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleDelete(cls.id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}

                    {classes.length === 0 && (
                        <div className="card p-8 text-center">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Clock className="w-8 h-8 text-gray-400" />
                            </div>
                            <p className="text-gray-500">No hay servicios programados</p>
                            <button onClick={() => setIsModalOpen(true)} className="btn-primary mt-4">
                                Crear primer servicio
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Create Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nuevo Servicio">
                <form onSubmit={handleCreate} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Servicio</label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="input-field"
                            placeholder="Aseo General 4 Horas"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Día de la Semana</label>
                        <select
                            value={dayOfWeek}
                            onChange={(e) => setDayOfWeek(Number(e.target.value))}
                            className="input-field"
                        >
                            {dayNames.map((name, idx) => (
                                <option key={idx} value={idx}>{name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Hora Inicio</label>
                            <input
                                type="time"
                                required
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                className="input-field"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Hora Fin</label>
                            <input
                                type="time"
                                required
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                className="input-field"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Capacidad Máxima (Cupos)</label>
                        <input
                            type="number"
                            required
                            min="1"
                            value={maxCapacity}
                            onChange={(e) => setMaxCapacity(Number(e.target.value))}
                            className="input-field"
                        />
                    </div>
                    <div className="pt-4">
                        <button type="submit" disabled={isCreating} className="btn-primary w-full">
                            {isCreating ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Crear Servicio'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
