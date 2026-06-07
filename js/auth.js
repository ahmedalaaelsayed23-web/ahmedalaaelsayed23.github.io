function protectPage() {
    const token = localStorage.getItem("token");
    const userType = Number(localStorage.getItem("userType"));

    if (!token) {
        window.location.href = "/sigin.html";
        return;
    }

    const path = window.location.pathname;

    //  (super admin فقط)
    if (path.includes("supdash") && userType !== 0) {
        window.location.href = "/pages/dashboard.html";
    }

    //  (admin فقط)
    if (path.includes("dashboard") && userType !== 1) {
        window.location.href = "/pages/supdash.html";
    }
}

protectPage();
window.addEventListener("storage", function (event) {

    // لو أي تاب عمل logout
    if (event.key === "logout") {
        window.location.href = "/sigin.html";
    }

});