import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { LoaderCircle, Sprout } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

function ProtectedRoute({ children, allowedRoles }) {
    const { user, loading, token } = useContext(AuthContext);

    if (loading) {
        return (
            <div role="status" aria-live="polite" aria-busy="true" className="flex min-h-screen flex-col items-center justify-center bg-[#f7f7f3] px-5 text-[#20251f]">
                <Sprout aria-hidden="true" size={24} strokeWidth={1.8} className="mb-5 text-[#356b3e]" />
                <LoaderCircle aria-hidden="true" size={22} strokeWidth={1.8} className="animate-spin text-[#356b3e]" />
                <p className="mt-4 text-sm font-medium text-[#687166]">Opening your workspace…</p>
            </div>
        );
    }

    // Fallback to localStorage after page refresh
    const activeToken = token || localStorage.getItem('token');

    // Not logged in
    if (!user && !activeToken) {
        return <Navigate to="/login" replace />;
    }

    // Role-based access control
    if (allowedRoles && user && !allowedRoles.includes(user.role)) {

        switch (user.role) {
            case 'admin':
                return <Navigate to="/admin/dashboard" replace />;

            case 'farmer':
                return <Navigate to="/farmer/dashboard" replace />;

            default:
                return <Navigate to="/customer/marketplace" replace />;
        }

    }

    return children;
}

export default ProtectedRoute;
