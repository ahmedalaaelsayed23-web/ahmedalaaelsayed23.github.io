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

// =================== DOMContentLoaded ===================
document.addEventListener("DOMContentLoaded", () => {

    // =================== Search ===================
    const searchInput = document.getElementById("searchInput");
    let timeout;

    if (searchInput) {
        searchInput.addEventListener("keyup", function () {
            clearTimeout(timeout);
            const value = this.value.trim();

            timeout = setTimeout(() => {
                if (value === "") {
                    loadRecycleProcess();
                } else {
                    filterLocal(value);
                }
            }, 400);
        });
    }

    // =================== تحميل الجدول ===================
    loadRecycleProcess();
});

// =================== Filter ===================
function filterLocal(name) {
    const rows = document.querySelectorAll("#recycleTableBody tr");

    rows.forEach(row => {
        const employeeName = row.children[2].textContent.toLowerCase();

        if (employeeName.includes(name.toLowerCase())) {
            row.style.display = "";
        } else {
            row.style.display = "none";
        }
    });
}

// =================== Load Table ===================
async function loadRecycleProcess() {
    try {
        const response = await fetch("https://renova.runasp.net/api/Recycleingprocess/get-all-recycle-process-page2");
        const processes = await response.json();
        populateTable(processes);
    } catch (error) {
        console.error("Error:", error);
    }
}

// =================== Populate Table ===================
function populateTable(processes) {
    const tableBody = document.getElementById("recycleTableBody");
    if (!tableBody) return;

    tableBody.innerHTML = "";

    processes.forEach(process => {

        const customerName = `${process.customerFirstName} ${process.customerLastName}`.trim();
        const employeeName = `${process.employeeFirstName} ${process.employeeLastName}`.trim();
        const warehouseName = process.wareHouseName || "-";
        let statusText = process.status || "-";
        let statusClass = "fail";
        if (statusText.toLowerCase().includes("success")) statusClass = "done";

        let date = process.date
            ? new Date(process.date).toLocaleDateString("en-GB")
            : "-";

        let time = "-";
        if (process.time) {
            const [h, m] = process.time.split(":");
            let hour = parseInt(h);
            let period = "AM";

            if (hour >= 12) {
                period = "PM";
                if (hour > 12) hour -= 12;
            }
            if (hour === 0) hour = 12;

            time = `${hour}:${m} ${period}`;
        }

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${customerName || "-"}</td>
            <td>${employeeName || "-"}</td>
             <td>${warehouseName}</td>
            <td>${process.amount ?? 0}</td>
            <td>${process.points ?? 0}</td>
            <td>${date}</td>
            <td>${time}</td>
            <td>
                <span class="status ${statusClass}">
                    ${statusText}
                </span>
            </td>
        `;

        tableBody.prepend(tr);
    });
}
