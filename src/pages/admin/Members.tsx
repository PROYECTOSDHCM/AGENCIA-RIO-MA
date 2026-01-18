import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Loader2, Plus, Search, UserCheck, UserX } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import { format } from 'date-fns';
import clsx from 'clsx';

interface Member {
    id: string;
    user_id: string;
    membership_status: 'active' | 'expired' | 'suspended';
    membership_start: string;
    membership_end: string | null;
    users: {
        name: string;
        email: string;
    };
}

export default function Members() {
    const [members, setMembers] = useState<Member[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const [newName, setNewName] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newStart, setNewStart] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        fetchMembers();
    }, []);

    async function fetchMembers() {
        try {
            const { data, error } = await supabase
                .from('members')
                .select(`*, users:user_id (name, email)`)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setMembers(data as any);
        } catch (error) {
            console.error('Error fetching members:', error);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleCreateMember(e: React.FormEvent) {
        e.preventDefault();
        setIsCreating(true);
        try {
            const { data, error } = await supabase.functions.invoke('create-user', {
                body: {
                    email: newEmail,
                    password: newPassword,
                    name: newName,
                    membership_start: newStart,
                },
            });

            if (error) throw error;
            if (data && data.error) throw new Error(data.error);

            setIsModalOpen(false);
            setNewName('');
            setNewEmail('');
            setNewPassword('');
            setNewStart('');
            fetchMembers();
        } catch (err: any) {
            alert('Error: ' + err.message);
        } finally {
            setIsCreating(false);
        }
    }

    async function toggleMemberStatus(member: Member) {
        const newStatus = member.membership_status === 'active' ? 'suspended' : 'active';
        try {
            await supabase
                .from('members')
                .update({ membership_status: newStatus })
                .eq('id', member.id);
            fetchMembers();
        } catch (error) {
            console.error('Error:', error);
        }
    }

    const filteredMembers = members.filter(m =>
        m.users?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.users?.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const statusConfig = {
        active: { label: 'Activo', class: 'badge-success' },
        expired: { label: 'Vencida', class: 'badge-danger' },
        suspended: { label: 'Suspendida', class: 'badge-warning' }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Miembros</h1>
                    <p className="text-gray-500 mt-1">Gestiona los miembros del estudio</p>
                </div>
                <button onClick={() => setIsModalOpen(true)} className="btn-primary">
                    <Plus className="w-5 h-5 mr-2" />
                    Nuevo Miembro
                </button>
            </div>

            {/* Search */}
            <div className="card p-4">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar por nombre o email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input-field pl-12"
                    />
                </div>
            </div>

            {/* Members Grid */}
            {isLoading ? (
                <div className="flex justify-center p-8">
                    <div className="spinner w-10 h-10"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredMembers.map((member) => (
                        <div key={member.id} className="card card-hover p-6">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="avatar">
                                        {member.users?.name?.charAt(0) || '?'}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900">{member.users?.name}</p>
                                        <p className="text-sm text-gray-500">{member.users?.email}</p>
                                    </div>
                                </div>
                                <span className={clsx('badge', statusConfig[member.membership_status]?.class)}>
                                    {statusConfig[member.membership_status]?.label}
                                </span>
                            </div>

                            <div className="space-y-2 text-sm text-gray-500 mb-4">
                                <div className="flex justify-between">
                                    <span>Inicio:</span>
                                    <span className="font-medium text-gray-700">
                                        {format(new Date(member.membership_start), 'dd/MM/yyyy')}
                                    </span>
                                </div>
                                {member.membership_end && (
                                    <div className="flex justify-between">
                                        <span>Fin:</span>
                                        <span className="font-medium text-gray-700">
                                            {format(new Date(member.membership_end), 'dd/MM/yyyy')}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => toggleMemberStatus(member)}
                                    className={clsx(
                                        'flex-1 btn-secondary text-sm',
                                        member.membership_status === 'active'
                                            ? 'text-red-600 border-red-200 hover:bg-red-50'
                                            : 'text-green-600 border-green-200 hover:bg-green-50'
                                    )}
                                >
                                    {member.membership_status === 'active' ? (
                                        <>
                                            <UserX className="w-4 h-4 mr-1" />
                                            Suspender
                                        </>
                                    ) : (
                                        <>
                                            <UserCheck className="w-4 h-4 mr-1" />
                                            Activar
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nuevo Miembro">
                <form onSubmit={handleCreateMember} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Completo</label>
                        <input
                            type="text"
                            required
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            className="input-field"
                            placeholder="Juan Pérez"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input
                            type="email"
                            required
                            value={newEmail}
                            onChange={(e) => setNewEmail(e.target.value)}
                            className="input-field"
                            placeholder="juan@email.com"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                        <input
                            type="password"
                            required
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="input-field"
                            placeholder="••••••••"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Inicio Membresía</label>
                        <input
                            type="date"
                            required
                            value={newStart}
                            onChange={(e) => setNewStart(e.target.value)}
                            className="input-field"
                        />
                    </div>
                    <div className="pt-4">
                        <button type="submit" disabled={isCreating} className="btn-primary w-full">
                            {isCreating ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Crear Miembro'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
