/* ==========================================================================
   CogniView AR - Learning Modules Controller (Grid and Operations)
   ========================================================================== */

(function() {
    // Elements Binds
    const gridContainer = document.getElementById("modules-grid-container");
    const searchInput = document.getElementById("module-search-input");
    const openModalBtn = document.getElementById("open-add-module-modal");
    const modal = document.getElementById("moduleModal");
    const closeModalBtn = document.getElementById("closeModuleModal");
    const cancelModalBtn = document.getElementById("cancelModuleModal");
    const moduleForm = document.getElementById("moduleForm");

    const modalTitle = document.getElementById("moduleModalTitle");
    const saveBtn = document.getElementById("saveModuleBtn");

    // Form inputs
    const inputIdx = document.getElementById("module-idx");
    const inputTitle = document.getElementById("module-title");
    const inputCategory = document.getElementById("module-category");
    const inputDesc = document.getElementById("module-description");
    const inputArModel = document.getElementById("module-ar-model");
    const inputCoverImg = document.getElementById("module-cover-img");
    const inputResourceUrl = document.getElementById("module-resource-url");

    // Render Learning Modules as Cards
    window.renderModulesGrid = function() {
        if (!gridContainer) return;

        const state = window.CogniAppState;
        const searchQuery = searchInput.value.toLowerCase().trim();

        // Filter search list
        const filteredModules = state.modules.filter(mod => {
            return mod.title.toLowerCase().includes(searchQuery) ||
                   mod.category.toLowerCase().includes(searchQuery) ||
                   mod.description.toLowerCase().includes(searchQuery);
        });

        if (filteredModules.length === 0) {
            gridContainer.innerHTML = `
                <div class="empty-notifications" style="grid-column: 1 / -1; padding: 64px;">
                    No learning modules found matching your query.
                </div>
            `;
            return;
        }

        gridContainer.innerHTML = filteredModules.map((mod, actualIdx) => {
            // Find index in original state array
            const originalIdx = state.modules.findIndex(m => m.title === mod.title);
            
            // Map AR label
            const hasAr = mod.arModel !== 'none';
            const arBadge = hasAr 
                ? `<span class="module-meta-item"><i data-lucide="eye"></i> AR Enabled</span>` 
                : `<span class="module-meta-item"><i data-lucide="file-text"></i> PDF Only</span>`;

            // Dynamic Icons based on Category
            let catIcon = "book-open";
            if (mod.category === 'Anatomy') catIcon = "activity";
            if (mod.category === 'Neurology') catIcon = "brain";
            if (mod.category === 'Clinical Case') catIcon = "clipboard-list";

            // Check if coverImg is an image file path (contains an extension)
            let coverStyle = "";
            let coverClass = `theme-${mod.coverImg}`;
            const isCustomImage = mod.coverImg && (mod.coverImg.includes('.') || mod.coverImg.includes('/') || mod.coverImg.startsWith('http'));
            if (isCustomImage) {
                let imgUrl = mod.coverImg;
                if (!imgUrl.startsWith('http') && !imgUrl.startsWith('/') && !imgUrl.startsWith('images/')) {
                    imgUrl = 'images/' + imgUrl;
                }
                coverStyle = `style="background-image: url('${imgUrl}'); background-size: cover; background-position: center;"`;
                coverClass = "theme-custom-image";
            }

            const coverIconHtml = isCustomImage 
                ? "" 
                : `<div class="module-cover-icon"><i data-lucide="${catIcon}"></i></div>`;

            return `
                <div class="module-card" onclick="if(!event.target.closest('.module-actions')) window.viewModuleDetails(${originalIdx});" style="cursor: pointer;">
                    <div class="module-cover ${coverClass}" ${coverStyle}>
                        <div class="module-cover-overlay"></div>
                        <span class="module-category-pill">${mod.category}</span>
                        ${coverIconHtml}
                    </div>
                    <div class="module-body">
                        <h4>${mod.title}</h4>
                        <p class="module-desc">${mod.description}</p>
                        
                        <div class="module-meta">
                            ${arBadge}
                            <span class="module-meta-item">
                                <i data-lucide="help-circle"></i> ${mod.quizzes} Quizzes
                            </span>
                        </div>
                        
                        <div class="module-actions">
                            <button class="btn btn-secondary btn-small" onclick="window.editModule(${originalIdx})">
                                <i data-lucide="edit-3"></i> Edit
                            </button>
                            <button class="btn btn-danger btn-small" onclick="window.deleteModule(${originalIdx})">
                                <i data-lucide="trash-2"></i> Delete
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Apply icons
        lucide.createIcons({ scope: gridContainer });
        
        // Sync associated module selections in Quiz builder module list
        window.syncQuizModuleDropdown();
    };

    // Modal Control functions
    function openModuleModal(isEdit = false) {
        modal.classList.add("active");
        if (!isEdit) {
            modalTitle.textContent = "Add New Learning Module";
            saveBtn.textContent = "Create Module";
            moduleForm.reset();
            inputIdx.value = "";
        }
    }

    function closeModuleModal() {
        modal.classList.remove("active");
    }

    // Bind event listeners
    if (openModalBtn) {
        openModalBtn.onclick = () => openModuleModal(false);
    }
    if (closeModalBtn) closeModalBtn.onclick = closeModuleModal;
    if (cancelModalBtn) cancelModalBtn.onclick = closeModuleModal;

    // Search input handler
    if (searchInput) {
        searchInput.oninput = window.renderModulesGrid;
    }

    // Form submission (Add / Edit)
    if (moduleForm) {
        moduleForm.onsubmit = async function(e) {
            e.preventDefault();
            
            const idxVal = inputIdx.value;
            const title = inputTitle.value.trim();
            const category = inputCategory.value;
            const desc = inputDesc.value.trim();
            const arModel = inputArModel.value;
            const coverImg = inputCoverImg.value;
            const resourceUrl = inputResourceUrl.value.trim() || "#";

            const dbActive = window.supabaseDbActive && window.supabaseDbActive();

            if (idxVal === "") {
                // Add New Module
                const newModule = {
                    title: title,
                    category: category,
                    description: desc,
                    arModel: arModel,
                    coverImg: coverImg,
                    quizzes: 0,
                    resourceUrl: resourceUrl
                };

                if (dbActive) {
                    try {
                        await window.addModule(newModule);
                        window.showToast(`Created learning module '${title}' in database`);
                    } catch (err) {
                        window.showToast("Failed to create module: " + err.message, "error");
                        return;
                    }
                } else {
                    window.CogniAppState.modules.push(newModule);
                    window.CogniAppState.activities.unshift({
                        name: window.CogniAppState.settings.adminName,
                        action: `Created module '${title}'`,
                        time: "Just now",
                        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80"
                    });
                    window.showToast(`Created learning module '${title}'`);
                }
            } else {
                // Edit Module Details
                const idx = parseInt(idxVal);
                const localMod = window.CogniAppState.modules[idx];
                const updatedModule = {
                    title: title,
                    category: category,
                    description: desc,
                    arModel: arModel,
                    coverImg: coverImg,
                    quizzes: localMod.quizzes,
                    resourceUrl: resourceUrl
                };

                if (dbActive && localMod.id) {
                    try {
                        await window.editModuleDb(localMod.id, updatedModule);
                        window.showToast(`Updated module '${title}' in database`);
                    } catch (err) {
                        window.showToast("Failed to edit module: " + err.message, "error");
                        return;
                    }
                } else {
                    window.CogniAppState.modules[idx].title = title;
                    window.CogniAppState.modules[idx].category = category;
                    window.CogniAppState.modules[idx].description = desc;
                    window.CogniAppState.modules[idx].arModel = arModel;
                    window.CogniAppState.modules[idx].coverImg = coverImg;
                    window.CogniAppState.modules[idx].resourceUrl = resourceUrl;
                    window.showToast(`Updated module '${title}'`);
                }
            }

            if (dbActive) {
                await window.syncModulesAndQuizzesData();
            } else {
                window.saveStateToLocalStorage();
            }

            closeModuleModal();
            window.renderModulesGrid();
        };
    }

    // Global Functions for card actions (Edit / Delete)
    window.editModule = function(originalIdx) {
        const mod = window.CogniAppState.modules[originalIdx];
        if (!mod) return;

        openModuleModal(true);
        modalTitle.textContent = "Edit Learning Module";
        saveBtn.textContent = "Save Changes";

        // Prepopulate fields
        inputIdx.value = originalIdx;
        inputTitle.value = mod.title;
        inputCategory.value = mod.category;
        inputDesc.value = mod.description;
        inputArModel.value = mod.arModel;
        inputCoverImg.value = mod.coverImg;
        inputResourceUrl.value = mod.resourceUrl === '#' ? "" : mod.resourceUrl;
    };

    window.deleteModule = async function(originalIdx) {
        const mod = window.CogniAppState.modules[originalIdx];
        if (!mod) return;

        if (confirm(`Are you sure you want to delete the module '${mod.title}'? This will disconnect any associated quizzes.`)) {
            const dbActive = window.supabaseDbActive && window.supabaseDbActive();

            if (dbActive && mod.id) {
                try {
                    await window.deleteModuleDb(mod.id);
                    window.showToast(`Deleted module '${mod.title}' from database`, "error");
                } catch (err) {
                    window.showToast("Failed to delete module: " + err.message, "error");
                    return;
                }
            } else {
                // Remove from state array
                window.CogniAppState.modules.splice(originalIdx, 1);
                
                // Clean/sync references in quizzes
                window.CogniAppState.quizzes.forEach(quiz => {
                    if (quiz.moduleId === originalIdx) {
                        quiz.moduleId = -1; // Unassigned
                    } else if (quiz.moduleId > originalIdx) {
                        quiz.moduleId--; // Shift Index
                    }
                });
                window.saveStateToLocalStorage();
                window.showToast(`Deleted module '${mod.title}'`, "error");
            }

            if (dbActive) {
                await window.syncModulesAndQuizzesData();
            }

            window.renderModulesGrid();
        }
    };

    // Helper to keep Associated Module Select elements updated in other modals
    window.syncQuizModuleDropdown = function() {
        const quizModuleSelect = document.getElementById("quiz-module-id");
        if (!quizModuleSelect) return;

        const options = window.CogniAppState.modules.map((mod, idx) => {
            return `<option value="${idx}">${mod.title}</option>`;
        });

        quizModuleSelect.innerHTML = `
            <option value="" disabled selected>Select module...</option>
            ${options.join('')}
        `;
    };

    // ==========================================================================
    // Chapter Management Controller
    // ==========================================================================
    
    const chapterModal = document.getElementById("chapterModal");
    const closeChapterModalBtn = document.getElementById("closeChapterModal");
    const cancelChapterModalBtn = document.getElementById("cancelChapterModal");
    const chapterForm = document.getElementById("chapterForm");
    
    // Form fields
    const chIdx = document.getElementById("chapter-idx");
    const chModuleId = document.getElementById("chapter-module-id");
    const chNumber = document.getElementById("chapter-number");
    const chTitle = document.getElementById("chapter-title");
    const chDesc = document.getElementById("chapter-description");

    const chImageFile = document.getElementById("chapter-image-file");
    const chImageUrl = document.getElementById("chapter-image-url");

    const chPdfFile = document.getElementById("chapter-pdf-file");
    const chPdfUrl = document.getElementById("chapter-pdf-url");

    const chVideoFile = document.getElementById("chapter-video-file");
    const chVideoUrl = document.getElementById("chapter-video-url");

    const chFilesFile = document.getElementById("chapter-files-file");
    const chFilesUrl = document.getElementById("chapter-files-url");

    const openAddChapterModalBtn = document.getElementById("open-add-chapter-modal");

    window.currentModuleIdx = null;
    let chapterCurrentPage = 1;
    const chaptersPerPage = 6;

    window.viewModuleDetails = function(idx) {
        window.currentModuleIdx = idx;
        chapterCurrentPage = 1;
        
        // Clear search input on navigation
        const searchInput = document.getElementById("chapter-search-input");
        if (searchInput) searchInput.value = "";
        
        window.navigateToView('module-details');
    };

    window.renderModuleDetails = async function() {
        const modIdx = window.currentModuleIdx;
        const mod = window.CogniAppState.modules[modIdx];
        if (!mod) return;

        // Render Module Banner/Metadata
        const titleEl = document.getElementById("module-detail-title");
        const descEl = document.getElementById("module-detail-desc");
        const categoryEl = document.getElementById("module-detail-category");
        const bannerEl = document.getElementById("module-detail-banner-cover");
        const createdAtEl = document.getElementById("module-detail-created-at");

        titleEl.textContent = mod.title;
        descEl.textContent = mod.description;
        categoryEl.textContent = mod.category;

        // Apply background style
        let imgUrl = mod.coverImg;
        if (imgUrl && (imgUrl.includes('.') || imgUrl.includes('/') || imgUrl.startsWith('http'))) {
            if (!imgUrl.startsWith('http') && !imgUrl.startsWith('/') && !imgUrl.startsWith('images/')) {
                imgUrl = 'images/' + imgUrl;
            }
            bannerEl.style.backgroundImage = `url('${imgUrl}')`;
        } else {
            // Gradient mapping based on coverImg setting
            let gradient = "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)";
            if (mod.coverImg === 'scan') gradient = "linear-gradient(135deg, #0891b2 0%, #0d9488 100%)";
            if (mod.coverImg === 'circuit') gradient = "linear-gradient(135deg, #059669 0%, #10b981 100%)";
            if (mod.coverImg === 'abstract') gradient = "linear-gradient(135deg, #db2777 0%, #ea580c 100%)";
            bannerEl.style.backgroundImage = gradient;
        }

        // Set date created
        createdAtEl.textContent = mod.createdAt ? new Date(mod.createdAt).toLocaleDateString() : new Date().toLocaleDateString();

        // Render Chapters List
        window.renderChaptersList();
    };

    window.renderChaptersList = async function() {
        const container = document.getElementById("chapters-grid-container");
        const loadingEl = document.getElementById("chapters-loading");
        const countEl = document.getElementById("module-detail-chapters-count");
        const paginationEl = document.getElementById("chapters-pagination");
        
        if (!container) return;

        const modIdx = window.currentModuleIdx;
        const mod = window.CogniAppState.modules[modIdx];
        if (!mod) return;

        // Show loading state
        loadingEl.style.display = "block";
        container.innerHTML = "";
        paginationEl.innerHTML = "";

        const dbActive = window.supabaseDbActive && window.supabaseDbActive();
        let chapters = [];

        if (dbActive && mod.id) {
            try {
                // Fetch chapters from Supabase specifically for this module
                const dbChapters = await window.fetchChapters(mod.id);
                if (dbChapters !== null) {
                    chapters = dbChapters;
                    // Sync locally
                    window.CogniAppState.chapters = window.CogniAppState.chapters.filter(c => c.moduleId !== modIdx);
                    dbChapters.forEach(c => {
                        window.CogniAppState.chapters.push({
                            id: c.id,
                            moduleId: modIdx,
                            chapterNumber: c.chapterNumber,
                            title: c.title,
                            description: c.description,
                            imageUrl: c.imageUrl,
                            pdfUrl: c.pdfUrl,
                            videoUrl: c.videoUrl,
                            filesUrl: c.filesUrl,
                            createdAt: c.createdAt,
                            updatedAt: c.updatedAt
                        });
                    });
                } else {
                    chapters = window.CogniAppState.chapters.filter(c => c.moduleId === modIdx);
                }
            } catch (err) {
                console.error("Failed to load chapters from DB:", err);
                chapters = window.CogniAppState.chapters.filter(c => c.moduleId === modIdx);
            }
        } else {
            // Local state fallback
            chapters = window.CogniAppState.chapters.filter(c => c.moduleId === modIdx);
        }

        loadingEl.style.display = "none";

        // Sort by chapter number
        chapters.sort((a, b) => a.chapterNumber - b.chapterNumber);

        // Update chapters count
        countEl.textContent = `${chapters.length} Chapter${chapters.length === 1 ? '' : 's'}`;

        // Apply search filtration
        const searchInput = document.getElementById("chapter-search-input");
        const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
        const filteredChapters = chapters.filter(c => 
            c.title.toLowerCase().includes(query) || 
            c.description.toLowerCase().includes(query)
        );

        if (filteredChapters.length === 0) {
            container.innerHTML = `
                <div class="empty-notifications" style="grid-column: 1 / -1; padding: 48px; text-align: center; color: var(--text-secondary);">
                    <i data-lucide="folder-open" style="width: 48px; height: 48px; margin: 0 auto 16px; color: var(--text-secondary); opacity: 0.5; display: block;"></i>
                    No chapters have been added yet.
                </div>
            `;
            lucide.createIcons({ scope: container });
            return;
        }

        // Pagination calculations
        const totalPages = Math.ceil(filteredChapters.length / chaptersPerPage);
        if (chapterCurrentPage > totalPages) chapterCurrentPage = Math.max(1, totalPages);

        const startIdx = (chapterCurrentPage - 1) * chaptersPerPage;
        const endIdx = startIdx + chaptersPerPage;
        const paginatedChapters = filteredChapters.slice(startIdx, endIdx);

        // Render card for each chapter
        container.innerHTML = paginatedChapters.map(c => {
            const lastUpdatedDate = c.updatedAt ? new Date(c.updatedAt).toLocaleDateString() : new Date().toLocaleDateString();
            
            // Thumbnail image if present
            let imgHtml = "";
            if (c.imageUrl) {
                let displayUrl = c.imageUrl;
                if (!displayUrl.startsWith('http') && !displayUrl.startsWith('/') && !displayUrl.startsWith('images/')) {
                    displayUrl = 'images/' + displayUrl;
                }
                imgHtml = `
                    <div style="height: 120px; background-image: url('${displayUrl}'); background-size: cover; background-position: center; border-radius: var(--border-radius-sm); margin-bottom: 12px;"></div>
                `;
            }

            // Quick display of assets (PDF, Video, etc.)
            let attachmentsHtml = "";
            if ((c.pdfUrl && c.pdfUrl !== '#') || c.videoUrl || c.filesUrl) {
                attachmentsHtml = `<div style="display: flex; gap: 8px; margin-top: 8px; font-size: 11px; color: var(--text-secondary);">`;
                if (c.pdfUrl && c.pdfUrl !== '#') attachmentsHtml += `<span><i data-lucide="file" style="width: 12px; height: 12px; vertical-align: middle; margin-right: 2px;"></i> PDF</span>`;
                if (c.videoUrl) attachmentsHtml += `<span><i data-lucide="video" style="width: 12px; height: 12px; vertical-align: middle; margin-right: 2px;"></i> Video</span>`;
                if (c.filesUrl) attachmentsHtml += `<span><i data-lucide="paperclip" style="width: 12px; height: 12px; vertical-align: middle; margin-right: 2px;"></i> Files</span>`;
                attachmentsHtml += `</div>`;
            }

            // Let's find index in CogniAppState array for editing
            const stateIdx = window.CogniAppState.chapters.findIndex(chap => chap.id === c.id || (chap.moduleId === c.moduleId && chap.chapterNumber === c.chapterNumber));

            return `
                <div class="card chapter-card" style="padding: 16px; display: flex; flex-direction: column; justify-content: space-between; border: 1px solid var(--border-color); border-radius: var(--border-radius-md); box-shadow: var(--shadow-sm); position: relative;">
                    <div>
                        ${imgHtml}
                        <span style="font-size: 11px; font-weight: 600; text-transform: uppercase; color: var(--primary-color); display: block; margin-bottom: 4px;">Chapter ${c.chapterNumber}</span>
                        <h4 style="font-size: 16px; font-weight: 600; margin-bottom: 8px; color: var(--text-primary);">${c.title}</h4>
                        <p style="font-size: 12.5px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 12px;">${c.description}</p>
                        ${attachmentsHtml}
                    </div>
                    <div style="margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 11px; color: var(--text-secondary);">Updated: ${lastUpdatedDate}</span>
                        <div style="display: flex; gap: 8px;">
                            <button class="btn btn-secondary btn-small" onclick="window.editChapter(${stateIdx})" style="padding: 6px 10px; font-size: 11px;">
                                <i data-lucide="edit-2" style="width: 12px; height: 12px; margin-right: 4px;"></i> Edit
                            </button>
                            <button class="btn btn-danger btn-small" onclick="window.deleteChapter(${stateIdx})" style="padding: 6px 10px; font-size: 11px;">
                                <i data-lucide="trash-2" style="width: 12px; height: 12px; margin-right: 4px;"></i> Delete
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        lucide.createIcons({ scope: container });

        // Render Pagination buttons
        if (totalPages > 1) {
            let pagHtml = "";
            for (let i = 1; i <= totalPages; i++) {
                pagHtml += `
                    <button class="btn ${i === chapterCurrentPage ? 'btn-primary' : 'btn-secondary'} btn-small" 
                            onclick="window.changeChapterPage(${i})" 
                            style="padding: 6px 12px; border-radius: 8px;">
                        ${i}
                    </button>
                `;
            }
            paginationEl.innerHTML = pagHtml;
        }
    };

    window.changeChapterPage = function(page) {
        chapterCurrentPage = page;
        window.renderChaptersList();
    };

    function openChapterModal(isEdit = false) {
        if (!chapterModal) return;
        chapterModal.classList.add("active");
        if (!isEdit) {
            document.getElementById("chapterModalTitle").textContent = "Add New Chapter";
            document.getElementById("saveChapterBtn").textContent = "Create Chapter";
            chapterForm.reset();
            chIdx.value = "";
            chModuleId.value = window.currentModuleIdx;
        }
    }

    function closeChapterModal() {
        if (chapterModal) chapterModal.classList.remove("active");
    }

    if (openAddChapterModalBtn) {
        openAddChapterModalBtn.onclick = () => openChapterModal(false);
    }
    if (closeChapterModalBtn) closeChapterModalBtn.onclick = closeChapterModal;
    if (cancelChapterModalBtn) cancelChapterModalBtn.onclick = closeChapterModal;

    // Helper to read files as ObjectURL for mockup/local uploads
    function handleFileAsUrl(fileInput, textInput) {
        if (fileInput && textInput) {
            fileInput.onchange = function() {
                const file = fileInput.files[0];
                if (file) {
                    const localUrl = URL.createObjectURL(file);
                    textInput.value = localUrl;
                    window.showToast(`Selected file: ${file.name}`);
                }
            };
        }
    }

    handleFileAsUrl(chImageFile, chImageUrl);
    handleFileAsUrl(chPdfFile, chPdfUrl);
    handleFileAsUrl(chVideoFile, chVideoUrl);
    handleFileAsUrl(chFilesFile, chFilesUrl);

    if (chapterForm) {
        chapterForm.onsubmit = async function(e) {
            e.preventDefault();

            const idxVal = chIdx.value;
            const moduleIdLocal = parseInt(chModuleId.value);
            const chapterNum = parseInt(chNumber.value);
            const title = chTitle.value.trim();
            const desc = chDesc.value.trim();
            const imageUrl = chImageUrl.value.trim();
            const pdfUrl = chPdfUrl.value.trim();
            const videoUrl = chVideoUrl.value.trim();
            const filesUrl = chFilesUrl.value.trim();

            const mod = window.CogniAppState.modules[moduleIdLocal];
            if (!mod) {
                window.showToast("Associated module not found", "error");
                return;
            }

            const dbActive = window.supabaseDbActive && window.supabaseDbActive();

            // Validation: Prevent duplicate chapter numbers within the same module
            const existingChapters = window.CogniAppState.chapters.filter(c => c.moduleId === moduleIdLocal);
            const isDuplicate = existingChapters.some(c => c.chapterNumber === chapterNum && (idxVal === "" || window.CogniAppState.chapters.indexOf(c) !== parseInt(idxVal)));

            if (isDuplicate) {
                window.showToast(`Chapter ${chapterNum} already exists in this module.`, "error");
                return;
            }

            if (idxVal === "") {
                // Add New Chapter
                const newChapter = {
                    moduleId: dbActive && mod.id ? mod.id : moduleIdLocal,
                    chapterNumber: chapterNum,
                    title: title,
                    description: desc,
                    imageUrl: imageUrl,
                    pdfUrl: pdfUrl,
                    videoUrl: videoUrl,
                    filesUrl: filesUrl
                };

                if (dbActive && mod.id) {
                    try {
                        await window.addChapterDb({
                            ...newChapter,
                            moduleId: mod.id
                        });
                        window.showToast(`Created chapter '${title}' in database`);
                    } catch (err) {
                        window.showToast("Failed to create chapter: " + err.message, "error");
                        return;
                    }
                } else {
                    const localId = window.CogniAppState.chapters.length > 0 
                        ? Math.max(...window.CogniAppState.chapters.map(c => c.id || 0)) + 1 
                        : 1;
                    
                    window.CogniAppState.chapters.push({
                        ...newChapter,
                        id: localId,
                        moduleId: moduleIdLocal,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    });
                    window.showToast(`Created chapter '${title}'`);
                }
            } else {
                // Edit Chapter details
                const idx = parseInt(idxVal);
                const localChap = window.CogniAppState.chapters[idx];
                const updatedChapter = {
                    moduleId: localChap.moduleId,
                    chapterNumber: chapterNum,
                    title: title,
                    description: desc,
                    imageUrl: imageUrl,
                    pdfUrl: pdfUrl,
                    videoUrl: videoUrl,
                    filesUrl: filesUrl
                };

                if (dbActive && localChap.id) {
                    try {
                        await window.editChapterDb(localChap.id, {
                            ...updatedChapter,
                            moduleId: mod.id
                        });
                        window.showToast(`Updated chapter '${title}' in database`);
                    } catch (err) {
                        window.showToast("Failed to update chapter: " + err.message, "error");
                        return;
                    }
                } else {
                    window.CogniAppState.chapters[idx].chapterNumber = chapterNum;
                    window.CogniAppState.chapters[idx].title = title;
                    window.CogniAppState.chapters[idx].description = desc;
                    window.CogniAppState.chapters[idx].imageUrl = imageUrl;
                    window.CogniAppState.chapters[idx].pdfUrl = pdfUrl;
                    window.CogniAppState.chapters[idx].videoUrl = videoUrl;
                    window.CogniAppState.chapters[idx].filesUrl = filesUrl;
                    window.CogniAppState.chapters[idx].updatedAt = new Date().toISOString();
                    window.showToast(`Updated chapter '${title}'`);
                }
            }

            if (dbActive) {
                await window.syncModulesAndQuizzesData();
            } else {
                window.saveStateToLocalStorage();
            }

            closeChapterModal();
            window.renderChaptersList();
        };
    }

    window.editChapter = function(stateIdx) {
        const chap = window.CogniAppState.chapters[stateIdx];
        if (!chap) return;

        openChapterModal(true);
        document.getElementById("chapterModalTitle").textContent = "Edit Chapter";
        document.getElementById("saveChapterBtn").textContent = "Save Changes";

        chIdx.value = stateIdx;
        chModuleId.value = chap.moduleId;
        chNumber.value = chap.chapterNumber;
        chTitle.value = chap.title;
        chDesc.value = chap.description;
        chImageUrl.value = chap.imageUrl || "";
        chPdfUrl.value = chap.pdfUrl || "";
        chVideoUrl.value = chap.videoUrl || "";
        chFilesUrl.value = chap.filesUrl || "";
        
        // Reset file inputs
        if (chImageFile) chImageFile.value = "";
        if (chPdfFile) chPdfFile.value = "";
        if (chVideoFile) chVideoFile.value = "";
        if (chFilesFile) chFilesFile.value = "";
    };

    window.deleteChapter = async function(stateIdx) {
        const chap = window.CogniAppState.chapters[stateIdx];
        if (!chap) return;

        if (confirm(`Are you sure you want to delete chapter ${chap.chapterNumber}: '${chap.title}'?`)) {
            const dbActive = window.supabaseDbActive && window.supabaseDbActive();

            if (dbActive && chap.id) {
                try {
                    await window.deleteChapterDb(chap.id);
                    window.showToast(`Deleted chapter from database`, "error");
                } catch (err) {
                    window.showToast("Failed to delete chapter: " + err.message, "error");
                    return;
                }
            } else {
                window.CogniAppState.chapters.splice(stateIdx, 1);
                window.saveStateToLocalStorage();
                window.showToast(`Deleted chapter '${chap.title}'`, "error");
            }

            if (dbActive) {
                await window.syncModulesAndQuizzesData();
            }

            window.renderChaptersList();
        }
    };

    const backBtn = document.getElementById("back-to-modules-btn");
    if (backBtn) {
        backBtn.onclick = function() {
            window.navigateToView('modules');
        };
    }

    const chapterSearchInput = document.getElementById("chapter-search-input");
    if (chapterSearchInput) {
        chapterSearchInput.oninput = window.renderChaptersList;
    }

    // Close on overlay click
    window.addEventListener("click", (e) => {
        if (e.target === modal) {
            closeModuleModal();
        }
        if (e.target === chapterModal) {
            closeChapterModal();
        }
    });

})();
