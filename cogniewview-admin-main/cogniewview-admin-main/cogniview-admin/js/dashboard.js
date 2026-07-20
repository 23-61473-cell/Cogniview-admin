/* ==========================================================================
   CogniView AR - Dashboard Controller (Charts, Counters & Feed Rendering)
   ========================================================================== */

(function() {
    let engagementChartInstance = null;

    // Initialize Dashboard UI Components
    window.initializeDashboard = function() {
        renderCounters();
        renderRecentActivities();
        renderEngagementChart();
        
        // Handle "View All Activity" button
        const viewAllBtn = document.getElementById("view-all-activity-btn");
        if (viewAllBtn) {
            viewAllBtn.onclick = function() {
                // Navigate to analytics view
                const analyticsMenuBtn = document.querySelector('.menu-item[data-view="analytics"]');
                if (analyticsMenuBtn) {
                    analyticsMenuBtn.click();
                }
            };
        }
    };

    // Calculate dynamic values for KPI cards
    function renderCounters() {
        const state = window.CogniAppState;
        
        // Total Users base + dynamic count
        const baseTotalUsers = 24584; // Matches 24,592 default
        const activeCount = state.users.filter(u => u.status === 'Active').length;
        const totalUsers = baseTotalUsers + state.users.length;
        document.getElementById("stat-total-users").textContent = totalUsers.toLocaleString();

        // Active Students card
        const baseActiveStudents = 18196; // Matches 18,204 default
        const activeStudents = baseActiveStudents + activeCount;
        document.getElementById("stat-active-students").textContent = activeStudents.toLocaleString();

        // AR Sessions (increases slightly dynamically or matches photo)
        const baseSessions = 85290;
        document.getElementById("stat-ar-sessions").textContent = baseSessions.toLocaleString();

        // Quiz performance (dynamic average score)
        let totalScoreSum = 0;
        state.users.forEach(u => totalScoreSum += u.avgScore);
        const avgScore = (totalScoreSum / state.users.length).toFixed(1);
        document.getElementById("stat-quiz-perf").textContent = `${avgScore}%`;
    }

    // Populate Recent Activity Stream
    function renderRecentActivities() {
        const container = document.getElementById("recent-activities-list");
        if (!container) return;

        const activities = window.CogniAppState.activities;

        if (activities.length === 0) {
            container.innerHTML = `<div class="empty-notifications">No recent activities logs.</div>`;
            return;
        }

        // Display top 5 activities
        const displayList = activities.slice(0, 5);

        container.innerHTML = displayList.map(act => {
            // Check if user avatar is dynamic or placeholder
            let imgUrl = act.avatar;
            if (!imgUrl.startsWith("http")) {
                imgUrl = act.avatar === 'female' 
                    ? "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&h=100&q=80"
                    : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100&q=80";
            }
            return `
                <div class="activity-item">
                    <img src="${imgUrl}" alt="${act.name}" class="activity-avatar">
                    <div class="activity-details">
                        <span class="activity-user-name">${act.name}</span>
                        <span class="activity-text">${act.action}</span>
                    </div>
                    <span class="activity-time">${act.time}</span>
                </div>
            `;
        }).join('');
    }

    // Render high-fidelity Chart matching the user screenshot
    function renderEngagementChart() {
        const canvas = document.getElementById("engagementChart");
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        
        // Destroy existing chart if route updates
        if (engagementChartInstance) {
            engagementChartInstance.destroy();
        }

        // Custom Gradient for Chart Fill
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        if (isDark) {
            gradient.addColorStop(0, 'rgba(16, 185, 129, 0.3)');
            gradient.addColorStop(1, 'rgba(16, 185, 129, 0.0)');
        } else {
            gradient.addColorStop(0, 'rgba(34, 197, 94, 0.25)');
            gradient.addColorStop(1, 'rgba(34, 197, 94, 0.01)');
        }

        const filter = document.getElementById("chartFilter");
        const monthsCount = parseInt(filter ? filter.value : "6");

        // Set up labels & data points to replicate visual screenshot curves
        let labels, dataPoints;
        if (monthsCount === 6) {
            labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
            dataPoints = [450, 620, 580, 850, 780, 1020]; // Replicates visual arc in picture
        } else {
            labels = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"];
            dataPoints = [320, 410, 390, 520, 680, 720, 450, 620, 580, 850, 780, 1020];
        }

        const primaryColor = '#10b981';
        const gridColor = isDark ? '#1f2937' : '#f1f5f9';
        const labelTextColor = isDark ? '#9ca3af' : '#64748b';

        engagementChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Session Duration (Hours)',
                    data: dataPoints,
                    borderColor: primaryColor,
                    borderWidth: 3.5,
                    pointBackgroundColor: primaryColor,
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    tension: 0.42, // Smooth visual arc
                    fill: true,
                    backgroundColor: gradient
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
                        backgroundColor: isDark ? '#111827' : '#ffffff',
                        titleColor: isDark ? '#f3f4f6' : '#1e293b',
                        bodyColor: isDark ? '#d1d5db' : '#64748b',
                        borderColor: primaryColor,
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        displayColors: false,
                        callbacks: {
                            label: function(context) {
                                return `Duration: ${context.parsed.y} hrs`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: labelTextColor,
                            font: {
                                family: 'Inter',
                                size: 12
                            }
                        }
                    },
                    y: {
                        min: 0,
                        max: 1200,
                        ticks: {
                            stepSize: 200,
                            color: labelTextColor,
                            font: {
                                family: 'Inter',
                                size: 12
                            }
                        },
                        grid: {
                            color: gridColor
                        }
                    }
                }
            }
        });

        // Re-draw when dropdown selection changes
        filter.onchange = function() {
            renderEngagementChart();
        };
    }

})();
