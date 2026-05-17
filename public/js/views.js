const SPECIALTIES = [
    'Medicina General', 'Cardiologia', 'Dermatologia', 'Ginecologia',
    'Oftalmologia', 'Odontologia', 'Ortopedia', 'Pediatria', 'Psiquiatria',
    'Urologia', 'Endocrinologia', 'Gastroenterologia', 'Traumatologia',
    'Alergologia', 'Nutricion', 'Neurologia', 'Oncologia', 'Reumatologia'
];

const VISIT_TYPES   = ['Consulta medica', 'Examen / Laboratorio'];
const STATUSES      = ['pendiente', 'confirmado', 'cancelado', 'Finalizada'];
const AVATAR_COLORS = ['blue', 'teal', 'amber', 'green', 'purple', 'rose'];

function getInitials(name) {
    if (!name) return '?';
    return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

function getColorForIndex(idx) {
    return AVATAR_COLORS[idx % AVATAR_COLORS.length];
}

function formatDate(dateStr) {
    if (!dateStr) return '--';
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    return `${parseInt(parts[2], 10)} ${months[parseInt(parts[1], 10) - 1]} ${parts[0]}`;
}

// Login 
function renderLogin() {
    return `
    <div class="login-page">
      <div class="login-left">
        <div class="login-brand">
          <img src="img/logo.svg" alt="MedTrack logo">
          <div class="login-logo-big">MedTrack</div>
        </div>
        <div class="login-tagline">Tu historial medico personal, organizado y siempre contigo.</div>
      </div>
      <div class="login-right">
        <div class="login-form">
          <div class="login-title">Inicia sesion</div>
          <div class="form-group login-mb">
            <label>Correo electronico</label>
            <input type="email" id="login-email" placeholder="correo@ejemplo.com" autocomplete="email"/>
          </div>
          <div class="form-group">
            <label>Contrasena</label>
            <input type="password" id="login-password" placeholder="••••••••" autocomplete="current-password"/>
          </div>
          <button class="btn-primary" style="width:100%;margin-top:16px;" onclick="window.doLogin()">Continuar</button>
          <div class="login-link" onclick="window.goToRegister()">No tienes cuenta? <span>Registrate aqui</span></div>
        </div>
      </div>
    </div>`;
}

// Registro
function renderRegister() {
    return `
    <div class="register-page">
      <div class="register-card">
        <div class="register-title">Crear cuenta</div>
        <div class="register-sub">Registrate para empezar a organizar tu historial</div>
        <div class="form-row">
          <div class="form-group"><label>Nombre completo</label><input id="reg-name" placeholder="Nombre Apellido"/></div>
          <div class="form-group"><label>Telefono</label><input id="reg-phone" placeholder="+57 300 000 0000"/></div>
          <div class="form-group"><label>Fecha de nacimiento</label><input type="date" id="reg-dob"/></div>
          <div class="form-group"><label>Correo electronico</label><input type="email" id="reg-email" placeholder="correo@ejemplo.com"/></div>
          <div class="form-group"><label>Contrasena</label><input type="password" id="reg-pass" placeholder="••••••••"/></div>
          <div class="form-group"><label>Confirmar contrasena</label><input type="password" id="reg-pass2" placeholder="••••••••"/></div>
        </div>
        <button class="btn-primary" style="width:100%;" onclick="window.doRegister()">Registrarme</button>
        <a class="back-link" onclick="window.goToLogin()">Volver al inicio de sesion</a>
      </div>
    </div>`;
}

// Main shell 
function renderMain() {
    const state         = window.state;
    const beneficiaries = state.beneficiaries || [];
    const activeBen     = beneficiaries.find(b => b.id_beneficiary === state.activeBeneficiaryId) || beneficiaries[0];
    const summaryYears  = (state.summary?.years || []).slice(0, 3);
    const filterYears   = [...new Set((state.records || []).map(r => (r.record_date || '').split('-')[0]))].filter(Boolean).sort((a, b) => b - a);
    const otherBens     = beneficiaries.filter(b => b.id_beneficiary !== activeBen?.id_beneficiary);
    const getBenColor   = (ben) => ben.color || getColorForIndex(beneficiaries.indexOf(ben));

    const sidebarHTML = `
    <div class="sidebar" id="mainSidebar">
      <div class="sidebar-logo">MedTrack</div>

      ${activeBen ? `
        <div class="sidebar-section-label">Perfil activo</div>
        <div class="sidebar-profile active">
          <div class="avatar avatar-${getBenColor(activeBen)}">${getInitials(activeBen.full_name)}</div>
          <div class="profile-info">
            <div class="profile-name">${activeBen.full_name}</div>
            <div class="profile-sub">${activeBen.relation || 'Titular'}</div>
          </div>
          <span class="active-dot"></span>
        </div>` : ''}

      ${otherBens.length ? `
        <div class="sidebar-section-label">Beneficiarios</div>
        ${otherBens.map(b => `
          <div class="sidebar-profile" onclick="window.switchBeneficiary(${b.id_beneficiary}); window.closeSidebar();">
            <div class="avatar avatar-${getBenColor(b)}">${getInitials(b.full_name)}</div>
            <div class="profile-info">
              <div class="profile-name">${b.full_name}</div>
              <div class="profile-sub">${b.relation || 'Familiar'}</div>
            </div>
          </div>`).join('')}` : ''}

      <div class="add-btn-sm" onclick="window.openModal('addBeneficiary'); window.closeSidebar();">
        + Agregar beneficiario
      </div>

      <div class="divider"></div>

      <div class="sidebar-section-label">Resumen Anual</div>
      <div class="summary-block">
        ${summaryYears.length
            ? summaryYears.map(y => `
              <div class="summary-year">
                <div>
                  <div class="summary-year-label">${y.year}: <span style="font-weight:400;">Visitas: ${y.count}</span></div>
                  <div class="summary-year-info">Esp. frecuente: <span class="summary-spec">${y.top_specialty || '--'}</span></div>
                </div>
              </div>`).join('')
            : '<div style="padding:4px 0;font-size:12px;color:var(--gray400);">Sin registros aun.</div>'}
      </div>

      <div class="sidebar-footer">
        <button class="logout-btn" onclick="window.doLogout(); window.closeSidebar();">Cerrar sesion</button>
      </div>
    </div>`;

    let contentHTML = '';
    if (state.showingDetail && state.currentDetailRecord) {
        contentHTML = renderDetailContent();
    } else {
        contentHTML = state.tab === 'timeline' ? renderTimeline() : renderAppointmentsList();
    }

    return `
    <button class="hamburger-btn" id="hamburgerBtn" onclick="window.toggleSidebar()">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>
      </svg>
    </button>
    <div class="sidebar-overlay" id="sidebarOverlay" onclick="window.closeSidebar()"></div>
    ${sidebarHTML}
    <div class="main">
      <div class="topbar">
        <div class="tab-btn ${state.tab === 'timeline' ? 'active' : 'outline'}" onclick="window.setTab('timeline')">
          <img src="img/material-symbols-light_timeline.svg" alt=""> Timeline
        </div>
        <div class="tab-btn ${state.tab === 'appointments' ? 'active' : 'outline'}" onclick="window.setTab('appointments')">
          <img src="img/streamline_waiting-appointments-calendar.svg" alt=""> Citas
        </div>
        <div class="tab-btn outline ml-auto" onclick="window.openModal('addAppointment')">
          <img src="img/typcn_pluss.svg" alt=""> Agregar cita
        </div>
        <div class="tab-btn primary" onclick="window.openAddRecord()">
          <img src="img/typcn_plus.svg" alt=""> Agregar registro
        </div>
      </div>

      <div class="filterbar">
        <div class="filter-chip">
          <select id="filterYear" onchange="window.setFilterYear(this.value)">
            <option value="all">Todos los anos</option>
            ${filterYears.map(y => `<option value="${y}" ${state.filterYear === y ? 'selected' : ''}>${y}</option>`).join('')}
          </select>
        </div>
        <div class="filter-chip">
          <select id="filterSpec" onchange="window.setFilterSpec(this.value)">
            <option value="all">Todas las especialidades</option>
            ${SPECIALTIES.map(s => `<option value="${s}" ${state.filterSpec === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="filter-chip ${state.filterType === 'all'      ? 'active' : ''}" onclick="window.setFilterType('all')">Todos</div>
        <div class="filter-chip ${state.filterType === 'consulta' ? 'active' : ''}" onclick="window.setFilterType('consulta')">Consultas</div>
        <div class="filter-chip ${state.filterType === 'examen'   ? 'active' : ''}" onclick="window.setFilterType('examen')">Examenes</div>
      </div>

      <div class="content">${contentHTML}</div>
    </div>
    ${state.modalOpen ? renderModal() : ''}
    ${state.loading ? '<div class="loading-overlay"><div class="spinner"></div></div>' : ''}`;
}

// Timeline 
function renderTimeline() {
    let records = [...(window.state.records || [])];

    if (window.state.filterYear !== 'all')
        records = records.filter(r => (r.record_date || '').startsWith(window.state.filterYear));
    if (window.state.filterSpec !== 'all')
        records = records.filter(r => (r.specialty || '') === window.state.filterSpec);
    if (window.state.filterType === 'consulta')
        records = records.filter(r => (r.visit_type || '').toLowerCase().includes('consulta'));
    if (window.state.filterType === 'examen')
        records = records.filter(r => (r.visit_type || '').toLowerCase().includes('examen') || (r.visit_type || '').toLowerCase().includes('laboratorio'));

    records.sort((a, b) => (b.record_date || '').localeCompare(a.record_date || ''));

    if (!records.length) {
        return `
        <div class="empty-state">
          <svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>
          </svg>
          <div class="empty-text">No hay registros. Agrega tu primera consulta!</div>
        </div>`;
    }

    return `<div class="timeline">${records.map(rec => `
        <div class="tl-item">
          <div class="tl-dot"></div>
          <div class="tl-card" onclick="window.showDetailRecord(${rec.id_record})">
            <div class="tl-header">
              <span class="tl-date">${formatDate(rec.record_date)}</span>
              <div class="tl-badges">
                <span class="badge badge-blue">${rec.specialty || '--'}</span>
                <span class="badge badge-teal">${rec.visit_type || '--'}</span>
              </div>
            </div>
            <div class="tl-title">${rec.reason || '--'}</div>
            ${rec.notes ? `<span class="tl-obs">${rec.notes}</span>` : ''}
            ${rec.file_name ? `
              <div style="margin-top:6px;font-size:11px;color:var(--blue);display:flex;align-items:center;gap:4px;">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"/>
                </svg> ${rec.file_name}
              </div>` : ''}
            ${rec.tags && rec.tags.length ? `
              <div style="margin-top:6px;display:flex;gap:4px;flex-wrap:wrap;">
                ${rec.tags.map(t => `<span class="badge badge-amber">${t}</span>`).join('')}
              </div>` : ''}
            <div class="tl-footer">
              <button class="ver-btn" onclick="event.stopPropagation(); window.showDetailRecord(${rec.id_record})">Ver Detalle</button>
            </div>
          </div>
        </div>`).join('')}
    </div>`;
}

// Citas
function renderAppointmentsList() {
    const appointments = [...(window.state.appointments || [])];
    const upcoming  = appointments.filter(a => !a.is_past).sort((a, b) => (a.record_date || '').localeCompare(b.record_date || ''));
    const past      = appointments.filter(a => a.is_past);
    const nearestId = upcoming[0]?.id_record;

    return `
    <div class="section-title">Proximas</div>
    ${upcoming.map(a => renderAppointmentCard(a, false, a.id_record === nearestId)).join('')
        || '<div class="empty-state" style="height:80px;">Sin citas proximas.</div>'}
    <div class="section-title">Pasadas</div>
    ${past.map(a => renderAppointmentCard(a, true, false)).join('')
        || '<div class="empty-state" style="height:80px;">Sin citas pasadas.</div>'}`;
}

function renderAppointmentCard(apt, isPast, isNearest) {
    return `
    <div class="cita-card ${isPast ? 'pasada' : 'proxima'}${isNearest ? ' proxima-mas-cercana' : ''}">
      <div class="cita-date-box">
        <div class="cita-date-day">${apt.day || '--'}</div>
        <div class="cita-date-month">${apt.month || '--'}</div>
      </div>
      <div class="cita-info">
        <div class="cita-title">${apt.specialty || '--'}</div>
        <div class="cita-sub">${apt.location || ''}</div>
        <div class="cita-tags">
          <span class="tag-time">${apt.scheduled_time || '--'}</span>
          <span class="${isPast ? 'tag-pasada' : 'tag-proxima'}">${apt.status || (isPast ? 'Finalizada' : 'pendiente')}</span>
        </div>
      </div>
      <div class="cita-actions">
        <button class="btn-reg"  onclick="window.convertAppointmentToRecord(${apt.id_record})">+ Registrar</button>
        <button class="btn-edit" onclick="window.openEditAppointment(${apt.id_record})">Editar</button>
        <button class="btn-del"  onclick="window.deleteAppointment(${apt.id_record})">Eliminar</button>
      </div>
    </div>`;
}

// Detalle
function renderDetailContent() {
    const rec = window.state.currentDetailRecord;
    if (!rec) return '<div class="empty-state">Registro no encontrado</div>';

    const typeIsExam = (rec.visit_type || '').toLowerCase().includes('examen') || (rec.visit_type || '').toLowerCase().includes('laboratorio');
    const typeBadge  = typeIsExam ? 'detail-badge-exam' : 'detail-badge-consult';

    const clipSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"/>
        </svg>`;

    
    const fileSection = `
    <div class="detail-files-box">
      <div class="detail-files-header">
        <span class="detail-files-title">Archivo adjunto</span>
      </div>
      ${rec.file_name ? `
        <div class="detail-file-item">
          <span class="detail-file-icon">${clipSVG}</span>
          <span class="detail-file-name">${rec.file_name}</span>
        </div>
        ${rec.file_mime && rec.file_mime.startsWith('image/') && rec.file ? `
        <div class="detail-file-preview">
          <img src="data:${rec.file_mime};base64,${rec.file}" alt="Archivo adjunto"/>
        </div>` : ''}
      ` : `<div class="detail-empty-file">No hay archivo adjunto</div>`}
    </div>`;

    const closeSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;

    return `
    <div class="detail-page">

      <button class="detail-close-btn" onclick="window.closeDetailView()">${closeSVG}</button>

      <div class="detail-page-title">Detalle del Registro</div>
      <div class="detail-page-divider"></div>

      <!-- Izquierda: datos | Derecha: archivo -->
      <div class="detail-two-col">

        <div class="detail-left">
          <div class="detail-badges-row">
            <span class="detail-badge-spec">${rec.specialty || '--'}</span>
            <span class="${typeBadge}">${rec.visit_type || '--'}</span>
          </div>

          <div class="detail-field">
            <div class="detail-field-label">Fecha</div>
            <div class="detail-field-value">${formatDate(rec.record_date)}</div>
            <div class="detail-field-divider"></div>
          </div>

          <div class="detail-field">
            <div class="detail-field-label">Motivo</div>
            <div class="detail-field-value">${rec.reason || '--'}</div>
            <div class="detail-field-divider"></div>
          </div>

          <div class="detail-field">
            <div class="detail-field-label">Resultado general</div>
            <div class="detail-field-value">${rec.result || '--'}</div>
            <div class="detail-field-divider"></div>
          </div>

          ${rec.notes ? `
          <div class="detail-field">
            <div class="detail-field-label">Notas personales</div>
            <div class="detail-field-value">${rec.notes}</div>
          </div>` : ''}
        </div>

        <div class="detail-right">${fileSection}</div>

      </div>

      <!-- Abajo: botones de accion -->
      <div class="detail-page-actions">
        <button class="detail-btn-edit"   onclick="window.editRecord(${rec.id_record})">Editar</button>
        <button class="detail-btn-delete" onclick="window.deleteRecordFromDetail(${rec.id_record})">Eliminar</button>
      </div>

    </div>`;
}

// Modals 
function renderModal() {
    const modal = window.state.modalOpen;
    if (modal === 'addRecord')      return renderAddRecordModal();
    if (modal === 'addAppointment') return renderAddAppointmentModal();
    if (modal === 'addBeneficiary') return renderAddBeneficiaryModal();
    return '';
}

function renderAddRecordModal() {
    const step      = window.state.step;
    const rec       = window.state.newRecord;
    const isEditing = !!window.state.editingRecordId;

    const checkSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 6 9 17l-5-5"/></svg>`;

    const closeSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;

    const clipSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"/>
        </svg>`;

    const stepEl = (n) => `<div class="step ${step > n ? 'done' : step === n ? 'active' : 'pending'}">${step > n ? checkSVG : n}</div>`;
    const lineEl = (n) => `<div class="step-line ${step > n ? 'done' : ''}"></div>`;
    const stepper = `<div class="stepper">${stepEl(1)}${lineEl(1)}${stepEl(2)}${lineEl(2)}${stepEl(3)}</div>`;

    let body = '';

    if (step === 1) {
        body = `
        <div class="form-row">
          <div class="form-group">
            <label>Fecha de consulta</label>
            <input type="date" id="record-date" value="${rec.record_date}"/>
          </div>
          <div class="form-group">
            <label>Tipo</label>
            <select id="record-type">
              ${VISIT_TYPES.map(t => `<option ${rec.visit_type === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Especialidad</label>
            <select id="record-spec">
              <option value="">Seleccionar especialidad...</option>
              ${SPECIALTIES.map(s => `<option ${rec.specialty === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Motivo de la visita</label>
            <input id="record-reason" placeholder="Ej: Control anual..." value="${(rec.reason || '').replace(/"/g, '&quot;')}"/>
          </div>
        </div>
        <div class="form-actions">
          <button class="btn-primary"   onclick="window.nextStep()">Continuar</button>
          <button class="btn-secondary" onclick="window.closeModal()">Cancelar</button>
        </div>`;

    } else if (step === 2) {
        const existingFile = rec.file_base64 && rec.file_mime && rec.file_mime.startsWith('image/')
            ? `<div style="margin-top:10px;display:flex;align-items:center;gap:10px;padding:8px;background:var(--gray100);border-radius:8px;">
                 <img src="data:${rec.file_mime};base64,${rec.file_base64}" style="height:60px;width:60px;object-fit:cover;border-radius:6px;"/>
                 <span style="font-size:12px;color:var(--gray600);">${rec.file_name || 'Foto'}</span>
                 <button onclick="window.clearPhoto()" style="margin-left:auto;background:none;border:none;color:var(--red);cursor:pointer;">
                   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                     <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
                   </svg>
                 </button>
               </div>`
            : (rec.file_name
                ? `<div style="margin-top:10px;padding:8px;background:var(--gray100);border-radius:8px;font-size:12px;color:var(--gray600);display:flex;align-items:center;gap:6px;">${clipSVG} ${rec.file_name}</div>`
                : '');

        body = `
        <div class="form-group" style="margin-bottom:16px;">
          <label>Resultado general</label>
          <textarea id="record-result" rows="3" placeholder="Describe el resultado...">${rec.result || ''}</textarea>
        </div>
        <div class="form-group" style="margin-bottom:16px;">
          <label>Notas (opcional)</label>
          <input id="record-obs" placeholder="Ej: regresar en 3 meses..." value="${(rec.notes || '').replace(/"/g, '&quot;')}"/>
        </div>
        <div class="multimedia-bar">
          <button type="button" class="multimedia-btn" onclick="window.takePhoto()">Subir archivo / Tomar foto</button>
        </div>
        <div id="photo-preview">${existingFile}</div>
        <div class="form-actions">
          <button class="btn-primary"   onclick="window.nextStep()">Continuar</button>
          <button class="btn-secondary" onclick="window.prevStep()">Atras</button>
        </div>`;

    } else {
        body = `
        <div class="confirm-box">
          <div class="confirm-row"><span class="confirm-label">Fecha</span>       <span class="confirm-val">${formatDate(rec.record_date)}</span></div>
          <div class="confirm-row"><span class="confirm-label">Especialidad</span><span class="confirm-val">${rec.specialty || '--'}</span></div>
          <div class="confirm-row"><span class="confirm-label">Tipo</span>        <span class="confirm-val">${rec.visit_type}</span></div>
          <div class="confirm-row"><span class="confirm-label">Motivo</span>      <span class="confirm-val">${rec.reason || '--'}</span></div>
          <div class="confirm-row"><span class="confirm-label">Resultado</span>   <span class="confirm-val">${rec.result || '--'}</span></div>
          ${rec.notes     ? `<div class="confirm-row"><span class="confirm-label">Notas</span>   <span class="confirm-val">${rec.notes}</span></div>` : ''}
          ${rec.file_name ? `<div class="confirm-row"><span class="confirm-label">Archivo</span> <span class="confirm-val" style="display:flex;align-items:center;gap:4px;">${clipSVG} ${rec.file_name}</span></div>` : ''}
        </div>
        <div class="form-actions">
          <button class="btn-primary"   onclick="window.saveRecord()">${isEditing ? 'Actualizar registro' : 'Guardar registro'}</button>
          <button class="btn-secondary" onclick="window.prevStep()">Atras</button>
        </div>`;
    }

    return `
    <div class="modal-overlay" onclick="window.closeModal()">
      <div class="modal" onclick="event.stopPropagation()">
        <div class="modal-header">
          <span class="modal-title">${isEditing ? 'Editar Registro' : 'Nuevo Registro'}</span>
          <button class="modal-close" onclick="window.closeModal()">${closeSVG}</button>
        </div>
        <div class="modal-body">
          ${stepper}
          ${body}
        </div>
      </div>
    </div>`;
}

function renderAddAppointmentModal() {
    const apt       = window.state.newAppointment;
    const isEditing = !!window.state.editingAppointmentId;

    const closeSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;

    return `
    <div class="modal-overlay" onclick="window.closeModal()">
      <div class="modal" onclick="event.stopPropagation()">
        <div class="modal-header">
          <span class="modal-title">${isEditing ? 'Editar cita' : 'Nueva cita'}</span>
          <button class="modal-close" onclick="window.closeModal()">${closeSVG}</button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group">
              <label>Fecha</label>
              <input type="date" id="apt-date" value="${apt.record_date}"/>
            </div>
            <div class="form-group">
              <label>Especialidad</label>
              <select id="apt-spec">
                <option value="">Seleccionar...</option>
                ${SPECIALTIES.map(s => `<option ${apt.specialty === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Hora</label>
              <input type="time" id="apt-time" value="${apt.scheduled_time}"/>
            </div>
            <div class="form-group">
              <label>Estado</label>
              <select id="apt-status">
                ${STATUSES.map(s => `<option ${apt.status === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="form-group full">
              <label>Lugar / Direccion</label>
              <input id="apt-place" placeholder="Cl. 106 #19-19, Bogota" value="${(apt.location || '').replace(/"/g, '&quot;')}"/>
            </div>
            <div class="form-group full">
              <label>Nota (opcional)</label>
              <input id="apt-note" placeholder="Documentos que llevar..." value="${(apt.reason || '').replace(/"/g, '&quot;')}"/>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn-primary"   onclick="window.saveAppointment()">${isEditing ? 'Actualizar' : 'Guardar'}</button>
            <button class="btn-secondary" onclick="window.closeModal()">Cancelar</button>
          </div>
        </div>
      </div>
    </div>`;
}

function renderAddBeneficiaryModal() {
    const closeSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;

    return `
    <div class="modal-overlay" onclick="window.closeModal()">
      <div class="modal" onclick="event.stopPropagation()">
        <div class="modal-header">
          <span class="modal-title">Nuevo beneficiario</span>
          <button class="modal-close" onclick="window.closeModal()">${closeSVG}</button>
        </div>
        <div class="modal-body">
          <p style="font-size:12px;color:var(--gray600);margin-bottom:14px;">Agrega a un familiar para gestionar su historial por separado.</p>
          <div class="form-group" style="margin-bottom:10px;">
            <label>Nombre Completo</label>
            <input id="ben-name" placeholder="Nombre Apellido"/>
          </div>
          <div class="form-group" style="margin-bottom:10px;">
            <label>Relacion</label>
            <select id="ben-relation">
              <option>Hijo/Hija</option>
              <option>Padre</option>
              <option>Madre</option>
              <option>Conyuge</option>
              <option>Hermano/Hermana</option>
              <option>Otro</option>
            </select>
          </div>
          <div class="form-group" style="margin-bottom:14px;">
            <label>Fecha de nacimiento</label>
            <input type="date" id="ben-dob"/>
          </div>
          <div class="form-actions">
            <button class="btn-primary"   onclick="window.saveBeneficiary()">Guardar</button>
            <button class="btn-secondary" onclick="window.closeModal()">Cancelar</button>
          </div>
        </div>
      </div>
    </div>`;
}
