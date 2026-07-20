/* ==========================================================================
   CogniView AR - Login Handler Script (UI Animations & Auth Binds)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // Elements Binds
    const loginForm = document.getElementById("loginForm");
    const emailInput = document.getElementById("adminEmail");
    const passwordInput = document.getElementById("adminPassword");
    
    const togglePasswordBtn = document.getElementById("togglePasswordBtn");
    const togglePasswordIcon = document.getElementById("togglePasswordIcon");
    const userPrefixIcon = document.getElementById("user-prefix-icon");
    
    const submitBtn = document.getElementById("submitBtn");
    const toastContainer = document.getElementById("toastContainer");
    const forgotPasswordLink = document.getElementById("forgotPasswordLink");

    // Initialize Lucide Icons
    lucide.createIcons();

    // 1. Password Visibility Toggle
    if (togglePasswordBtn) {
        togglePasswordBtn.addEventListener("click", () => {
            const isPassword = passwordInput.getAttribute("type") === "password";
            
            passwordInput.setAttribute("type", isPassword ? "text" : "password");
            
            // Swap Lucide Icon attribute
            togglePasswordIcon.setAttribute("data-lucide", isPassword ? "eye-off" : "eye");
            lucide.createIcons({ scope: togglePasswordBtn });
        });
    }

    // 2. Dynamic Input Icon Changer (Mail vs User)
    if (emailInput && userPrefixIcon) {
        emailInput.addEventListener("input", () => {
            const val = emailInput.value.trim();
            const isEmail = val.includes("@");
            
            const currentIcon = userPrefixIcon.getAttribute("data-lucide");
            const targetIcon = isEmail ? "mail" : "user";
            
            if (currentIcon !== targetIcon) {
                userPrefixIcon.setAttribute("data-lucide", targetIcon);
                // Rerender only prefix wrapper
                lucide.createIcons({ scope: userPrefixIcon.parentElement });
            }
        });
    }

    // Toast Alert Helper
    function showToast(message, type = 'success') {
        if (!toastContainer) return;

        const toast = document.createElement("div");
        toast.className = `toast ${type}`;
        
        const iconName = type === 'success' ? 'check-circle' : 'alert-circle';
        toast.innerHTML = `
            <i data-lucide="${iconName}"></i>
            <span>${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        lucide.createIcons({ scope: toast });

        setTimeout(() => {
            toast.classList.add("fade-out");
            toast.addEventListener("animationend", () => toast.remove());
        }, 3500);
    }

    // 3. Form Submit Validation
    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            // Visual loading state
            submitBtn.disabled = true;
            submitBtn.style.opacity = "0.7";
            submitBtn.querySelector("span").textContent = "Authenticating...";

            const identifier = emailInput.value;
            const password = passwordInput.value;

            try {
                // Call global authentication helper in js/supabase.js
                const authResult = await window.authenticateAdmin(identifier, password);

                if (authResult.success) {
                    showToast("Login successful! Redirecting to Dashboard...", "success");

                    // Save session details
                    const sessionData = {
                        token: "active_token_auth_" + Date.now(),
                        nickname: authResult.user.nickname,
                        email: authResult.user.email,
                        name: authResult.user.nickname === 'admin' ? "Dr. Alexander Vogt" : authResult.user.nickname,
                        role: authResult.user.role,
                        avatar: authResult.user.avatar,
                        time: Date.now()
                    };
                    
                    localStorage.setItem("CogniViewAdminSession", JSON.stringify(sessionData));

                    // Sync the global profile setup if they log in as a custom admin
                    const appState = localStorage.getItem("CogniAppState");
                    if (appState) {
                        try {
                            const parsed = JSON.parse(appState);
                            parsed.settings.adminName = sessionData.name;
                            parsed.settings.adminEmail = sessionData.email;
                            localStorage.setItem("CogniAppState", JSON.stringify(parsed));
                        } catch (err) {
                            console.error(err);
                        }
                    }

                    // Redirect after visual pause
                    setTimeout(() => {
                        window.location.href = "index.html";
                    }, 1200);

                } else {
                    showToast(authResult.message || "Failed to log in. Please check your credentials.", "error");
                    
                    // Reset Button
                    submitBtn.disabled = false;
                    submitBtn.style.opacity = "1";
                    submitBtn.querySelector("span").textContent = "Sign In to Dashboard";
                }
            } catch (err) {
                console.error("Auth Exception:", err);
                showToast("An unexpected system exception occurred. Please try again.", "error");
                
                submitBtn.disabled = false;
                submitBtn.style.opacity = "1";
                submitBtn.querySelector("span").textContent = "Sign In to Dashboard";
            }
        });
    }

    // Forgot Password Action Helper
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener("click", (e) => {
            e.preventDefault();
            alert("Security Notice: Please contact the Stellaris University Systems Administrator (IT Department) to reset your database security key credentials.");
        });
    }
});
