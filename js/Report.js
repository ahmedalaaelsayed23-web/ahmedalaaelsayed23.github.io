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

// ================= GLOBAL DATA =================
let allProcesses = [];
// ================= INIT =================
document.addEventListener("DOMContentLoaded", function () {
    loadRecycleProcess();
    updateTotalRecycling();
    updateTotalSuccessful();
    setupSearch();
});

// ================= SEARCH =================
function setupSearch() {
    const searchInput = document.getElementById("searchInput");
    if (!searchInput) return;

    let timeout;

    searchInput.addEventListener("keyup", function () {
        clearTimeout(timeout);

        const value = this.value.trim().toLowerCase();

        timeout = setTimeout(() => {
            if (value === "") {
                populateTable(allProcesses);
            } else {
                filterData(value);
            }
        }, 400);
    });
}

// ================= FILTER =================
function filterData(value) {
    const filtered = allProcesses.filter(p => {
        const emp = `${p.employeeFirstName ?? ""} ${p.employeeLastName ?? ""}`.toLowerCase();
        const cust = `${p.customerFirstName ?? ""} ${p.customerLastName ?? ""}`.toLowerCase();
        const id = (p.id ?? "").toString().toLowerCase();

        return emp.includes(value) || cust.includes(value) || id.includes(value);
    });

    populateTable(filtered);
}

// ================= GET DATA =================
async function loadRecycleProcess() {
    const token = localStorage.getItem("token");

    try {
        const response = await fetch(
            "https://renova.runasp.net/api/Recycleingprocess/get-all-recycle-process-page2",
            {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        allProcesses = await response.json();
        console.log("Recycle Data:", allProcesses);

        populateTable(allProcesses);

    } catch (error) {
        console.error("Error fetching recycle process:", error);
    }
}

// ================= FILL TABLE =================
function populateTable(processes) {
    const tableBody = document.getElementById("recycleTableBody");
    if (!tableBody) return;

    tableBody.innerHTML = "";

    processes.forEach(process => {

        const customerName =
            `${process.customerFirstName ?? ""} ${process.customerLastName ?? ""}`.trim() || "-";

        const employeeName =
            `${process.employeeFirstName ?? ""} ${process.employeeLastName ?? ""}`.trim() || "-";
        const warehouseName = process.wareHouseName || "-";

        // STATUS
        let statusText = process.status || "-";
        let statusClass = "fail";

        const st = statusText.toLowerCase();

        if (st === "done" || st === "success" || st === "seccussfully") {
            statusClass = "done";
        }

        // DATE
        let date = "-";
        if (process.date) {
            const d = new Date(process.date);
            if (!isNaN(d.getTime())) {
                date = d.toLocaleDateString("en-GB");
            }
        }

        // TIME
        let time = "-";
        if (process.time) {
            const [hours, minutes] = process.time.split(":");

            let h = parseInt(hours);
            let period = "AM";

            if (h >= 12) {
                period = "PM";
                if (h > 12) h -= 12;
            }

            if (h === 0) h = 12;

            time = `${h}:${minutes} ${period}`;
        }

        // ROW
        const row = `
        <tr>
            <td>${customerName}</td>
            <td>${employeeName}</td>
             <td>${warehouseName}</td>
            <td>${process.amount || 0}</td>
            <td>${process.points || 0}</td>
            <td>${date}</td>
            <td>${time}</td>
            <td>
                <span class="status ${statusClass}">
                    ${statusText}
                </span>
            </td>
        </tr>
        `;

        tableBody.innerHTML = row + tableBody.innerHTML;
    });
}

// ================= TOTAL =================
async function updateTotalRecycling() {
    const token = localStorage.getItem("token");
    const totalElement = document.getElementById("totalRecycling");
    if (!totalElement) return;

    try {
        const response = await fetch(
            "https://renova.runasp.net/api/Recycleingprocess/get-total-recycle-process",
            {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const totalData = await response.json();
        totalElement.textContent = totalData || 0;

    } catch (err) {
        console.error("Error fetching total recycling:", err);
        totalElement.textContent = "0";
    }
}


