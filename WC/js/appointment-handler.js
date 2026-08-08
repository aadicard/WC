/**
 * Appointment Form Handler
 * Sends booking data to /api/appointment backend, then redirects to WhatsApp.
 * Falls back to FormSubmit.co if the backend is unavailable.
 */

// Detect API base URL (same origin)
var API_BASE = window.location.origin;

function selectMode(mode) {
    var cardInClinic = document.getElementById("modeInClinic");
    var cardOnline = document.getElementById("modeOnline");
    if (!cardInClinic || !cardOnline) return;
    
    if (mode === "inClinic") {
        cardInClinic.classList.add("active");
        cardOnline.classList.remove("active");
    } else {
        cardOnline.classList.add("active");
        cardInClinic.classList.remove("active");
    }
}

function handleAppointmentSubmit(event) {
    event.preventDefault();
    var f = event.target;
    var modeInput = document.querySelector('input[name="consultationMode"]:checked');
    var mode = modeInput ? modeInput.value : "In-Clinic (Lucknow)";

    var btn = f.querySelector('.submit-btn') || f.querySelector('button[type="submit"]');
    var originalHTML = btn.innerHTML;
    btn.innerHTML = '<span>SENDING...</span> <i class="fa-solid fa-spinner fa-spin"></i>';
    btn.disabled = true;

    var payload = {
        name: f.name.value,
        phone: f.phone.value,
        age: f.age ? f.age.value : "",
        city: f.city ? f.city.value : "",
        email: f.email ? f.email.value : "",
        condition: f.condition ? f.condition.value : "",
        timeslot: f.timeslot ? f.timeslot.value : "",
        duration: f.duration ? f.duration.value : "",
        symptoms: f.symptoms ? f.symptoms.value : "",
        mode: mode
    };

    // Try our backend API first
    fetch(API_BASE + "/api/appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(function(response) { return response.json(); })
    .then(function(data) {
        if (data.success) {
            // Show success
            btn.innerHTML = '<span>BOOKING CONFIRMED!</span> <i class="fa-solid fa-check"></i>';
            btn.style.background = "#22c55e";
            
            // Redirect to WhatsApp after a brief delay
            if (data.whatsappUrl) {
                setTimeout(function() {
                    window.open(data.whatsappUrl, "_blank");
                }, 1000);
            }
        } else {
            throw new Error(data.error || "Server error");
        }
    })
    .catch(function(err) {
        console.warn("Backend API unavailable, using fallback:", err.message);
        
        // Fallback: Use FormSubmit + WhatsApp redirect
        var message = buildWhatsAppMessage(payload);
        
        fetch("https://formsubmit.co/ajax/drjitendrashuklamd@gmail.com", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify({
                name: payload.name,
                phone: payload.phone,
                _subject: "New Appointment: " + payload.name,
                message: message,
                _template: "table"
            })
        }).catch(function() {});  // Silently fail

        btn.innerHTML = '<span>REDIRECTING TO WHATSAPP...</span>';
        var waUrl = "https://api.whatsapp.com/send?phone=918400000666&text=" + encodeURIComponent(message);
        setTimeout(function() { window.open(waUrl, "_blank"); }, 500);
    })
    .finally(function() {
        // Reset button after 5 seconds
        setTimeout(function() {
            btn.innerHTML = originalHTML;
            btn.style.background = "";
            btn.disabled = false;
        }, 5000);
    });
}

// Also handle the simpler sendCombined form on other pages
function sendCombined(event) {
    event.preventDefault();
    var f = event.target;
    
    var btn = f.querySelector('button[type="submit"]');
    var originalText = btn ? btn.textContent : "SEND";
    if (btn) {
        btn.textContent = "SENDING...";
        btn.disabled = true;
    }

    var payload = {
        name: f.name.value,
        phone: f.phone.value,
        age: f.age ? f.age.value : "",
        city: f.city ? f.city.value : "",
        email: f.email ? f.email.value : "",
        symptoms: f.symptoms ? f.symptoms.value : "",
        duration: f.duration ? f.duration.value : "",
        mode: "In-Clinic"
    };

    fetch(API_BASE + "/api/appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(function(r) { return r.json(); })
    .then(function(data) {
        if (btn) {
            btn.textContent = "SENT!";
            btn.style.background = "#22c55e";
            btn.style.color = "#fff";
        }
        if (data.whatsappUrl) {
            setTimeout(function() { window.open(data.whatsappUrl, "_blank"); }, 800);
        }
    })
    .catch(function() {
        // Fallback
        var message = buildWhatsAppMessage(payload);
        var waUrl = "https://api.whatsapp.com/send?phone=918400000666&text=" + encodeURIComponent(message);
        window.open(waUrl, "_blank");
    })
    .finally(function() {
        setTimeout(function() {
            if (btn) {
                btn.textContent = originalText;
                btn.style.background = "";
                btn.disabled = false;
            }
        }, 5000);
    });
}

function buildWhatsAppMessage(p) {
    return "NEW CONSULTATION BOOKING\n\n" +
        "Mode: " + (p.mode || "In-Clinic") + "\n" +
        "Name: " + p.name + "\n" +
        "Phone: " + p.phone + "\n" +
        "Age: " + (p.age || "N/A") + "\n" +
        "City: " + (p.city || "N/A") + "\n" +
        "Email: " + (p.email || "N/A") + "\n" +
        "Condition: " + (p.condition || "N/A") + "\n" +
        "Slot: " + (p.timeslot || "N/A") + "\n" +
        "Duration: " + (p.duration || "N/A") + "\n" +
        "Symptoms: " + (p.symptoms || "N/A");
}

// FAQ Accordion (for appointment page)
document.addEventListener("DOMContentLoaded", function() {
    document.querySelectorAll(".faq-question").forEach(function(btn) {
        btn.addEventListener("click", function() {
            btn.parentElement.classList.toggle("active");
        });
    });
});
