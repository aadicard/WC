/**
 * Animated Google Reviews Carousel
 * Dr. Shukla's Sanjeevani Homoeopathy
 */
document.addEventListener("DOMContentLoaded", function () {
    var track = document.getElementById("reviewsTrack");
    var prevBtn = document.getElementById("prevReviewBtn");
    var nextBtn = document.getElementById("nextReviewBtn");
    var dotsContainer = document.getElementById("reviewsDots");

    if (!track || !prevBtn || !nextBtn) return;

    var cards = Array.from(track.children);
    var currentIndex = 0;
    var autoPlayTimer = null;
    var gap = 24;

    function getCardsPerView() {
        var w = window.innerWidth;
        if (w <= 640) return 1;
        if (w <= 992) return 2;
        return 3;
    }

    function getCardWidth() {
        var viewport = track.parentElement;
        var vpWidth = viewport.offsetWidth;
        var perView = getCardsPerView();
        return (vpWidth - gap * (perView - 1)) / perView;
    }

    function setCardWidths() {
        var w = getCardWidth();
        cards.forEach(function(card) {
            card.style.width = w + "px";
            card.style.flexShrink = "0";
        });
    }

    function updateCarousel() {
        var cardsPerView = getCardsPerView();
        var maxIndex = Math.max(0, cards.length - cardsPerView);
        if (currentIndex > maxIndex) currentIndex = 0;
        if (currentIndex < 0) currentIndex = maxIndex;

        var cardWidth = getCardWidth();
        var moveAmount = (cardWidth + gap) * currentIndex;
        track.style.transform = "translateX(-" + moveAmount + "px)";
        track.style.transition = "transform 0.45s cubic-bezier(0.25, 1, 0.5, 1)";

        if (dotsContainer) {
            var dots = Array.from(dotsContainer.children);
            dots.forEach(function(dot, i) {
                dot.classList.toggle("active", i === currentIndex);
            });
        }
    }

    function createDots() {
        if (!dotsContainer) return;
        dotsContainer.innerHTML = "";
        var cardsPerView = getCardsPerView();
        var numDots = Math.max(1, cards.length - cardsPerView + 1);
        for (var i = 0; i < numDots; i++) {
            (function(idx) {
                var dot = document.createElement("button");
                dot.className = "carousel-dot" + (idx === 0 ? " active" : "");
                dot.setAttribute("aria-label", "Go to slide " + (idx + 1));
                dot.addEventListener("click", function() {
                    currentIndex = idx;
                    updateCarousel();
                    resetAutoPlay();
                });
                dotsContainer.appendChild(dot);
            })(i);
        }
    }

    function nextSlide() {
        var cardsPerView = getCardsPerView();
        var maxIndex = Math.max(0, cards.length - cardsPerView);
        currentIndex = (currentIndex >= maxIndex) ? 0 : currentIndex + 1;
        updateCarousel();
    }

    function prevSlide() {
        var cardsPerView = getCardsPerView();
        var maxIndex = Math.max(0, cards.length - cardsPerView);
        currentIndex = (currentIndex <= 0) ? maxIndex : currentIndex - 1;
        updateCarousel();
    }

    function startAutoPlay() {
        stopAutoPlay();
        autoPlayTimer = setInterval(nextSlide, 4500);
    }

    function stopAutoPlay() {
        if (autoPlayTimer) clearInterval(autoPlayTimer);
    }

    function resetAutoPlay() {
        stopAutoPlay();
        startAutoPlay();
    }

    nextBtn.addEventListener("click", function() { nextSlide(); resetAutoPlay(); });
    prevBtn.addEventListener("click", function() { prevSlide(); resetAutoPlay(); });

    track.addEventListener("mouseenter", stopAutoPlay);
    track.addEventListener("mouseleave", startAutoPlay);

    window.addEventListener("resize", function() {
        setCardWidths();
        createDots();
        updateCarousel();
    });

    // Initialize
    setCardWidths();
    createDots();
    updateCarousel();
    startAutoPlay();
});
