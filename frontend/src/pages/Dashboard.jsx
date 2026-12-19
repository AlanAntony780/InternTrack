import Applications from './Applications';
import Tasks from './Tasks';
import { useState, useEffect, useCallback } from 'react';
import API from '../services/api';
import {
    BriefcaseBusiness,
    LayoutDashboard,
    ClipboardList,
    CalendarClock,
    LogOut,
    Clock,
    Award
} from 'lucide-react';

function Dashboard({ user, logout }) {
    const [applications, setApplications] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [page, setPage] = useState('Dashboard');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [now, setNow] = useState(() => Date.now());

    const fetchData = useCallback(() => {
        return Promise.all([
            API.get('/applications'),
            API.get('/tasks')
        ])
            .then(([appRes, taskRes]) => {
                setApplications(appRes.data);
                setTasks(taskRes.data);
                setError('');
            })
            .catch(err => {
                if (err.response?.status === 401) {
                    logout();
                } else {
                    setError('Unable to load dashboard data');
                }
            })
            .finally(() => {
                setLoading(false);
            });
    }, [logout]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        const timer = setInterval(() => {
            setNow(Date.now());
        }, 60000);

        return () => clearInterval(timer);
    }, []);
    const pendingTasks = tasks.filter(
        task => task.status !== 'Completed'
    );

    const selected = applications.filter(
        app => app.status === 'Selected'
    ).length;

    const interviews = applications.filter(
        app => app.status === 'Interview'
    ).length;

    function getDeadline(deadline) {
        const difference = new Date(deadline).getTime() - now;
        const hours = difference / 3600000;

        if (hours <= 0) return 'Overdue';
        if (hours < 24) return 'Urgent';
        if (hours <= 48) return 'Approaching';
        return 'Upcoming';
    }

    return (
        <div className="dashboard-layout">

            <aside className="sidebar">

                <div className="sidebar-brand">
                    <BriefcaseBusiness size={28} />
                    InternTrack
                </div>

                <nav>
                    <button
                        className={page === 'Dashboard' ? 'active' : ''}
                        onClick={() => setPage('Dashboard')}
                    >
                        <LayoutDashboard size={20} />
                        Dashboard
                    </button>

                    <button
                        className={page === 'Applications' ? 'active' : ''}
                        onClick={() => setPage('Applications')}
                    >
                        <ClipboardList size={20} />
                        Applications
                    </button>

                    <button
                        className={page === 'Tasks' ? 'active' : ''}
                        onClick={() => setPage('Tasks')}
                    >
                        <CalendarClock size={20} />
                        Tasks & Deadlines
                    </button>
                </nav>

                <button className="logout-btn" onClick={logout}>
                    <LogOut size={20} />
                    Logout
                </button>

            </aside>

            <main className="main-content">

                <header className="topbar">
                    <div>
                        <h1>{page}</h1>
                        <p>Welcome back, {user.name}!</p>
                    </div>

                    <div className="avatar">
                        {user.name.charAt(0).toUpperCase()}
                    </div>
                </header>

                {error && <p className="error">{error}</p>}
                {loading && <p>Loading...</p>}

                {page === 'Dashboard' && !loading && !error && (
                    <>
                        <div className="stats-grid">

                            <div className="stat-card">
                                <BriefcaseBusiness color="#2563eb" />
                                <p>Total Applications</p>
                                <h2>{applications.length}</h2>
                            </div>

                            <div className="stat-card">
                                <Clock color="#ea580c" />
                                <p>Pending Tasks</p>
                                <h2>{pendingTasks.length}</h2>
                            </div>

                            <div className="stat-card">
                                <CalendarClock color="#9333ea" />
                                <p>Interviews</p>
                                <h2>{interviews}</h2>
                            </div>

                            <div className="stat-card">
                                <Award color="#16a34a" />
                                <p>Selected</p>
                                <h2>{selected}</h2>
                            </div>

                        </div>

                        <section className="panel">
                            <h3>Pending Tasks & Deadlines</h3>

                            {pendingTasks.length === 0 && (
                                <p>No pending tasks.</p>
                            )}

                            {pendingTasks.slice(0, 5).map(task => (
                                <div className="data-row" key={task._id}>
                                    <div>
                                        <strong>{task.title}</strong>
                                        <p>
                                            {task.applicationId?.companyName}
                                        </p>
                                        <small>
                                            {new Date(task.deadline)
                                                .toLocaleString('en-IN')}
                                        </small>
                                    </div>

                                    <span className={
                                        'badge ' + getDeadline(task.deadline)
                                    }>
                                        {getDeadline(task.deadline)}
                                    </span>
                                </div>
                            ))}
                        </section>

                        <section className="panel">
                            <h3>Recent Applications</h3>

                            {applications.length === 0 && (
                                <p>No applications yet.</p>
                            )}

                            {applications.slice(0, 5).map(app => (
                                <div className="data-row" key={app._id}>
                                    <div>
                                        <strong>{app.companyName}</strong>
                                        <p>{app.jobRole}</p>
                                    </div>

                                    <span className="badge">
                                        {app.status}
                                    </span>
                                </div>
                            ))}
                        </section>
                    </>
                )}

                {page === 'Applications' && (
                    <Applications
                        applications={applications}
                        fetchData={fetchData}
                    />
                )}

                {page === 'Tasks' && (
                    <Tasks
                        tasks={tasks}
                        applications={applications}
                        fetchData={fetchData}
                        getDeadline={getDeadline}
                    />
                )}

            </main>
        </div>
    );
}

export default Dashboard;