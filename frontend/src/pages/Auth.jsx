import { useState } from 'react';
import API from '../services/api';
import { BriefcaseBusiness } from 'lucide-react';

function Auth({ onLogin }) {
    const [register, setRegister] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();

        setError('');
        setSuccess('');
        setLoading(true);

        try {
            if (register) {
                await API.post('/auth/register', {
                    name, email, password
                });

                setSuccess('Registration successful! Please login.');
                setRegister(false);
                setPassword('');

            } else {
                const res = await API.post('/auth/login', {
                    email, password
                });

                sessionStorage.setItem('token', res.data.token);
                onLogin(res.data.user);
            }

        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to connect to server'
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card">

                <div className="brand">
                    <BriefcaseBusiness size={32} />
                    InternTrack
                </div>

                <h2>
                    {register ? 'Create account' : 'Welcome back'}
                </h2>

                <p className="subtitle">
                    {register
                        ? 'Start tracking your internships.'
                        : 'Sign in to manage your applications.'}
                </p>

                <form onSubmit={handleSubmit}>

                    {register && (
                        <label>
                            Full name
                            <input
                                type="text"
                                placeholder="Enter your name"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                required
                            />
                        </label>
                    )}

                    <label>
                        Email address
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />
                    </label>

                    <label>
                        Password
                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            minLength={register ? 12 : undefined}
                            required
                        />
                    </label>

                    {register && (
                        <small>Minimum 12 characters</small>
                    )}

                    {error && <p className="error">{error}</p>}
                    {success && <p className="success">{success}</p>}

                    <button
                        type="submit"
                        className="primary-btn"
                        disabled={loading}
                    >
                        {loading
                            ? 'Please wait...'
                            : register ? 'Create account' : 'Sign in'}
                    </button>

                </form>

                <p className="switch-text">
                    {register
                        ? 'Already have an account? '
                        : "Don't have an account? "}

                    <button
                        type="button"
                        className="link-btn"
                        disabled={loading}
                        onClick={() => {
                            setRegister(!register);
                            setError('');
                            setSuccess('');
                            setPassword('');
                        }}
                    >
                        {register ? 'Sign in' : 'Register'}
                    </button>
                </p>

            </div>
        </div>
    );
}

export default Auth;