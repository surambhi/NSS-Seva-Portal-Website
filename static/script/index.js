let slides = document.querySelectorAll(".slide");
let index = 0;

function showSlide(){
  slides.forEach(slide => slide.classList.remove("active"));
  index++;
  if(index >= slides.length) index = 0;
  slides[index].classList.add("active");
}

setInterval(showSlide, 3000);

// Footer Year
document.addEventListener("DOMContentLoaded", function(){
  const year = document.getElementById("year");
  if(year){
    year.textContent = new Date().getFullYear();
  }
});

// ===== LOGIN DISPLAY HANDLER =====
const authArea = document.getElementById("authArea");
const loggedUser = localStorage.getItem("nssUser");

function renderUser(){
  if(loggedUser && authArea){
    authArea.innerHTML = `
      <span class="user-name">👤 ${loggedUser}</span>
      <span class="logout-btn" onclick="logout()">Logout</span>
    `;
  }
}

function logout(){
  localStorage.removeItem("nssUser");
  location.reload();
}

renderUser();
