document.addEventListener("DOMContentLoaded", () => {

    const accountBtn = document.getElementById("accountBtn");
    const modal = document.getElementById("profileModal");
    const closeBtn = document.querySelector(".close-btn");
    const editBtn = document.getElementById("Editbtn");
    const saveBtn = document.getElementById("saveBtn");
    const userNameSpan = document.getElementById("userName");
    const profileBtn = document.getElementById("profileBtn");
    const profileMenu = document.getElementById("profileMenu");

    const inputIds = ["firstName", "lastName", "email", "address", "phone"];

    function setInputsDisabled(disabled) {
        inputIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                if (id === "email") {
                    el.disabled = true;
                } else {
                    el.disabled = disabled;
                }
            }
        });
    }
    function showSaveBtn(show) {
        if (saveBtn) saveBtn.style.display = show ? "block" : "none";
    }

    function populateHeaderName() {
        const first = localStorage.getItem("userFirstName") || "";
        const last = localStorage.getItem("userLastName") || "";
        if (userNameSpan) userNameSpan.textContent = `${first} ${last}`;
    }

    setInputsDisabled(true);
    showSaveBtn(false);
    populateHeaderName();


    // =================== فتح Profile Modal ===================
    async function openProfile() {
        setInputsDisabled(true);
        showSaveBtn(false);

        const token = localStorage.getItem("token");
        if (!token)
            showMessage("Incomplete login details!", "error");

        let firstName = localStorage.getItem("userFirstName") || "";
        let lastName = localStorage.getItem("userLastName") || "";
        let email = localStorage.getItem("email") || "";
        let address = localStorage.getItem("address") || "";
        let phone = localStorage.getItem("phone") || "";

        if (!email || !phone || !address) {
            try {
                const res = await fetch("https://renova.runasp.net/api/Account/profile", {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" }
                });
                if (res.ok) {
                    const data = await res.json();
                    firstName = data.First_Name || firstName;
                    lastName = data.Last_Name || lastName;
                    email = data.Email || email;
                    address = data.Address || address;
                    phone = data.Phone || phone;

                    localStorage.setItem("userFirstName", firstName);
                    localStorage.setItem("userLastName", lastName);
                    localStorage.setItem("email", email);
                    localStorage.setItem("address", address);
                    localStorage.setItem("phone", phone);
                    populateHeaderName();
                }
            } catch (err) {
                console.error("Profile loading failed:", err);
            }
        }

        inputIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = localStorage.getItem(id.replace("firstName", "userFirstName")
                .replace("lastName", "userLastName")
                .replace("email", "email")
                .replace("address", "address")
                .replace("phone", "phone")) || "";
        });

        modal.style.display = "flex";
    }

    accountBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (profileMenu) profileMenu.style.display = "none";
        openProfile();
    });

    profileBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        profileMenu.style.display = profileMenu.style.display === "flex" ? "none" : "flex";
    });

    document.addEventListener("click", (e) => {
        if (!profileBtn.contains(e.target)) profileMenu.style.display = "none";
    });

    // =================== تفعيل التحرير ===================
    editBtn?.addEventListener("click", () => {
        setInputsDisabled(false);
        showSaveBtn(true);
        const firstInput = document.getElementById("firstName");
        if (firstInput) firstInput.focus();
    });

    // =================== حفظ التعديلات ===================
    saveBtn?.addEventListener("click", async () => {
        const token = localStorage.getItem("token");
        const userId = localStorage.getItem("userId");

        if (!token || !userId) {
            showMessage("❌ Incomplete login details!", "error");
            return;
        }
        const body = {
            First_Name: document.getElementById("firstName").value.trim(),
            Last_Name: document.getElementById("lastName").value.trim(),
            Email: document.getElementById("email").value.trim(),
            Address: document.getElementById("address").value.trim(),
            Phone: document.getElementById("phone").value.trim()
        };

        saveBtn.textContent = "Saving...";
        saveBtn.disabled = true;

        try {
            const res = await fetch(`https://renova.runasp.net/api/Account/edit-profile/${userId}`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                localStorage.setItem("userFirstName", body.First_Name);
                localStorage.setItem("userLastName", body.Last_Name);
                localStorage.setItem("email", body.Email);
                localStorage.setItem("address", body.Address);
                localStorage.setItem("phone", body.Phone);
                // localStorage.setItem("userId", res.id || res.Id || res.userId || res.ID);

                showMessage("✅ Edit successfully!");
                setInputsDisabled(true);
                showSaveBtn(false);
                populateHeaderName();
            } else {
                const txt = await res.text();
                showMessage("❌ Save failed: " + txt, "error");
            }
        } catch (err) {
            console.error(err);
            showMessage("❌Server connection error.", "error");
        } finally {
            saveBtn.textContent = "Save Changes";
            saveBtn.disabled = false;
        }
    });

    // =================== إغلاق المودال ===================
    closeBtn?.addEventListener("click", () => {
        modal.style.display = "none";
        setInputsDisabled(true);
        showSaveBtn(false);
    });

    modal?.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.style.display = "none";
            setInputsDisabled(true);
            showSaveBtn(false);
        }
    });
});

// =================== فتح Modal البروفايل ===================
const modal = document.getElementById("profileModal");
document.body.appendChild(modal);

document.getElementById("accountBtn").addEventListener("click", async (e) => {
    e.stopPropagation();
    document.getElementById("profileMenu").style.display = "none";
    modal.style.display = "flex";
});

// =================== massege#===================
let messageTimeout;
function showMessage(message, type = "success") {
    const box = document.getElementById("messageBox");
    if (!box) return;

    box.textContent = message;
    box.className = `message-box show ${type}`;

    setTimeout(() => {
        box.classList.remove("show");
    }, 2000);
}

document.getElementById("logoutBtn").addEventListener("click", () => {
    showMessage("⏳ جاري تسجيل الخروج...", "info");

    setTimeout(() => {
        // مسح كل البيانات المخزنة
        localStorage.removeItem("userFirstName");
        localStorage.removeItem("userLastName");
        localStorage.removeItem("email");
        localStorage.removeItem("phone");
        localStorage.removeItem("address");
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        const modal = document.getElementById("profileModal");
        if (modal) modal.style.display = "none";

        const profileMenu = document.getElementById("profileMenu");
        if (profileMenu) profileMenu.style.display = "none";

        window.location.href = "/sigin.html"; 
    }, 100); 
});