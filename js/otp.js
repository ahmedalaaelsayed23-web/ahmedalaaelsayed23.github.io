// ============ AUTO-FOCUS BETWEEN INPUTS ============
const otpInputs = document.querySelectorAll(".otp-box input");

otpInputs.forEach((input, index) => {
    input.addEventListener("input", function () {
        this.value = this.value.replace(/[^0-9]/g, "");
        if (this.value.length === 1 && index < otpInputs.length - 1) {
            otpInputs[index + 1].focus();
        }
    });

    input.addEventListener("keydown", function (e) {
        if (e.key === "Backspace" && this.value === "" && index > 0) {
            otpInputs[index - 1].focus();
        }
    });
});

// ============ COUNTDOWN TIMER ============
let countdown = 45;
const countdownEl = document.getElementById("countdown");
const resendTimerEl = document.getElementById("resend-timer");
const resendLinkEl = document.getElementById("resend-link");

const timer = setInterval(() => {
    countdown--;
    countdownEl.innerText = countdown;
    if (countdown <= 0) {
        clearInterval(timer);
        resendTimerEl.style.display = "none";
        resendLinkEl.style.display = "inline";
        resendLinkEl.classList.remove("disabled");
    }
}, 1000);

// ============ RESEND CODE ============
async function resendCode() {
    const email = sessionStorage.getItem("resetEmail");
    const msgEl = document.getElementById("otp-message");

    if (!email) {
        window.location.href = "/pages/forgotpassword.html";
        return;
    }

    resendLinkEl.classList.add("disabled");
    resendLinkEl.innerText = "Sending...";

    try {
        const response = await fetch("https://renova.runasp.net/api/Account/forget-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email })
        });

        if (response.ok) {
            msgEl.innerText = "A new code has been sent!";
            msgEl.className = "otp-message success";
        } else {
            msgEl.innerText = "Failed to resend. Please try again.";
            msgEl.className = "otp-message error";
        }
    } catch {
        msgEl.innerText = "Connection error. Please try again.";
        msgEl.className = "otp-message error";
    } finally {
        setTimeout(() => { msgEl.innerText = ""; }, 3000);
        resendLinkEl.innerText = "Resend Code";
        resendLinkEl.classList.remove("disabled");
    }
}

// ============ VERIFY OTP ============
document.getElementById("verifyOtpBtn").addEventListener("click", async function () {
    const otpInputValues = Array.from(otpInputs).map(i => i.value);
    const otpValue = otpInputValues.join("");
    const msgEl = document.getElementById("otp-message");
    const btn = document.getElementById("verifyOtpBtn");
    const email = sessionStorage.getItem("resetEmail");

    msgEl.innerText = "";

    if (!email) {
        msgEl.innerText = "Session expired. Please start again.";
        msgEl.className = "otp-message error";
        setTimeout(() => { window.location.href = "/pages/forgotpassword.html"; }, 2000);
        return;
    }

    
    const hasEmptyInput = otpInputValues.some(val => val === "");
    if (hasEmptyInput) {
        msgEl.innerText = "Please enter all 6 digits.";
        msgEl.className = "otp-message error";
        return;
    }

    btn.disabled = true;
    btn.innerText = "Verifying...";

    const requestBody = { email: email, otp: otpValue };
    console.log("=== OTP Request ===");
    console.log("Email:", email);
    console.log("OTP:", otpValue, "| Length:", otpValue.length);
    console.log("Body:", JSON.stringify(requestBody));

    try {
        const response = await fetch("https://renova.runasp.net/api/Account/verify-otp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestBody)
        });

        console.log("Response Status:", response.status);
        const responseText = await response.text();
        console.log("=== API Response ===", responseText);

        if (response.ok) {
            msgEl.innerText = "Verified successfully!";
            msgEl.className = "otp-message success";
            setTimeout(() => {
                window.location.href = "/pages/New.html";
            }, 1500);
        } else {
            let errorMsg = "Invalid code. Please try again.";
            try {
                const errorData = JSON.parse(responseText);
                errorMsg = errorData?.message || errorData?.title || errorMsg;
            } catch { }
            msgEl.innerText = errorMsg + " | Server: " + responseText.substring(0, 100);
            msgEl.className = "otp-message error";
        }
    } catch (err) {
        console.log("Catch error:", err);
        msgEl.innerText = "Connection error. Please try again.";
        msgEl.className = "otp-message error";
    } finally {
        btn.disabled = false;
        btn.innerText = "Verify";
    }
});