import { createContext, useContext, useEffect, useState } from 'react';
import { checkAuth, login as loginApi, logout as logoutApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Verify session on mount
    useEffect(() => {
        (async () => {
            try {
                const { data } = await checkAuth();
                setUser(data);
            } catch {
                setUser(null);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const login = async (credentials) => {
        const { data } = await loginApi(credentials);
        // Re-fetch full user from /check to get role, batch, squad
        const { data: fullUser } = await checkAuth();
        setUser(fullUser);
        return data;
    };

    const logout = async () => {
        await logoutApi();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, setUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
