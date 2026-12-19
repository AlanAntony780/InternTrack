const test = require('node:test');
const assert = require('node:assert/strict');

const BASE = 'http://127.0.0.1:5002/api';

const email = `test${Date.now()}@example.com`;
const password = 'TestingPass@123';

let token;
let applicationId;
let taskId;

async function request(path, method = 'GET', body, auth = true) {
    const headers = {
        'Content-Type': 'application/json'
    };

    if (auth && token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(BASE + path, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
    });

    const data = await response.json();

    return {
        status: response.status,
        data
    };
}

test('01 - Register new user', async () => {
    const res = await request('/auth/register', 'POST', {
        name: 'Test User',
        email,
        password
    });

    assert.equal(res.status, 201);
    assert.ok(res.data.userId);
    assert.equal(res.data.passwordHash, undefined);
});

test('02 - Reject duplicate registration', async () => {
    const res = await request('/auth/register', 'POST', {
        name: 'Test User',
        email,
        password
    });

    assert.equal(res.status, 409);
});

test('03 - Reject invalid email', async () => {
    const res = await request('/auth/register', 'POST', {
        name: 'Test User',
        email: 'invalid-email',
        password
    });

    assert.equal(res.status, 400);
});

test('04 - Reject short password', async () => {
    const res = await request('/auth/register', 'POST', {
        name: 'Test User',
        email: 'short@example.com',
        password: '123'
    });

    assert.equal(res.status, 400);
});

test('05 - Reject incorrect login', async () => {
    const res = await request('/auth/login', 'POST', {
        email,
        password: 'WrongPassword123'
    });

    assert.equal(res.status, 401);
});

test('06 - Login successfully', async () => {
    const res = await request('/auth/login', 'POST', {
        email,
        password
    });

    assert.equal(res.status, 200);
    assert.ok(res.data.token);

    token = res.data.token;
});

test('07 - Reject unauthorized access', async () => {
    const res = await request(
        '/applications', 'GET', undefined, false
    );

    assert.equal(res.status, 401);
});

test('08 - Retrieve authenticated user', async () => {
    const res = await request('/auth/me');

    assert.equal(res.status, 200);
    assert.equal(res.data.email, email);
    assert.equal(res.data.passwordHash, undefined);
});

test('09 - Create internship application', async () => {
    const res = await request('/applications', 'POST', {
        companyName: 'Test Company',
        jobRole: 'Developer Intern',
        platform: 'LinkedIn',
        status: 'Applied'
    });

    assert.equal(res.status, 201);
    assert.ok(res.data._id);

    applicationId = res.data._id;
});

test('10 - Retrieve applications', async () => {
    const res = await request('/applications');

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.data));
    assert.ok(res.data.some(app => app._id === applicationId));
});

test('11 - Update application status', async () => {
    const res = await request(
        `/applications/${applicationId}`,
        'PUT',
        { status: 'Shortlisted' }
    );

    assert.equal(res.status, 200);
    assert.equal(res.data.status, 'Shortlisted');
});

test('12 - Reject invalid application status', async () => {
    const res = await request(
        `/applications/${applicationId}`,
        'PUT',
        { status: 'InvalidStatus' }
    );

    assert.equal(res.status, 400);
});

test('13 - Create task', async () => {
    const res = await request('/tasks', 'POST', {
        applicationId,
        title: 'Technical Assessment',
        deadline: new Date(Date.now() + 86400000).toISOString(),
        status: 'Pending'
    });

    assert.equal(res.status, 201);
    assert.ok(res.data._id);

    taskId = res.data._id;
});

test('14 - Retrieve tasks', async () => {
    const res = await request('/tasks');

    assert.equal(res.status, 200);
    assert.ok(res.data.some(task => task._id === taskId));
});

test('15 - Complete task', async () => {
    const res = await request(
        `/tasks/${taskId}`,
        'PUT',
        { status: 'Completed' }
    );

    assert.equal(res.status, 200);
    assert.equal(res.data.status, 'Completed');
});

test('16 - Delete task', async () => {
    const res = await request(
        `/tasks/${taskId}`,
        'DELETE'
    );

    assert.equal(res.status, 200);
});

test('17 - Delete application', async () => {
    const res = await request(
        `/applications/${applicationId}`,
        'DELETE'
    );

    assert.equal(res.status, 200);
});

test('18 - Verify application deletion', async () => {
    const res = await request('/applications');

    assert.equal(res.status, 200);
    assert.equal(res.data.length, 0);
});