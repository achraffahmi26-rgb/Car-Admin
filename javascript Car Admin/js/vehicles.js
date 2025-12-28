/**
 * Vehicles Management Script
 * Handles CRUD operations for vehicles
 */

let vehicles = [];
let currentSortColumn = null;
let sortDirection = 'asc';

// Load vehicles from localStorage
function loadVehicles() {
    vehicles = JSON.parse(localStorage.getItem('vehicles') || '[]');
    renderVehicles();
}

// Save vehicles to localStorage
function saveVehicles() {
    localStorage.setItem('vehicles', JSON.stringify(vehicles));
    loadVehicles();
}

// Render vehicles table
function renderVehicles(filteredVehicles = null) {
    const tbody = document.getElementById('vehiclesTableBody');
    const noVehicles = document.getElementById('noVehicles');
    const dataToRender = filteredVehicles || vehicles;
    
    if (dataToRender.length === 0) {
        tbody.innerHTML = '';
        noVehicles.style.display = 'block';
        return;
    }
    
    noVehicles.style.display = 'none';
    tbody.innerHTML = dataToRender.map(vehicle => `
        <tr>
            <td><strong>${vehicle.make}</strong></td>
            <td>${vehicle.model}</td>
            <td>${vehicle.year}</td>
            <td><code class="text-primary">${vehicle.licensePlate}</code></td>
            <td><strong class="text-success">${formatCurrency(vehicle.price)}</strong></td>
            <td>
                <span class="badge bg-${getStatusColor(vehicle.status)}">${vehicle.status}</span>
            </td>
            <td>
                <div class="d-flex gap-2">
                    <button class="btn btn-primary btn-action-edit" onclick="editVehicle('${vehicle.id}')" title="Edit Vehicle">
                        <i class="bi bi-pencil-fill me-1"></i>Edit
                    </button>
                    <button class="btn btn-danger btn-action-delete" onclick="deleteVehicle('${vehicle.id}')" title="Delete Vehicle">
                        <i class="bi bi-trash-fill me-1"></i>Delete
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Get status color for badge
// Disponible = green, Loué = yellow, Vendu = red
function getStatusColor(status) {
    const colors = {
        'Disponible': 'success',  // Green
        'Loué': 'warning',        // Yellow
        'Vendu': 'danger'         // Red
    };
    return colors[status] || 'secondary';
}

// Open vehicle modal for adding
function openVehicleModal() {
    document.getElementById('vehicleModalTitle').textContent = 'Add New Vehicle';
    document.getElementById('vehicleForm').reset();
    document.getElementById('vehicleId').value = '';
}

// Edit vehicle
function editVehicle(id) {
    const vehicle = vehicles.find(v => v.id === id);
    if (!vehicle) return;
    
    document.getElementById('vehicleModalTitle').textContent = 'Edit Vehicle';
    document.getElementById('vehicleId').value = vehicle.id;
    document.getElementById('make').value = vehicle.make;
    document.getElementById('model').value = vehicle.model;
    document.getElementById('year').value = vehicle.year;
    document.getElementById('licensePlate').value = vehicle.licensePlate;
    document.getElementById('color').value = vehicle.color || '';
    document.getElementById('price').value = vehicle.price;
    document.getElementById('status').value = vehicle.status;
    document.getElementById('description').value = vehicle.description || '';
    
    // Open modal
    const modal = new bootstrap.Modal(document.getElementById('vehicleModal'));
    modal.show();
}

// Save vehicle (create or update)
function saveVehicle() {
    const form = document.getElementById('vehicleForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const id = document.getElementById('vehicleId').value;
    const vehicleData = {
        make: document.getElementById('make').value,
        model: document.getElementById('model').value,
        year: parseInt(document.getElementById('year').value),
        licensePlate: document.getElementById('licensePlate').value,
        color: document.getElementById('color').value,
        price: parseFloat(document.getElementById('price').value),
        status: document.getElementById('status').value,
        description: document.getElementById('description').value
    };
    
    if (id) {
        // Update existing
        const index = vehicles.findIndex(v => v.id === id);
        if (index !== -1) {
            vehicles[index] = { ...vehicles[index], ...vehicleData };
        }
    } else {
        // Create new
        vehicleData.id = generateId();
        vehicleData.createdAt = new Date().toISOString();
        vehicles.push(vehicleData);
    }
    
    saveVehicles();
    
    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('vehicleModal'));
    modal.hide();
}

// Delete vehicle
function deleteVehicle(id) {
    if (confirm('Are you sure you want to delete this vehicle?')) {
        vehicles = vehicles.filter(v => v.id !== id);
        saveVehicles();
    }
}

// Search and filter vehicles
function searchVehicles() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filterStatus = document.getElementById('filterSelect').value;
    
    let filtered = vehicles.filter(vehicle => {
        const matchesSearch = !searchTerm || 
            vehicle.make.toLowerCase().includes(searchTerm) ||
            vehicle.model.toLowerCase().includes(searchTerm) ||
            vehicle.licensePlate.toLowerCase().includes(searchTerm) ||
            vehicle.year.toString().includes(searchTerm);
        
        const matchesFilter = !filterStatus || vehicle.status === filterStatus;
        
        return matchesSearch && matchesFilter;
    });
    
    renderVehicles(filtered);
}

// Sort table
function sortTable(column) {
    if (currentSortColumn === column) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        currentSortColumn = column;
        sortDirection = 'asc';
    }
    
    vehicles.sort((a, b) => {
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
    
    renderVehicles();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadVehicles();
    
    // Add event listeners for search and filter
    document.getElementById('searchInput').addEventListener('input', searchVehicles);
    document.getElementById('filterSelect').addEventListener('change', searchVehicles);
});

