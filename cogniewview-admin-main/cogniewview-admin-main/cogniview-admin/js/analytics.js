/* ==========================================================================
   CogniView AR - Analytics & Reports Controller (Detailed Chart Canvas Binds)
   ========================================================================== */

(function() {
    let distributionChart = null;
    let activeTimesChart = null;
    let moduleEngagementChart = null;

    // Main entry point for analytics initialization
    window.initializeAnalytics = function() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const state = window.CogniAppState;

        // Populate Mini Stats
        document.getElementById("analytics-total-sessions").textContent = (85290).toLocaleString();
        
        // Dynamic active times label values calculation if needed
        renderDistributionChart(isDark);
        renderActiveTimesChart(isDark);
        renderModuleEngagementChart(isDark, state);
    };

    function renderDistributionChart(isDark) {
        const canvas = document.getElementById("quizDistributionChart");
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (distributionChart) distributionChart.destroy();

        const gridColor = isDark ? '#1f2937' : '#f1f5f9';
        const labelTextColor = isDark ? '#9ca3af' : '#64748b';
        const primaryColor = '#10b981';

        distributionChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['<60%', '60-70%', '70-80%', '80-90%', '90-100%'],
                datasets: [{
                    label: 'Students Count',
                    data: [120, 240, 680, 1240, 850],
                    backgroundColor: 'rgba(16, 185, 129, 0.85)',
                    hoverBackgroundColor: 'rgba(16, 185, 129, 1)',
                    borderRadius: 6,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: labelTextColor, font: { family: 'Inter' } }
                    },
                    y: {
                        grid: { color: gridColor },
                        ticks: { color: labelTextColor, font: { family: 'Inter' } }
                    }
                }
            }
        });
    }

    function renderActiveTimesChart(isDark) {
        const canvas = document.getElementById("activeTimesChart");
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (activeTimesChart) activeTimesChart.destroy();

        const gridColor = isDark ? '#1f2937' : '#f1f5f9';
        const labelTextColor = isDark ? '#9ca3af' : '#64748b';

        // Replicate a nice smooth curves of student active times hourly logs
        activeTimesChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM', '8 PM', '10 PM'],
                datasets: [{
                    label: 'Active Students',
                    data: [350, 820, 940, 710, 880, 1120, 640, 290],
                    borderColor: '#3b82f6', // Blue accent
                    borderWidth: 3,
                    pointBackgroundColor: '#3b82f6',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 1.5,
                    tension: 0.35,
                    fill: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: labelTextColor, font: { family: 'Inter' } }
                    },
                    y: {
                        grid: { color: gridColor },
                        ticks: { color: labelTextColor, font: { family: 'Inter' } }
                    }
                }
            }
        });
    }

    function renderModuleEngagementChart(isDark, state) {
        const canvas = document.getElementById("moduleEngagementChart");
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (moduleEngagementChart) moduleEngagementChart.destroy();

        const gridColor = isDark ? '#1f2937' : '#f1f5f9';
        const labelTextColor = isDark ? '#9ca3af' : '#64748b';

        // Dynamic labels matching existing modules
        const labels = state.modules.map(m => m.title);
        // Default relative values for engagement matching
        const defaults = [1420, 980, 1150, 480];
        const data = state.modules.map((m, idx) => defaults[idx] || 600);

        moduleEngagementChart = new Chart(ctx, {
            type: 'bar', // Horizontal bar chart
            data: {
                labels: labels,
                datasets: [{
                    label: 'Total Hours Studied',
                    data: data,
                    backgroundColor: [
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(139, 92, 246, 0.8)',
                        'rgba(245, 158, 11, 0.8)'
                    ],
                    borderRadius: 6,
                    borderSkipped: false
                }]
            },
            options: {
                indexAxis: 'y', // Makes it horizontal
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: {
                        grid: { color: gridColor },
                        ticks: { color: labelTextColor, font: { family: 'Inter' } }
                    },
                    y: {
                        grid: { display: false },
                        ticks: { color: labelTextColor, font: { family: 'Inter' } }
                    }
                }
            }
        });
    }

})();
