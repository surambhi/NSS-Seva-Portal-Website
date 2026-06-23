document.getElementById("adminForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const username = document.getElementById("adminUser").value;
    const password = document.getElementById("adminPass").value;

    fetch("/admin-login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: username,
            password: password
        })
    })
    .then(res => res.json())
    .then(data => {

        if(data.success){
            alert("✅ Admin Login Successful");
            window.location.href = data.redirect;
        }else{
            alert("❌ Invalid Admin Credentials");
        }

    });

});
