document.getElementById("sendBtn").addEventListener("click", async function () {
    const email = document.getElementById("email").value.trim();
    const msg = document.getElementById("success-msg");
    const btn = document.getElementById("sendBtn");

    msg.classList.remove("success", "error");

    if (email === "") {
        msg.innerText = "Please enter your email address!";
        msg.classList.add("show", "error");
        setTimeout(() => {
            msg.classList.remove("show");
        }, 2000);
        return;
    }

    btn.disabled = true;
    btn.innerText = "Sending...";

    try {
        const response = await fetch("https://renova.runasp.net/api/Account/forget-password", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email: email })
        });

        if (response.ok) {
            sessionStorage.setItem("resetEmail", email);

            msg.innerText = "Verification code sent successfully!";
            msg.classList.add("show", "success");
            setTimeout(() => {
                msg.classList.remove("show");
                window.location.href = "/pages/otp.html";
            }, 2000);
        } else {
            const errorData = await response.json().catch(() => null);
            const errorMsg = errorData?.message || errorData?.title || "Email not found. Please try again.";
            msg.innerText = errorMsg;
            msg.classList.add("show", "error");
            setTimeout(() => {
                msg.classList.remove("show");
            }, 3000);
        }
    } catch (error) {
        msg.innerText = "Connection error. Please try again.";
        msg.classList.add("show", "error");
        setTimeout(() => {
            msg.classList.remove("show");
        }, 3000);
    } finally {
        btn.disabled = false;
        btn.innerText = "Send Code";
    }
});