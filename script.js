
// Seleccionar el botón del menú
const menuToggle = document.getElementById("menu-toggle");

// Seleccionar el menú de navegación
const navMenu = document.getElementById("nav-menu");

// Abrir y cerrar el menú en dispositivos móviles
menuToggle.addEventListener("click", () => {
    navMenu.classList.toggle("active");
});

// Cerrar el menú cuando se selecciona una opción
const navLinks = document.querySelectorAll(".nav-menu a");

navLinks.forEach((link) => {
    link.addEventListener("click", () => {
        navMenu.classList.remove("active");
    });
});

// Mostrar automáticamente el año actual
document.getElementById("year").textContent = new Date().getFullYear();
