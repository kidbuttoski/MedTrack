function renderApp() {
    const state = window.state;
    let html = '';
    if (state.view === 'login')    html = renderLogin();
    else if (state.view === 'register') html = renderRegister();
    else if (state.view === 'app') html = renderMain();
    document.getElementById('app').innerHTML = html;
}
window.renderApp = renderApp;

// Datos

async function loadActiveData() {
    if (!window.state.activeBeneficiaryId) return;
    await Promise.all([loadRecords(), loadAppointments(), loadSummary()]);
}

async function loadBeneficiaries() {
    const data = await getBeneficiaries(window.state.currentUser.id_user);
    if (data) setState({ beneficiaries: data });
}

async function loadRecords() {
    if (!window.state.activeBeneficiaryId) return;
    const data = await getRecords(window.state.activeBeneficiaryId);
    if (data) setState({ records: data });
}

async function loadAppointments() {
    if (!window.state.activeBeneficiaryId) return;
    const data = await getAppointments(window.state.activeBeneficiaryId);
    if (data) setState({ appointments: data });
}

async function loadSummary() {
    if (!window.state.activeBeneficiaryId) return;
    const data = await getSummary(window.state.activeBeneficiaryId);
    if (data) setState({ summary: data });
}

async function initSession(userData, token) {
    setState({ token, currentUser: userData, view: 'app', loading: true });
    await loadBeneficiaries();
    if (window.state.beneficiaries.length) {
        setState({ activeBeneficiaryId: window.state.beneficiaries[0].id_beneficiary });
        await loadActiveData();
    }
    setState({ loading: false });
}

async function initApp() {
    if (window.state.token && window.state.currentUser) {
        setState({ loading: true, view: 'app' });
        await loadBeneficiaries();
        if (window.state.beneficiaries.length) {
            setState({ activeBeneficiaryId: window.state.beneficiaries[0].id_beneficiary });
            await loadActiveData();
        }
        setState({ loading: false });
    }
    renderApp();
}

// Autentificacion

window.doLogin = async () => {
    const email    = document.getElementById('login-email')?.value.trim();
    const password = document.getElementById('login-password')?.value;
    if (!email || !password) { showToast('Completa todos los campos', 'error'); return; }
    const data = await login(email, password);
    if (data) {
        await initSession(data.user, data.token);
        renderApp();
    }
};

window.doRegister = async () => {
    const full_name = document.getElementById('reg-name')?.value.trim();
    const phone     = document.getElementById('reg-phone')?.value.trim();
    const birthdate = document.getElementById('reg-dob')?.value;
    const email     = document.getElementById('reg-email')?.value.trim();
    const password  = document.getElementById('reg-pass')?.value;
    const password2 = document.getElementById('reg-pass2')?.value;

    if (!full_name || !email || !password) { showToast('Complete los campos obligatorios', 'error'); return; }
    if (password !== password2) { showToast('Las contraseñas no coinciden', 'error'); return; }

    const data = await register({ full_name, email, password, birthdate, phone });
    if (data) {
        await initSession(data.user, data.token);
        renderApp();
    }
};

window.doLogout = async () => {
    await logout();
    setState({ token: null, currentUser: null, view: 'login' });
};

window.goToRegister = () => setState({ view: 'register' });
window.goToLogin    = () => setState({ view: 'login' });

// Beneficiarios

window.switchBeneficiary = async (id) => {
    setState({ activeBeneficiaryId: id, loading: true });
    await loadActiveData();
    setState({ loading: false });
};

window.saveBeneficiary = async () => {
    const full_name = document.getElementById('ben-name')?.value.trim();
    const relation  = document.getElementById('ben-relation')?.value;
    const birthdate = document.getElementById('ben-dob')?.value;
    if (!full_name) { showToast('Introduce un nombre', 'error'); return; }
    const result = await createBeneficiary(window.state.currentUser.id_user, { full_name, relation, birthdate });
    if (result) {
        await loadBeneficiaries();
        closeModal();
        showToast('Beneficiario añadido', 'success');
    }
};

// Registros

function resetNewRecord() {
    setState({
        newRecord: {
            record_date: '', specialty: '', visit_type: 'Consulta medica',
            reason: '', result: '', notes: '',
            scheduled_time: '', location: '', status: '',
            tag_ids: [], file_base64: null, file_name: null, file_mime: null
        },
        editingRecordId: null,
        step: 1
    });
}

function readFormIntoRecord() {
    const current = window.state.newRecord;
    // FIX: usar || en lugar de ?? para que strings vacios ('') tambien
    // hagan fallback al valor guardado en state. Con ??, un campo que no
    // existe en el DOM devuelve '' y sobreescribe el valor previo.
    const get = (id) => document.getElementById(id)?.value || null;
    setState({
        newRecord: {
            ...current,
            record_date: get('record-date') ?? current.record_date,
            visit_type:  get('record-type') ?? current.visit_type,
            specialty:   get('record-spec') ?? current.specialty,
            reason:      get('record-reason') ?? current.reason,
            result:      get('record-result') ?? current.result,
            notes:       get('record-obs')    ?? current.notes
        }
    });
}

window.openAddRecord = () => {
    resetNewRecord();
    openModal('addRecord');
};

window.nextStep = () => {
    readFormIntoRecord();
    const rec = window.state.newRecord;
    if (window.state.step === 1 && (!rec.specialty || !rec.reason)) {
        showToast('Complete especialidad y motivo.', 'error');
        return;
    }
    setState({ step: window.state.step + 1 });
};

window.prevStep = () => {
    readFormIntoRecord();
    setState({ step: window.state.step - 1 });
};

window.saveRecord = async () => {
    readFormIntoRecord();
    const rec = window.state.newRecord;
    if (!rec.specialty || !rec.reason) { showToast('Faltan campos obligatorios', 'error'); return; }

    const payload = {
        record_type:    'medical',
        record_date:    rec.record_date,
        specialty:      rec.specialty,
        visit_type:     rec.visit_type,
        reason:         rec.reason,
        result:         rec.result,
        notes:          rec.notes,
        tag_ids:        rec.tag_ids || [],
        file_base64:    rec.file_base64 || null,
        file_name:      rec.file_name   || null,
        file_mime:      rec.file_mime   || null
    };

    const isEditing = !!window.state.editingRecordId;
    const saved = isEditing
        ? await updateRecord(window.state.editingRecordId, payload)
        : await createRecord(window.state.activeBeneficiaryId, payload);

    if (saved) {
        await loadRecords();
        await loadSummary();
        closeModal();
        showToast(isEditing ? 'Registro actualizado' : 'Registro guardado', 'success');
        resetNewRecord();
    }
};

window.showDetailRecord = (id) => {
    const record = window.state.records.find(r => r.id_record === id);
    if (record) setState({ showingDetail: true, currentDetailRecord: record });
};

window.closeDetailView = () => setState({ showingDetail: false, currentDetailRecord: null });

window.editRecord = async (id) => {
    // Fetch 
    setState({ loading: true });
    const rec = await getRecordById(id);
    setState({ loading: false });
    if (!rec) return;

    setState({
        editingRecordId: id,
        newRecord: {
            record_date:    rec.record_date    || '',
            specialty:      rec.specialty      || '',
            visit_type:     rec.visit_type     || 'Consulta medica',
            reason:         rec.reason         || '',
            result:         rec.result         || '',
            notes:          rec.notes          || '',
            scheduled_time: rec.scheduled_time || '',
            location:       rec.location       || '',
            status:         rec.status         || '',
            tag_ids:        rec.tag_ids        || [],
            file_base64:    rec.file           || null,
            file_name:      rec.file_name      || null,
            file_mime:      rec.file_mime      || null
        },
        step: 1,
        showingDetail: false,
        currentDetailRecord: null
    });
    openModal('addRecord');
};

window.deleteRecordFromDetail = async (id) => {
    if (!confirm('¿Eliminar registro?')) return;
    const ok = await deleteRecord(id);
    if (ok) {
        await loadRecords();
        await loadSummary();
        setState({ showingDetail: false, currentDetailRecord: null });
        showToast('Registro eliminado', 'success');
    }
};

// Citas

window.saveAppointment = async () => {
    const apt = readAppointmentFromForm();
    if (!apt.record_date || !apt.specialty) { showToast('complete fecha y especialidad', 'error'); return; }

    const payload = { record_type: 'appointment', ...apt };
    const isEditing = !!window.state.editingAppointmentId;
    const saved = isEditing
        ? await updateRecord(window.state.editingAppointmentId, payload)
        : await createRecord(window.state.activeBeneficiaryId, payload);

    if (saved) {
        await loadAppointments();
        closeModal();
        showToast(isEditing ? 'Cita actualizada' : 'Cita guardada', 'success');
        setState({ newAppointment: { record_date: '', specialty: '', scheduled_time: '09:00', status: 'pendiente', location: '', reason: '' }, editingAppointmentId: null });
    }
};

function readAppointmentFromForm() {
    return {
        record_date:    document.getElementById('apt-date')?.value   || '',
        specialty:      document.getElementById('apt-spec')?.value   || '',
        scheduled_time: document.getElementById('apt-time')?.value   || '09:00',
        status:         document.getElementById('apt-status')?.value || 'pendiente',
        location:       document.getElementById('apt-place')?.value  || '',
        reason:         document.getElementById('apt-note')?.value   || ''
    };
}

window.openEditAppointment = async (id) => {
    setState({ loading: true });
    const apt = await getRecordById(id);
    setState({ loading: false });
    if (!apt) return;
    setState({
        editingAppointmentId: id,
        newAppointment: {
            record_date:    apt.record_date    || '',
            specialty:      apt.specialty      || '',
            scheduled_time: apt.scheduled_time || '09:00',
            status:         apt.status         || 'pendiente',
            location:       apt.location       || '',
            reason:         apt.reason         || ''
        }
    });
    openModal('addAppointment');
};

window.deleteAppointment = async (id) => {
    if (!confirm('Eliminar cita?')) return;
    const ok = await deleteRecord(id);
    if (ok) {
        await loadAppointments();
        showToast('Cita eliminada');
    }
};

window.convertAppointmentToRecord = (id) => {
    const apt = window.state.appointments.find(a => a.id_record === id);
    if (apt) {
        setState({
            newRecord: {
                record_date: apt.record_date || '',
                specialty:   apt.specialty   || '',
                visit_type:  'Consulta medica',
                reason:      apt.reason      || '',
                result: '', notes: '',
                tag_ids: [], file_base64: null, file_name: null, file_mime: null
            },
            step: 2,
            editingRecordId: null
        });
    }
    openModal('addRecord');
};

// Doc/fotos

window.takePhoto = () => {
    const input = document.createElement('input');
    input.type    = 'file';
    input.accept  = 'image/*';
    input.capture = 'environment';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const dataUrl  = ev.target.result;
            const base64   = dataUrl.split(',')[1];
            const mime     = file.type;
            const fileName = file.name;

            setState({
                newRecord: {
                    ...window.state.newRecord,
                    file_base64: base64,
                    file_name:   fileName,
                    file_mime:   mime
                }
            });

            const preview = document.getElementById('photo-preview');
            if (preview) {
                preview.innerHTML = `
                    <div style="margin-top:10px;display:flex;align-items:center;gap:10px;padding:8px;background:var(--gray100);border-radius:8px;">
                        <img src="${dataUrl}" style="height:60px;width:60px;object-fit:cover;border-radius:6px;"/>
                        <span style="font-size:12px;color:var(--gray600);">${fileName}</span>
                        <button onclick="window.clearPhoto()" style="margin-left:auto;background:none;border:none;color:var(--red);cursor:pointer;font-size:16px;">&#10005;</button>
                    </div>`;
            }
        };
        reader.readAsDataURL(file);
    };
    input.click();
};

window.clearPhoto = () => {
    setState({ newRecord: { ...window.state.newRecord, file_base64: null, file_name: null, file_mime: null } });
    const preview = document.getElementById('photo-preview');
    if (preview) preview.innerHTML = '';
};

// 

window.setTab        = (tab)  => setState({ tab });
window.setFilterYear = (year) => setState({ filterYear: year });
window.setFilterSpec = (spec) => setState({ filterSpec: spec });
window.setFilterType = (type) => setState({ filterType: type });
window.openModal     = (name) => setState({ modalOpen: name });
window.closeModal    = ()     => setState({ modalOpen: null });

// Notificación 

function showToast(msg, type = '') {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        document.getElementById('app').appendChild(toast);
    }
    toast.textContent = msg;
    toast.className = `toast ${type} show`;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('show'), 2800);
}
window.showToast = showToast;

//  Sidebar 

function toggleSidebar() {
    document.getElementById('mainSidebar')?.classList.toggle('open');
    document.getElementById('sidebarOverlay')?.classList.toggle('active');
}
function closeSidebar() {
    document.getElementById('mainSidebar')?.classList.remove('open');
    document.getElementById('sidebarOverlay')?.classList.remove('active');
}
window.addEventListener('resize', () => { if (window.innerWidth > 768) closeSidebar(); });
window.toggleSidebar = toggleSidebar;
window.closeSidebar  = closeSidebar;

window.addEventListener('auth:unauthorized', () => {
    showToast('La sesión expiró', 'error');
    setState({ token: null, currentUser: null, view: 'login' });
});

initApp();