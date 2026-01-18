import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

export default function AuthLayout() {
    const { session, isLoading, isAdmin } = useAuth();

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50">
                <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
            </div>
        );
    }

    if (session) {
        // Redirect logic: if already logged in, go to correct dashboard
        if (isAdmin) {
            return <Navigate to="/admin" replace />;
        } else {
            return <Navigate to="/member" replace />;
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-50 to-white px-4 py-12 sm:px-6 lg:px-8">
            <div className="w-full max-w-md space-y-8">
                <Outlet />
            </div>
        </div>
    );
}
