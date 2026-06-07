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

// =================== Material Donut Chart ===================
document.addEventListener("DOMContentLoaded", async function () {
    const token = localStorage.getItem("token");

    const apiUrls = {
        can: "https://renova.runasp.net/api/Materials/Can",
        glass: "https://renova.runasp.net/api/Materials/Glass",
        plastic: "https://renova.runasp.net/api/Materials/Plastic",
        paper: "https://renova.runasp.net/api/Materials/Paper",
    };

    async function fetchMaterialData(url) {
        try {
            const response = await fetch(url, {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            });
            const data = await response.json();
            return data || 0;
        } catch (err) {
            console.error("Fetch Error:", err);
            return 0;
        }
    }

    async function updateDashboard() {
        const canData = await fetchMaterialData(apiUrls.can);
        const glassData = await fetchMaterialData(apiUrls.glass);
        const plasticData = await fetchMaterialData(apiUrls.plastic);
        const paperData = await fetchMaterialData(apiUrls.paper);

        const total = canData + glassData + plasticData + paperData;

        const ctx = document.getElementById('donutChart').getContext('2d');

        if (window.myChart) window.myChart.destroy();

        window.myChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Can', 'Glass', 'Plastic', 'Paper'],
                datasets: [{
                    data: [canData, glassData, plasticData, paperData],
                    backgroundColor: ['#FF8A65', '#4DB6AC', '#6C63FF', '#A47555'],
                    borderWidth: 0
                }]
            },
            options: {
                cutout: '40%',
                responsive: true,
                plugins: {
                    legend: { display: false },
                    datalabels: {
                        color: '#fff',
                        font: { weight: 'bold', size: 16 },
                        formatter: function (value, context) {
                            const label = context.chart.data.labels[context.dataIndex];
                            return `${label}\n${value}`;
                        }
                    },
                    tooltip: { enabled: true },
                }
            },
            plugins: [
                ChartDataLabels,
                {
                    afterDraw: function (chart) {
                        const { ctx, width, height } = chart;
                        ctx.save();
                        ctx.font = '28px Arial';
                        ctx.fillStyle = '#2E7D32';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText(total, width / 2, height / 2);
                        ctx.restore();
                    }
                }
            ]
        });
    }

    updateDashboard();
});

// =================== Employees Table ===================
document.addEventListener("DOMContentLoaded", async function () {
    const token = localStorage.getItem("token");

    async function apiGet(url) {
        try {
            const res = await fetch(url, {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            });

            return await res.json();
        } catch (err) {
            console.error("API GET Error:", err);
            return [];
        }
    }

    async function populateEmployeeTable() {
        try {
            const employees = await apiGet(
                "https://renova.runasp.net/api/Employee/get-employee-page2"
            );

            const tableBody = document.getElementById("employeeTableBody");
            tableBody.innerHTML = "";

            employees.forEach(emp => {

                let statusClass = "";
                const st = emp.status?.toLowerCase();

                if (st === "break") statusClass = "break";
                else if (st === "shift") statusClass = "shift";
                else if (st === "absent") statusClass = "absent";

                const fullName = `${emp.first_Name || ""} ${emp.last_Name || ""}`.trim();

                const tr = document.createElement("tr");

                tr.innerHTML = `
                    <td>${fullName || "-"}</td>
                    <td>${emp.email || "-"}</td>
                    <td>${emp.address || "-"}</td>
                    <td><span class="status ${statusClass}">${emp.status || "-"}</span></td>
                `;

                tableBody.prepend(tr);
            });

        } catch (err) {
            console.error("Error fetching employees:", err);
        }
    }

    await populateEmployeeTable();
});

// =================== Recycling Table ===================
document.addEventListener("DOMContentLoaded", async function () {

    const token = localStorage.getItem("token");

    // =================== GET DATA ===================
    async function fetchRecyclingData() {
        try {
            const res = await fetch("https://renova.runasp.net/api/Recycleingprocess", {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            });

            const data = await res.json();
            return Array.isArray(data) ? data : [];
        } catch (err) {
            console.error("Error fetching Recycling Process:", err);
            return [];
        }
    }

    // =================== RENDER TABLE ===================
    async function populateRecyclingTable() {

        const tableBody = document.getElementById("processTableBody");
        if (!tableBody) return;

        const data = await fetchRecyclingData();

        tableBody.innerHTML = "";

        data.forEach(item => {

            // =================== DATE ===================
            let formattedDate = "--";
            if (item.date) {
                const d = new Date(item.date);
                if (!isNaN(d)) {
                    formattedDate = d.toLocaleDateString("en-GB");
                }
            }

            // =================== TIME ===================
            let formattedTime = "--";
            if (item.time) {
                const [hours, minutes] = item.time.split(":");

                let h = parseInt(hours);
                const ampm = h >= 12 ? "PM" : "AM";

                h = h % 12;
                h = h ? h : 12;

                formattedTime = `${h}:${minutes} ${ampm}`;
            }
            // =================== STATUS ===================
            let statusClass = "";
            const status = (item.status || "").toLowerCase().trim();
            
            if (status === "fail") {
                statusClass = "fail";
            } else if (status === "success") {
                statusClass = "success";
            } else {
                statusClass = "fail";
            }


            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${item.id}</td>
                <td>${item.amount ?? ""}</td>
                <td>${item.points ?? ""}</td>
                <td>${formattedDate}</td>
                <td>${formattedTime}</td>
                <td>
                    <span class="status ${statusClass}">
                        ${item.status ?? ""}
                    </span>
                </td>
            `;

            tableBody.prepend(tr);
        });
    }
    //    totalRecycling

    async function updateTotalRecycling() {
        const totalElement = document.getElementById("totalRecycling");
        if (!totalElement) return;
        const token = localStorage.getItem("token");
        try {
            const response = await fetch("https://renova.runasp.net/api/Recycleingprocess/get-total-recycle-process", {
                headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" }
            });
            const totalData = await response.json();
            totalElement.textContent = totalData || 0;
        } catch (err) {
            console.error("Error fetching total recycling:", err);
            totalElement.textContent = "0";
        }
    }

    await populateRecyclingTable();
    await updateTotalRecycling();
});

// =================== Stars ===================
document.addEventListener("DOMContentLoaded", async function () {

    async function getCount(url) {
        try {
            const res = await fetch(url);
            const data = await res.json();
            return Array.isArray(data) ? data.length : data || 0;
        } catch {
            return 0;
        }
    }

    function updateStars(containerId, rating) {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = "";
        for (let i = 1; i <= 5; i++) {
            container.innerHTML += `<i class="${i <= rating ? "fa-solid" : "fa-regular"} fa-star"></i>`;
        }
    }
        // التقيم +============
    const one = await getCount("https://renova.runasp.net/api/Reviews/one-star");
    const two = await getCount("https://renova.runasp.net/api/Reviews/two-star");
    const three = await getCount("https://renova.runasp.net/api/Reviews/three-star");
    const four = await getCount("https://renova.runasp.net/api/Reviews/four-star");
    const five = await getCount("https://renova.runasp.net/api/Reviews/five-star");

    document.getElementById("oneStar").innerText = one;
    document.getElementById("twoStar").innerText = two;
    document.getElementById("threeStar").innerText = three;
    document.getElementById("fourStar").innerText = four;
    document.getElementById("fiveStar").innerText = five;

    updateStars("oneStarStars", 1);
    updateStars("twoStarStars", 2);
    updateStars("threeStarStars", 3);
    updateStars("fourStarStars", 4);
    updateStars("fiveStarStars", 5);
});
