// كود لجميع الصفحات المحمية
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

// ================================ تحميل الجدول ========
let allWarehouses = [];
let currentWarehouseId = null; 

document.addEventListener("DOMContentLoaded", async function () {
    await loadWarehouses();
    setupSearch();

    const tableBody = document.getElementById("warehouseTableBody");

    // ================= STATUS CHANGE =================
    if (tableBody) {
        tableBody.addEventListener("click", async (e) => {
// =======  فتح/إغلاق المودل =======
            if (e.target.classList.contains("info-icon")) {
                const row = e.target.closest("tr");
                const warehouseId = row?.dataset.wid;

                if (warehouseId) {
                    await openDataModal(warehouseId);
                }

                return;
            }

            // ======= STATUS SELECT CHANGE =======
            if (!e.target.classList.contains("status-select")) return;

            const select = e.target;
            const newStatus = select.value;
            const row = select.closest("tr");
            const wid = row.dataset.wid;

            if (!wid) return;

            select.className = "status-select";
            select.classList.add(newStatus.toLowerCase());

            try {
                const res = await fetch(
                    `https://renova.runasp.net/api/WareHouses/EditStatus/${wid}`,
                    {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ status: newStatus })
                    }
                );
                if (!res.ok) {
                    console.error(await res.text());
                    alert("Failed to update status");
                }
            } catch (error) {
                console.error("Network error:", error);
            }
        });
    }

    // ================= إغلاق مودال البيانات =================
    const dataModal = document.getElementById("dataShowModal");
    const closeData = document.querySelector(".close-data");

    closeData?.addEventListener("click", () => {
        closeDataModal();
    });

    dataModal?.addEventListener("click", (e) => {
        if (e.target === dataModal) {
            closeDataModal();
        }
    });
});

// ================= فتح مودال البيانات =================
async function openDataModal(warehouseId) {
    const dataModal = document.getElementById("dataShowModal");
    const tbody = document.getElementById("operationsContainer");

    currentWarehouseId = warehouseId; 

    dataModal.style.display = "flex";

    tbody.innerHTML = `
        <tr>
            <td colspan="8" style="text-align:center; padding:30px;">
                Loading...
            </td>
        </tr>`;

    await fetchStats(warehouseId, "day");
    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.toggle("active", btn.textContent === "Day");
    });

    try {
        const res = await fetch(
            `https://renova.runasp.net/api/Recycleingprocess/GetByWarehouse/${warehouseId}`
        );

        const data = await res.json();
        const items = (Array.isArray(data) ? data : [data]).reverse();

        tbody.innerHTML = items.map(item => {
            const empName = ((item.employeeFirstName || "") + " " + (item.employeeLastName || "")).trim() || "-";
            const statusClass = (item.status || "").toLowerCase();
            const pid = item.rpId ?? item.id;

            return `
                <tr>
                    <td>${empName}</td>
                    <td>${item.wareHouseName || "-"}</td>
                    <td>${item.amount ?? "-"}</td>
                    <td>${item.points ?? "-"}</td>
                    <td>${item.date?.split("T")[0] || "-"}</td>
                    <td>${formatTime(item.time)}</td>
                    <td><span class="badge ${statusClass}">${item.status || "-"}</span></td>
                    <td>
                        ${pid ? `<button class="see-more-btn" onclick="openMaterialModal(${pid})">See More</button>` : "-"}
                    </td>
                </tr>
            `;
        }).join("");

    } catch (err) {
        console.error(err);
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center; color:red;">
                    Error loading data
                </td>
            </tr>`;
    }
}

// ================= Stats =================
async function fetchStats(warehouseId, period) {
    const endpoints = {
        day: `https://renova.runasp.net/api/Materials/stats/today/${warehouseId}`,
        month: `https://renova.runasp.net/api/Materials/stats/thismonth/${warehouseId}`,
        year: `https://renova.runasp.net/api/Materials/stats/thisyear/${warehouseId}`
    };

    try {
        const res = await fetch(endpoints[period]);
        if (!res.ok) throw new Error("Stats fetch failed");
        const stats = await res.json();

        document.getElementById("totalCan").innerText = stats.totalCan ?? 0;
        document.getElementById("totalPlastic").innerText = stats.totalPlastic ?? 0;
        document.getElementById("totalGlass").innerText = stats.totalGlass ?? 0;
        document.getElementById("totalPaper").innerText = stats.totalPaper ?? 0;
        document.getElementById("totalCapacity").innerText = stats.totalCapacity ?? 0;

    } catch (err) {
        console.error("Stats error:", err);
        document.getElementById("totalCan").innerText = 0;
        document.getElementById("totalPlastic").innerText = 0;
        document.getElementById("totalGlass").innerText = 0;
        document.getElementById("totalPaper").innerText = 0;
        document.getElementById("totalCapacity").innerText = 0;
    }
}

// ================= Filter Buttons =================
async function filterBy(period) {
    document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
    event.target.classList.add("active");

    if (!currentWarehouseId) return;
    await fetchStats(currentWarehouseId, period);
}

// ================= إغلاق مودال البيانات =================
function closeDataModal() {
    const dataModal = document.getElementById("dataShowModal");
    dataModal.style.display = "none";
    currentWarehouseId = null; 

}

// ================= LOAD DATA =================
async function loadWarehouses() {
    try {
        const response = await fetch("https://renova.runasp.net/api/WareHouses");
        if (!response.ok) throw new Error("Failed to fetch data");
        const data = await response.json();
        allWarehouses = data;
        renderTable(data);
    } catch (error) {
        console.error("Error loading warehouses:", error);
    }
}

// ================= RENDER TABLE =================
function renderTable(data) {
    const tableBody = document.getElementById("warehouseTableBody");
    if (!tableBody) return;

    tableBody.innerHTML = "";

    data.forEach(item => {
        const row = document.createElement("tr");
        row.dataset.wid = item.id;

        const employees = mergeFullNames(item.employeeFirstNames, item.employeeLastNames);

        row.innerHTML = `
           <td>
    <i class="fa-solid fa-circle-info info-icon"></i>
</td>
            <td>${item.location ?? "-"}</td>
            <td>${renderEmployees(employees)}</td>
            <td>${item.time ?? "-"}</td>
            <td>
                <select class="status-select ${item.status?.toLowerCase()}">
                    <option value="Open" ${item.status === "Open" ? "selected" : ""}>Open</option>
                    <option value="Close" ${item.status === "Close" ? "selected" : ""}>Close</option>
                </select>
            </td>
        `;

        tableBody.appendChild(row);
    });
}

// ================= SEARCH SETUP =================
function setupSearch() {
    const searchInput = document.getElementById("searchInput");
    if (!searchInput) return;

    let timeout;
    searchInput.addEventListener("keyup", function () {
        clearTimeout(timeout);
        const value = this.value.trim().toLowerCase();
        timeout = setTimeout(() => {
            if (value === "") {
                renderTable(allWarehouses);
            } else {
                searchWarehouse(value);
            }
        }, 400);
    });
}

function formatTime(time) {
    if (!time) return "-";
    const [hours, minutes] = time.split(":");
    let h = parseInt(hours);
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12;
    h = h ? h : 12;
    return `${h}:${minutes} ${ampm}`;
}

// ================= API SEARCH =================
async function searchWarehouse(location) {
    try {
        const response = await fetch(
            `https://renova.runasp.net/api/WareHouses/search-by-location?location=${encodeURIComponent(location)}`
        );
        if (!response.ok) throw new Error("API failed");
        const data = await response.json();
        renderTable(data);
    } catch (error) {
        const filtered = allWarehouses.filter(w =>
            (w.location ?? "").toLowerCase().includes(location)
        );
        renderTable(filtered);
    }
}

// ================= FULL NAME MERGE =================
function mergeFullNames(firstArr, lastArr) {
    if (!Array.isArray(firstArr)) return [];
    return firstArr.map((first, i) => {
        const last = lastArr?.[i];
        return last ? `${first} ${last}` : first;
    });
}

// ================= EMP RENDER =================
function renderEmployees(employees) {
    if (!employees || !Array.isArray(employees)) return "-";
    const firstTwo = employees.slice(0, 2);
    const remaining = employees.slice(2);
    const id = "emp-" + Date.now() + Math.random().toString(36).substr(2, 5);

    return `
        <div class="emp-dropdown">
            <span>${firstTwo.join(", ") || "-"}</span>
            ${remaining.length > 0 ? `
                <span class="emp-toggle" onclick="toggleEmp('${id}')">
                    +${remaining.length} more
                </span>
                <div class="emp-hidden" id="${id}">
                    ${remaining.map(e => `<div>${e}</div>`).join("")}
                </div>
            ` : ""}
        </div>
    `;
}

// ================= TOGGLE EMP =================
function toggleEmp(id) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("show");
}

// ================= MATERIAL DETAILS MODAL =================
async function openMaterialModal(processId) {
    const modal = document.getElementById("materialModal");

    ["can", "paper", "plastic", "glass", "totalPoints"].forEach(k => {
        const el = document.getElementById("mat-" + k);
        if (el) el.textContent = "...";
    });

    modal.classList.add("show");

    try {
        const token = localStorage.getItem("token");

        const res = await fetch(
            `https://renova.runasp.net/api/Recycleingprocess/GetMaterialDetails/${processId}`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        if (!res.ok) throw new Error("Failed");
        const data = await res.json();

        document.getElementById("mat-can").textContent = data.can ?? "-";
        document.getElementById("mat-paper").textContent = data.paper ?? "-";
        document.getElementById("mat-plastic").textContent = data.plastic ?? "-";
        document.getElementById("mat-glass").textContent = data.glass ?? "-";
        document.getElementById("mat-totalPoints").textContent = data.totalAmount ?? data.totalPoints ?? "-";

    } catch (err) {
        console.error(err);
        ["can", "paper", "plastic", "glass"].forEach(k => {
            const el = document.getElementById("mat-" + k);
            if (el) el.textContent = "0";
        });
        document.getElementById("mat-totalPoints").textContent = "0";
    }
}

function closeMaterialModal() {
    document.getElementById("materialModal").classList.remove("show");
}

document.getElementById("materialModal")?.addEventListener("click", function (e) {
    if (e.target === this) closeMaterialModal();
});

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