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
// =======================================================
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

        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) {
                close(false);
            }
        });
    });
}


// ============================================================================
const addBtn = document.getElementById("addBtn");
const editBtn = document.getElementById("editBtn");
const deleteBtn = document.getElementById("deleteBtn");
const employeeTable = document.getElementById("employeeTable");
const addModal = document.getElementById("addModal");
const editModal = document.getElementById("editModal");
const closeAddModal = addModal.querySelector(".close");
const closeEditModal = editModal.querySelector(".close");
const addForm = document.getElementById("addEmployeeForm");
const editForm = document.getElementById("editForm");
let allEmployees = [];
let warehousesList = [];
let statusOptions = ["Break", "Shift", "Absent"];

// =================== فتح/قفل المودال ===================
addBtn.onclick = () => addModal.style.display = "flex";

closeAddModal.onclick = () => addModal.style.display = "none";
closeEditModal.onclick = () => editModal.style.display = "none";

window.onclick = (e) => {
    if (e.target === addModal) addModal.style.display = "none";
    if (e.target === editModal) editModal.style.display = "none";
};


// =================== التحكم في الأزرار ===================
function toggleButtons() {
    const checked = document.querySelectorAll('#employeeTable input[type="checkbox"]:checked');

    addBtn.style.display = "inline-flex";
    editBtn.style.display = "none";
    deleteBtn.style.display = "none";

    if (checked.length === 1) {
        addBtn.style.display = "none";
        editBtn.style.display = "inline-flex";
        deleteBtn.style.display = "inline-flex";
    }
    else if (checked.length > 1) {
        addBtn.style.display = "none";
        deleteBtn.style.display = "inline-flex";
    }
}


// =================== checkbox ===================
employeeTable.addEventListener("change", (e) => {
    if (e.target.type === "checkbox") {
        toggleButtons();
    }
});


// =================== Edit ===================
editBtn.onclick = () => {
    const checked = document.querySelectorAll('#employeeTable input[type="checkbox"]:checked');

    if (checked.length !== 1) {
        showMessage("Select one employee", "error");
        return;
    }

    const row = checked[0].closest("tr");
    openEditModal(row);
};

// =================== Delete ===================
deleteBtn.onclick = async () => {
    const checked = document.querySelectorAll('#employeeTable input[type="checkbox"]:checked');

    if (checked.length === 0) {
        showMessage("Select employees first", "error");
        return;
    }

    showMessage(`Deleting ${checked.length} employee(s)...`, "success");

    for (const cb of checked) {
        await deleteEmployee(cb);
    }

    toggleButtons();
};


// =================== تحميل اختيارات الحالة ===================
async function loadStatusOptions() {
    statusOptions = ["Break", "Shift", "Absent"];
}

// ================الدروب داون =============
function createWarehouseSelect(currentWarehouse) {
    const optionsHtml = warehousesList.map(w =>
        `<option value="${w.id}" ${w.location === currentWarehouse ? "selected" : ""}>${w.location}</option>`
    ).join("");
    return `<select class="warehouse-select">${optionsHtml}</select>`;
}
// =================== إنشاء select للحالة ===================
function createStatusSelect(currentStatus) {
    const normalized = currentStatus?.trim() ?? "";

    let statusClass = "";
    if (normalized.toLowerCase() === "break") statusClass = "break";
    else if (normalized.toLowerCase() === "shift") statusClass = "shift";
    else if (normalized.toLowerCase() === "absent") statusClass = "apcent";
    else statusClass = "apcent";

    const optionsHtml = statusOptions.map(opt =>
        `<option value="${opt}" ${normalized.toLowerCase() === opt.toLowerCase()
            ? "selected" : ""}>${opt}</option>`
    ).join("");

    return `<select class="status-select ${statusClass}">${optionsHtml}</select>`;
}

// =================== تحميل الموظفين ===================
async function loadEmployees() {
    await loadStatusOptions();
    populateStatusOptions();
    
    try {
        const response = await fetch("https://renova.runasp.net/api/Employee/get-employee-page2");
        const employees = await response.json();

        allEmployees = employees;
        let warehousesList = [];
        employeeTable.innerHTML = "";

        employees.reverse().forEach(emp => {
            const row = document.createElement("tr");
            const fullName = `${emp.first_Name ?? ""} ${emp.last_Name ?? ""}`.trim() || "-";

            row.dataset.id = emp.userId || emp.id || emp.employeeId;

            row.innerHTML = `
                <td><input type="checkbox"></td>
        <td>${fullName}</td>
                <td>${emp.email}</td>
                <td>${emp.phone}</td>
                <td>${emp.address}</td>
                <td>${createWarehouseSelect(emp.wareHouse ?? "")}</td>
                <td>${emp.attendance}</td>
                <td>${emp.departure}</td>
                <td>${createStatusSelect(emp.status)}</td>
            `;

            employeeTable.appendChild(row);
        });

    } catch (error) {
        console.error("Error loading employees:", error);
    }
}
// =================== تحديث الحالة ===================
employeeTable.addEventListener("change", async (e) => {
    console.log("CHANGE EVENT:", e.target.className, e.target.value); 


    // checkbox
    if (e.target.type === "checkbox") {
        toggleButtons();
    }

    // status change
    if (e.target.classList.contains("status-select")) {

        const select = e.target;
        const newStatus = select.value;
        const row = select.closest("tr");
        const userId = row.dataset.id;

        console.log("STATUS CHANGED:", userId, newStatus); // 👈 دي مهمة

        select.classList.remove('break', 'shift', 'apcent');

        if (newStatus === 'Break') select.classList.add('break');
        else if (newStatus === 'Shift') select.classList.add('shift');
        else select.classList.add('apcent');

        try {
            const res = await fetch(`https://renova.runasp.net/api/Employee/EditStatus/${userId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus })
            });
            

            if (!res.ok) {
                const err = await res.text();
                console.log("STATUS ERROR:", err);
            }

        } catch (error) {
            console.error("Error updating status:", error);
        }
    }
    // warehouse change
    if (e.target.classList.contains("warehouse-select")) {
        const select = e.target;
        const newWarehouseId = Number(select.value);
        const row = select.closest("tr");
        const userId = row.dataset.id;

        try {
            const res = await fetch(
                `https://renova.runasp.net/api/Employee/Edit-Employee-WareHouse/${userId}`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ wid: newWarehouseId })
                }
            );

            if (res.ok) {

                const selectedWarehouse = warehousesList.find(w => w.id === newWarehouseId);
                if (selectedWarehouse) {

                    select.innerHTML = warehousesList.map(w =>
                        `<option value="${w.id}" ${w.id === newWarehouseId ? "selected" : ""}>${w.location}</option>`
                    ).join("");
                }
            } else {
                const err = await res.text();
                console.error("WAREHOUSE ERROR:", err);
                showMessage("Failed to update warehouse: " + err);
            }

        } catch (error) {
            console.error("Error updating warehouse:", error);
            showMessage("Connection error");
        }
    }
});

// =================== populate Status في Modal ===================
function populateStatusOptions() {
    const empStatus = document.getElementById("empStatus");
    if (empStatus) {
        empStatus.innerHTML = statusOptions.map(opt =>
            `<option value="${opt}">${opt}</option>`
        ).join("");
    }
}

// =================== إضافة موظف جديد ===================
document.getElementById("saveBtn").addEventListener("click", async function () {

    const firstName = document.getElementById("firstName");
    const lastName = document.getElementById("lastName");
    const email = document.getElementById("email");
    const phone = document.getElementById("phone");
    const Warehouse = document.getElementById("warehouse");
    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirmPassword");

    const data = {
        first_Name: firstName.value.trim(),
        last_Name: lastName.value.trim(),
        email: email.value.trim(),
        phone: phone.value.trim(),
        WareHouse: Number(Warehouse.value),     
        password: password.value,
        confirmPassword: confirmPassword.value
        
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

        if (msg) {
            msg.innerText = "";
        }
    }

    [firstName, lastName, email, phone,Warehouse,password, confirmPassword]
        .forEach(input => {
            input.addEventListener("input", () => {
                clearError(input);
            });
        });

    // ================= VALIDATION =================

    if (!data.first_Name) {
        showError(firstName, "First name is required");
        hasError = true;
    }

    if (!data.last_Name) {
        showError(lastName, "Last name is required");
        hasError = true;
    }

    if (!data.email) {
        showError(email, "Email is required");
        hasError = true;
    }

    if (!data.phone) {
        showError(phone, "Phone is required");
        hasError = true;
    }
    if (!data.WareHouse) {
        showError(Warehouse, "Please select warehouse");
    }

    if (!data.password) {
        showError(password, "Password is required");
        hasError = true;
    }

    if (!data.confirmPassword) {
        showError(confirmPassword, "Confirm password is required");
        hasError = true;
    }
    else if (data.password !== data.confirmPassword) {
        showError(confirmPassword, "Passwords do not match");
        hasError = true;
    }
    const emailExists = allEmployees.some(emp => emp.email === data.email);

    if (emailExists) {
        showError(email, "Email already exists");
        return;
    }

    if (hasError) return;

    // ================= API =================

    try {
        const response = await fetch("https://renova.runasp.net/api/Account/Employee-Register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            showMessage("Employee added successfully!", "success");

            document.getElementById("addModal").style.display = "none";
            document.getElementById("addEmployeeForm").reset();

            await loadEmployees();
            toggleButtons();

        } else {
            const err = await response.text();
            showMessage(err || "Failed to add employee", "error");
        }

    } catch (error) {
        console.error(error);
        showMessage("Connection error");
    }
});

        // الدروب داون ##
async function loadWarehouses() {
    try {
        const res = await fetch("https://renova.runasp.net/api/WareHouses/Get-For-Drop-Down-List");
        const data = await res.json();
        warehousesList = data; 
        const warehouseSelect = document.getElementById("warehouse");

        warehouseSelect.innerHTML = `<option value="">Select Warehouse</option>`;

        data.forEach(w => {
            warehouseSelect.innerHTML += `
    <option value="${w.id}">${w.location}</option>
`;
        });

    } catch (error) {
        console.error("Error loading warehouses:", error);
    }
}
// =================== فتح Edit Modal وملء البيانات ===================
let currentEditId = null;

function openEditModal(row) {
    if (!row) return;

    currentEditId = row.dataset.id;

    const cells = row.children;

    const fullName = cells[1].textContent.trim().split(" ");

    document.getElementById("editfirstName").value = fullName[0] || "";
    document.getElementById("editlastName").value = fullName[1] || "";
    document.getElementById("editemail").value = cells[2].textContent.trim();
    document.getElementById("editphone").value = cells[3].textContent.trim();
    document.getElementById("editaddress").value = cells[4].textContent.trim();

    editModal.style.display = "flex";
}


// =================== EDIT SUBMIT ===================
editForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!currentEditId) {
        alert("No employee selected");
        return;
    }

    const updatedEmp = {
        first_Name: document.getElementById("editfirstName").value.trim(),
        last_Name: document.getElementById("editlastName").value.trim(),
        email: document.getElementById("editemail").value.trim(),
        phone: document.getElementById("editphone").value.trim(),
        address: document.getElementById("editaddress").value.trim(),
    };

    if (!updatedEmp.first_Name ||
        !updatedEmp.last_Name ||
        !updatedEmp.email ||
        !updatedEmp.phone ||
        !updatedEmp.address
    ) {
        showMessage("Please fill all fields", "error");
        return;
    }

    try {
        const res = await fetch(
            `https://renova.runasp.net/api/Account/edit-profile/${currentEditId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(updatedEmp)
            }
        );

        const data = await res.text(); 

        if (!res.ok) {
            console.log("API ERROR:", data);
            showMessage("Failed: " + data, "error");
            return;
        }

        showMessage("Employee updated successfully!", "success");

        editModal.style.display = "none";

        document.querySelectorAll('#employeeTable input[type="checkbox"]')
            .forEach(cb => cb.checked = false);

        currentEditId = null;

        toggleButtons();
        loadEmployees();

    } catch (err) {
        console.error(err);
        showMessage("Connection error");
    }
});

// =================== حذف موظف ===================
async function deleteEmployee(checkbox) {
    const row = checkbox.closest("tr");
    const userId = row.dataset.id;

    if (!userId) {
        showMessage("userId is missing for this row", "error");
        return;
    }

    const empName = row.children[1].textContent.trim();

    const ok = await showConfirm(`Are you sure you want to delete "${empName}"?`);

    if (!ok) return;

    try {
        const res = await fetch(
            `https://renova.runasp.net/api/Account/delete-employee/${userId}`,
            {
                method: "DELETE"
            }
        );

        if (res.ok) {
            row.remove();
            toggleButtons();
            showMessage("Employee deleted successfully!", "success");
        } else {
            const err = await res.text();
            showMessage("Delete failed: " + err, "error");
        }

    } catch (err) {
        console.error(err);
        showMessage("Connection error", "error");
    }
}

function togglePassword(inputId, iconWrapper) {
    const input = document.getElementById(inputId);
    const icon = iconWrapper.querySelector("i");

    if (!input) return;
    if (input.type === "confirmPassword") {
        input.type = "text";
        icon.classList.remove("fa-eye-slash");
        icon.classList.add("fa-eye");
    } else {
        input.type = "confirmPassword";
        icon.classList.remove("fa-eye");
        icon.classList.add("fa-eye-slash");
    }
}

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
// =================== تشغيل أول مرة ===================
async function init() {
    await loadWarehouses();
    await loadEmployees();
    toggleButtons();
}
init();


function showMessage(text, type = "success") {
    const msg = document.createElement("div");

    msg.className = `global-message ${type}`;
    msg.innerText = text;

    document.body.appendChild(msg);

    setTimeout(() => {
        msg.style.opacity = "1";
        msg.style.transform = "translateX(-50%) translateY(0)";
    }, 10);

    setTimeout(() => {
        msg.style.opacity = "0";
        msg.style.transform = "translateX(-50%) translateY(-20px)";
    }, 2500);

    // remove
    setTimeout(() => {
        msg.remove();
    }, 3500);
}

// =================== Search ===================
const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", async function () {
    const query = this.value.trim();

    if (!query) {
        await loadEmployees();
        return;
    }

    try {
        const res = await fetch(
            `https://renova.runasp.net/api/Employee/search?term=${encodeURIComponent(query)}`
        );

        if (!res.ok) throw new Error("Search failed");

        const employees = await res.json();
        renderEmployees(employees);

    } catch (err) {
        console.error("Search error:", err);
    }
});

// =================== Render Employees ===================
function renderEmployees(employees) {
    employeeTable.innerHTML = "";

    if (!employees || employees.length === 0) {
        employeeTable.innerHTML = `
            <tr>
                <td colspan="9" style="text-align:center; padding:30px; color:#999;">
                    No employees found
                </td>
            </tr>
        `;
        toggleButtons();
        return;
    }

    employees.forEach(emp => {
        const row = document.createElement("tr");
        const fullName = `${emp.first_Name ?? ""} ${emp.last_Name ?? ""}`.trim() || "-";

        row.dataset.id = emp.userId || emp.id || emp.employeeId;

        row.innerHTML = `
            <td><input type="checkbox"></td>
            <td>${fullName}</td>
            <td>${emp.email || "-"}</td>
            <td>${emp.phone || "-"}</td>
            <td>${emp.address || "-"}</td>
            <td>${createWarehouseSelect(emp.wareHouse ?? "")}</td>
            <td>${emp.attendance || "-"}</td>
            <td>${emp.departure || "-"}</td>
            <td>${createStatusSelect(emp.status)}</td>
        `;

        employeeTable.appendChild(row);
    });

    toggleButtons();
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
