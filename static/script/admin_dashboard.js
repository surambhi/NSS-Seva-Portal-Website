// Show Admin Name
document.getElementById("admin-details").innerHTML = "👤 Admin";


// Logout Button
document.getElementById("logoutBtn").addEventListener("click", function(){

    fetch("/logout")
    .then(() => {
        alert("Logged out successfully");
        window.location.href = "/";
    });

});
