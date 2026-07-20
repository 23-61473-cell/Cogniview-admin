/* ==========================================================================
   CogniView AR - Settings Controller (Theme Toggles, Forms & Tab Views)
   ========================================================================== */

(function() {
    // Elements Binds
    const tabBtns = document.querySelectorAll(".settings-tab-btn");
    const tabContents = document.querySelectorAll(".settings-tab-content");

    // Profile Form Elements
    const profileForm = document.getElementById("admin-profile-form");
    const avatarInput = document.getElementById("admin-avatar-input");
    const avatarPreview = document.getElementById("settings-avatar-preview");
    const nameInput = document.getElementById("admin-name-input");
    const roleInput = document.getElementById("admin-role-input");
    const emailInput = document.getElementById("admin-email-input");

    // Appearance Toggles
    const darkThemeToggle = document.getElementById("dark-theme-toggle");
    const reduceMotionToggle = document.getElementById("reduce-motion-toggle");

    // System Config Form
    const systemForm = document.getElementById("system-config-form");
    const passingScoreInput = document.getElementById("passing-score-input");
    const maxAttemptsInput = document.getElementById("max-quiz-attempts");
    const calibrationToggle = document.getElementById("require-calibration");

    // Initialize Settings View Binds
    window.initializeSettings = function() {
        const state = window.CogniAppState;
        
        // 1. Populating Forms from State
        nameInput.value = state.settings.adminName;
        roleInput.value = state.settings.adminRole;
        emailInput.value = state.settings.adminEmail;
        avatarPreview.src = state.settings.adminAvatar;

        darkThemeToggle.checked = state.settings.darkTheme;
        reduceMotionToggle.checked = state.settings.reduceMotion;

        passingScoreInput.value = state.settings.passingScore;
        maxAttemptsInput.value = state.settings.maxAttempts;
        calibrationToggle.checked = state.settings.requireCalibration;
        
        // Render audit logs initially too
        window.renderStudentManagerLogs();
    };

    // Render Student Manager Logs
    window.renderStudentManagerLogs = async function() {
        const tbody = document.getElementById("student-manager-logs-body");
        if (!tbody) return;

        const dbActive = window.supabaseDbActive && window.supabaseDbActive();
        let logs = [];

        if (dbActive) {
            const dbLogs = await window.fetchStudentManagerLogs();
            if (dbLogs !== null) {
                logs = dbLogs;
            }
        } else {
            logs = window.CogniAppState.studentManagerLogs || [];
        }

        if (logs.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-notifications" style="text-align: center; padding: 48px; color: var(--text-secondary);">
                        No student acceptance/decline decisions recorded yet.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = logs.map(log => {
            const statusClass = log.status.toLowerCase() === 'accepted' ? 'active' : 'inactive';
            const actionDate = new Date(log.action_at || Date.now()).toLocaleString();
            return `
                <tr>
                    <td style="padding: 16px; font-weight: 500; color: var(--text-primary);">${log.name}</td>
                    <td style="color: var(--text-secondary);">${log.email}</td>
                    <td><span class="status-badge ${statusClass}">${log.status}</span></td>
                    <td><span class="section-badge">${log.section_name || 'N/A'}</span></td>
                    <td style="color: var(--text-secondary); font-size: 13.5px;">${actionDate}</td>
                </tr>
            `;
        }).join('');
    };

    // Tab Switching Logic
    tabBtns.forEach(btn => {
        btn.onclick = function() {
            tabBtns.forEach(b => b.classList.remove("active"));
            tabContents.forEach(c => c.classList.remove("active"));

            btn.classList.add("active");
            const targetTab = btn.getAttribute("data-settings-tab");
            const content = document.getElementById(`settings-${targetTab}`);
            if (content) {
                content.classList.add("active");
            }
            if (targetTab === 'student-manager') {
                window.renderStudentManagerLogs();
            }
        };
    });

    // Profile Photo Uploader (Base64 conversion)
    if (avatarInput) {
        avatarInput.onchange = function(e) {
            const file = e.target.files[0];
            if (file) {
                if (file.size > 2 * 1024 * 1024) {
                    window.showToast("File size exceeds 2MB limit.", "error");
                    return;
                }

                const reader = new FileReader();
                reader.onload = function(event) {
                    avatarPreview.src = event.target.result;
                    
                    // Save dynamically
                    window.CogniAppState.settings.adminAvatar = event.target.result;
                    window.saveStateToLocalStorage();
                    window.updateHeaderProfile();
                    window.showToast("Uploaded profile picture");
                };
                reader.readAsDataURL(file);
            }
        };
    }

    // Profile Info Submitter
    if (profileForm) {
        profileForm.onsubmit = function(e) {
            e.preventDefault();

            window.CogniAppState.settings.adminName = nameInput.value.trim();
            window.CogniAppState.settings.adminRole = roleInput.value.trim();
            window.CogniAppState.settings.adminEmail = emailInput.value.trim();

            window.saveStateToLocalStorage();
            window.updateHeaderProfile();
            window.showToast("Saved profile information successfully!");
        };
    }

    // Dark Mode Toggle
    if (darkThemeToggle) {
        darkThemeToggle.onchange = function() {
            const isChecked = darkThemeToggle.checked;
            window.CogniAppState.settings.darkTheme = isChecked;
            window.saveStateToLocalStorage();

            if (isChecked) {
                document.documentElement.setAttribute('data-theme', 'dark');
                window.showToast("Dark Mode activated!");
            } else {
                document.documentElement.removeAttribute('data-theme');
                window.showToast("Light Mode activated!");
            }
        };
    }

    // Motion reduction toggle (adds class to body to disable transitions)
    if (reduceMotionToggle) {
        reduceMotionToggle.onchange = function() {
            const isChecked = reduceMotionToggle.checked;
            window.CogniAppState.settings.reduceMotion = isChecked;
            window.saveStateToLocalStorage();
            
            if (isChecked) {
                document.body.classList.add("reduce-motion-active");
                window.showToast("Transitions reduced.");
            } else {
                document.body.classList.remove("reduce-motion-active");
                window.showToast("Transitions enabled.");
            }
        };
    }

    // System Config Form Submitter
    if (systemForm) {
        systemForm.onsubmit = function(e) {
            e.preventDefault();

            window.CogniAppState.settings.passingScore = parseInt(passingScoreInput.value);
            window.CogniAppState.settings.maxAttempts = maxAttemptsInput.value;
            window.CogniAppState.settings.requireCalibration = calibrationToggle.checked;

            window.saveStateToLocalStorage();
            window.showToast("System configurations saved!");
            
            // Re-render quizzes grids because passing threshold might have changed
            if (window.renderQuizzesGrid) window.renderQuizzesGrid();
        };
    }

})();
