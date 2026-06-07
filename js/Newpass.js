function togglePassword(inputId, icon) {
    const input = document.getElementById(inputId);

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

    document.getElementById("verifyBtn").addEventListener("click", async function () {
      const password = document.getElementById("password").value.trim();
      const confirmPassword = document.getElementById("confirmPassword").value.trim();
      const btn = document.getElementById("verifyBtn");

      const passwordMsg = document.getElementById("password-msg");
      const confirmMsg = document.getElementById("confirmpass-msg");

      // Reset messages
      passwordMsg.textContent = "";
      confirmMsg.textContent = "";
      passwordMsg.className = "message";
      confirmMsg.className = "message";

      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{12,}$/;

      let isValid = true;

      if (password === "") {
        passwordMsg.textContent = "Please enter the new password";
        passwordMsg.className = "message error";
        isValid = false;
      } else if (!passwordRegex.test(password)) {
        passwordMsg.textContent =
          "Password must be 12 characters, must be at least 1 Special Character, 1 Numeric Character, 1 Uppercase Letter.";
        passwordMsg.className = "message error";
        isValid = false;
      }

      if (confirmPassword === "") {
        confirmMsg.textContent = "Please confirm your password";
        confirmMsg.className = "message error";
        isValid = false;
      } else if (password !== confirmPassword) {
        confirmMsg.textContent = "Passwords do not match";
        confirmMsg.className = "message error";
        isValid = false;
      }

      if (!isValid) return;

      // جلب الإيميل المحفوظ
      const email = sessionStorage.getItem("resetEmail");
      if (!email) {
        confirmMsg.textContent = "Session expired. Please start again.";
        confirmMsg.className = "message error";
        setTimeout(() => { window.location.href = "/pages/forgotpassword.html"; }, 2000);
        return;
      }

      btn.disabled = true;
      btn.innerText = "Saving...";

      try {
        const response = await fetch("https://renova.runasp.net/api/Account/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email,
            newPassword: password,
            confirmPassword: confirmPassword
          })
        });

        if (response.ok) {
          confirmMsg.textContent = "Password reset successfully!";
          confirmMsg.className = "message success";

          sessionStorage.removeItem("resetEmail");

          setTimeout(() => {
            window.location.href = "/pages/confirm.html";
          }, 1500);
        } else {
          const errorData = await response.json().catch(() => null);
          const errorMsg = errorData?.message || errorData?.title || "Failed to reset password. Please try again.";
          confirmMsg.textContent = errorMsg;
          confirmMsg.className = "message error";
        }
      } catch {
        confirmMsg.textContent = "Connection error. Please try again.";
        confirmMsg.className = "message error";
      } finally {
        btn.disabled = false;
        btn.innerText = "Verify";
      }
    });

