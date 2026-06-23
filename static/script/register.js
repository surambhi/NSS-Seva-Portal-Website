async function registerUser(event) {
    event.preventDefault();

    const username = document.getElementById("regUser").value;
    const email = document.getElementById("regEmail").value;
    const password = document.getElementById("regPass").value;
    const confirm = document.getElementById("confirmPass").value;

    if (password !== confirm) {
        alert("Passwords do not match");
        return;
    }

    const res = await fetch("/register-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password })
    });

    const data = await res.json();

    if (data.success) {
        alert("Registration Successful");
        window.location.href = "/login";
    }
}
