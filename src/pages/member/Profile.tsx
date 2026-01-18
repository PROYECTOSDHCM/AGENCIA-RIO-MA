import { useAuth } from '../../context/AuthContext';
import { User, Mail, Calendar, Shield } from 'lucide-react';
import { format } from 'date-fns';

export default function Profile() {
    const { profile, user } = useAuth();

    if (!profile || !user) {
        return <div>Cargando perfil...</div>;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Mi Perfil</h1>

            <div className="card max-w-2xl bg-white shadow rounded-xl overflow-hidden">
                <div className="bg-primary-50 p-8 text-center border-b border-gray-100">
                    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm text-primary-600 text-3xl font-bold">
                        {profile.name?.charAt(0) || user.email?.charAt(0)}
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">{profile.name}</h2>
                    <p className="text-gray-500">{user.email}</p>
                    <div className="mt-4 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-700">
                        <Shield className="w-4 h-4 mr-2" />
                        {profile.role === 'admin' ? 'Administrador' : 'Miembro'}
                    </div>
                </div>

                <div className="p-6 space-y-6">
                    <div>
                        <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">
                            Detalles de la Cuenta
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                <User className="w-5 h-5 text-gray-400 mr-3" />
                                <div>
                                    <p className="text-sm text-gray-500">Nombre Completo</p>
                                    <p className="font-medium text-gray-900">{profile.name}</p>
                                </div>
                            </div>
                            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                <Mail className="w-5 h-5 text-gray-400 mr-3" />
                                <div>
                                    <p className="text-sm text-gray-500">Correo Electrónico</p>
                                    <p className="font-medium text-gray-900">{user.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                <Calendar className="w-5 h-5 text-gray-400 mr-3" />
                                <div>
                                    <p className="text-sm text-gray-500">Miembro Desde</p>
                                    <p className="font-medium text-gray-900">
                                        {user.created_at ? format(new Date(user.created_at), 'dd/MM/yyyy') : '-'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
