/* =========================================
   TESTIMONIAL TOGGLE
========================================= */
console.log("testimonial loaded");
document.addEventListener("DOMContentLoaded", () => {

    const buttons =
    document.querySelectorAll(".toggle-btn");

    const patients =
    document.getElementById("patientVideos");

    const doctors =
    document.getElementById("doctorVideos");

    if(!patients || !doctors) return;

    doctors.classList.add("hidden");

    buttons.forEach(btn => {

        btn.addEventListener("click", () => {

            buttons.forEach(b =>
                b.classList.remove("active")
            );

            btn.classList.add("active");

            if(btn.dataset.type === "patients"){

                patients.classList.remove("hidden");
                doctors.classList.add("hidden");

            } else {

                doctors.classList.remove("hidden");
                patients.classList.add("hidden");

            }

        });

    });

});
/* =========================================
   TESTIMONIAL VIDEO MODAL
========================================= */
const modal =
document.getElementById("videoModal");
const iframe = document.getElementById("youtubeFrame");
const closeBtn = document.querySelector(".close-video");

document.querySelectorAll(".video-card").forEach(card => {

    card.addEventListener("click", () => {

        const videoId = card.dataset.video;

        iframe.src =
          `https://www.youtube.com/embed/${videoId}?autoplay=1`;

        modal.classList.add("active");
    });

});

closeBtn.addEventListener("click", () => {

    modal.classList.remove("active");

    iframe.src = "";
});

modal.addEventListener("click", (e) => {

    if(e.target === modal){

        modal.classList.remove("active");

        iframe.src = "";
    }

});