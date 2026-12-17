/**
 * Dashboard Page Script
 * Displays statistics, charts, and recent activity
 */

let vehicleStatusChart = null;
let monthlyRevenueChart = null;

// Load dashboard statistics
function loadDashboardStats() {
    // Get data from localStorage
    const vehicles = readStore('vehicles');
    const clients = readStore('clients');
    const contracts = readStore('contracts');
    
    // Update statistics cards
    document.getElementById('totalVehicles').textContent = vehicles.length;
    document.getElementById('totalClients').textContent = clients.length;
    
    // Count vehicles by status
    const available = vehicles.filter(v => v.status === 'Disponible').length;
    const rented = vehicles.filter(v => v.status === 'Loué').length;
    const sold = vehicles.filter(v => v.status === 'Vendu').length;
    
    document.getElementById('availableVehicles').textContent = available;
    
    // Update vehicle breakdown text
    const breakdown = `${available} disponibles, ${rented} loués, ${sold} vendus`;
    document.getElementById('vehicleBreakdown').textContent = breakdown;
    
    // Count active contracts (affiché dans la carte « Contrats actifs »)
    const activeContracts = contracts.filter(c => c.status === 'Active').length;
    const activeEl = document.getElementById('activeContracts');
    if (activeEl) activeEl.textContent = activeContracts;
    
    // Calculate total revenue
    const totalRevenue = contracts
        .filter(c => c.status === 'Active' || c.status === 'Completed')
        .reduce((sum, c) => sum + (parseFloat(c.totalAmount) || 0), 0);
    document.getElementById('totalRevenue').textContent = formatCurrency(totalRevenue);
    
    // Load charts
    loadVehicleStatusChart(vehicles);
    loadMonthlyRevenueChart(contracts);
    
    // Load recent contracts
    loadRecentContracts(contracts);
    
    // Update welcome message
    updateWelcomeMessage();
}

// Load vehicle status pie chart
function loadVehicleStatusChart(vehicles) {
    const ctx = document.getElementById('vehicleStatusChart');
    if (!ctx) return;
    
    // Count vehicles by status
    const statusCounts = {
        'Disponible': vehicles.filter(v => v.status === 'Disponible').length,
        'Loué': vehicles.filter(v => v.status === 'Loué').length,
        'Vendu': vehicles.filter(v => v.status === 'Vendu').length
    };
    
    // Destroy existing chart if it exists
    if (vehicleStatusChart) {
        vehicleStatusChart.destroy();
    }
    
    vehicleStatusChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Disponible', 'Loué', 'Vendu'],
            datasets: [{
                label: 'Véhicules',
                data: [statusCounts['Disponible'], statusCounts['Loué'], statusCounts['Vendu']],
                backgroundColor: [
                    'rgba(21, 128, 61, 0.85)',  // vert = Disponible
                    'rgba(217, 119, 6, 0.85)',  // ambre = Loué
                    'rgba(55, 65, 81, 0.9)'     // charbon = Vendu
                ],
                borderColor: [
                    'rgba(21, 128, 61, 1)',
                    'rgba(217, 119, 6, 1)',
                    'rgba(31, 41, 55, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Load monthly revenue bar chart
function loadMonthlyRevenueChart(contracts) {
    const ctx = document.getElementById('monthlyRevenueChart');
    if (!ctx) return;
    
    // Get current date
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    
    // Initialize monthly revenue array (last 6 months)
    const monthlyRevenue = [];
    const monthLabels = [];
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date(currentYear, currentMonth - i, 1);
        const monthName = date.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
        monthLabels.push(monthName);
        
        // Calculate revenue for this month
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);
        
        const monthRevenue = contracts
            .filter(c => {
                const contractDate = new Date(c.startDate);
                return contractDate >= monthStart && contractDate <= monthEnd &&
                       (c.status === 'Active' || c.status === 'Completed');
            })
            .reduce((sum, c) => sum + (parseFloat(c.totalAmount) || 0), 0);
        
        monthlyRevenue.push(monthRevenue);
    }
    
    // Destroy existing chart if it exists
    if (monthlyRevenueChart) {
        monthlyRevenueChart.destroy();
    }
    
    monthlyRevenueChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: monthLabels,
            datasets: [{
                label: 'Revenu (MAD)',
                data: monthlyRevenue,
                backgroundColor: 'rgba(190, 18, 60, 0.82)',
                borderColor: 'rgba(159, 18, 57, 1)',
                borderWidth: 2,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return 'Revenu : ' + formatCurrency(context.parsed.y);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value.toLocaleString('fr-FR') + ' MAD';
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// Load recent contracts
function loadRecentContracts(contracts) {
    const recentContractsDiv = document.getElementById('recentContracts');
    
    // Sort by date (most recent first) and take top 5
    const recent = contracts
        .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))
        .slice(0, 5);
    
    if (recent.length === 0) {
        recentContractsDiv.innerHTML = '<p class="text-muted text-center py-3 mb-0">Aucun contrat récent</p>';
        return;
    }
    
    recentContractsDiv.innerHTML = recent.map(contract => {
        const statusClass = contract.status === 'Active' ? 'success' : 
                           contract.status === 'Completed' ? 'info' : 'secondary';
        return `
            <div class="list-group-item">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="flex-grow-1">
                        <h6 class="mb-1">${escapeHtml(contract.contractNumber)}</h6>
                        <small class="text-muted">${escapeHtml(contract.clientName)} - ${escapeHtml(contract.vehicleInfo)}</small>
                        <div class="mt-1">
                            <small class="text-muted">${formatDate(contract.startDate)} - ${formatDate(contract.endDate)}</small>
                        </div>
                    </div>
                    <div class="text-end ms-3">
                        <span class="badge bg-${statusClass} mb-2">${escapeHtml(statusLabel(contract.status))}</span>
                        <div><strong>${formatCurrency(contract.totalAmount)}</strong></div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Update welcome message with time-based greeting
function updateWelcomeMessage() {
    const hour = new Date().getHours();
    let greeting = 'Bon retour';
    
    if (hour < 12) {
        greeting = 'Bonjour';
    } else if (hour < 18) {
        greeting = 'Bon après-midi';
    } else {
        greeting = 'Bonsoir';
    }
    
    const username = localStorage.getItem('username') || 'Admin';
    document.getElementById('welcomeMessage').textContent = `${greeting}, ${username}!`;
    document.getElementById('usernameDisplay').textContent = username;
}

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', function() {
    loadDashboardStats();
    
    // Refresh charts on window resize
    let resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function() {
            if (vehicleStatusChart) {
                vehicleStatusChart.resize();
            }
            if (monthlyRevenueChart) {
                monthlyRevenueChart.resize();
            }
        }, 250);
    });
});
