const modal =
document.getElementById(
    "doctorVideoModal"
);

const frame =
document.getElementById(
    "doctorYoutubeFrame"
);

const closeBtn =
document.querySelector(
    ".close-video"
);

document
.querySelectorAll(
    ".doctor-video-card"
)
.forEach(card => {

    card.addEventListener(
        "click",
        () => {

            const videoId =
            card.dataset.video;

            frame.src =
            `https://www.youtube.com/embed/${videoId}?autoplay=1`;

            modal.classList.add(
                "active"
            );

        }
    );

});

closeBtn.addEventListener(
    "click",
    () => {

        modal.classList.remove(
            "active"
        );

        frame.src = "";

    }
);

modal.addEventListener(
    "click",
    e => {

        if(
            e.target === modal
        ){

            modal.classList.remove(
                "active"
            );

            frame.src = "";

        }

    }
);