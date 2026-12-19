import Dashboard from './pages/Dashboard';
import { useState, useEffect, useCallback } from 'react';
import Auth from './pages/Auth';
import API from './services/api';

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(
        Boolean(sessionStorage.getItem('token'))
    );

    useEffect(() => {
        if (sessionStorage.getItem('token')) {
            API.get('/auth/me')
                .then(res => setUser(res.data))
                .catch(() => {
                    sessionStorage.removeItem('token');
                })
                .finally(() => setLoading(false));
        }
    }, []);

    const logout = useCallback(() => {
    sessionStorage.removeItem('token');
    setUser(null);
}, []);

    if (loading) return <p>Loading...</p>;

    if (!user) {
        return <Auth onLogin={setUser} />;
    }

    return <Dashboard user={user} logout={logout} />;
}

export default App;