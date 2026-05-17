window.state = {
    token:       localStorage.getItem('medtrack_token') || null,
    currentUser: JSON.parse(localStorage.getItem('medtrack_user') || 'null'),

    view:          'login',
    tab:           'timeline',
    showingDetail: false,
    currentDetailRecord: null,
    modalOpen:     null,

    filterYear: 'all',
    filterSpec: 'all',
    filterType: 'all',

    activeBeneficiaryId: null,
    beneficiaries: [],
    records:       [],
    appointments:  [],
    summary:       { years: [] },

    step:      1,
    newRecord: {
        record_date:    '',
        specialty:      '',
        visit_type:     'Consulta medica',
        reason:         '',
        result:         '',
        notes:          '',
        scheduled_time: '',
        location:       '',
        status:         '',
        tag_ids:        [],
        file_base64:    null,
        file_name:      null,
        file_mime:      null
    },
    editingRecordId: null,

    newAppointment: {
        record_date:    '',
        specialty:      '',
        scheduled_time: '09:00',
        status:         'pendiente',
        location:       '',
        reason:         ''
    },
    editingAppointmentId: null,

    loading: false
};

function setState(updates) {
    Object.assign(window.state, updates);
    if (updates.token !== undefined) {
        if (updates.token) localStorage.setItem('medtrack_token', updates.token);
        else localStorage.removeItem('medtrack_token');
    }
    if (updates.currentUser !== undefined) {
        if (updates.currentUser) localStorage.setItem('medtrack_user', JSON.stringify(updates.currentUser));
        else localStorage.removeItem('medtrack_user');
    }
    if (window.renderApp) window.renderApp();
}

window.setState = setState;
