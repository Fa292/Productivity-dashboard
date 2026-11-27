import { useContext } from "react"
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/Authcontext.jsx"

export default function ProtectedRoute({ children }) {
    const { status } = useContext(AuthContext);
    const location = useLocation();

    // Don't redirect while the stored session is still being restored,
    // otherwise a refresh on a protected page would bounce to /login.
    if (status === 'checking') {
        return (
            <div
                role="status"
                aria-live="polite"
                className="flex min-h-dvh items-center justify-center bg-gray-100 dark:bg-gray-950"
            >
                <span
                    aria-hidden="true"
                    className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-r-transparent motion-reduce:animate-none"
                />
                <span className="sr-only">Loading your workspace…</span>
            </div>
        );
    }

    if (status !== 'authenticated') {
        // Remember where the user was headed so sign-in can return them there.
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    return children;
}
