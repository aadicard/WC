document.querySelectorAll(".accordion-header").forEach(header => {
  header.addEventListener("click", () => {
    if (window.innerWidth > 768) return;

    const parent = header.parentElement;
    parent.classList.toggle("active");
  });
});
