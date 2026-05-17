// log

async function login(email, password) {
    const response = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        if (window.showToast) window.showToast(err.error || 'Error inicio de sesión', 'error');
        return null;
    }
    return await response.json();
}

async function register(userData) {
    const response = await fetch('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        if (window.showToast) window.showToast(err.error || 'Registro fallido', 'error');
        return null;
    }
    return await response.json();
}

async function logout() {
    await fetch('/auth/logout', { method: 'POST' }).catch(() => {});
}

// Beneficiarios

async function getBeneficiaries(userId) {
    const response = await fetch(`/api/users/${userId}/beneficiaries`);
    if (!response.ok) return null;
    return await response.json();
}

async function createBeneficiary(userId, data) {
    const response = await fetch(`/api/users/${userId}/beneficiaries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        if (window.showToast) window.showToast(err.error || 'Error al crear beneficiario', 'error');
        return null;
    }
    return await response.json();
}

// Registros 

async function getRecords(beneficiaryId) {
    const response = await fetch(`/api/beneficiaries/${beneficiaryId}/records?type=medical`);
    if (!response.ok) return null;
    return await response.json();
}

async function getRecordById(recordId) {
    const response = await fetch(`/api/records/${recordId}`);
    if (!response.ok) return null;
    return await response.json();
}

async function createRecord(beneficiaryId, data) {
    const response = await fetch(`/api/beneficiaries/${beneficiaryId}/records`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        if (window.showToast) window.showToast(err.error || 'Error al crear el registro', 'error');
        return null;
    }
    return await response.json();
}

async function updateRecord(recordId, data) {
    const response = await fetch(`/api/records/${recordId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        if (window.showToast) window.showToast(err.error || 'Error al actualizar el registro', 'error');
        return null;
    }
    return await response.json();
}

async function deleteRecord(recordId) {
    const response = await fetch(`/api/records/${recordId}`, { method: 'DELETE' });
    if (response.status === 204) return true;
    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        if (window.showToast) window.showToast(err.error || 'Error al eliminar el registro', 'error');
        return null;
    }
    return true;
}

// Citas

async function getAppointments(beneficiaryId) {
    const response = await fetch(`/api/beneficiaries/${beneficiaryId}/records?type=appointment`);
    if (!response.ok) return null;
    return await response.json();
}

// Summary 

async function getSummary(beneficiaryId) {
    const response = await fetch(`/api/beneficiaries/${beneficiaryId}/summary`);
    if (!response.ok) return null;
    return await response.json();
}