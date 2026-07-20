/* ==========================================================================
   CogniView AR - Supabase Client & Authentication Helper
   ========================================================================== */

// 1. Supabase Connection Credentials Configuration
// Replace these with your actual Supabase Project details!
const SUPABASE_URL = "YOUR_SUPABASE_URL";
const SUPABASE_KEY = "YOUR_SUPABASE_ANON_KEY";

let supabaseClient = null;

// Initialize Supabase Client
if (typeof supabase !== 'undefined' && SUPABASE_URL !== "YOUR_SUPABASE_URL" && SUPABASE_KEY !== "YOUR_SUPABASE_ANON_KEY") {
    try {
        supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
        console.log("Supabase Client initialized successfully.");
    } catch (err) {
        console.error("Failed to initialize Supabase Client:", err);
    }
} else {
    console.warn("Supabase credentials not configured. Falling back to local authentication mode.");
}

/**
 * Validates admin credentials against either Supabase Database or Local Fallback.
 * Accepts either Email or Nickname.
 * 
 * @param {string} identifier - Admin Email or Nickname (e.g. 'admin' or 'admin@cogniview.edu')
 * @param {string} password - Input Password (e.g. 'admin123')
 * @returns {Promise<{success: boolean, user?: object, message?: string}>}
 */
window.authenticateAdmin = async function(identifier, password) {
    const identLower = identifier.toLowerCase().trim();

    // FALLBACK: Local Authentication if Supabase is not configured
    if (!supabaseClient) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const isMatch = (identLower === 'admin' || identLower === 'admin@cogniview.edu') && 
                                (password === 'admin123');
                
                if (isMatch) {
                    resolve({
                        success: true,
                        user: {
                            nickname: "admin",
                            email: "admin@cogniview.edu",
                            role: "Head Administrator",
                            avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80"
                        }
                    });
                } else {
                    resolve({
                        success: false,
                        message: "Invalid administrator nickname, email, or password."
                    });
                }
            }, 600); // Add a small loading delay for a premium feel
        });
    }

    // SUPABASE DB QUERY
    try {
        // Query admins table where email OR nickname matches the input identifier
        const { data, error } = await supabaseClient
            .from('admins')
            .select('*')
            .or(`nickname.eq.${identLower},email.eq.${identLower}`)
            .single();

        if (error || !data) {
            console.error("Supabase Query Error:", error);
            return {
                success: false,
                message: "No administrator records match this account credential."
            };
        }

        // Validate password
        // (Note: In a production app, use bcrypt/argon2 hashing, but matching user request plain passwords)
        if (data.password === password) {
            return {
                success: true,
                user: {
                    nickname: data.nickname,
                    email: data.email,
                    role: "Head Administrator",
                    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80"
                }
            };
        } else {
            return {
                success: false,
                message: "Incorrect administrator password. Please try again."
            };
        }
    } catch (err) {
        console.error("Database connection exception:", err);
        return {
            success: false,
            message: "Connection failed. Database server returned an error: " + err.message
        };
    }
};

/**
 * DB Sync Helpers: Checks if Supabase client is connected.
 * Returns null if not connected, prompting caller to fall back to LocalStorage state.
 */
window.supabaseDbActive = function() {
    return supabaseClient !== null;
};

window.fetchSections = async function() {
    if (!supabaseClient) return null;
    try {
        const { data, error } = await supabaseClient
            .from('sections')
            .select('*')
            .order('name', { ascending: true });
        if (error) throw error;
        return data;
    } catch (err) {
        console.error("Supabase error fetching sections:", err);
        return null;
    }
};

window.fetchPendingStudents = async function() {
    if (!supabaseClient) return null;
    try {
        const { data, error } = await supabaseClient
            .from('pending_students')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    } catch (err) {
        console.error("Supabase error fetching pending students:", err);
        return null;
    }
};

window.fetchStudents = async function() {
    if (!supabaseClient) return null;
    try {
        const { data, error } = await supabaseClient
            .from('students')
            .select('*, sections(name)')
            .order('name', { ascending: true });
        if (error) throw error;
        // Format to match CogniAppState users structure
        return data.map(s => ({
            name: s.name,
            email: s.email,
            avatar: s.avatar,
            status: s.status,
            modules: s.modules,
            avgScore: parseFloat(s.avg_score || 0),
            lastActive: s.last_active,
            section: s.sections ? s.sections.name : 'Unassigned',
            dbId: s.id
        }));
    } catch (err) {
        console.error("Supabase error fetching accepted students:", err);
        return null;
    }
};

window.addSection = async function(name) {
    if (!supabaseClient) return null;
    try {
        const { data, error } = await supabaseClient
            .from('sections')
            .insert([{ name }])
            .select()
            .single();
        if (error) throw error;
        return data;
    } catch (err) {
        console.error("Supabase error adding section:", err);
        throw err;
    }
};

window.deleteSection = async function(id) {
    if (!supabaseClient) return null;
    try {
        const { error } = await supabaseClient
            .from('sections')
            .delete()
            .eq('id', id);
        if (error) throw error;
        return true;
    } catch (err) {
        console.error("Supabase error deleting section:", err);
        throw err;
    }
};

window.acceptStudent = async function(pendingId, sectionId, studentData) {
    if (!supabaseClient) return null;
    try {
        // 1. Insert into students table
        const { error: insertErr } = await supabaseClient
            .from('students')
            .insert([{
                name: studentData.name,
                email: studentData.email,
                password: studentData.password || 'student123',
                avatar: studentData.avatar || 'male',
                section_id: sectionId,
                status: 'Active',
                modules: 0,
                avg_score: 0,
                last_active: 'Just added'
            }]);
        if (insertErr) throw insertErr;

        // 2. Resolve section name for log
        let sectionName = 'Unassigned';
        if (sectionId) {
            const { data: secData } = await supabaseClient
                .from('sections')
                .select('name')
                .eq('id', sectionId)
                .single();
            if (secData) sectionName = secData.name;
        }

        // 3. Log the decision
        await supabaseClient
            .from('student_manager')
            .insert([{
                name: studentData.name,
                email: studentData.email,
                status: 'Accepted',
                section_name: sectionName
            }]);

        // 4. Delete from pending_students table
        const { error: deleteErr } = await supabaseClient
            .from('pending_students')
            .delete()
            .eq('id', pendingId);
        if (deleteErr) throw deleteErr;

        return true;
    } catch (err) {
        console.error("Supabase error accepting student:", err);
        throw err;
    }
};

window.declineStudent = async function(pendingId, studentData) {
    if (!supabaseClient) return null;
    try {
        // 1. Log the decision
        await supabaseClient
            .from('student_manager')
            .insert([{
                name: studentData ? studentData.name : 'Unknown Student',
                email: studentData ? studentData.email : 'unknown@cogniview.edu',
                status: 'Declined',
                section_name: null
            }]);

        // 2. Delete from pending_students table
        const { error } = await supabaseClient
            .from('pending_students')
            .delete()
            .eq('id', pendingId);
        if (error) throw error;
        return true;
    } catch (err) {
        console.error("Supabase error declining student:", err);
        throw err;
    }
};

window.fetchModules = async function() {
    if (!supabaseClient) return null;
    try {
        const { data, error } = await supabaseClient
            .from('modules')
            .select('*')
            .order('title', { ascending: true });
        if (error) throw error;
        return data.map(m => ({
            id: m.id,
            title: m.title,
            category: m.category,
            description: m.description,
            arModel: m.ar_model,
            coverImg: m.cover_img,
            quizzes: m.quizzes_count,
            resourceUrl: m.resource_url
        }));
    } catch (err) {
        console.error("Supabase error fetching modules:", err);
        return null;
    }
};

window.fetchQuizzes = async function() {
    if (!supabaseClient) return null;
    try {
        const { data, error } = await supabaseClient
            .from('quizzes')
            .select('*')
            .order('title', { ascending: true });
        if (error) throw error;
        return data.map(q => ({
            id: q.id,
            title: q.title,
            moduleId: q.module_id,
            questionsCount: q.questions_count,
            avgScore: q.avg_score,
            status: q.status,
            questions: q.questions
        }));
    } catch (err) {
        console.error("Supabase error fetching quizzes:", err);
        return null;
    }
};

window.addModule = async function(mod) {
    if (!supabaseClient) return null;
    try {
        const { data, error } = await supabaseClient
            .from('modules')
            .insert([{
                title: mod.title,
                category: mod.category,
                description: mod.description,
                ar_model: mod.arModel,
                cover_img: mod.coverImg,
                quizzes_count: mod.quizzes || 0,
                resource_url: mod.resourceUrl || '#'
            }])
            .select()
            .single();
        if (error) throw error;
        return data;
    } catch (err) {
        console.error("Supabase error adding module:", err);
        throw err;
    }
};

window.editModuleDb = async function(id, mod) {
    if (!supabaseClient) return null;
    try {
        const { data, error } = await supabaseClient
            .from('modules')
            .update({
                title: mod.title,
                category: mod.category,
                description: mod.description,
                ar_model: mod.arModel,
                cover_img: mod.coverImg,
                quizzes_count: mod.quizzes,
                resource_url: mod.resourceUrl
            })
            .eq('id', id)
            .select()
            .single();
        if (error) throw error;
        return data;
    } catch (err) {
        console.error("Supabase error editing module:", err);
        throw err;
    }
};

window.deleteModuleDb = async function(id) {
    if (!supabaseClient) return null;
    try {
        const { error } = await supabaseClient
            .from('modules')
            .delete()
            .eq('id', id);
        if (error) throw error;
        return true;
    } catch (err) {
        console.error("Supabase error deleting module:", err);
        throw err;
    }
};

window.addQuizDb = async function(quiz) {
    if (!supabaseClient) return null;
    try {
        const { data, error } = await supabaseClient
            .from('quizzes')
            .insert([{
                title: quiz.title,
                module_id: quiz.moduleId,
                questions_count: quiz.questionsCount,
                avg_score: quiz.avgScore || 'N/A',
                status: quiz.status || 'Published',
                questions: quiz.questions
            }])
            .select()
            .single();
        if (error) throw error;
        return data;
    } catch (err) {
        console.error("Supabase error adding quiz:", err);
        throw err;
    }
};

window.editQuizDb = async function(id, quiz) {
    if (!supabaseClient) return null;
    try {
        const { data, error } = await supabaseClient
            .from('quizzes')
            .update({
                title: quiz.title,
                module_id: quiz.moduleId,
                questions_count: quiz.questionsCount,
                avg_score: quiz.avgScore,
                status: quiz.status,
                questions: quiz.questions
            })
            .eq('id', id)
            .select()
            .single();
        if (error) throw error;
        return data;
    } catch (err) {
        console.error("Supabase error editing quiz:", err);
        throw err;
    }
};

window.deleteQuizDb = async function(id) {
    if (!supabaseClient) return null;
    try {
        const { error } = await supabaseClient
            .from('quizzes')
            .delete()
            .eq('id', id);
        if (error) throw error;
        return true;
    } catch (err) {
        console.error("Supabase error deleting quiz:", err);
        throw err;
    }
};

window.fetchStudentManagerLogs = async function() {
    if (!supabaseClient) return null;
    try {
        const { data, error } = await supabaseClient
            .from('student_manager')
            .select('*')
            .order('action_at', { ascending: false });
        if (error) throw error;
        return data;
    } catch (err) {
        console.error("Supabase error fetching student manager logs:", err);
        return null;
    }
};

window.fetchChapters = async function(moduleId) {
    if (!supabaseClient) return null;
    try {
        let query = supabaseClient.from('chapters').select('*');
        if (moduleId !== undefined && moduleId !== null) {
            query = query.eq('module_id', moduleId);
        }
        const { data, error } = await query.order('chapter_number', { ascending: true });
        if (error) throw error;
        return data.map(c => ({
            id: c.id,
            moduleId: c.module_id,
            chapterNumber: c.chapter_number,
            title: c.title,
            description: c.description,
            imageUrl: c.image_url,
            pdfUrl: c.pdf_url,
            videoUrl: c.video_url,
            filesUrl: c.files_url,
            createdAt: c.created_at,
            updatedAt: c.updated_at
        }));
    } catch (err) {
        console.error("Supabase error fetching chapters:", err);
        return null;
    }
};

window.addChapterDb = async function(c) {
    if (!supabaseClient) return null;
    try {
        const { data, error } = await supabaseClient
            .from('chapters')
            .insert([{
                module_id: c.moduleId,
                chapter_number: c.chapterNumber,
                title: c.title,
                description: c.description,
                image_url: c.imageUrl || '',
                pdf_url: c.pdfUrl || '',
                video_url: c.videoUrl || '',
                files_url: c.filesUrl || ''
            }])
            .select()
            .single();
        if (error) throw error;
        return data;
    } catch (err) {
        console.error("Supabase error adding chapter:", err);
        throw err;
    }
};

window.editChapterDb = async function(id, c) {
    if (!supabaseClient) return null;
    try {
        const { data, error } = await supabaseClient
            .from('chapters')
            .update({
                module_id: c.moduleId,
                chapter_number: c.chapterNumber,
                title: c.title,
                description: c.description,
                image_url: c.imageUrl,
                pdf_url: c.pdfUrl,
                video_url: c.videoUrl,
                files_url: c.filesUrl,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();
        if (error) throw error;
        return data;
    } catch (err) {
        console.error("Supabase error editing chapter:", err);
        throw err;
    }
};

window.deleteChapterDb = async function(id) {
    if (!supabaseClient) return null;
    try {
        const { error } = await supabaseClient
            .from('chapters')
            .delete()
            .eq('id', id);
        if (error) throw error;
        return true;
    } catch (err) {
        console.error("Supabase error deleting chapter:", err);
        throw err;
    }
};


