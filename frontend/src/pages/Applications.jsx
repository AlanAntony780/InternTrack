import { useState } from 'react';
import API from '../services/api';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const statuses = [
    'Applied',
    'Shortlisted',
    'Technical Assessment',
    'Interview',
    'Selected',
    'Rejected',
    'Withdrawn'
];

const emptyForm = {
    companyName: '',
    jobRole: '',
    platform: '',
    appliedDate: '',
    status: 'Applied',
    jobLink: '',
    notes: ''
};

function Applications({ applications, fetchData }) {
    const [form, setForm] = useState(emptyForm);
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('');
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
        setError('');
        setSaving(true);

        try {
            if (editId) {
                await API.put(`/applications/${editId}`, form);
            } else {
                await API.post('/applications', form);
            }

            resetForm();
            await fetchData();

        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to save application'
            );
        } finally {
            setSaving(false);
        }
    }

    function handleEdit(app) {
        setForm({
            companyName: app.companyName,
            jobRole: app.jobRole,
            platform: app.platform || '',
            appliedDate: app.appliedDate?.slice(0, 10) || '',
            status: app.status,
            jobLink: app.jobLink || '',
            notes: app.notes || ''
        });

        setEditId(app._id);
        setShowForm(true);
        setError('');
    }

    async function handleDelete(id) {
        if (!window.confirm(
            'Delete this application and all its tasks?'
        )) return;

        try {
            await API.delete(`/applications/${id}`);
            if (editId === id) resetForm();
            await fetchData();
        } catch {
            setError('Unable to delete application');
        }
    }

    const filtered = applications.filter(app => {
        const text =
            `${app.companyName} ${app.jobRole}`.toLowerCase();

        return text.includes(search.trim().toLowerCase()) &&
            (!filter || app.status === filter);
    });

    return (
        <>
            <div className="toolbar">

                <input
                    type="search"
                    placeholder="Search company or role..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <select
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                    aria-label="Filter by status"
                >
                    <option value="">All statuses</option>

                    {statuses.map(status => (
                        <option key={status}>{status}</option>
                    ))}
                </select>

                <button
                    className="primary-btn action-btn"
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                    }}
                >
                    <Plus size={18} />
                    Add Application
                </button>

            </div>

            {error && <p className="error">{error}</p>}

            {showForm && (
                <section className="panel">

                    <h3>
                        {editId ? 'Edit Application' : 'Add Application'}
                    </h3>

                    <form onSubmit={handleSubmit}>

                        <div className="form-grid">

                            <label>
                                Company Name
                                <input
                                    name="companyName"
                                    value={form.companyName}
                                    onChange={handleChange}
                                    placeholder="Microsoft"
                                    required
                                />
                            </label>

                            <label>
                                Job Role
                                <input
                                    name="jobRole"
                                    value={form.jobRole}
                                    onChange={handleChange}
                                    placeholder="Software Developer Intern"
                                    required
                                />
                            </label>

                            <label>
                                Platform
                                <input
                                    name="platform"
                                    value={form.platform}
                                    onChange={handleChange}
                                    placeholder="LinkedIn"
                                />
                            </label>

                            <label>
                                Application Date
                                <input
                                    type="date"
                                    name="appliedDate"
                                    value={form.appliedDate}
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
                                    {statuses.map(status => (
                                        <option key={status}>
                                            {status}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label>
                                Job Link
                                <input
                                    type="url"
                                    name="jobLink"
                                    value={form.jobLink}
                                    onChange={handleChange}
                                    placeholder="https://example.com"
                                />
                            </label>

                        </div>

                        <label>
                            Notes
                            <textarea
                                name="notes"
                                value={form.notes}
                                onChange={handleChange}
                                rows="3"
                                maxLength={1000}
                                placeholder="Additional information..."
                            />
                        </label>

                        <div className="form-actions">

                            <button
                                className="primary-btn"
                                disabled={saving}
                            >
                                {saving ? 'Saving...' :
                                    editId ? 'Update' : 'Save Application'}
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

                <h3>My Applications ({filtered.length})</h3>

                {filtered.length === 0 && (
                    <p>No applications found.</p>
                )}

                {filtered.map(app => (
                    <div className="data-row" key={app._id}>

                        <div>
                            <strong>{app.companyName}</strong>
                            <p>{app.jobRole}</p>

                            <small>
                                {app.platform || 'Direct'} · {
                                    new Date(app.appliedDate)
                                        .toLocaleDateString('en-IN')
                                }
                            </small>
                        </div>

                        <div className="row-actions">

                            <span className={
                                'badge ' + app.status.replaceAll(' ', '-')
                            }>
                                {app.status}
                            </span>

                            <button
                                className="icon-btn edit-btn"
                                onClick={() => handleEdit(app)}
                                aria-label="Edit application"
                            >
                                <Pencil size={17} />
                            </button>

                            <button
                                className="icon-btn delete-btn"
                                onClick={() => handleDelete(app._id)}
                                aria-label="Delete application"
                            >
                                <Trash2 size={17} />
                            </button>

                        </div>

                    </div>
                ))}

            </section>
        </>
    );
}

export default Applications;