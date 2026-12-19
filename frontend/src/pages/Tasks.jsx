import { useState } from 'react';
import API from '../services/api';
import {
    Plus, Pencil, Trash2, CheckCircle,
    CalendarClock
} from 'lucide-react';

const emptyForm = {
    applicationId: '',
    title: '',
    description: '',
    deadline: '',
    status: 'Pending',
    taskLink: ''
};

function Tasks({ tasks, applications, fetchData, getDeadline }) {

    const [form, setForm] = useState(emptyForm);
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState(null);
    const [filter, setFilter] = useState('');
    const [search, setSearch] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    function resetForm() {
        setForm(emptyForm);
        setEditId(null);
        setShowForm(false);
        setError('');
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            const data = {
                ...form,
                deadline: new Date(form.deadline).toISOString()
            };

            if (editId) {
                await API.put(`/tasks/${editId}`, data);
            } else {
                await API.post('/tasks', data);
            }

            resetForm();
            await fetchData();

        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to save task'
            );
        } finally {
            setSaving(false);
        }
    }

    function handleEdit(task) {
        const date = new Date(task.deadline);

        const localDate = new Date(
            date.getTime() - date.getTimezoneOffset() * 60000
        ).toISOString().slice(0, 16);

        setForm({
            applicationId: task.applicationId?._id || '',
            title: task.title,
            description: task.description || '',
            deadline: localDate,
            status: task.status,
            taskLink: task.taskLink || ''
        });

        setEditId(task._id);
        setShowForm(true);
        setError('');
    }

    async function handleDelete(id) {
        if (!window.confirm('Delete this task?')) return;

        try {
            await API.delete(`/tasks/${id}`);
            if (editId === id) resetForm();
            await fetchData();
        } catch {
            setError('Unable to delete task');
        }
    }

    async function markCompleted(id) {
        try {
            await API.put(`/tasks/${id}`, {
                status: 'Completed'
            });

            if (editId === id) resetForm();
            await fetchData();
        } catch {
            setError('Unable to update task');
        }
    }

    const filtered = tasks.filter(task => {
        const text = `${task.title}
            ${task.applicationId?.companyName || ''}`
            .toLowerCase();

        return text.includes(search.trim().toLowerCase()) &&
            (!filter || task.status === filter);
    });

    return (
        <>
            <div className="toolbar">

                <input
                    type="search"
                    placeholder="Search task or company..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <select
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                    aria-label="Filter tasks"
                >
                    <option value="">All tasks</option>
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                </select>

                <button
                    className="primary-btn action-btn"
                    disabled={!applications.length}
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                    }}
                >
                    <Plus size={18} />
                    Add Task
                </button>

            </div>

            {!applications.length && (
                <p className="subtitle">
                    Add an internship application before creating tasks.
                </p>
            )}

            {error && <p className="error">{error}</p>}

            {showForm && (
                <section className="panel">

                    <h3>{editId ? 'Edit Task' : 'Add Task'}</h3>

                    <form onSubmit={handleSubmit}>

                        <div className="form-grid">

                            <label>
                                Select Application

                                <select
                                    name="applicationId"
                                    value={form.applicationId}
                                    onChange={handleChange}
                                    disabled={Boolean(editId)}
                                    required
                                >
                                    <option value="">
                                        Choose company
                                    </option>

                                    {applications.map(app => (
                                        <option
                                            key={app._id}
                                            value={app._id}
                                        >
                                            {app.companyName} - {app.jobRole}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label>
                                Task Title
                                <input
                                    name="title"
                                    placeholder="Coding Assessment"
                                    value={form.title}
                                    onChange={handleChange}
                                    required
                                />
                            </label>

                            <label>
                                Deadline
                                <input
                                    type="datetime-local"
                                    name="deadline"
                                    value={form.deadline}
                                    onChange={handleChange}
                                    required
                                />
                            </label>

                            <label>
                                Status
                                <select
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                >
                                    <option>Pending</option>
                                    <option>In Progress</option>
                                    <option>Completed</option>
                                </select>
                            </label>

                            <label>
                                Task Link
                                <input
                                    type="url"
                                    name="taskLink"
                                    placeholder="https://example.com"
                                    pattern="https?://.+"
                                    value={form.taskLink}
                                    onChange={handleChange}
                                />
                            </label>

                        </div>

                        <label>
                            Description
                            <textarea
                                name="description"
                                rows="3"
                                maxLength={1000}
                                placeholder="Enter task instructions..."
                                value={form.description}
                                onChange={handleChange}
                            />
                        </label>

                        <div className="form-actions">

                            <button
                                className="primary-btn"
                                disabled={saving}
                            >
                                {saving ? 'Saving...' :
                                    editId ? 'Update Task' : 'Save Task'}
                            </button>

                            <button
                                type="button"
                                className="secondary-btn"
                                onClick={resetForm}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                        </div>

                    </form>
                </section>
            )}

            <section className="panel">

                <h3>My Tasks ({filtered.length})</h3>

                {filtered.length === 0 && (
                    <p>No tasks found.</p>
                )}

                {filtered.map(task => {

                    const urgency = task.status === 'Completed'
                        ? 'Completed'
                        : getDeadline(task.deadline);

                    return (
                        <div className="data-row" key={task._id}>

                            <div className="task-info">

                                <strong>{task.title}</strong>

                                <p>
                                    {task.applicationId?.companyName}
                                    {' · '}
                                    {task.status}
                                </p>

                                {task.description && (
                                    <p>{task.description}</p>
                                )}

                                <small className="task-date">
                                    <CalendarClock size={15} />

                                    {new Date(task.deadline)
                                        .toLocaleString('en-IN')}
                                </small>

                                {/^https?:\/\//i.test(task.taskLink || '') && (
                                    <a
                                        className="task-link"
                                        href={task.taskLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Open task ↗
                                    </a>
                                )}

                            </div>

                            <div className="row-actions">

                                <span className={`badge ${urgency}`}>
                                    {urgency}
                                </span>

                                {task.status !== 'Completed' && (
                                    <button
                                        className="icon-btn complete-btn"
                                        title="Mark completed"
                                        onClick={() => markCompleted(task._id)}
                                    >
                                        <CheckCircle size={18} />
                                    </button>
                                )}

                                <button
                                    className="icon-btn edit-btn"
                                    title="Edit task"
                                    onClick={() => handleEdit(task)}
                                >
                                    <Pencil size={17} />
                                </button>

                                <button
                                    className="icon-btn delete-btn"
                                    title="Delete task"
                                    onClick={() => handleDelete(task._id)}
                                >
                                    <Trash2 size={17} />
                                </button>

                            </div>

                        </div>
                    );
                })}

            </section>
        </>
    );
}

export default Tasks;