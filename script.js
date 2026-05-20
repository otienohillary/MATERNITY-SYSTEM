// ============================================
// API CONFIGURATION (Connect to Backend)
// ============================================
const API_BASE = 'http://localhost/maternity_system/backend/';

// ============================================
// SHOW FLOATING MESSAGE
// ============================================
function showMessage(message, type = 'success') {
    const div = document.createElement('div');
    div.className = `alert alert-floating alert-${type === 'success' ? 'success' : 'danger'} shadow`;
    div.innerHTML = `<i class="bi bi-${type === 'success' ? 'check-circle-fill' : 'exclamation-triangle-fill'} me-2"></i> ${message}`;
    div.style.background = type === 'success' ? '#28a745' : '#dc3545';
    div.style.color = 'white';
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 4000);
}

// ============================================
// API CALLS TO BACKEND
// ============================================

// Register patient
async function registerPatient(data) {
    const response = await fetch(API_BASE + 'register.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return await response.json();
}

// Login patient
async function login(patientNo, password) {
    const response = await fetch(API_BASE + 'login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientNo, password })
    });
    return await response.json();
}

// Book appointment
async function bookAppointment(data) {
    const response = await fetch(API_BASE + 'appointments.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return await response.json();
}

// Load all appointments
async function loadAppointments() {
    const response = await fetch(API_BASE + 'appointments.php');
    return await response.json();
}

// Cancel appointment
async function cancelAppointment(id) {
    const response = await fetch(API_BASE + 'appointments.php/' + id, {
        method: 'DELETE'
    });
    return await response.json();
}

// Record ANC visit
async function recordANC(data) {
    const response = await fetch(API_BASE + 'anc_records.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return await response.json();
}

// Load dashboard data
async function loadDashboard() {
    const response = await fetch(API_BASE + 'dashboard.php');
    return await response.json();
}

// ============================================
// UI RENDERING FUNCTIONS
// ============================================

// Render appointments table
async function renderAppointmentsTable() {
    const appointments = await loadAppointments();
    const tbody = document.getElementById('appointmentsList');
    if (!tbody) return;
    
    if (appointments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No appointments found</td></tr>';
        return;
    }
    
    tbody.innerHTML = appointments.map(app => `
        <tr>
            <td>${app.id}</td>
            <td>${app.patient_name}</td>
            <td>${app.phone}</td>
            <td>${app.visit_type}</td>
            <td>${app.appointment_date}</td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="cancelAppointmentAndRefresh(${app.id})">
                    Cancel
                </button>
            </td>
        </tr>
    `).join('');
}

// Cancel appointment and refresh
window.cancelAppointmentAndRefresh = async function(id) {
    await cancelAppointment(id);
    await renderAppointmentsTable();
    showMessage('Appointment cancelled', 'danger');
};

// Render dashboard data
async function renderDashboardData() {
    const data = await loadDashboard();
    
    document.getElementById('statsData').innerHTML = `
        <p><strong>👩 Total Mothers:</strong> ${data.stats.totalMothers}</p>
        <p><strong>📋 Total ANC Visits:</strong> ${data.stats.totalAncVisits}</p>
        <p><strong>📅 Upcoming Visits:</strong> ${data.stats.upcomingVisits}</p>
    `;
    
    document.getElementById('dashboardPatients').innerHTML = data.patients.map(p => `
        <tr>
            <td><strong>${p.name}</strong><br>
            <small class="text-muted">Last ANC: ${p.last_anc || 'N/A'} | Next: ${p.next_visit || 'N/A'} | Visits: ${p.anc_count || 0}</small>
            </td>
        </tr>
    `).join('');
    
    const select = document.getElementById('ancPatientSelect');
    if (select) {
        select.innerHTML = '<option value="">Select Mother</option>' + 
            data.patients.map(p => `<option value="${p.patient_no}">${p.name}</option>`).join('');
    }
}

// ============================================
// NAVIGATION
// ============================================
function showSection(sectionId) {
    document.querySelectorAll('.section-content').forEach(sec => {
        sec.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionId + 'Section');
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    if (sectionId === 'appointments') renderAppointmentsTable();
    if (sectionId === 'dashboard') renderDashboardData();
}

// Logout
function logout() {
    sessionStorage.removeItem('loggedInPatient');
    showMessage('Logged out successfully', 'info');
    showSection('home');
}

// Render services list
function renderServices() {
    const services = [
        { name: 'Antenatal Care', icon: 'bi-heart-pulse', desc: 'Regular checkups and monitoring during pregnancy' },
        { name: 'Labor & Delivery', icon: 'bi-bandaid', desc: 'Safe childbirth services with skilled midwives' },
        { name: 'Postnatal Care', icon: 'bi-people', desc: 'Care for mother and baby after delivery' },
        { name: 'Immunization', icon: 'bi-syringe', desc: 'Vaccination services for newborns' },
        { name: 'Lab Services', icon: 'bi-microscope', desc: 'Diagnostic testing and screenings' },
        { name: 'SMS Notifications', icon: 'bi-chat-dots', desc: 'Appointment reminders via text message' }
    ];
    
    const container = document.getElementById('servicesList');
    if (container) {
        container.innerHTML = services.map(s => `
            <div class="col-md-4 mb-3">
                <div class="card service-card h-100" onclick="showSection('appointments')">
                    <i class="bi ${s.icon} fs-1 text-success"></i>
                    <h5 class="mt-2">${s.name}</h5>
                    <p class="text-muted small">${s.desc}</p>
                </div>
            </div>
        `).join('');
    }
}

// ============================================
// EVENT LISTENERS
// ============================================

// Registration form
document.getElementById('patientRegForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const result = await registerPatient({
        name: document.getElementById('regName').value,
        age: document.getElementById('regAge').value,
        gender: document.getElementById('regGender').value,
        phone: document.getElementById('regPhone').value,
        address: document.getElementById('regAddress').value,
        password: document.getElementById('regPassword').value
    });
    showMessage(result.message, result.success ? 'success' : 'danger');
    if (result.success) {
        document.getElementById('patientRegForm').reset();
        showSection('home');
    }
});

// Appointment form
document.getElementById('appointmentForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const result = await bookAppointment({
        patientName: document.getElementById('appPatientName').value,
        phone: document.getElementById('appPhone').value,
        visitType: document.getElementById('visitType').value,
        appointmentDate: document.getElementById('appDate').value
    });
    showMessage(result.message, 'success');
    await renderAppointmentsTable();
    e.target.reset();
});

// ANC record form
document.getElementById('ancRecordForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const result = await recordANC({
        patientNo: document.getElementById('ancPatientSelect').value,
        lastANCdate: document.getElementById('lastANCdate').value,
        nextVisitDate: document.getElementById('nextANCvisit').value
    });
    showMessage(result.message, 'success');
    await renderDashboardData();
    e.target.reset();
});

// Login button
document.getElementById('doLoginBtn')?.addEventListener('click', async () => {
    const result = await login(
        document.getElementById('loginPatientNo').value,
        document.getElementById('loginPassword').value
    );
    if (result.success) {
        showMessage(result.message, 'success');
        bootstrap.Modal.getInstance(document.getElementById('loginModal')).hide();
        sessionStorage.setItem('loggedInPatient', JSON.stringify(result));
        showSection('dashboard');
    } else {
        document.getElementById('loginError').innerText = result.message;
        showMessage(result.message, 'danger');
    }
});

// ============================================
// INITIALIZATION (When page loads)
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    showSection('home');
    renderServices();
    renderAppointmentsTable();
});