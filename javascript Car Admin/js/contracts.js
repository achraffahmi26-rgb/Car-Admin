/**
 * Gestion des contrats Script
 * Handles CRUD operations for contracts
 */

let contracts = [];
let currentSortColumn = null;
let sortDirection = 'asc';

// Load contracts from localStorage
function loadContracts() {
    contracts = readStore('contracts');
    renderContracts();
}

// Save contracts to localStorage
function saveContracts() {
    localStorage.setItem('contracts', JSON.stringify(contracts));
    loadContracts();
}

// Render contracts table
function renderContracts(filteredContracts = null) {
    const tbody = document.getElementById('contractsTableBody');
    const noContracts = document.getElementById('noContracts');
    const dataToRender = filteredContracts || contracts;
    
    if (dataToRender.length === 0) {
        tbody.innerHTML = '';
        noContracts.style.display = 'block';
        return;
    }
    
    noContracts.style.display = 'none';
    tbody.innerHTML = dataToRender.map(contract => {
        // Determine status badge color
        let statusClass = 'secondary';
        if (contract.status === 'Active') {
            statusClass = 'success';
        } else if (contract.status === 'Completed') {
            statusClass = 'info';
        } else if (contract.status === 'Cancelled') {
            statusClass = 'danger';
        } else if (contract.status === 'Expired') {
            statusClass = 'warning';
        } else if (contract.status === 'Pending') {
            statusClass = 'warning';
        }
        
        return `
            <tr>
                <td><code class="text-primary">${escapeHtml(contract.contractNumber)}</code></td>
                <td><strong>${escapeHtml(contract.clientName)}</strong></td>
                <td>${escapeHtml(contract.vehicleInfo)}</td>
                <td>${formatDate(contract.startDate)}</td>
                <td>${formatDate(contract.endDate)}</td>
                <td><strong class="text-success">${formatCurrency(contract.totalAmount)}</strong></td>
                <td><span class="badge bg-${statusClass}">${escapeHtml(statusLabel(contract.status))}</span></td>
                <td>
                    <div class="d-flex gap-2">
                        <button class="btn btn-primary btn-action-edit" onclick="editContract(decodeURIComponent('${encodeURIComponent(contract.id)}'))" title="Modifier le contrat">
                            <i class="bi bi-pencil-fill me-1"></i>Modifier
                        </button>
                        <button class="btn btn-danger btn-action-delete" onclick="deleteContract(decodeURIComponent('${encodeURIComponent(contract.id)}'))" title="Supprimer le contrat">
                            <i class="bi bi-trash-fill me-1"></i>Supprimer
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Load clients and vehicles for dropdowns
function loadDropdowns() {
    const clients = readStore('clients');
    const vehicles = readStore('vehicles');
    
    const clientSelect = document.getElementById('clientId');
    const vehicleSelect = document.getElementById('vehicleId');
    
    // Populate clients dropdown
    clientSelect.innerHTML = '<option value="">Choisir un client</option>' +
        clients.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)} (${escapeHtml(c.email)})</option>`).join('');
    
    // Populate vehicles dropdown (only available vehicles - Disponible)
    vehicleSelect.innerHTML = '<option value="">Choisir un véhicule</option>' +
        vehicles
            .filter(v => v.status === 'Disponible')
            .map(v => `<option value="${escapeHtml(v.id)}" data-price="${escapeHtml(v.price)}">${escapeHtml(v.make)} ${escapeHtml(v.model)} ${escapeHtml(v.year)} - ${escapeHtml(v.licensePlate)}</option>`).join('');
}

// Calculate total amount
function calculateTotalAmount() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const dailyRate = parseFloat(document.getElementById('dailyRate').value) || 0;
    
    const endInput = document.getElementById('endDate');
    const reversed = startDate && endDate && new Date(endDate) < new Date(startDate);
    endInput.min = startDate || '';
    endInput.setCustomValidity(reversed ? 'La date de fin doit être postérieure ou égale à la date de début.' : '');
    if (startDate && endDate && dailyRate && !reversed) {
        const days = calculateDays(startDate, endDate);
        const total = days * dailyRate;
        document.getElementById('totalAmountDisplay').textContent = formatCurrency(total);
    } else {
        document.getElementById('totalAmountDisplay').textContent = formatCurrency(0);
    }
}

// Open contract modal for adding
function openContractModal() {
    document.getElementById('contractModalTitle').textContent = 'Créer un contrat';
    document.getElementById('contractForm').reset();
    document.getElementById('contractId').value = '';
    document.getElementById('totalAmountDisplay').textContent = formatCurrency(0);
    loadDropdowns();
    
    // Add event listeners for calculation
    document.getElementById('startDate').addEventListener('change', calculateTotalAmount);
    document.getElementById('endDate').addEventListener('change', calculateTotalAmount);
    document.getElementById('dailyRate').addEventListener('input', calculateTotalAmount);
    
    // Auto-fill daily rate when vehicle is selected
    document.getElementById('vehicleId').addEventListener('change', function() {
        const selectedOption = this.options[this.selectedIndex];
        const price = selectedOption.getAttribute('data-price');
        if (price) {
            document.getElementById('dailyRate').value = price;
            calculateTotalAmount();
        }
    });
}

// Edit contract
function editContract(id) {
    const contract = contracts.find(c => c.id === id);
    if (!contract) return;
    
    document.getElementById('contractModalTitle').textContent = 'Modifier le contrat';
    document.getElementById('contractId').value = contract.id;
    loadDropdowns();
    
    // Set values after dropdowns are loaded
    setTimeout(() => {
        document.getElementById('clientId').value = contract.clientId;
        document.getElementById('vehicleId').value = contract.vehicleId;
        document.getElementById('startDate').value = contract.startDate;
        document.getElementById('endDate').value = contract.endDate;
        document.getElementById('dailyRate').value = contract.dailyRate;
        document.getElementById('status').value = contract.status;
        document.getElementById('notes').value = contract.notes || '';
        calculateTotalAmount();
    }, 100);
    
    // Open modal
    const modal = new bootstrap.Modal(document.getElementById('contractModal'));
    modal.show();
}

// Save contract (create or update)
function saveContract() {
    const form = document.getElementById('contractForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const id = document.getElementById('contractId').value;
    const clientId = document.getElementById('clientId').value;
    const vehicleId = document.getElementById('vehicleId').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const dailyRate = parseFloat(document.getElementById('dailyRate').value);
    const status = document.getElementById('status').value;
    const notes = document.getElementById('notes').value;
    
    // Validate dates
    if (new Date(endDate) < new Date(startDate)) {
        alert('La date de fin doit être postérieure ou égale à la date de début !');
        return;
    }
    
    // Get client and vehicle info
    const clients = readStore('clients');
    const vehicles = readStore('vehicles');
    
    const client = clients.find(c => c.id === clientId);
    const vehicle = vehicles.find(v => v.id === vehicleId);
    
    if (!client || !vehicle) {
        alert('Veuillez choisir un client et un véhicule valides !');
        return;
    }
    
    const days = calculateDays(startDate, endDate);
    const totalAmount = days * dailyRate;
    
    const contractData = {
        clientId: clientId,
        vehicleId: vehicleId,
        clientName: client.name,
        vehicleInfo: `${vehicle.make} ${vehicle.model} ${vehicle.year}`,
        startDate: startDate,
        endDate: endDate,
        dailyRate: dailyRate,
        totalAmount: totalAmount,
        status: status,
        notes: notes
    };
    
    if (id) {
        // Update existing contract
        const index = contracts.findIndex(c => c.id === id);
        if (index !== -1) {
            const oldContract = contracts[index];
            contractData.contractNumber = oldContract.contractNumber;
            contracts[index] = { ...contracts[index], ...contractData };
            
            // Handle vehicle status change on contract update
            const vehicleIndex = vehicles.findIndex(v => v.id === vehicleId);
            if (vehicleIndex !== -1) {
                // If contract status changed to Active, set vehicle to Loué
                if (status === 'Active' && oldContract.status !== 'Active') {
                    vehicles[vehicleIndex].status = 'Loué';
                }
                // If contract status changed from Active to Completed/Cancelled, set vehicle to Disponible
                else if (oldContract.status === 'Active' && (status === 'Completed' || status === 'Cancelled')) {
                    vehicles[vehicleIndex].status = 'Disponible';
                }
                // If contract is Active, ensure vehicle is Loué
                else if (status === 'Active') {
                    vehicles[vehicleIndex].status = 'Loué';
                }
                localStorage.setItem('vehicles', JSON.stringify(vehicles));
            }
        }
    } else {
        // Create new contract
        contractData.id = generateId();
        contractData.contractNumber = 'CNT-' + Date.now().toString().slice(-6);
        contractData.createdAt = new Date().toISOString();
        contracts.push(contractData);
        
        // Update vehicle status to Loué if contract is Active
        if (status === 'Active') {
            const vehicleIndex = vehicles.findIndex(v => v.id === vehicleId);
            if (vehicleIndex !== -1) {
                vehicles[vehicleIndex].status = 'Loué';
                localStorage.setItem('vehicles', JSON.stringify(vehicles));
            }
        }
    }
    
    saveContracts();
    
    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('contractModal'));
    modal.hide();
}

// Delete contract
function deleteContract(id) {
    if (confirm('Supprimer définitivement ce contrat ?')) {
        contracts = contracts.filter(c => c.id !== id);
        saveContracts();
    }
}

// Search and filter contracts
function searchContracts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filterStatus = document.getElementById('filterSelect').value;
    
    let filtered = contracts.filter(contract => {
        const matchesSearch = !searchTerm || 
            contract.contractNumber.toLowerCase().includes(searchTerm) ||
            contract.clientName.toLowerCase().includes(searchTerm) ||
            contract.vehicleInfo.toLowerCase().includes(searchTerm);
        
        const matchesFilter = !filterStatus || contract.status === filterStatus;
        
        return matchesSearch && matchesFilter;
    });
    
    renderContracts(filtered);
}

// Sort table
function sortTable(column) {
    if (currentSortColumn === column) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        currentSortColumn = column;
        sortDirection = 'asc';
    }
    
    contracts.sort((a, b) => {
        let aVal = a[column];
        let bVal = b[column];
        
        // Handle date sorting
        if (column.includes('Date')) {
            aVal = new Date(aVal);
            bVal = new Date(bVal);
        } else if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }
        
        if (sortDirection === 'asc') {
            return aVal > bVal ? 1 : -1;
        } else {
            return aVal < bVal ? 1 : -1;
        }
    });
    
    renderContracts();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadContracts();
    
    // Add event listeners for search and filter
    document.getElementById('searchInput').addEventListener('input', searchContracts);
    document.getElementById('filterSelect').addEventListener('change', searchContracts);
});

