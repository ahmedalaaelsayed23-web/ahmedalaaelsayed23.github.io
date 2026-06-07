window.addEventListener("storage", function (event) {

    if (event.key === "logout") {
        window.location.href = "/sigin.html";
    }

    if (event.key === "token" && event.newValue) {
        checkAuth();
    }
});

function checkAuth() {
    const userToken = localStorage.getItem('token');
    const userType = Number(localStorage.getItem('userType'));

    if (userToken) {
        if (userType === 0) {
            window.location.href = '/pages/supdash.html';
        } else if (userType === 1) {
            window.location.href = '/pages/dashboard.html';
        } 
        else {
            window.location.href = '/sigin.html';
        }
    }
}

checkAuth();
// =================== Login ===================
document.querySelector(".login-btn").addEventListener("click", async function (e) {
    e.preventDefault();

    const data = {
        email: document.getElementById("email").value,
        password: document.getElementById("password").value
    };

    try {
        const response = await fetch("https://renova.runasp.net/api/Account/Login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const res = await response.json();
        if (response.ok) {
            localStorage.setItem("userFirstName", res.first_Name);
            localStorage.setItem("userLastName", res.last_Name);
            localStorage.setItem("email", res.email);
            localStorage.setItem("phone", res.phone);
            localStorage.setItem("address", res.address);
            localStorage.setItem("token", res.token);
            localStorage.setItem("userId", res.userId || res.id || res.user?.id);
            localStorage.setItem("userType", Number(res.userType));
            localStorage.setItem("isLoggedIn", "true"); 
            checkAuth(); 
        }

    } catch (error) {
        console.error(error);
        showError("password", "The email or password is incorrect.");
    }
});
// ==============================================================
function showMessage(message, type = "info") {
    document.querySelectorAll(".global-message").forEach(m => m.remove());

    const msg = document.createElement("div");
    msg.className = `global-message ${type}`;
    msg.textContent = message;

    document.body.appendChild(msg);
    setTimeout(() => msg.classList.add("show"), 10);

    setTimeout(() => {
        msg.classList.remove("show");
        setTimeout(() => msg.remove(), 300);
    }, 4000);
}
// =================================================
function showError(inputId, message) {
    const errorDiv = document.getElementById(inputId + "-error");
    errorDiv.textContent = message;
    errorDiv.style.display = "block";
    setTimeout(() => {
        errorDiv.style.display = "none";
    }, 6000);
}

//=============== العين====================
function togglePassword(inputId, iconSpan) {
    const input = document.getElementById(inputId);
    const icon = iconSpan.querySelector('i');

    if (input.type === "password") {
        input.type = "text";
        icon.classList.remove("fa-eye-slash");
        icon.classList.add("fa-eye");

    } else {
        input.type = "password";
        icon.classList.remove("fa-eye");
        icon.classList.add("fa-eye-slash");
    }
}
// ================logout===================
function logout() {
    localStorage.setItem("logout", Date.now());
    localStorage.removeItem("token");
    localStorage.removeItem("userType");
    localStorage.removeItem("userId");
    localStorage.removeItem("isLoggedIn");

    window.location.href = "/sigin.html";
}
