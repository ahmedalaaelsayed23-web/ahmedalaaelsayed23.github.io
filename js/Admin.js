function protectRoute() {
    const userToken = localStorage.getItem('token');

    if (!userToken) {
        window.location.href = '/sigin.html';
    }
}
protectRoute();
window.addEventListener("storage", function (event) {

    if (event.key === "logout") {
        window.location.href = "/sigin.html";
    }

    if (event.key === "token" && event.newValue) {
        checkAuth();
    }
});
// ==========================================
const profileBtn = document.getElementById("profileBtn");
const profileMenu = document.getElementById("profileMenu");

profileBtn.addEventListener("click", function (e) {
    e.stopPropagation();

    profileMenu.style.display =
        profileMenu.style.display === "flex"
            ? "none"
            : "flex";
});

document.addEventListener("click", function () {
    profileMenu.style.display = "none";
});

function showConfirm(message) {
    return new Promise((resolve) => {
        document.querySelectorAll(".global-message").forEach(m => m.remove());

        const overlay = document.createElement("div");
        overlay.className = "confirm-overlay";

        overlay.innerHTML = `
            <div class="confirm-box">
                <p>${message}</p>
                <div class="confirm-actions">
                    <button class="confirm-yes">Yes</button>
                    <button class="confirm-no">No</button>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        setTimeout(() => {
            overlay.classList.add("show");
        }, 10);

        const yesBtn = overlay.querySelector(".confirm-yes");
        const noBtn = overlay.querySelector(".confirm-no");

        const close = (value) => {
            overlay.classList.remove("show");

            setTimeout(() => {
                overlay.remove();
                resolve(value);
            }, 300);
        };

        yesBtn.addEventListener("click", () => close(true));
        noBtn.addEventListener("click", () => close(false));

        // ✅ كليك برا البوكس يقفل
        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) {
                close(false);
            }
        });
    });
}

// ================== ELEMENTS ==================
const addBtn = document.getElementById("addBtn");
const addModal = document.getElementById("addModal");
const closeAddModal = document.querySelector("#addModal .close");
const deleteBtn = document.getElementById("deleteBtn");
const roleSelect = document.getElementById("role");

let allAdmins = [];

// ================== OPEN / CLOSE MODAL ==================
addBtn.onclick = () => {
    addModal.style.display = "flex";
};

closeAddModal.onclick = () => {
    addModal.style.display = "none";
};

window.onclick = (e) => {
    if (e.target === addModal) addModal.style.display = "none";
};

// ================== ROLE CHANGE ==================
roleSelect.addEventListener("change", function () {
    const warehouseSelect = document.getElementById("warehouse");
    const warehouseGroup = warehouseSelect.closest(".form-group");

    if (roleSelect.value === "admin") {
        warehouseSelect.disabled = false;
        warehouseGroup.style.opacity = "1";
    } else {
        warehouseSelect.disabled = true;
        warehouseSelect.value = "";
        warehouseGroup.style.opacity = "0.5";
    }
});

// ================== ADD ADMIN ==================
document.getElementById("saveBtn").addEventListener("click", async function () {

    const firstName = document.getElementById("firstName");
    const lastName = document.getElementById("lastName");
    const email = document.getElementById("email");
    const phone = document.getElementById("phone");
    const warehouseSelect = document.getElementById("warehouse");
    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirmPassword");
    const role = roleSelect.value;

    const data = {
        First_Name: firstName.value.trim(),
        Last_Name: lastName.value.trim(),
        Email: email.value.trim(),
        Phone: phone.value.trim(),
        SelectedWarehouseId: Number(warehouseSelect.value),
        Password: password.value,
        ConfirmPassword: confirmPassword.value
    };

    let hasError = false;

    function showError(input, message) {
        const box = input.closest(".form-group");
        let msg = box.querySelector(".message");
        if (!msg) {
            msg = document.createElement("div");
            msg.className = "message";
            box.appendChild(msg);
        }
        msg.innerText = message;
        msg.style.color = "red";
    }

    function clearError(input) {
        const box = input.closest(".form-group");
        const msg = box.querySelector(".message");
        if (msg) msg.innerText = "";
    }

    [firstName, lastName, email, phone, warehouseSelect, password, confirmPassword]
        .forEach(input => input.addEventListener("input", () => clearError(input)));

    // ================= VALIDATION =================
    if (!data.First_Name) { showError(firstName, "First name is required"); hasError = true; }
    if (!data.Last_Name) { showError(lastName, "Last name is required"); hasError = true; }
    if (!data.Email) { showError(email, "Email is required"); hasError = true; }
    if (!data.Phone) { showError(phone, "Phone is required"); hasError = true; }

    if (!role) {
        showError(roleSelect, "Please select role");
        hasError = true;
    }

    if (role === "admin" && !data.SelectedWarehouseId) {
        showError(warehouseSelect, "Please select warehouse");
        hasError = true;
    }

    if (!data.Password) { showError(password, "Password is required"); hasError = true; }

    if (!data.ConfirmPassword) {
        showError(confirmPassword, "Confirm password is required");
        hasError = true;
    } else if (data.Password !== data.ConfirmPassword) {
        showError(confirmPassword, "Passwords do not match");
        hasError = true;
    }

    const emailExists = allAdmins?.some(admin => admin.email === data.Email);
    if (emailExists) { showError(email, "Email already exists"); return; }

    if (hasError) return;

    // ================= تحديد الـ URL حسب الـ Role =================
    let apiUrl = "";
    let body = {};

    if (role === "admin") {
        apiUrl = "https://renova.runasp.net/api/Account/admin-Register";
        body = {
            First_Name: data.First_Name,
            Last_Name: data.Last_Name,
            Email: data.Email,
            Phone: data.Phone,
            SelectedWarehouseId: data.SelectedWarehouseId,
            Password: data.Password,
            ConfirmPassword: data.ConfirmPassword,
            userType: 1
        };
    } else {
        apiUrl = "https://renova.runasp.net/api/Account/Super-Register";
        body = {
            First_Name: data.First_Name,
            Last_Name: data.Last_Name,
            Email: data.Email,
            Phone: data.Phone,
            Password: data.Password,
            ConfirmPassword: data.ConfirmPassword,
            userType: 0
        };
    }

    // ================= API =================
    try {
        const response = await fetch(apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        if (response.ok) {
            showMessage("Added successfully! ", "success");
            document.getElementById("addModal").style.display = "none";
            document.querySelector("#addModal form")?.reset();
            // reset warehouse
            document.getElementById("warehouse").disabled = true;
            document.getElementById("warehouse").closest(".form-group").style.opacity = "0.5";
            await loadAdmins();
            toggleButtons();
        } else {
            const err = await response.text();
            console.log("ADD ERROR:", err);
            showMessage(err || "Failed to add ", "error");
        }

    } catch (error) {
        console.error(error);
        showMessage("Connection error", "error");
    }
});

// ================== LOAD ADMINS ==================
document.addEventListener("DOMContentLoaded", () => {
    loadAdmins();
    loadWarehouses();

    document.getElementById("warehouse").disabled = true;
    document.getElementById("warehouse").closest(".form-group").style.opacity = "0.5";
});

async function loadAdmins() {
    const tableBody = document.getElementById("adminTable");

    try {
        const res = await fetch("https://renova.runasp.net/api/Account/all-with-warehouses");
        const data = await res.json();
        allAdmins = data;

        tableBody.innerHTML = "";

        data.forEach(user => {
            tableBody.innerHTML += `
                <tr data-id="${user.id}">
                    <td><input type="checkbox" class="check"></td>
                    <td>${`${user.first_Name || ""} ${user.last_Name || ""}`.trim()}</td>
                    <td>${user.email || ""}</td>
                    <td>${user.phone || ""}</td>
                    <td>${user.address || ""}</td>
                    <td>${user.wareHouses || ""}</td>
                    <td>
                        <select class="status-select ${getStatusClass(user.status)}" data-id="${user.id}">
                            <option value="Break" ${user.status?.toLowerCase() === "break" ? "selected" : ""}>Break</option>
                            <option value="Shift" ${user.status?.toLowerCase() === "shift" ? "selected" : ""}>Shift</option>
                            <option value="Absent" ${user.status?.toLowerCase() === "absent" ? "selected" : ""}>Absent</option>
                        </select>
                    </td>
                </tr>
            `;
        });

        document.querySelectorAll(".check").forEach(cb => {
            cb.addEventListener("change", toggleButtons);
        });

    } catch (err) {
        console.log(err);
    }
}

// ================== SHOW / HIDE DELETE BUTTON ==================
function toggleButtons() {
    const checked = document.querySelectorAll(".check:checked");

    if (checked.length > 0) {
        addBtn.style.display = "none";
        deleteBtn.style.display = "flex";
    } else {
        deleteBtn.style.display = "none";
        addBtn.style.display = "flex";
    }
}

// ================== DELETE ADMINS ==================
deleteBtn.addEventListener("click", async () => {

    const checked = document.querySelectorAll(".check:checked");

    if (checked.length === 0) {
        showMessage("Select admins first ❌", "error");
        return;
    }

    if (!confirm(`Delete ${checked.length} admin(s)?`)) return;

    const token = localStorage.getItem("token");

    for (const cb of checked) {
        const row = cb.closest("tr");
        const id = row.dataset.id;

        try {
            const res = await fetch(
                `https://renova.runasp.net/api/Account/delete-admin/${id}`,
                {
                    method: "DELETE",
                    headers: { "Authorization": `Bearer ${token}` }
                }
            );

            const text = await res.text();

            if (res.ok || text.includes("deleted")) {
                row.remove();
            } else {
                showMessage("Failed to delete ❌", "error");
            }

        } catch (err) {
            console.log("Error:", err);
        }
    }

    toggleButtons();
    showMessage("Deleted Successfully ✅", "success");
    addBtn.style.display = "flex";
    deleteBtn.style.display = "none";
});

// ================== STATUS ==================
function getStatusClass(status) {
    if (!status) return "";
    const s = status.toLowerCase();
    if (s === "shift") return "shift";
    if (s === "break") return "break";
    if (s === "absent") return "absent";
    return "";
}

document.addEventListener("change", async (e) => {

    if (e.target.classList.contains("status-select")) {
        const select = e.target;
        const newStatus = select.value;
        const id = select.dataset.id;

        try {
            const res = await fetch(
                `https://renova.runasp.net/api/Account/EditStatus/${id}`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: newStatus })
                }
            );

            if (res.ok) {
                select.className = "status-select";
                select.classList.add(newStatus.toLowerCase());
            } else {
                const text = await res.text();
                console.log("ERROR:", text);
            }

        } catch (err) {
            console.log("FETCH ERROR:", err);
        }
    }
});

// ================== LOAD WAREHOUSES ==================
async function loadWarehouses() {
    try {
        const res = await fetch("https://renova.runasp.net/api/WareHouses/Get-For-Drop-Down-List");
        const data = await res.json();

        const warehouseSelect = document.getElementById("warehouse");
        warehouseSelect.innerHTML = `<option value="">Select Warehouse</option>`;

        data.forEach(w => {
            warehouseSelect.innerHTML += `<option value="${w.id}">${w.location}</option>`;
        });

    } catch (error) {
        console.error("Error loading warehouses:", error);
    }
}

// ================== TOGGLE PASSWORD ==================
function togglePassword(inputId, iconWrapper) {
    const input = document.getElementById(inputId);
    const icon = iconWrapper.querySelector("i");

    if (!input) return;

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


function showMessage(message, type = "success") {
    const box = document.getElementById("messageBox");

    box.textContent = message;
    box.className = `message-box ${type} show`;

    setTimeout(() => {
        box.classList.remove("show");
    }, 3000);
}


function logout() {
    localStorage.removeItem("userFirstName");
    localStorage.removeItem("userLastName");
    localStorage.removeItem("email");
    localStorage.removeItem("phone");
    localStorage.removeItem("address");
    localStorage.removeItem("token");
    localStorage.removeItem("userId");

    window.location.href = "/sigin.html";
}

document.getElementById("logoutBtn").addEventListener("click", logout);