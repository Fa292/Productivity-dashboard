import { useState, useCallback, createContext } from "react";
import { signIn as signInService, signUp as signUpService, signOut as signOutService, readStoredSession } from "../services/authService.js";

export const AuthContext = createContext();

// Session lifecycle:
//   'checking'        – restoring a session (used by an async backend check)
//   'authenticated'   – a user is signed in
//   'unauthenticated' – no user
export default function AuthProvider({ children }) {
    // Restore any persisted session up front so a refresh on a protected page
    // doesn't bounce to /login. The stored read is synchronous, so the session
    // is resolved on first render and ProtectedRoute never flashes.
    const [session, setSession] = useState(() => readStoredSession());
    const status = session ? 'authenticated' : 'unauthenticated';

    const signIn = useCallback(async (credentials) => {
        const next = await signInService(credentials);
        setSession(next);
        return next;
    }, []);

    const signUp = useCallback(async (details) => {
        const next = await signUpService(details);
        setSession(next);
        return next;
    }, []);

    const logout = useCallback(async () => {
        await signOutService();
        setSession(null);
    }, []);

    const value = {
        status,
        user: session?.user ?? null,
        isChecking: status === 'checking',
        IsLoggedIn: status === 'authenticated',
        signIn,
        signUp,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
