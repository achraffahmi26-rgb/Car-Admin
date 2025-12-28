/**
 * Dashboard Page Script
 * Displays statistics, charts, and recent activity
 */

let vehicleStatusChart = null;
let monthlyRevenueChart = null;

// Load dashboard statistics
function loadDashboardStats() {
    // Get data from localStorage
    const vehicles = JSON.parse(localStorage.getItem('vehicles') || '[]');
    const clients = JSON.parse(localStorage.getItem('clients') || '[]');
    const contracts = JSON.parse(localStorage.getItem('contracts') || '[]');
    
    // Update statistics cards
    document.getElementById('totalVehicles').textContent = vehicles.length;
    document.getElementById('totalClients').textContent = clients.length;
    
    // Count vehicles by status
    const available = vehicles.filter(v => v.status === 'Disponible').length;
    const rented = vehicles.filter(v => v.status === 'Loué').length;
    const sold = vehicles.filter(v => v.status === 'Vendu').length;
    
    document.getElementById('availableVehicles').textContent = available;
    
    // Update vehicle breakdown text
    const breakdown = `${available} Available, ${rented} Rented, ${sold} Sold`;
    document.getElementById('vehicleBreakdown').textContent = breakdown;
    
    // Count active contracts
    const activeContracts = contracts.filter(c => c.status === 'Active').length;
    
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
                label: 'Vehicles',
                data: [statusCounts['Disponible'], statusCounts['Loué'], statusCounts['Vendu']],
                backgroundColor: [
                    'rgba(25, 135, 84, 0.8)',   // Green for Disponible
                    'rgba(255, 193, 7, 0.8)',   // Yellow for Loué
                    'rgba(220, 53, 69, 0.8)'    // Red for Vendu
                ],
                borderColor: [
                    'rgba(25, 135, 84, 1)',
                    'rgba(255, 193, 7, 1)',
                    'rgba(220, 53, 69, 1)'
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
        const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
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
                label: 'Revenue ($)',
                data: monthlyRevenue,
                backgroundColor: 'rgba(13, 110, 253, 0.8)',
                borderColor: 'rgba(13, 110, 253, 1)',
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
                            return 'Revenue: ' + formatCurrency(context.parsed.y);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toLocaleString();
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
        recentContractsDiv.innerHTML = '<p class="text-muted text-center py-3 mb-0">No recent contracts</p>';
        return;
    }
    
    recentContractsDiv.innerHTML = recent.map(contract => {
        const statusClass = contract.status === 'Active' ? 'success' : 
                           contract.status === 'Completed' ? 'info' : 'secondary';
        return `
            <div class="list-group-item">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="flex-grow-1">
                        <h6 class="mb-1">${contract.contractNumber}</h6>
                        <small class="text-muted">${contract.clientName} - ${contract.vehicleInfo}</small>
                        <div class="mt-1">
                            <small class="text-muted">${formatDate(contract.startDate)} - ${formatDate(contract.endDate)}</small>
                        </div>
                    </div>
                    <div class="text-end ms-3">
                        <span class="badge bg-${statusClass} mb-2">${contract.status}</span>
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
    let greeting = 'Welcome back';
    
    if (hour < 12) {
        greeting = 'Good morning';
    } else if (hour < 18) {
        greeting = 'Good afternoon';
    } else {
        greeting = 'Good evening';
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
