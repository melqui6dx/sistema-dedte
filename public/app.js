// Estado global de la aplicación
let currentUser = null;
let currentPage = 1;
let currentFilters = {};
let charts = {};

// API Base URL
const API_BASE = '/api';

// Utility functions
function showLoading() {
    document.getElementById('loadingSpinner').style.display = 'block';
}

function hideLoading() {
    document.getElementById('loadingSpinner').style.display = 'none';
}

function showToast(message, type = 'success') {
    // Simple alert for now - could be replaced with a proper toast library
    if (type === 'error') {
        alert('Error: ' + message);
    } else {
        alert(message);
    }
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleString('es-ES');
}

function getStatusBadge(status) {
    const badges = {
        'pending': '<span class="badge bg-warning status-badge">Pendiente</span>',
        'in_progress': '<span class="badge bg-info status-badge">En Progreso</span>',
        'resolved': '<span class="badge bg-success status-badge">Resuelto</span>',
        'imported': '<span class="badge bg-secondary status-badge">Importado</span>'
    };
    return badges[status] || '<span class="badge bg-light status-badge">Desconocido</span>';
}

// API functions
async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        },
        ...options
    };

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, config);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Error en la petición');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Authentication
async function login(username, password) {
    try {
        const response = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });

        if (response.success) {
            localStorage.setItem('token', response.token);
            currentUser = response.user;
            showMainApp();
            return true;
        }
        return false;
    } catch (error) {
        throw error;
    }
}

async function logout() {
    try {
        await apiRequest('/auth/logout', { method: 'POST' });
    } catch (error) {
        console.error('Error during logout:', error);
    }
    
    localStorage.removeItem('token');
    currentUser = null;
    showLoginScreen();
}

async function verifyToken() {
    const token = localStorage.getItem('token');
    if (!token) {
        showLoginScreen();
        return false;
    }

    try {
        const response = await apiRequest('/auth/verify');
        if (response.success) {
            currentUser = response.user;
            showMainApp();
            return true;
        }
    } catch (error) {
        console.error('Token verification failed:', error);
    }
    
    localStorage.removeItem('token');
    showLoginScreen();
    return false;
}

// Screen management
function showLoginScreen() {
    document.getElementById('loginScreen').classList.remove('d-none');
    document.getElementById('mainApp').classList.add('d-none');
}

function showMainApp() {
    document.getElementById('loginScreen').classList.add('d-none');
    document.getElementById('mainApp').classList.remove('d-none');
    
    // Update user info
    document.getElementById('userInfo').textContent = `${currentUser.username} (${currentUser.role})`;
    
    // Load initial data
    loadDashboard();
}

// Navigation
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.add('d-none');
    });
    
    // Update navigation
    document.querySelectorAll('.sidebar .nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionName + 'Section').classList.remove('d-none');
    document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');
    
    // Load section data
    switch(sectionName) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'requests':
            loadRequests();
            loadFormOptions();
            break;
        case 'analytics':
            loadAnalytics();
            break;
        case 'import':
            // Import section doesn't need initial data loading
            break;
    }
}

// Dashboard
async function loadDashboard() {
    try {
        showLoading();
        const analytics = await apiRequest('/support/analytics/data');
        
        if (analytics.success) {
            updateStatsCards(analytics.data);
            updateDashboardCharts(analytics.data);
        }
    } catch (error) {
        showToast('Error cargando dashboard: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

function updateStatsCards(data) {
    const cards = [
        {
            title: 'Total Solicitudes',
            value: data.totales.total_solicitudes,
            icon: 'fas fa-ticket-alt',
            class: 'stats-card'
        },
        {
            title: 'Facultades',
            value: data.totales.total_facultades,
            icon: 'fas fa-university',
            class: 'stats-card-2'
        },
        {
            title: 'Roles',
            value: data.totales.total_roles,
            icon: 'fas fa-users',
            class: 'stats-card-3'
        },
        {
            title: 'Tipos de Problemas',
            value: data.totales.total_tipos_problemas,
            icon: 'fas fa-exclamation-triangle',
            class: 'stats-card-4'
        }
    ];

    const container = document.getElementById('statsCards');
    container.innerHTML = cards.map(card => `
        <div class="col-md-3 mb-3">
            <div class="card ${card.class} text-white">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h6 class="card-title">${card.title}</h6>
                            <h3 class="mb-0">${card.value}</h3>
                        </div>
                        <i class="${card.icon} fa-2x opacity-50"></i>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function updateDashboardCharts(data) {
    // Destroy existing charts
    Object.values(charts).forEach(chart => {
        if (chart) chart.destroy();
    });

    // Date chart
    const dateCtx = document.getElementById('dateChart').getContext('2d');
    charts.dateChart = new Chart(dateCtx, {
        type: 'line',
        data: {
            labels: data.por_fecha.map(item => new Date(item.fecha).toLocaleDateString('es-ES')),
            datasets: [{
                label: 'Solicitudes por día',
                data: data.por_fecha.map(item => item.total),
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Status chart
    const statusCtx = document.getElementById('statusChart').getContext('2d');
    charts.statusChart = new Chart(statusCtx, {
        type: 'doughnut',
        data: {
            labels: data.por_estado.map(item => item.status),
            datasets: [{
                data: data.por_estado.map(item => item.total),
                backgroundColor: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// Requests Management
async function loadRequests() {
    try {
        showLoading();
        
        const queryParams = new URLSearchParams({
            ...currentFilters,
            limit: 20,
            offset: (currentPage - 1) * 20
        });

        const response = await apiRequest(`/support?${queryParams}`);
        
        if (response.success) {
            updateRequestsTable(response.data);
            updatePagination(response.pagination);
        }
    } catch (error) {
        showToast('Error cargando solicitudes: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

function updateRequestsTable(requests) {
    const tbody = document.querySelector('#requestsTable tbody');
    
    tbody.innerHTML = requests.map(request => `
        <tr>
            <td>${request.submission_id}</td>
            <td>${formatDate(request.fecha)}</td>
            <td>${request.rol}</td>
            <td title="${request.facultad}">${request.facultad.length > 30 ? request.facultad.substring(0, 30) + '...' : request.facultad}</td>
            <td title="${request.problema}">${request.problema.length > 40 ? request.problema.substring(0, 40) + '...' : request.problema}</td>
            <td>${getStatusBadge(request.status)}</td>
            <td class="table-actions">
                <button class="btn btn-sm btn-outline-primary me-1" onclick="editRequest(${request.id})" title="Editar">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteRequest(${request.id})" title="Eliminar">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function updatePagination(pagination) {
    const container = document.getElementById('pagination');
    const totalPages = pagination.pages;
    
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }

    let paginationHtml = '<nav><ul class="pagination justify-content-center">';
    
    // Previous button
    paginationHtml += `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage - 1})">Anterior</a>
        </li>
    `;
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        paginationHtml += `
            <li class="page-item ${i === currentPage ? 'active' : ''}">
                <a class="page-link" href="#" onclick="changePage(${i})">${i}</a>
            </li>
        `;
    }
    
    // Next button
    paginationHtml += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage + 1})">Siguiente</a>
        </li>
    `;
    
    paginationHtml += '</ul></nav>';
    container.innerHTML = paginationHtml;
}

function changePage(page) {
    if (page < 1 || page === currentPage) return;
    currentPage = page;
    loadRequests();
}

async function loadFormOptions() {
    try {
        const response = await apiRequest('/support/options/all');
        
        if (response.success) {
            const { facultades, roles, problemas } = response.data;
            
            // Update form selects
            updateSelect('facultad', facultades, 'nombre');
            updateSelect('rol', roles, 'nombre');
            
            // Update filter selects
            updateSelect('filterFacultad', facultades, 'nombre');
            updateSelect('filterRol', roles, 'nombre');
        }
    } catch (error) {
        showToast('Error cargando opciones: ' + error.message, 'error');
    }
}

function updateSelect(selectId, options, textField, valueField = null) {
    const select = document.getElementById(selectId);
    const currentOptions = select.innerHTML;
    
    if (!valueField) valueField = textField;
    
    const newOptions = options.map(option => 
        `<option value="${option[valueField]}">${option[textField]}</option>`
    ).join('');
    
    // Keep the first option (usually "All" or empty option)
    const firstOption = select.querySelector('option:first-child');
    select.innerHTML = firstOption ? firstOption.outerHTML + newOptions : newOptions;
}

function applyFilters() {
    currentFilters = {
        facultad: document.getElementById('filterFacultad').value,
        rol: document.getElementById('filterRol').value,
        status: document.getElementById('filterStatus').value,
        problema: document.getElementById('filterProblema').value
    };
    
    // Remove empty filters
    Object.keys(currentFilters).forEach(key => {
        if (!currentFilters[key]) delete currentFilters[key];
    });
    
    currentPage = 1;
    loadRequests();
}

function openRequestModal(id = null) {
    const modal = new bootstrap.Modal(document.getElementById('requestModal'));
    const form = document.getElementById('requestForm');
    
    // Reset form
    form.reset();
    document.getElementById('requestId').value = '';
    
    if (id) {
        // Edit mode
        document.getElementById('requestModalTitle').textContent = 'Editar Solicitud';
        loadRequestForEdit(id);
    } else {
        // Create mode
        document.getElementById('requestModalTitle').textContent = 'Nueva Solicitud';
        // Set default date to now
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        document.getElementById('fecha').value = now.toISOString().slice(0, 16);
    }
    
    modal.show();
}

async function loadRequestForEdit(id) {
    try {
        const response = await apiRequest(`/support/${id}`);
        
        if (response.success) {
            const request = response.data;
            document.getElementById('requestId').value = request.id;
            document.getElementById('submissionId').value = request.submission_id;
            document.getElementById('respondentId').value = request.respondent_id;
            
            // Convert date to local datetime format
            const date = new Date(request.fecha);
            date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
            document.getElementById('fecha').value = date.toISOString().slice(0, 16);
            
            document.getElementById('rol').value = request.rol;
            document.getElementById('facultad').value = request.facultad;
            document.getElementById('carrera').value = request.carrera || '';
            document.getElementById('problema').value = request.problema;
            document.getElementById('status').value = request.status;
        }
    } catch (error) {
        showToast('Error cargando solicitud: ' + error.message, 'error');
    }
}

async function saveRequest() {
    try {
        const form = document.getElementById('requestForm');
        const formData = new FormData(form);
        
        const data = {
            submission_id: document.getElementById('submissionId').value,
            respondent_id: document.getElementById('respondentId').value,
            fecha: new Date(document.getElementById('fecha').value).toISOString(),
            rol: document.getElementById('rol').value,
            facultad: document.getElementById('facultad').value,
            carrera: document.getElementById('carrera').value,
            problema: document.getElementById('problema').value,
            status: document.getElementById('status').value
        };

        const requestId = document.getElementById('requestId').value;
        const endpoint = requestId ? `/support/${requestId}` : '/support';
        const method = requestId ? 'PUT' : 'POST';

        const response = await apiRequest(endpoint, {
            method,
            body: JSON.stringify(data)
        });

        if (response.success) {
            showToast(requestId ? 'Solicitud actualizada correctamente' : 'Solicitud creada correctamente');
            bootstrap.Modal.getInstance(document.getElementById('requestModal')).hide();
            loadRequests();
        }
    } catch (error) {
        showToast('Error guardando solicitud: ' + error.message, 'error');
    }
}

function editRequest(id) {
    openRequestModal(id);
}

async function deleteRequest(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar esta solicitud?')) {
        return;
    }

    try {
        const response = await apiRequest(`/support/${id}`, {
            method: 'DELETE'
        });

        if (response.success) {
            showToast('Solicitud eliminada correctamente');
            loadRequests();
        }
    } catch (error) {
        showToast('Error eliminando solicitud: ' + error.message, 'error');
    }
}

// Analytics
async function loadAnalytics() {
    try {
        showLoading();
        const response = await apiRequest('/support/analytics/data');
        
        if (response.success) {
            updateAnalyticsCharts(response.data);
        }
    } catch (error) {
        showToast('Error cargando analytics: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

function updateAnalyticsCharts(data) {
    // Faculty chart
    const facultadCtx = document.getElementById('facultadChart').getContext('2d');
    if (charts.facultadChart) charts.facultadChart.destroy();
    charts.facultadChart = new Chart(facultadCtx, {
        type: 'bar',
        data: {
            labels: data.por_facultad.map(item => item.facultad.length > 30 ? item.facultad.substring(0, 30) + '...' : item.facultad),
            datasets: [{
                label: 'Solicitudes',
                data: data.por_facultad.map(item => item.total),
                backgroundColor: '#667eea'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            scales: {
                x: {
                    beginAtZero: true
                }
            }
        }
    });

    // Role chart
    const rolCtx = document.getElementById('rolChart').getContext('2d');
    if (charts.rolChart) charts.rolChart.destroy();
    charts.rolChart = new Chart(rolCtx, {
        type: 'pie',
        data: {
            labels: data.por_rol.map(item => item.rol),
            datasets: [{
                data: data.por_rol.map(item => item.total),
                backgroundColor: ['#ff6b6b', '#4ecdc4', '#45b7d1']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });

    // Problem chart
    const problemCtx = document.getElementById('problemChart').getContext('2d');
    if (charts.problemChart) charts.problemChart.destroy();
    charts.problemChart = new Chart(problemCtx, {
        type: 'bar',
        data: {
            labels: data.por_problema.map(item => item.problema.length > 40 ? item.problema.substring(0, 40) + '...' : item.problema),
            datasets: [{
                label: 'Solicitudes',
                data: data.por_problema.map(item => item.total),
                backgroundColor: '#764ba2'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// CSV Import
async function importCSV() {
    const form = document.getElementById('csvImportForm');
    const fileInput = document.getElementById('csvFile');
    
    if (!fileInput.files[0]) {
        showToast('Por favor selecciona un archivo CSV', 'error');
        return;
    }

    try {
        showLoading();
        
        const formData = new FormData();
        formData.append('csvFile', fileInput.files[0]);

        const response = await fetch('/api/support/import/csv', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            document.getElementById('importResult').innerHTML = `
                <div class="alert alert-success">
                    <h6>Importación exitosa</h6>
                    <p>Registros procesados: ${data.data.processed}</p>
                    <p>Errores: ${data.data.errors}</p>
                </div>
            `;
            form.reset();
        } else {
            throw new Error(data.error);
        }
    } catch (error) {
        document.getElementById('importResult').innerHTML = `
            <div class="alert alert-danger">
                <h6>Error en la importación</h6>
                <p>${error.message}</p>
            </div>
        `;
    } finally {
        hideLoading();
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication on load
    verifyToken();

    // Login form
    document.getElementById('loginForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('loginError');
        
        try {
            await login(username, password);
        } catch (error) {
            errorDiv.textContent = error.message;
            errorDiv.style.display = 'block';
        }
    });

    // Navigation
    document.querySelectorAll('.sidebar .nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            showSection(section);
        });
    });

    // CSV Import form
    document.getElementById('csvImportForm').addEventListener('submit', function(e) {
        e.preventDefault();
        importCSV();
    });

    // Filter inputs
    document.getElementById('filterProblema').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            applyFilters();
        }
    });
});

// Make functions globally available
window.logout = logout;
window.showSection = showSection;
window.applyFilters = applyFilters;
window.changePage = changePage;
window.openRequestModal = openRequestModal;
window.saveRequest = saveRequest;
window.editRequest = editRequest;
window.deleteRequest = deleteRequest;