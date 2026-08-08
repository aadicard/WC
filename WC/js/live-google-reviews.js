/**
 * Live Google Reviews Fetcher
 * Fetches reviews from /api/reviews backend endpoint.
 * Renders them into a professional animated carousel.
 */

var AVATAR_COLORS = ["#4285F4", "#34A853", "#EA4335", "#FBBC05", "#0F9D58", "#DB4437", "#4285F4", "#34A853"];

function buildStars(rating) {
    var filled = Math.round(rating);
    var s = "";
    for (var i = 0; i < 5; i++) s += i < filled ? "\u2605" : "\u2606";
    return s;
}

function buildReviewCard(review, index) {
    var initial = review.author_name.charAt(0).toUpperCase();
    var color = AVATAR_COLORS[index % AVATAR_COLORS.length];
    var textColor = color === "#FBBC05" ? "color:#2B2B2B;" : "color:#fff;";
    var text = review.text;
    if (text.length > 250) text = text.substring(0, 250) + "...";

    var card = document.createElement("div");
    card.className = "g-review-card";
    card.innerHTML =
        '<div class="g-card-top">' +
            '<div class="g-avatar" style="background:' + color + ';' + textColor + '">' + initial + '</div>' +
            '<div class="g-user-info">' +
                '<strong>' + review.author_name + '</strong>' +
                '<span class="g-verified"><i class="fa-solid fa-circle-check"></i> Verified Google Review</span>' +
            '</div>' +
            '<i class="fa-brands fa-google g-mini-icon"></i>' +
        '</div>' +
        '<div class="g-stars-row">' + buildStars(review.rating) + ' <span class="g-date">\u2022 ' + review.relative_time_description + '</span></div>' +
        '<p class="g-text">\u201c' + text + '\u201d</p>';
    return card;
}

function renderLiveReviews(data) {
    // Update header stats
    var scoreEl = document.getElementById("liveRatingScore");
    var countEl = document.getElementById("liveReviewCount");
    var starsEl = document.getElementById("liveStars");
    var sourceEl = document.getElementById("reviewSource");

    if (scoreEl) scoreEl.textContent = data.rating.toFixed(1);
    if (countEl) countEl.textContent = "(" + data.totalReviews + " Reviews)";
    if (starsEl) starsEl.textContent = buildStars(Math.round(data.rating));
    if (sourceEl) {
        sourceEl.innerHTML = data.source === "live" 
            ? '<i class="fa-solid fa-circle" style="color:#22c55e;font-size:8px;"></i> Live from Google'
            : '<i class="fa-solid fa-circle-check"></i> Verified Google Reviews';
    }

    // Build cards
    var track = document.getElementById("liveReviewsTrack");
    if (!track) return;
    track.innerHTML = "";

    data.reviews.forEach(function(review, i) {
        track.appendChild(buildReviewCard(review, i));
    });

    // Init carousel
    initReviewsCarousel(track);
}

function initReviewsCarousel(track) {
    var prevBtn = document.getElementById("livePrevBtn");
    var nextBtn = document.getElementById("liveNextBtn");
    var dotsContainer = document.getElementById("liveDots");
    if (!prevBtn || !nextBtn) return;

    var cards = Array.from(track.children);
    if (cards.length === 0) return;

    var currentIndex = 0;
    var autoTimer = null;
    var gap = 24;

    function perView() {
        var w = window.innerWidth;
        return w <= 640 ? 1 : w <= 992 ? 2 : 3;
    }

    function cardW() {
        var vp = track.parentElement;
        var p = perView();
        return (vp.offsetWidth - gap * (p - 1)) / p;
    }

    function sizeCards() {
        var w = cardW();
        cards.forEach(function(c) { c.style.width = w + "px"; c.style.flexShrink = "0"; });
    }

    function update() {
        var max = Math.max(0, cards.length - perView());
        if (currentIndex > max) currentIndex = 0;
        if (currentIndex < 0) currentIndex = max;
        var move = (cardW() + gap) * currentIndex;
        track.style.transform = "translateX(-" + move + "px)";
        track.style.transition = "transform 0.5s cubic-bezier(0.25,1,0.5,1)";
        if (dotsContainer) {
            Array.from(dotsContainer.children).forEach(function(d, i) {
                d.classList.toggle("active", i === currentIndex);
            });
        }
    }

    function makeDots() {
        if (!dotsContainer) return;
        dotsContainer.innerHTML = "";
        var n = Math.max(1, cards.length - perView() + 1);
        for (var i = 0; i < n; i++) {
            (function(idx) {
                var dot = document.createElement("button");
                dot.className = "live-carousel-dot" + (idx === 0 ? " active" : "");
                dot.addEventListener("click", function() { currentIndex = idx; update(); reset(); });
                dotsContainer.appendChild(dot);
            })(i);
        }
    }

    function next() { var m = Math.max(0, cards.length - perView()); currentIndex = currentIndex >= m ? 0 : currentIndex + 1; update(); }
    function prev() { var m = Math.max(0, cards.length - perView()); currentIndex = currentIndex <= 0 ? m : currentIndex - 1; update(); }
    function start() { stop(); autoTimer = setInterval(next, 5000); }
    function stop() { if (autoTimer) clearInterval(autoTimer); }
    function reset() { stop(); start(); }

    nextBtn.addEventListener("click", function() { next(); reset(); });
    prevBtn.addEventListener("click", function() { prev(); reset(); });
    track.addEventListener("mouseenter", stop);
    track.addEventListener("mouseleave", start);
    window.addEventListener("resize", function() { sizeCards(); makeDots(); update(); });

    sizeCards(); makeDots(); update(); start();
}

// Fetch from backend API
document.addEventListener("DOMContentLoaded", function() {
    var track = document.getElementById("liveReviewsTrack");
    if (!track) return;

    fetch(window.location.origin + "/api/reviews")
        .then(function(r) { return r.json(); })
        .then(renderLiveReviews)
        .catch(function(err) {
            console.warn("API unavailable, reviews will show from static HTML.");
        });
});
