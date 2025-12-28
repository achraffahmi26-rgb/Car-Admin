/**
 * Clients Management Script
 * Handles CRUD operations for clients
 */

let clients = [];
let currentSortColumn = null;
let sortDirection = 'asc';

// Load clients from localStorage
function loadClients() {
    clients = JSON.parse(localStorage.getItem('clients') || '[]');
    renderClients();
}

// Save clients to localStorage
function saveClients() {
    localStorage.setItem('clients', JSON.stringify(clients));
    loadClients();
}

// Render clients table
function renderClients(filteredClients = null) {
    const tbody = document.getElementById('clientsTableBody');
    const noClients = document.getElementById('noClients');
    const dataToRender = filteredClients || clients;
    
    if (dataToRender.length === 0) {
        tbody.innerHTML = '';
        noClients.style.display = 'block';
        return;
    }
    
    noClients.style.display = 'none';
    tbody.innerHTML = dataToRender.map(client => `
        <tr>
            <td><strong>${client.name}</strong></td>
            <td>${client.email}</td>
            <td>${client.phone}</td>
            <td>${client.address || '-'}</td>
            <td><code class="text-primary">${client.licenseNumber}</code></td>
            <td>
                <div class="d-flex gap-2">
                    <button class="btn btn-primary btn-action-edit" onclick="editClient('${client.id}')" title="Edit Client">
                        <i class="bi bi-pencil-fill me-1"></i>Edit
                    </button>
                    <button class="btn btn-danger btn-action-delete" onclick="deleteClient('${client.id}')" title="Delete Client">
                        <i class="bi bi-trash-fill me-1"></i>Delete
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Open client modal for adding
function openClientModal() {
    document.getElementById('clientModalTitle').textContent = 'Add New Client';
    document.getElementById('clientForm').reset();
    document.getElementById('clientId').value = '';
}

// Edit client
function editClient(id) {
    const client = clients.find(c => c.id === id);
    if (!client) return;
    
    document.getElementById('clientModalTitle').textContent = 'Edit Client';
    document.getElementById('clientId').value = client.id;
    document.getElementById('name').value = client.name;
    document.getElementById('email').value = client.email;
    document.getElementById('phone').value = client.phone;
    document.getElementById('address').value = client.address || '';
    document.getElementById('licenseNumber').value = client.licenseNumber;
    document.getElementById('licenseExpiry').value = client.licenseExpiry || '';
    
    // Open modal
    const modal = new bootstrap.Modal(document.getElementById('clientModal'));
    modal.show();
}

// Save client (create or update)
function saveClient() {
    const form = document.getElementById('clientForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const id = document.getElementById('clientId').value;
    const clientData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        licenseNumber: document.getElementById('licenseNumber').value,
        licenseExpiry: document.getElementById('licenseExpiry').value
    };
    
    if (id) {
        // Update existing
        const index = clients.findIndex(c => c.id === id);
        if (index !== -1) {
            clients[index] = { ...clients[index], ...clientData };
        }
    } else {
        // Create new
        clientData.id = generateId();
        clientData.createdAt = new Date().toISOString();
        clients.push(clientData);
    }
    
    saveClients();
    
    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('clientModal'));
    modal.hide();
}

// Delete client
function deleteClient(id) {
    // Check if client has active contracts
    const contracts = JSON.parse(localStorage.getItem('contracts') || '[]');
    const hasActiveContracts = contracts.some(c => c.clientId === id && c.status === 'Active');
    
    if (hasActiveContracts) {
        alert('Cannot delete client with active contracts!');
        return;
    }
    
    if (confirm('Are you sure you want to delete this client?')) {
        clients = clients.filter(c => c.id !== id);
        saveClients();
    }
}

// Search clients
function searchClients() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    const filtered = clients.filter(client => {
        return !searchTerm || 
            client.name.toLowerCase().includes(searchTerm) ||
            client.email.toLowerCase().includes(searchTerm) ||
            client.phone.includes(searchTerm) ||
            client.licenseNumber.toLowerCase().includes(searchTerm);
    });
    
    renderClients(filtered);
}

// Sort table
function sortTable(column) {
    if (currentSortColumn === column) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        currentSortColumn = column;
        sortDirection = 'asc';
    }
    
    clients.sort((a, b) => {
        let aVal = a[column];
        let bVal = b[column];
        
        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }
        
        if (sortDirection === 'asc') {
            return aVal > bVal ? 1 : -1;
        } else {
            return aVal < bVal ? 1 : -1;
        }
    });
    
    renderClients();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadClients();
    
    // Add event listener for search
    document.getElementById('searchInput').addEventListener('input', searchClients);
});

