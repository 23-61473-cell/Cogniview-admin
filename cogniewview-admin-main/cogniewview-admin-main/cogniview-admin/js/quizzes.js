/* ==========================================================================
   CogniView AR - Quiz Management Controller (Quiz List & Interactive Builder)
   ========================================================================= */

(function() {
    // Elements Binds
    const gridContainer = document.getElementById("quizzes-grid-container");
    const searchInput = document.getElementById("quiz-search-input");
    const openModalBtn = document.getElementById("open-add-quiz-modal");
    const modal = document.getElementById("quizModal");
    const closeModalBtn = document.getElementById("closeQuizModal");
    const cancelModalBtn = document.getElementById("cancelQuizModal");
    const quizForm = document.getElementById("quizForm");

    const modalTitle = document.getElementById("quizModalTitle");
    const saveBtn = document.getElementById("saveQuizBtn");
    
    // Form Inputs
    const inputIdx = document.getElementById("quiz-idx");
    const inputTitle = document.getElementById("quiz-title");
    const inputModuleId = document.getElementById("quiz-module-id");
    const questionsBuilder = document.getElementById("questionsBuilder");
    const addQuestionBtn = document.getElementById("add-question-btn");

    let activeQuestions = [];

    // Render Quizzes Grid List
    window.renderQuizzesGrid = function() {
        if (!gridContainer) return;

        const state = window.CogniAppState;
        const searchQuery = searchInput.value.toLowerCase().trim();

        // Filter search list
        const filteredQuizzes = state.quizzes.filter(quiz => {
            const moduleName = state.modules[quiz.moduleId] ? state.modules[quiz.moduleId].title : "Unassigned";
            return quiz.title.toLowerCase().includes(searchQuery) ||
                   moduleName.toLowerCase().includes(searchQuery);
        });

        if (filteredQuizzes.length === 0) {
            gridContainer.innerHTML = `
                <div class="empty-notifications" style="grid-column: 1 / -1; padding: 64px;">
                    No quizzes found matching your query.
                </div>
            `;
            return;
        }

        gridContainer.innerHTML = filteredQuizzes.map((quiz, actualIdx) => {
            const originalIdx = state.quizzes.findIndex(q => q.title === quiz.title);
            const moduleName = state.modules[quiz.moduleId] ? state.modules[quiz.moduleId].title : "Unassigned";

            return `
                <div class="quiz-card">
                    <div class="quiz-card-header">
                        <div>
                            <span class="quiz-associated-module">
                                <i data-lucide="book-open"></i> ${moduleName}
                            </span>
                            <h4>${quiz.title}</h4>
                        </div>
                        <span class="quiz-badge">${quiz.status}</span>
                    </div>

                    <div class="quiz-info-row">
                        <div>
                            <span class="quiz-info-label">QUESTIONS</span>
                            <span class="quiz-info-val">${quiz.questionsCount || quiz.questions.length} Qs</span>
                        </div>
                        <div>
                            <span class="quiz-info-label">AVG. SCORE</span>
                            <span class="quiz-info-val">${quiz.avgScore}</span>
                        </div>
                        <div>
                            <span class="quiz-info-label">PASS LIMIT</span>
                            <span class="quiz-info-val">${state.settings.passingScore}%</span>
                        </div>
                    </div>

                    <div class="quiz-card-actions">
                        <button class="btn btn-secondary btn-small" onclick="window.editQuiz(${originalIdx})">
                            <i data-lucide="edit-3"></i> Design
                        </button>
                        <button class="btn btn-danger btn-small" onclick="window.deleteQuiz(${originalIdx})">
                            <i data-lucide="trash-2"></i> Delete
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        // Apply icons
        lucide.createIcons({ scope: gridContainer });
    };

    // Render interactive inputs in Modal for each question
    function renderQuestionsBuilderUI() {
        if (!questionsBuilder) return;

        if (activeQuestions.length === 0) {
            questionsBuilder.innerHTML = `<div class="empty-notifications" style="padding: 16px;">Click '+ Add Question' to build assessments.</div>`;
            return;
        }

        questionsBuilder.innerHTML = activeQuestions.map((q, idx) => `
            <div class="question-builder-item" data-index="${idx}">
                <div class="question-builder-header">
                    <span class="question-number">Question #${idx + 1}</span>
                    <button type="button" class="remove-question-btn" onclick="window.removeQuestionFromBuilder(${idx})">
                        <i data-lucide="trash-2"></i> Remove
                    </button>
                </div>
                
                <div class="form-group" style="margin-bottom: 12px;">
                    <label>Question Text</label>
                    <input type="text" class="question-text-input" placeholder="e.g. What is the main function of hippocampus?" value="${q.q || ''}" required>
                </div>

                <div class="options-builder-grid">
                    <div class="form-group">
                        <label>Option A</label>
                        <input type="text" class="option-a-input" placeholder="Option A" value="${q.a || ''}" required>
                    </div>
                    <div class="form-group">
                        <label>Option B</label>
                        <input type="text" class="option-b-input" placeholder="Option B" value="${q.b || ''}" required>
                    </div>
                    <div class="form-group">
                        <label>Option C</label>
                        <input type="text" class="option-c-input" placeholder="Option C" value="${q.c || ''}" required>
                    </div>
                    <div class="form-group">
                        <label>Option D</label>
                        <input type="text" class="option-d-input" placeholder="Option D" value="${q.d || ''}" required>
                    </div>
                </div>

                <div class="form-group" style="margin-top: 12px; max-width: 200px;">
                    <label>Correct Option</label>
                    <select class="correct-answer-select" required>
                        <option value="a" ${q.correct === 'a' ? 'selected' : ''}>Option A</option>
                        <option value="b" ${q.correct === 'b' ? 'selected' : ''}>Option B</option>
                        <option value="c" ${q.correct === 'c' ? 'selected' : ''}>Option C</option>
                        <option value="d" ${q.correct === 'd' ? 'selected' : ''}>Option D</option>
                    </select>
                </div>
            </div>
        `).join('');

        lucide.createIcons({ scope: questionsBuilder });
    }

    // Add empty question block
    if (addQuestionBtn) {
        addQuestionBtn.onclick = function() {
            // Save current form inputs state before adding new block to prevent wipeouts
            syncActiveQuestionsData();
            
            activeQuestions.push({ q: "", a: "", b: "", c: "", d: "", correct: "a" });
            renderQuestionsBuilderUI();
        };
    }

    // Sync input values to activeQuestions array
    function syncActiveQuestionsData() {
        const items = document.querySelectorAll(".question-builder-item");
        items.forEach((item, idx) => {
            if (activeQuestions[idx]) {
                activeQuestions[idx].q = item.querySelector(".question-text-input").value.trim();
                activeQuestions[idx].a = item.querySelector(".option-a-input").value.trim();
                activeQuestions[idx].b = item.querySelector(".option-b-input").value.trim();
                activeQuestions[idx].c = item.querySelector(".option-c-input").value.trim();
                activeQuestions[idx].d = item.querySelector(".option-d-input").value.trim();
                activeQuestions[idx].correct = item.querySelector(".correct-answer-select").value;
            }
        });
    }

    // Global Remove Question handler
    window.removeQuestionFromBuilder = function(idx) {
        syncActiveQuestionsData();
        activeQuestions.splice(idx, 1);
        renderQuestionsBuilderUI();
    };

    // Modal Controls
    function openQuizModal(isEdit = false) {
        window.syncQuizModuleDropdown(); // Refresh options
        modal.classList.add("active");
        
        if (!isEdit) {
            modalTitle.textContent = "Create Interactive Quiz";
            saveBtn.textContent = "Create Quiz";
            quizForm.reset();
            inputIdx.value = "";
            activeQuestions = [];
            renderQuestionsBuilderUI();
        }
    }

    function closeQuizModal() {
        modal.classList.remove("active");
    }

    if (openModalBtn) openModalBtn.onclick = () => openQuizModal(false);
    if (closeModalBtn) closeModalBtn.onclick = closeQuizModal;
    if (cancelModalBtn) cancelModalBtn.onclick = closeQuizModal;

    if (searchInput) {
        searchInput.oninput = window.renderQuizzesGrid;
    }

    // Form submission
    if (quizForm) {
        quizForm.onsubmit = async function(e) {
            e.preventDefault();

            // Sync latest input values
            syncActiveQuestionsData();

            if (activeQuestions.length === 0) {
                window.showToast("Please add at least one question to the quiz.", "error");
                return;
            }

            const idxVal = inputIdx.value;
            const title = inputTitle.value.trim();
            const moduleId = parseInt(inputModuleId.value);

            if (isNaN(moduleId)) {
                window.showToast("Please select a valid associated module.", "error");
                return;
            }

            const dbActive = window.supabaseDbActive && window.supabaseDbActive();
            const dbModuleId = window.CogniAppState.modules[moduleId] ? window.CogniAppState.modules[moduleId].id : null;

            if (idxVal === "") {
                // Add New Quiz
                const newQuiz = {
                    title: title,
                    moduleId: moduleId,
                    questionsCount: activeQuestions.length,
                    avgScore: "N/A",
                    status: "Published",
                    questions: activeQuestions
                };

                if (dbActive) {
                    try {
                        await window.addQuizDb({
                            title: title,
                            moduleId: dbModuleId,
                            questionsCount: activeQuestions.length,
                            avgScore: "N/A",
                            status: "Published",
                            questions: activeQuestions
                        });
                        window.showToast(`Published quiz '${title}' in database`);
                    } catch (err) {
                        window.showToast("Failed to publish quiz: " + err.message, "error");
                        return;
                    }
                } else {
                    window.CogniAppState.quizzes.push(newQuiz);

                    // Increment quiz count on associated module
                    if (window.CogniAppState.modules[moduleId]) {
                        window.CogniAppState.modules[moduleId].quizzes++;
                    }

                    // Add activity log
                    window.CogniAppState.activities.unshift({
                        name: window.CogniAppState.settings.adminName,
                        action: `Published quiz '${title}'`,
                        time: "Just now",
                        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80"
                    });

                    window.showToast(`Published quiz '${title}'`);
                }
            } else {
                // Edit Quiz Details
                const idx = parseInt(idxVal);
                const localQuiz = window.CogniAppState.quizzes[idx];
                const oldModuleId = localQuiz.moduleId;

                if (dbActive && localQuiz.id) {
                    try {
                        await window.editQuizDb(localQuiz.id, {
                            title: title,
                            moduleId: dbModuleId,
                            questionsCount: activeQuestions.length,
                            avgScore: localQuiz.avgScore,
                            status: localQuiz.status,
                            questions: activeQuestions
                        });
                        window.showToast(`Updated quiz '${title}' in database`);
                    } catch (err) {
                        window.showToast("Failed to edit quiz: " + err.message, "error");
                        return;
                    }
                } else {
                    // Sync modules counters if module selection changed
                    if (oldModuleId !== moduleId) {
                        if (window.CogniAppState.modules[oldModuleId]) {
                            window.CogniAppState.modules[oldModuleId].quizzes = Math.max(0, window.CogniAppState.modules[oldModuleId].quizzes - 1);
                        }
                        if (window.CogniAppState.modules[moduleId]) {
                            window.CogniAppState.modules[moduleId].quizzes++;
                        }
                    }

                    window.CogniAppState.quizzes[idx].title = title;
                    window.CogniAppState.quizzes[idx].moduleId = moduleId;
                    window.CogniAppState.quizzes[idx].questionsCount = activeQuestions.length;
                    window.CogniAppState.quizzes[idx].questions = activeQuestions;

                    window.showToast(`Updated quiz '${title}'`);
                }
            }

            if (dbActive) {
                await window.syncModulesAndQuizzesData();
            } else {
                window.saveStateToLocalStorage();
            }

            closeQuizModal();
            window.renderQuizzesGrid();
        };
    }

    // Edit/Delete
    window.editQuiz = function(originalIdx) {
        const quiz = window.CogniAppState.quizzes[originalIdx];
        if (!quiz) return;

        openQuizModal(true);
        modalTitle.textContent = "Design Assessment Quiz";
        saveBtn.textContent = "Save Changes";

        // Prepopulate
        inputIdx.value = originalIdx;
        inputTitle.value = quiz.title;
        inputModuleId.value = quiz.moduleId;
        
        // Deep copy questions array to builder state
        activeQuestions = JSON.parse(JSON.stringify(quiz.questions));
        renderQuestionsBuilderUI();
    };

    window.deleteQuiz = async function(originalIdx) {
        const quiz = window.CogniAppState.quizzes[originalIdx];
        if (!quiz) return;

        if (confirm(`Are you sure you want to delete the quiz '${quiz.title}'?`)) {
            const dbActive = window.supabaseDbActive && window.supabaseDbActive();

            if (dbActive && quiz.id) {
                try {
                    await window.deleteQuizDb(quiz.id);
                    window.showToast(`Deleted quiz '${quiz.title}' from database`, "error");
                } catch (err) {
                    window.showToast("Failed to delete quiz: " + err.message, "error");
                    return;
                }
            } else {
                // Decrement module quizzes counter
                const moduleId = quiz.moduleId;
                if (window.CogniAppState.modules[moduleId]) {
                    window.CogniAppState.modules[moduleId].quizzes = Math.max(0, window.CogniAppState.modules[moduleId].quizzes - 1);
                }

                window.CogniAppState.quizzes.splice(originalIdx, 1);
                window.saveStateToLocalStorage();
                window.showToast(`Deleted quiz '${quiz.title}'`, "error");
            }

            if (dbActive) {
                await window.syncModulesAndQuizzesData();
            }

            window.renderQuizzesGrid();
        }
    };

    // Close on overlay click
    window.addEventListener("click", (e) => {
        if (e.target === modal) {
            closeQuizModal();
        }
    });

})();
