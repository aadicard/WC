const hamburger = document.getElementById("hamburger");
const menu = document.getElementById("mobileMenu");
const backdrop = document.getElementById("menuBackdrop");
const links = menu.querySelectorAll("a");

function openMenu() {
  hamburger.classList.add("active");
  menu.classList.add("active");
  backdrop.classList.add("active");
  hamburger.setAttribute("aria-expanded", "true");
  menu.setAttribute("aria-hidden", "false");
}

function closeMenu() {
  hamburger.classList.remove("active");
  menu.classList.remove("active");
  backdrop.classList.remove("active");
  hamburger.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-hidden", "true");
}

hamburger.addEventListener("click", () => {
  hamburger.classList.contains("active") ? closeMenu() : openMenu();
});

/* Close on backdrop */
backdrop.addEventListener("click", closeMenu);

/* Close on link click */
links.forEach(link => {
  link.addEventListener("click", () => {
    closeMenu();
  });
});

/* ESC key */
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});

/* Active page highlight */
const currentPage = location.pathname.split("/").pop();
links.forEach(link => {
  if (link.getAttribute("href") === currentPage) {
    link.classList.add("active");
  }
});

/* Swipe to close */
let startX = 0;
menu.addEventListener("touchstart", e => {
  startX = e.touches[0].clientX;
});

menu.addEventListener("touchend", e => {
  let endX = e.changedTouches[0].clientX;
  if (endX - startX > 70) closeMenu();
});
