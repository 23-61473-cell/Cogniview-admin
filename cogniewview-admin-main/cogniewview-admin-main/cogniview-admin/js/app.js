/* ==========================================================================
   CogniView AR - Main Application Script (Routing, State & Shared Utilities)
   ========================================================================= */

// Global App State (initialized from LocalStorage or Defaults)
window.CogniAppState = {
    settings: {
        adminName: "Dr. Alexander Vogt",
        adminRole: "Head Administrator",
        adminEmail: "alexander.vogt@cogniview.edu",
        adminAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
        passingScore: 75,
        maxAttempts: "3",
        requireCalibration: true,
        darkTheme: false,
        reduceMotion: false
    },
    
    users: [
        { name: "Sophia Martinez", email: "sophia.m@cogniview.edu", modules: 4, avgScore: 94, status: "Active", lastActive: "2 mins ago", avatar: "female", section: "Section A" },
        { name: "Julian Chen", email: "j.chen@cogniview.edu", modules: 3, avgScore: 88, status: "Active", lastActive: "15 mins ago", avatar: "male", section: "Section A" },
        { name: "Emma Wilson", email: "emma.w@cogniview.edu", modules: 5, avgScore: 91, status: "Active", lastActive: "42 mins ago", avatar: "female", section: "Section B" },
        { name: "Marcus Thorne", email: "m.thorne@cogniview.edu", modules: 2, avgScore: 79, status: "Active", lastActive: "1 hour ago", avatar: "male", section: "Section B" },
        { name: "Elena Rodriguez", email: "elena.r@cogniview.edu", modules: 6, avgScore: 96, status: "Active", lastActive: "3 hours ago", avatar: "female", section: "Section C" },
        { name: "Liam Vance", email: "liam.v@cogniview.edu", modules: 1, avgScore: 72, status: "Active", lastActive: "1 day ago", avatar: "male", section: "Section C" },
        { name: "Chloe Dupont", email: "c.dupont@cogniview.edu", modules: 3, avgScore: 84, status: "Inactive", lastActive: "3 days ago", avatar: "female", section: "Section A" },
        { name: "Aria Thorne", email: "aria.t@cogniview.edu", modules: 4, avgScore: 90, status: "Active", lastActive: "5 mins ago", avatar: "female", section: "Section B" }
    ],

    sections: [
        { id: 1, name: "Section A" },
        { id: 2, name: "Section B" },
        { id: 3, name: "Section C" }
    ],

    pendingStudents: [
        { id: 1, name: "David Miller", email: "d.miller@cogniview.edu", avatar: "male", time: "10 mins ago" },
        { id: 2, name: "Sarah Connor", email: "s.connor@cogniview.edu", avatar: "female", time: "1 hour ago" },
        { id: 3, name: "James Holden", email: "j.holden@cogniview.edu", avatar: "male", time: "2 hours ago" }
    ],

    modules: [
        { title: "Visual Structures", category: "Anatomy", description: "Explore the anatomy and physiology of the human visual system.", arModel: "brain-model-3d", coverImg: "VisualStructures.jpg", quizzes: 1 },
        { title: "Sensory & Perception", category: "Physiology", description: "How we interpret environmental stimuli through sensory organs.", arModel: "none", coverImg: "sensory perception.jpg", quizzes: 1 },
        { title: "Attention & Focus", category: "Neurology", description: "Mechanisms of selective attention and concentration.", arModel: "none", coverImg: "Attention and focus.jpg", quizzes: 1 },
        { title: "Problem Solving", category: "Neurology", description: "Higher-level executive function and reasoning paradigms.", arModel: "frontal-lobe-3d", coverImg: "frontlobe.jpg", quizzes: 2 },
        { title: "Memory & Recall", category: "Anatomy", description: "Short-term, long-term, and sensory memory retention.", arModel: "limbic-model-3d", coverImg: "memory and recall.jpg", quizzes: 1 },
        { title: "Cognitive Science", category: "Physiology", description: "Foundations of cognitive architectures and models.", arModel: "brain-model-3d", coverImg: "Cognitive Science.jpg", quizzes: 1 }
    ],

    quizzes: [
        { 
            title: "Frontal Lobe Assessment", 
            moduleId: 3, 
            questionsCount: 2,
            avgScore: "92.4%", 
            status: "Published",
            questions: [
                { q: "Which Brodmann area corresponds to the primary motor cortex?", a: "Area 4", b: "Area 6", c: "Area 44", d: "Area 45", correct: "a" },
                { q: "Damage to which region in the frontal lobe causes expressive dynamic aphasia?", a: "Wernicke's Area", b: "Broca's Area", c: "Prefrontal Cortex", d: "Supplementary Motor Area", correct: "b" }
            ]
        },
        { 
            title: "3D Limbic System Quiz", 
            moduleId: 4, 
            questionsCount: 1,
            avgScore: "87.6%", 
            status: "Published",
            questions: [
                { q: "Which structure plays a key role in consolidating short-term memory to long-term memory?", a: "Amygdala", b: "Hippocampus", c: "Hypothalamus", d: "Cingulate Gyrus", correct: "b" }
            ]
        },
        { 
            title: "Cerebral Cortex Exam", 
            moduleId: 5, 
            questionsCount: 1,
            avgScore: "89.1%", 
            status: "Published",
            questions: [
                { q: "Where is the primary visual cortex located?", a: "Occipital Lobe", b: "Temporal Lobe", c: "Parietal Lobe", d: "Frontal Lobe", correct: "a" }
            ]
        }
    ],

    activities: [
        { name: "Sophia Martinez", action: "Completed Frontal Lobe Quiz", time: "2m ago", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&h=100&q=80" },
        { name: "Julian Chen", action: "Accessed 3D Limbic System", time: "15m ago", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100&q=80" },
        { name: "Emma Wilson", action: "Joined Neuroanatomy Lab", time: "42m ago", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=100&h=100&q=80" },
        { name: "Marcus Thorne", action: "Shared Cerebral Cortex model", time: "1h ago", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&h=100&q=80" },
        { name: "Elena Rodriguez", action: "Earned 'Brain Master' Badge", time: "3h ago", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&h=100&q=80" }
    ],

    notifications: [
        { text: "New student registration request from David Miller.", time: "10 mins ago", read: false },
        { text: "System calibration check completed successfully.", time: "2 hours ago", read: true },
        { text: "Server resources high-usage spike detected.", time: "1 day ago", read: true }
    ],

    chapters: [
        { id: 1, moduleId: 0, chapterNumber: 1, title: "The Anatomy of the Eye", description: "Introduction to the biological structure of the human eye, optical path, retina, and rods and cones.", imageUrl: "VisualStructures.jpg", pdfUrl: "#", videoUrl: "", filesUrl: "", createdAt: "2026-07-19T14:00:00.000Z", updatedAt: "2026-07-19T14:00:00.000Z" },
        { id: 2, moduleId: 0, chapterNumber: 2, title: "Visual Pathways & Cortex", description: "Detailed analysis of optic nerve transmission, chiasm mapping, lateral geniculate nucleus, and V1 visual cortex.", imageUrl: "VisualStructures.jpg", pdfUrl: "#", videoUrl: "", filesUrl: "", createdAt: "2026-07-19T14:10:00.000Z", updatedAt: "2026-07-19T14:10:00.000Z" },
        { id: 3, moduleId: 1, chapterNumber: 1, title: "Introduction to Sensation", description: "Fundamentals of transduction, absolute thresholds, and sensory adaptation across organs.", imageUrl: "sensory perception.jpg", pdfUrl: "#", videoUrl: "", filesUrl: "", createdAt: "2026-07-19T14:00:00.000Z", updatedAt: "2026-07-19T14:00:00.000Z" },
        { id: 4, moduleId: 2, chapterNumber: 1, title: "Selective Attention Models", description: "Broadbents filter theory, Treismans attenuation, and Deutsch-Norman late selection models.", imageUrl: "Attention and focus.jpg", pdfUrl: "#", videoUrl: "", filesUrl: "", createdAt: "2026-07-19T14:00:00.000Z", updatedAt: "2026-07-19T14:00:00.000Z" },
        { id: 5, moduleId: 3, chapterNumber: 1, title: "Prefrontal Executive Controls", description: "How the frontal lobe regulates planning, working memory, flexibility, and decision-making.", imageUrl: "frontlobe.jpg", pdfUrl: "#", videoUrl: "", filesUrl: "", createdAt: "2026-07-19T14:00:00.000Z", updatedAt: "2026-07-19T14:00:00.000Z" },
        { id: 6, moduleId: 4, chapterNumber: 1, title: "Hippocampal Coding Schemes", description: "Neurobiology of consolidation, spatial navigation, and long-term potentiation in CA1/CA3 pathways.", imageUrl: "memory and recall.jpg", pdfUrl: "#", videoUrl: "", filesUrl: "", createdAt: "2026-07-19T14:00:00.000Z", updatedAt: "2026-07-19T14:00:00.000Z" },
        { id: 7, moduleId: 5, chapterNumber: 1, title: "Cognitive Architectures Intro", description: "Overview of symbolic, connectionist, and hybrid architectures like ACT-R, SOAR, and neural networks.", imageUrl: "Cognitive Science.jpg", pdfUrl: "#", videoUrl: "", filesUrl: "", createdAt: "2026-07-19T14:00:00.000Z", updatedAt: "2026-07-19T14:00:00.000Z" }
    ]
};

// Persistence functions
window.saveStateToLocalStorage = function() {
    localStorage.setItem('CogniAppState', JSON.stringify(window.CogniAppState));
};

window.loadStateFromLocalStorage = function() {
    const saved = localStorage.getItem('CogniAppState');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            // Merge with current state to ensure default mockup values are not lost
            window.CogniAppState = Object.assign({}, window.CogniAppState, parsed);
            
            // Migrate / align cover images and default module structure if titles match
            const coverMappings = {
                "Visual Structures": "VisualStructures.jpg",
                "Sensory & Perception": "sensory perception.jpg",
                "Attention & Focus": "Attention and focus.jpg",
                "Problem Solving": "frontlobe.jpg",
                "Memory & Recall": "memory and recall.jpg",
                "Cognitive Science": "Cognitive Science.jpg"
            };
            
            let updated = false;
            if (window.CogniAppState.modules && Array.isArray(window.CogniAppState.modules)) {
                // If they have the old 4 modules, replace/extend them with the 6 modules from screenshot
                const hasOldModulesOnly = window.CogniAppState.modules.length === 4 && 
                    window.CogniAppState.modules.some(m => m.title === "Frontal Lobe Anatomy");
                
                if (hasOldModulesOnly) {
                    window.CogniAppState.modules = [
                        { title: "Visual Structures", category: "Anatomy", description: "Explore the anatomy and physiology of the human visual system.", arModel: "brain-model-3d", coverImg: "VisualStructures.jpg", quizzes: 1 },
                        { title: "Sensory & Perception", category: "Physiology", description: "How we interpret environmental stimuli through sensory organs.", arModel: "none", coverImg: "sensory perception.jpg", quizzes: 1 },
                        { title: "Attention & Focus", category: "Neurology", description: "Mechanisms of selective attention and concentration.", arModel: "none", coverImg: "Attention and focus.jpg", quizzes: 1 },
                        { title: "Problem Solving", category: "Neurology", description: "Higher-level executive function and reasoning paradigms.", arModel: "frontal-lobe-3d", coverImg: "frontlobe.jpg", quizzes: 2 },
                        { title: "Memory & Recall", category: "Anatomy", description: "Short-term, long-term, and sensory memory retention.", arModel: "limbic-model-3d", coverImg: "memory and recall.jpg", quizzes: 1 },
                        { title: "Cognitive Science", category: "Physiology", description: "Foundations of cognitive architectures and models.", arModel: "brain-model-3d", coverImg: "Cognitive Science.jpg", quizzes: 1 }
                    ];
                    
                    window.CogniAppState.quizzes = [
                        { 
                            title: "Frontal Lobe Assessment", 
                            moduleId: 3, 
                            questionsCount: 2,
                            avgScore: "92.4%", 
                            status: "Published",
                            questions: [
                                { q: "Which Brodmann area corresponds to the primary motor cortex?", a: "Area 4", b: "Area 6", c: "Area 44", d: "Area 45", correct: "a" },
                                { q: "Damage to which region in the frontal lobe causes expressive dynamic aphasia?", a: "Wernicke's Area", b: "Broca's Area", c: "Prefrontal Cortex", d: "Supplementary Motor Area", correct: "b" }
                            ]
                        },
                        { 
                            title: "3D Limbic System Quiz", 
                            moduleId: 4, 
                            questionsCount: 1,
                            avgScore: "87.6%", 
                            status: "Published",
                            questions: [
                                { q: "Which structure plays a key role in consolidating short-term memory to long-term memory?", a: "Amygdala", b: "Hippocampus", c: "Hypothalamus", d: "Cingulate Gyrus", correct: "b" }
                            ]
                        },
                        { 
                            title: "Cerebral Cortex Exam", 
                            moduleId: 5, 
                            questionsCount: 1,
                            avgScore: "89.1%", 
                            status: "Published",
                            questions: [
                                { q: "Where is the primary visual cortex located?", a: "Occipital Lobe", b: "Temporal Lobe", c: "Parietal Lobe", d: "Frontal Lobe", correct: "a" }
                            ]
                        }
                    ];
                    updated = true;
                } else {
                    // Update cover images for matching titles in the state
                    window.CogniAppState.modules.forEach(mod => {
                        const expectedImg = coverMappings[mod.title];
                        if (expectedImg && mod.coverImg !== expectedImg) {
                            mod.coverImg = expectedImg;
                            updated = true;
                        }
                    });
                }
            }
            if (!window.CogniAppState.chapters || !Array.isArray(window.CogniAppState.chapters)) {
                window.CogniAppState.chapters = [
                    { id: 1, moduleId: 0, chapterNumber: 1, title: "The Anatomy of the Eye", description: "Introduction to the biological structure of the human eye, optical path, retina, and rods and cones.", imageUrl: "VisualStructures.jpg", pdfUrl: "#", videoUrl: "", filesUrl: "", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
                    { id: 2, moduleId: 0, chapterNumber: 2, title: "Visual Pathways & Cortex", description: "Detailed analysis of optic nerve transmission, chiasm mapping, lateral geniculate nucleus, and V1 visual cortex.", imageUrl: "VisualStructures.jpg", pdfUrl: "#", videoUrl: "", filesUrl: "", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
                    { id: 3, moduleId: 1, chapterNumber: 1, title: "Introduction to Sensation", description: "Fundamentals of transduction, absolute thresholds, and sensory adaptation across organs.", imageUrl: "sensory perception.jpg", pdfUrl: "#", videoUrl: "", filesUrl: "", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
                    { id: 4, moduleId: 2, chapterNumber: 1, title: "Selective Attention Models", description: "Broadbents filter theory, Treismans attenuation, and Deutsch-Norman late selection models.", imageUrl: "Attention and focus.jpg", pdfUrl: "#", videoUrl: "", filesUrl: "", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
                    { id: 5, moduleId: 3, chapterNumber: 1, title: "Prefrontal Executive Controls", description: "How the frontal lobe regulates planning, working memory, flexibility, and decision-making.", imageUrl: "frontlobe.jpg", pdfUrl: "#", videoUrl: "", filesUrl: "", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
                    { id: 6, moduleId: 4, chapterNumber: 1, title: "Hippocampal Coding Schemes", description: "Neurobiology of consolidation, spatial navigation, and long-term potentiation in CA1/CA3 pathways.", imageUrl: "memory and recall.jpg", pdfUrl: "#", videoUrl: "", filesUrl: "", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
                    { id: 7, moduleId: 5, chapterNumber: 1, title: "Cognitive Architectures Intro", description: "Overview of symbolic, connectionist, and hybrid architectures like ACT-R, SOAR, and neural networks.", imageUrl: "Cognitive Science.jpg", pdfUrl: "#", videoUrl: "", filesUrl: "", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
                ];
                updated = true;
            }
            if (updated) {
                window.saveStateToLocalStorage();
            }
        } catch (e) {
            console.error("Error loading localStorage state:", e);
        }
    } else {
        // Save the default mockup state if nothing is saved yet
        window.saveStateToLocalStorage();
    }
};

// Global Sync Helper for Modules and Quizzes
window.syncModulesAndQuizzesData = async function() {
    const dbActive = window.supabaseDbActive && window.supabaseDbActive();
    if (dbActive) {
        // Fetch modules
        const dbModules = await window.fetchModules();
        if (dbModules !== null) {
            window.CogniAppState.modules = dbModules;
        }
        // Fetch quizzes
        const dbQuizzes = await window.fetchQuizzes();
        if (dbQuizzes !== null) {
            window.CogniAppState.quizzes = dbQuizzes.map(q => {
                const localModuleIdx = window.CogniAppState.modules.findIndex(m => m.id == q.moduleId);
                return {
                    id: q.id,
                    title: q.title,
                    moduleId: localModuleIdx !== -1 ? localModuleIdx : 0,
                    questionsCount: q.questionsCount,
                    avgScore: q.avgScore,
                    status: q.status,
                    questions: q.questions
                };
            });
        }
        // Fetch chapters
        if (window.fetchChapters) {
            const dbChapters = await window.fetchChapters();
            if (dbChapters !== null) {
                window.CogniAppState.chapters = dbChapters.map(c => {
                    const localModuleIdx = window.CogniAppState.modules.findIndex(m => m.id == c.moduleId);
                    return {
                        id: c.id,
                        moduleId: localModuleIdx !== -1 ? localModuleIdx : 0,
                        chapterNumber: c.chapterNumber,
                        title: c.title,
                        description: c.description,
                        imageUrl: c.imageUrl,
                        pdfUrl: c.pdfUrl,
                        videoUrl: c.videoUrl,
                        filesUrl: c.filesUrl,
                        createdAt: c.createdAt,
                        updatedAt: c.updatedAt
                    };
                });
            }
        }
    }
    window.saveStateToLocalStorage();
};

// Toast notification helper
window.showToast = function(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconName = type === 'success' ? 'check-circle' : 'alert-circle';
    toast.innerHTML = `
        <i data-lucide="${iconName}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    lucide.createIcons({ scope: toast });
    
    // Animate out
    setTimeout(() => {
        toast.classList.add('fade-out');
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 3500);
};

// Initialize Application Modules
document.addEventListener("DOMContentLoaded", async () => {
    // Load persisted state
    window.loadStateFromLocalStorage();
    
    // Sync modules, quizzes, and chapters from Supabase if connected
    await window.syncModulesAndQuizzesData();

    // 1. Setup Theme from settings
    if (window.CogniAppState.settings.darkTheme) {
        document.documentElement.setAttribute('data-theme', 'dark');
    }

    // 2. Set dynamic current date in header (like the user image)
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    const today = new Date();
    document.getElementById("current-date").textContent = today.toLocaleDateString('en-US', options);

    // 3. Navigation View Routing Manager
    const menuItems = document.querySelectorAll(".menu-item");
    const sections = document.querySelectorAll(".view-section");
    const viewTitle = document.getElementById("view-title");

    function navigateToView(viewId) {
        sections.forEach(sec => sec.classList.remove("active"));
        menuItems.forEach(item => item.classList.remove("active"));

        const targetSection = document.getElementById(`${viewId}-view`);
        const targetMenuBtn = document.querySelector(`.menu-item[data-view="${viewId}"]`);

        if (targetSection) {
            targetSection.classList.add("active");
            if (targetMenuBtn) {
                targetMenuBtn.classList.add("active");
            }
            
            // Set dynamic titles
            const titles = {
                dashboard: "Admin Dashboard",
                users: "User Management",
                modules: "Learning Modules",
                'module-details': "Module Details",
                quizzes: "Quiz Management",
                analytics: "Analytics & Reports",
                settings: "System Settings"
            };
            viewTitle.textContent = titles[viewId] || "Dashboard";

            // Trigger child updates if they exist
            if (viewId === 'dashboard' && window.initializeDashboard) {
                window.initializeDashboard();
            } else if (viewId === 'users' && (window.syncUserData || window.renderUsersTable)) {
                if (window.syncUserData) window.syncUserData();
                else window.renderUsersTable();
            } else if (viewId === 'modules' && window.renderModulesGrid) {
                window.renderModulesGrid();
            } else if (viewId === 'quizzes' && window.renderQuizzesGrid) {
                window.renderQuizzesGrid();
            } else if (viewId === 'analytics' && window.initializeAnalytics) {
                window.initializeAnalytics();
            } else if (viewId === 'settings' && window.initializeSettings) {
                window.initializeSettings();
            } else if (viewId === 'module-details' && window.renderModuleDetails) {
                window.renderModuleDetails();
            }
        }
    }
    
    window.navigateToView = navigateToView;

    menuItems.forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            const viewId = item.getAttribute("data-view");
            if (viewId) {
                navigateToView(viewId);
            }
        });
    });

    // Handle profile dropdown menu toggling
    const profileDropdown = document.getElementById("profileDropdown");
    const profileBtn = document.getElementById("adminProfileMenuBtn");

    profileBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        profileDropdown.classList.toggle("active");
    });

    // Profile Dropdown Item Click Actions
    document.getElementById("profile-dropdown-settings").onclick = function(e) {
        e.preventDefault();
        navigateToView("settings");
        setTimeout(() => {
            const profileTabBtn = document.querySelector('.settings-tab-btn[data-settings-tab="profile"]');
            if (profileTabBtn) profileTabBtn.click();
        }, 50);
        profileDropdown.classList.remove("active");
    };

    document.getElementById("profile-dropdown-theme-toggle").onclick = function(e) {
        e.preventDefault();
        profileDropdown.classList.remove("active");
        
        // Trigger settings theme toggle click
        const themeToggle = document.getElementById("dark-theme-toggle");
        if (themeToggle) {
            themeToggle.checked = !themeToggle.checked;
            themeToggle.dispatchEvent(new Event('change'));
        }
    };

    // Logout Click Handlers
    window.logoutAdmin = function() {
        if (confirm("Are you sure you want to log out of the administrator panel?")) {
            localStorage.removeItem("CogniViewAdminSession");
            window.showToast("Signed out successfully. Redirecting...", "error");
            setTimeout(() => {
                window.location.href = "login.html";
            }, 1000);
        }
    };

    document.getElementById("profile-dropdown-logout").onclick = function(e) {
        e.preventDefault();
        profileDropdown.classList.remove("active");
        window.logoutAdmin();
    };

    // Settings Profile tab Logout button bind
    setTimeout(() => {
        const settingsLogoutBtn = document.getElementById("settings-logout-btn");
        if (settingsLogoutBtn) {
            settingsLogoutBtn.onclick = function() {
                window.logoutAdmin();
            };
        }
    }, 150);


    // 4. Notifications Setup
    const bellBtn = document.getElementById("notificationBellBtn");
    const dropdown = document.getElementById("notificationDropdown");
    const listContainer = document.getElementById("notificationsList");
    const badge = document.getElementById("notificationBadge");
    const clearBtn = document.getElementById("clearNotifications");

    function renderNotifications() {
        const list = window.CogniAppState.notifications;
        const unreadCount = list.filter(n => !n.read).length;

        if (unreadCount > 0) {
            badge.style.display = "block";
        } else {
            badge.style.display = "none";
        }

        if (list.length === 0) {
            listContainer.innerHTML = `<div class="empty-notifications">No new notifications</div>`;
            return;
        }

        listContainer.innerHTML = list.map((notif, idx) => `
            <div class="notification-item ${notif.read ? '' : 'unread'}" data-index="${idx}">
                ${notif.read ? '' : '<div class="notification-icon-indicator"></div>'}
                <div class="notification-content">
                    <span class="notification-text">${notif.text}</span>
                    <span class="notification-time">${notif.time}</span>
                </div>
            </div>
        `).join('');

        // Listen for mark as read
        document.querySelectorAll(".notification-item").forEach(item => {
            item.addEventListener("click", () => {
                const idx = item.getAttribute("data-index");
                window.CogniAppState.notifications[idx].read = true;
                window.saveStateToLocalStorage();
                renderNotifications();
            });
        });
    }

    bellBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        dropdown.classList.toggle("active");
    });

    clearBtn.addEventListener("click", () => {
        window.CogniAppState.notifications = [];
        window.saveStateToLocalStorage();
        renderNotifications();
    });

    document.addEventListener("click", (e) => {
        if (!dropdown.contains(e.target) && e.target !== bellBtn) {
            dropdown.classList.remove("active");
        }
    });

    // Initialize core indicators
    renderNotifications();
    
    // Make profile details responsive to settings edit
    window.updateHeaderProfile = function() {
        const s = window.CogniAppState.settings;
        document.getElementById("header-name").textContent = s.adminName;
        document.getElementById("header-role").textContent = s.adminRole;
        document.getElementById("header-avatar").src = s.adminAvatar;
    };
    window.updateHeaderProfile();

    // Trigger Lucide rendering global
    lucide.createIcons();
    
    // Listen for storage changes from other tabs (e.g. student registering)
    window.addEventListener('storage', (e) => {
        if (e.key === 'CogniAppState') {
            window.loadStateFromLocalStorage();
            
            // Re-render notifications
            if (typeof renderNotifications === 'function') {
                renderNotifications();
            }
            
            // Re-sync/re-render user management tables if currently open
            const activeSection = document.querySelector(".view-section.active");
            if (activeSection && activeSection.id === "users-view") {
                if (window.syncUserData) {
                    window.syncUserData();
                }
            }
        }
    });

    // Start with Dashboard
    if (window.initializeDashboard) {
        window.initializeDashboard();
    }
});
