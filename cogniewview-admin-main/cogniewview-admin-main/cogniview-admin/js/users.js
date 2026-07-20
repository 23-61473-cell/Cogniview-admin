/* ==========================================================================
   CogniView AR - User Management Controller (Student Roster & Editing Form)
   ========================================================================== */

(function() {
    // Elements Binds
    const tableBody = document.getElementById("users-table-body");
    const searchInput = document.getElementById("user-search-input");
    const openModalBtn = document.getElementById("open-add-user-modal");
    const modal = document.getElementById("userModal");
    const closeModalBtn = document.getElementById("closeUserModal");
    const cancelModalBtn = document.getElementById("cancelUserModal");
    const userForm = document.getElementById("userForm");
    
    const modalTitle = document.getElementById("userModalTitle");
    const saveBtn = document.getElementById("saveUserBtn");
    
    // Form Inputs
    const inputIdx = document.getElementById("user-idx");
    const inputName = document.getElementById("user-name");
    const inputEmail = document.getElementById("user-email");
    const inputStatus = document.getElementById("user-status");
    const inputAvatar = document.getElementById("user-avatar-gender");
    const inputSection = document.getElementById("user-section");

    // Tab Navigation Binds
    const tabButtons = document.querySelectorAll(".users-tab-btn");
    const tabPanels = document.querySelectorAll(".users-tab-panel");
    const pendingBadge = document.getElementById("pending-badge-count");
    
    // Pending Requests Elements
    const pendingTableBody = document.getElementById("pending-table-body");
    const pendingSearchInput = document.getElementById("pending-search-input");
    
    // Manage Sections Elements
    const sectionsGridContainer = document.getElementById("sections-grid-container");
    const openAddSectionBtn = document.getElementById("open-add-section-modal");
    const sectionModal = document.getElementById("sectionModal");
    const closeSectionModalBtn = document.getElementById("closeSectionModal");
    const cancelSectionModalBtn = document.getElementById("cancelSectionModal");
    const sectionForm = document.getElementById("sectionForm");
    const sectionNameInput = document.getElementById("section-name-input");
    
    // Student Section Assignment Elements
    const assignSectionModal = document.getElementById("assignSectionModal");
    const closeAssignSectionModalBtn = document.getElementById("closeAssignSectionModal");
    const cancelAssignSectionModalBtn = document.getElementById("cancelAssignSectionModal");
    const assignSectionForm = document.getElementById("assignSectionForm");
    const assignPendingIdx = document.getElementById("assign-pending-idx");
    const assignPendingEmail = document.getElementById("assign-pending-email");
    const assignStudentName = document.getElementById("assign-student-name");
    const assignSectionSelect = document.getElementById("assign-section-select");

    // ==========================================================================
    // Core State Initialization & Sync Wrapper
    // ==========================================================================

    window.syncUserData = async function() {
        const dbActive = window.supabaseDbActive && window.supabaseDbActive();
        
        if (dbActive) {
            // 1. Fetch sections from remote Supabase
            const dbSections = await window.fetchSections();
            if (dbSections !== null) {
                window.CogniAppState.sections = dbSections;
            }

            // 2. Fetch pending students from remote Supabase
            const dbPending = await window.fetchPendingStudents();
            if (dbPending !== null) {
                window.CogniAppState.pendingStudents = dbPending;
            }

            // 3. Fetch active roster from remote Supabase
            const dbStudents = await window.fetchStudents();
            if (dbStudents !== null) {
                window.CogniAppState.users = dbStudents;
            }
        } else {
            // Local fallback: load latest persisted state from localStorage
            if (window.loadStateFromLocalStorage) {
                window.loadStateFromLocalStorage();
            }
        }

        // Always update views & local storage
        updatePendingBadge();
        populateSectionDropdowns();
        window.renderUsersTable();
        renderPendingStudentsTable();
        renderSectionsGrid();
    };

    function updatePendingBadge() {
        if (!pendingBadge) return;
        const count = window.CogniAppState.pendingStudents.length;
        pendingBadge.textContent = count;
        pendingBadge.style.display = count > 0 ? "inline-block" : "none";
    }

    function populateSectionDropdowns() {
        const sections = window.CogniAppState.sections || [];
        const optionsHtml = sections.map(sec => `<option value="${sec.name}">${sec.name}</option>`).join('');
        
        if (inputSection) {
            inputSection.innerHTML = `<option value="">Unassigned</option>` + optionsHtml;
        }
        if (assignSectionSelect) {
            assignSectionSelect.innerHTML = optionsHtml || `<option value="">No Sections Available</option>`;
        }
    }

    // ==========================================================================
    // Render Active Students Roster
    // ==========================================================================

    window.renderUsersTable = function() {
        if (!tableBody) return;

        const state = window.CogniAppState;
        const searchQuery = searchInput.value.toLowerCase().trim();

        // Filter search list
        const filteredUsers = state.users.filter(user => {
            return user.name.toLowerCase().includes(searchQuery) || 
                   user.email.toLowerCase().includes(searchQuery) ||
                   (user.section && user.section.toLowerCase().includes(searchQuery));
        });

        if (filteredUsers.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-notifications" style="text-align: center; padding: 48px;">
                        No students match the search query.
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = filteredUsers.map((user, actualIdx) => {
            const originalIdx = state.users.findIndex(u => u.email === user.email);
            
            // Map gender avatar
            const avatarUrl = user.avatar === 'female'
                ? `https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&h=100&q=80`
                : `https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&h=100&q=80`;

            const statusClass = user.status.toLowerCase() === 'active' ? 'active' : 'inactive';
            const sectionDisplay = user.section || "Unassigned";

            return `
                <tr>
                    <td>
                        <div class="user-cell">
                            <img src="${avatarUrl}" alt="${user.name}" class="user-avatar-mini">
                            <div>
                                <span class="user-name-text">${user.name}</span>
                            </div>
                        </div>
                    </td>
                    <td>${user.email}</td>
                    <td>
                        <span class="section-badge">${sectionDisplay}</span>
                    </td>
                    <td>${user.modules} modules</td>
                    <td><strong>${user.avgScore}%</strong></td>
                    <td>
                        <span class="status-badge ${statusClass}">${user.status}</span>
                    </td>
                    <td>${user.lastActive}</td>
                    <td class="text-right">
                        <div class="actions-cell">
                            <button class="btn-icon edit" onclick="window.editStudent(${originalIdx})" title="Edit Details">
                                <i data-lucide="edit-3"></i>
                            </button>
                            <button class="btn-icon delete" onclick="window.deleteStudent(${originalIdx})" title="Delete Student">
                                <i data-lucide="trash-2"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        lucide.createIcons({ scope: tableBody });
    };

    // ==========================================================================
    // Render Pending Account Requests
    // ==========================================================================

    function renderPendingStudentsTable() {
        if (!pendingTableBody) return;

        const pendingList = window.CogniAppState.pendingStudents || [];
        const searchQuery = pendingSearchInput.value.toLowerCase().trim();

        const filteredPending = pendingList.filter(student => {
            return student.name.toLowerCase().includes(searchQuery) ||
                   student.email.toLowerCase().includes(searchQuery);
        });

        if (filteredPending.length === 0) {
            pendingTableBody.innerHTML = `
                <tr>
                    <td colspan="4" class="empty-notifications" style="text-align: center; padding: 48px;">
                        No pending student registration requests.
                    </td>
                </tr>
            `;
            return;
        }

        pendingTableBody.innerHTML = filteredPending.map((student, idx) => {
            const originalIdx = pendingList.findIndex(p => p.email === student.email);
            const avatarUrl = student.avatar === 'female'
                ? `https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&h=100&q=80`
                : `https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&h=100&q=80`;

            const requestTime = student.time || (student.created_at ? new Date(student.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "Just now");

            return `
                <tr>
                    <td>
                        <div class="user-cell">
                            <img src="${avatarUrl}" alt="${student.name}" class="user-avatar-mini">
                            <div>
                                <span class="user-name-text">${student.name}</span>
                            </div>
                        </div>
                    </td>
                    <td>${student.email}</td>
                    <td><span class="status-badge inactive" style="background-color: rgba(245, 158, 11, 0.1); color: var(--warning);">${requestTime}</span></td>
                    <td class="text-right" style="padding-right: 36px;">
                        <div class="actions-cell">
                            <button class="btn btn-secondary btn-small" onclick="window.openAcceptDialog(${originalIdx})" style="padding: 6px 12px; gap: 4px; display: inline-flex; align-items: center; border-color: var(--success); color: var(--success); background-color: var(--success-light);" title="Accept Student">
                                <i data-lucide="check" style="width: 14px; height: 14px;"></i> Accept
                            </button>
                            <button class="btn btn-secondary btn-small" onclick="window.declinePendingStudent(${originalIdx})" style="padding: 6px 12px; gap: 4px; display: inline-flex; align-items: center; border-color: var(--danger); color: var(--danger); background-color: var(--danger-light);" title="Decline Student">
                                <i data-lucide="x" style="width: 14px; height: 14px;"></i> Decline
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        lucide.createIcons({ scope: pendingTableBody });
    }

    // ==========================================================================
    // Render Sections Cards Grid
    // ==========================================================================

    function renderSectionsGrid() {
        if (!sectionsGridContainer) return;

        const sections = window.CogniAppState.sections || [];
        const students = window.CogniAppState.users || [];

        if (sections.length === 0) {
            sectionsGridContainer.innerHTML = `
                <div class="empty-notifications" style="grid-column: 1 / -1; padding: 48px; text-align: center;">
                    No class sections configured. Create a section to categorize students.
                </div>
            `;
            return;
        }

        sectionsGridContainer.innerHTML = sections.map(sec => {
            // Count students assigned to this section
            const studentCount = students.filter(s => s.section === sec.name).length;

            return `
                <div class="card section-card">
                    <div class="section-card-header">
                        <h4 class="section-name">${sec.name}</h4>
                        <span class="section-badge">${studentCount} Students</span>
                    </div>
                    <div class="section-card-body">
                        <p class="section-count">
                            <i data-lucide="graduation-cap"></i>
                            Enrolled student roster in this active group.
                        </p>
                    </div>
                    <div class="section-card-footer">
                        <button class="btn-icon delete" onclick="window.deleteClassSection(${sec.id || 0}, '${sec.name}')" title="Delete Section">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        lucide.createIcons({ scope: sectionsGridContainer });
    }

    // ==========================================================================
    // Tab Control Operations
    // ==========================================================================

    tabButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const targetTab = btn.getAttribute("data-users-tab");
            
            // Remove active classes
            tabButtons.forEach(b => b.classList.remove("active"));
            tabPanels.forEach(p => p.classList.remove("active"));
            
            // Set active classes
            btn.classList.add("active");
            const activePanel = document.getElementById(`panel-${targetTab}`);
            if (activePanel) {
                activePanel.classList.add("active");
            }
        });
    });

    if (pendingSearchInput) {
        pendingSearchInput.oninput = renderPendingStudentsTable;
    }

    // ==========================================================================
    // Accept / Decline Dialog Controls
    // ==========================================================================

    window.openAcceptDialog = function(idx) {
        const student = window.CogniAppState.pendingStudents[idx];
        if (!student) return;

        assignPendingIdx.value = idx;
        assignPendingEmail.value = student.email;
        assignStudentName.textContent = student.name;
        
        assignSectionModal.classList.add("active");
    };

    function closeAssignSectionModal() {
        assignSectionModal.classList.remove("active");
    }

    if (closeAssignSectionModalBtn) closeAssignSectionModalBtn.onclick = closeAssignSectionModal;
    if (cancelAssignSectionModalBtn) cancelAssignSectionModalBtn.onclick = closeAssignSectionModal;

    if (assignSectionForm) {
        assignSectionForm.onsubmit = async function(e) {
            e.preventDefault();
            
            const idx = parseInt(assignPendingIdx.value);
            const student = window.CogniAppState.pendingStudents[idx];
            const sectionName = assignSectionSelect.value;

            if (!student || !sectionName) {
                window.showToast("Invalid assignment parameters.", "error");
                return;
            }

            const dbActive = window.supabaseDbActive && window.supabaseDbActive();
            if (dbActive) {
                try {
                    // Resolve database section ID
                    const sectionObj = window.CogniAppState.sections.find(s => s.name === sectionName);
                    const sectionId = sectionObj ? sectionObj.id : null;
                    
                    await window.acceptStudent(student.id, sectionId, student);
                    window.showToast(`Accepted student ${student.name} into ${sectionName}`);
                } catch (err) {
                    window.showToast("Database transfer failed: " + err.message, "error");
                    return;
                }
            } else {
                // LOCAL MODE: Shift pending student to roster
                const newStudent = {
                    name: student.name,
                    email: student.email,
                    password: student.password || 'student123',
                    avatar: student.avatar,
                    section: sectionName,
                    modules: 0,
                    avgScore: 0,
                    status: "Active",
                    lastActive: "Just added"
                };

                window.CogniAppState.users.unshift(newStudent);
                window.CogniAppState.pendingStudents.splice(idx, 1);
                
                // Add activity log
                window.CogniAppState.activities.unshift({
                    name: student.name,
                    action: `Was accepted into ${sectionName}`,
                    time: "Just now",
                    avatar: student.avatar
                });

                // Audit Log Decision locally
                if (!window.CogniAppState.studentManagerLogs) {
                    window.CogniAppState.studentManagerLogs = [];
                }
                window.CogniAppState.studentManagerLogs.unshift({
                    name: student.name,
                    email: student.email,
                    status: "Accepted",
                    section_name: sectionName,
                    action_at: new Date().toISOString()
                });

                window.saveStateToLocalStorage();
                window.showToast(`Accepted student ${student.name} into ${sectionName}`);
            }

            closeAssignSectionModal();
            window.syncUserData();
        };
    }

    window.declinePendingStudent = async function(idx) {
        const student = window.CogniAppState.pendingStudents[idx];
        if (!student) return;

        if (confirm(`Are you sure you want to decline registration for ${student.name}? This student will be deleted.`)) {
            const dbActive = window.supabaseDbActive && window.supabaseDbActive();
            if (dbActive) {
                try {
                    await window.declineStudent(student.id, student);
                    window.showToast(`Declined registration for ${student.name}`, "error");
                } catch (err) {
                    window.showToast("Database action failed: " + err.message, "error");
                    return;
                }
            } else {
                window.CogniAppState.pendingStudents.splice(idx, 1);
                
                // Audit Log Decision locally
                if (!window.CogniAppState.studentManagerLogs) {
                    window.CogniAppState.studentManagerLogs = [];
                }
                window.CogniAppState.studentManagerLogs.unshift({
                    name: student.name,
                    email: student.email,
                    status: "Declined",
                    section_name: null,
                    action_at: new Date().toISOString()
                });

                window.saveStateToLocalStorage();
                window.showToast(`Declined registration for ${student.name}`, "error");
            }
            window.syncUserData();
        }
    };

    // ==========================================================================
    // Add / Delete Section Controls
    // ==========================================================================

    function openSectionModal() {
        sectionModal.classList.add("active");
        sectionForm.reset();
    }

    function closeSectionModal() {
        sectionModal.classList.remove("active");
    }

    if (openAddSectionBtn) openAddSectionBtn.onclick = openSectionModal;
    if (closeSectionModalBtn) closeSectionModalBtn.onclick = closeSectionModal;
    if (cancelSectionModalBtn) cancelSectionModalBtn.onclick = closeSectionModal;

    if (sectionForm) {
        sectionForm.onsubmit = async function(e) {
            e.preventDefault();
            const name = sectionNameInput.value.trim();

            if (!name) return;

            // Simple uniqueness check
            const sectionExists = window.CogniAppState.sections.some(s => s.name.toLowerCase() === name.toLowerCase());
            if (sectionExists) {
                window.showToast("A section with this name already exists.", "error");
                return;
            }

            const dbActive = window.supabaseDbActive && window.supabaseDbActive();
            if (dbActive) {
                try {
                    await window.addSection(name);
                    window.showToast(`Section ${name} created successfully`);
                } catch (err) {
                    window.showToast("Failed to create section: " + err.message, "error");
                    return;
                }
            } else {
                const newSection = {
                    id: Date.now(),
                    name: name
                };
                window.CogniAppState.sections.push(newSection);
                window.saveStateToLocalStorage();
                window.showToast(`Section ${name} created successfully`);
            }

            closeSectionModal();
            window.syncUserData();
        };
    }

    window.deleteClassSection = async function(id, name) {
        if (confirm(`Are you sure you want to delete section ${name}? Students currently in this section will become Unassigned.`)) {
            const dbActive = window.supabaseDbActive && window.supabaseDbActive();
            if (dbActive) {
                try {
                    await window.deleteSection(id);
                    window.showToast(`Deleted section ${name}`, "error");
                } catch (err) {
                    window.showToast("Failed to delete section: " + err.message, "error");
                    return;
                }
            } else {
                const idx = window.CogniAppState.sections.findIndex(s => s.name === name);
                if (idx !== -1) {
                    window.CogniAppState.sections.splice(idx, 1);
                }
                // Update affected students
                window.CogniAppState.users.forEach(s => {
                    if (s.section === name) {
                        s.section = "Unassigned";
                    }
                });
                window.saveStateToLocalStorage();
                window.showToast(`Deleted section ${name}`, "error");
            }
            window.syncUserData();
        }
    };

    // ==========================================================================
    // Roster Modal Control (Add / Edit Student)
    // ==========================================================================

    function openUserModal(isEdit = false) {
        modal.classList.add("active");
        populateSectionDropdowns();
        if (!isEdit) {
            modalTitle.textContent = "Add New Student";
            saveBtn.textContent = "Add Student";
            userForm.reset();
            inputIdx.value = "";
        }
    }

    function closeUserModal() {
        modal.classList.remove("active");
    }

    if (openModalBtn) {
        openModalBtn.onclick = () => openUserModal(false);
    }
    if (closeModalBtn) closeModalBtn.onclick = closeUserModal;
    if (cancelModalBtn) cancelModalBtn.onclick = closeUserModal;

    if (searchInput) {
        searchInput.oninput = window.renderUsersTable;
    }

    if (userForm) {
        userForm.onsubmit = function(e) {
            e.preventDefault();
            
            const idxVal = inputIdx.value;
            const name = inputName.value.trim();
            const email = inputEmail.value.trim();
            const status = inputStatus.value;
            const avatar = inputAvatar.value;
            const section = inputSection.value || "Unassigned";

            if (idxVal === "") {
                const emailExists = window.CogniAppState.users.some(u => u.email.toLowerCase() === email.toLowerCase());
                if (emailExists) {
                    window.showToast("A student with this email address already exists.", "error");
                    return;
                }

                // Add New Student
                const newStudent = {
                    name: name,
                    email: email,
                    section: section,
                    modules: 0,
                    avgScore: 0,
                    status: status,
                    lastActive: "Just added",
                    avatar: avatar
                };

                window.CogniAppState.users.unshift(newStudent);
                
                // Add activity log
                window.CogniAppState.activities.unshift({
                    name: name,
                    action: `Was registered and assigned to ${section}`,
                    time: "Just now",
                    avatar: avatar
                });
                
                window.showToast(`Successfully added student ${name}`);
            } else {
                // Edit Student Details
                const idx = parseInt(idxVal);
                const oldName = window.CogniAppState.users[idx].name;
                
                window.CogniAppState.users[idx].name = name;
                window.CogniAppState.users[idx].email = email;
                window.CogniAppState.users[idx].status = status;
                window.CogniAppState.users[idx].avatar = avatar;
                window.CogniAppState.users[idx].section = section;

                window.showToast(`Updated profile for ${name}`);
            }

            window.saveStateToLocalStorage();
            closeUserModal();
            window.syncUserData();
        };
    }

    window.editStudent = function(originalIdx) {
        const user = window.CogniAppState.users[originalIdx];
        if (!user) return;

        openUserModal(true);
        modalTitle.textContent = "Edit Student Profile";
        saveBtn.textContent = "Save Changes";

        // Prepopulate fields
        inputIdx.value = originalIdx;
        inputName.value = user.name;
        inputEmail.value = user.email;
        inputStatus.value = user.status;
        inputAvatar.value = user.avatar;
        
        // Wait minor tick to allow dropdown population to complete
        setTimeout(() => {
            if (inputSection) {
                inputSection.value = user.section || "";
            }
        }, 10);
    };

    window.deleteStudent = function(originalIdx) {
        const user = window.CogniAppState.users[originalIdx];
        if (!user) return;

        if (confirm(`Are you sure you want to delete student ${user.name}? This action cannot be undone.`)) {
            // Remove from state array
            window.CogniAppState.users.splice(originalIdx, 1);
            window.saveStateToLocalStorage();
            window.showToast(`Deleted student ${user.name}`, "error");
            window.syncUserData();
        }
    };

    // Close on overlay click
    window.addEventListener("click", (e) => {
        if (e.target === modal) closeUserModal();
        if (e.target === sectionModal) closeSectionModal();
        if (e.target === assignSectionModal) closeAssignSectionModal();
    });

    // Run first-time UI synchronization
    window.syncUserData();

})();
