/**
 * Sanjeevani API Server
 * Lightweight Express backend for Dr Shukla's Sanjeevani Homoeopathy
 * 
 * Endpoints:
 *   POST /api/appointment  - Sends appointment email + returns WhatsApp URL
 *   GET  /api/reviews       - Returns cached Google Reviews (live or fallback)
 *   GET  /api/health        - Health check
 * 
 * Also serves all static files (HTML/CSS/JS/images) from the parent directory.
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const fetch = require("node-fetch");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================
// MIDDLEWARE
// ============================================================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the parent WC directory
app.use(express.static(path.join(__dirname, "..")));

// ============================================================
// GMAIL TRANSPORTER (created lazily)
// ============================================================
let transporter = null;

function getTransporter() {
    if (transporter) return transporter;
    
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD || 
        process.env.GMAIL_APP_PASSWORD === "your_16_char_app_password_here") {
        console.warn("[WARN] Gmail credentials not configured. Email sending disabled.");
        return null;
    }

    transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.GMAIL_USER,
            pass: process.env.GMAIL_APP_PASSWORD
        }
    });
    
    return transporter;
}

// ============================================================
// REVIEWS CACHE
// ============================================================
let reviewsCache = {
    data: null,
    timestamp: 0,
    TTL: 60 * 60 * 1000  // 1 hour cache
};

const FALLBACK_REVIEWS = {
    rating: 4.8,
    totalReviews: 450,
    source: "cached",
    reviews: [
        {
            author_name: "Ankit Yadav",
            rating: 5,
            relative_time_description: "1 year ago",
            text: "I had been suffering from Writer's Cramp for over 10\u201314 years. Initially, I could write a little, but over time, my hand would freeze, fingers would stiffen, and writing became almost impossible. After just a few weeks of treatment at Sanjeevani Homeopathy, my stiffness reduced, and I could hold the pen better. I now feel more confident and relaxed while writing.",
            profile_photo_url: ""
        },
        {
            author_name: "Shaurya Bhatnagar",
            rating: 5,
            relative_time_description: "1 year ago",
            text: "We brought my brother here for Parkinson's-related symptoms. Dr. Shukla took the time to explain the condition and the treatment plan. Within a month, we noticed some improvement in his hand tremors. We appreciate the honest and consistent follow-up from the clinic.",
            profile_photo_url: ""
        },
        {
            author_name: "Khushi Vishwakarma",
            rating: 5,
            relative_time_description: "8 months ago",
            text: "One of my patients was having difficulty with writing and was diagnosed with writer's cramp. He couldn't continue his work, so I recommended Sanjeevani Homeopath Clinic. It really helped, and he has now recovered.",
            profile_photo_url: ""
        },
        {
            author_name: "Alia Ansari",
            rating: 5,
            relative_time_description: "1 year ago",
            text: "I'm 33 years old and came from Bareilly. I was suffering for over 6 years with tremors, stiffness, fatigue, and sleep issues. Within just 25 days and after around 3 visits, I saw about 50% improvement in my symptoms \u2014 especially tremors, stress, and sleep. Highly recommended!",
            profile_photo_url: ""
        },
        {
            author_name: "Rustam Chakraborty",
            rating: 5,
            relative_time_description: "1 year ago",
            text: "Took my father here for Parkinson's treatment. Dr. Shukla explained everything patiently and started with a gentle course. We've seen gradual improvement in his hand tremors. Also appreciate the flexibility of both in-person and video consultation.",
            profile_photo_url: ""
        },
        {
            author_name: "Saksham Nigam",
            rating: 5,
            relative_time_description: "9 months ago",
            text: "Dr Shukla listened carefully to all my symptoms and guided me patiently. The medicines really helped reduce stiffness in my hand. Good experience overall.",
            profile_photo_url: ""
        },
        {
            author_name: "Anushka Verma",
            rating: 5,
            relative_time_description: "1 year ago",
            text: "I consulted from another city through WhatsApp and was amazed at how smooth the whole process was. I just sent my reports, symptoms, and a video \u2013 and the medicines reached my home within 4 days. Effective results and great support.",
            profile_photo_url: ""
        },
        {
            author_name: "Harsh Upadhyay",
            rating: 5,
            relative_time_description: "9 months ago",
            text: "After trying many treatments, I finally found relief for writer's cramp here. Dr Shukla's approach is genuine and results are visible. Very satisfied.",
            profile_photo_url: ""
        }
    ]
};

// ============================================================
// ROUTE: POST /api/appointment
// ============================================================
app.post("/api/appointment", async (req, res) => {
    try {
        const { name, phone, age, city, email, condition, timeslot, duration, symptoms, mode } = req.body;

        // Validate required fields
        if (!name || !phone) {
            return res.status(400).json({ success: false, error: "Name and phone are required." });
        }

        // Build the message body
        const message = [
            "NEW CONSULTATION BOOKING REQUEST",
            "",
            "Mode: " + (mode || "In-Clinic"),
            "Name: " + name,
            "Phone: " + phone,
            "Age: " + (age || "N/A"),
            "City/State: " + (city || "N/A"),
            "Email: " + (email || "N/A"),
            "Condition: " + (condition || "N/A"),
            "Preferred Slot: " + (timeslot || "N/A"),
            "Duration: " + (duration || "N/A"),
            "Symptoms/Notes: " + (symptoms || "N/A")
        ].join("\n");

        // HTML email template
        const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
            <div style="background: linear-gradient(135deg, #0F6B45, #177245); padding: 24px; text-align: center;">
                <h2 style="color: #fff; margin: 0;">New Appointment Request</h2>
                <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px;">via Sanjeevani Website</p>
            </div>
            <div style="padding: 24px;">
                <table style="width: 100%; border-collapse: collapse;">
                    <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold; width: 140px; color: #0F6B45;">Mode</td><td style="padding: 10px; border-bottom: 1px solid #eee;">${mode || "In-Clinic"}</td></tr>
                    <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold; color: #0F6B45;">Patient Name</td><td style="padding: 10px; border-bottom: 1px solid #eee;">${name}</td></tr>
                    <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold; color: #0F6B45;">Phone</td><td style="padding: 10px; border-bottom: 1px solid #eee;"><a href="tel:${phone}">${phone}</a></td></tr>
                    <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold; color: #0F6B45;">Age</td><td style="padding: 10px; border-bottom: 1px solid #eee;">${age || "N/A"}</td></tr>
                    <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold; color: #0F6B45;">City/State</td><td style="padding: 10px; border-bottom: 1px solid #eee;">${city || "N/A"}</td></tr>
                    <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold; color: #0F6B45;">Email</td><td style="padding: 10px; border-bottom: 1px solid #eee;">${email || "N/A"}</td></tr>
                    <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold; color: #0F6B45;">Condition</td><td style="padding: 10px; border-bottom: 1px solid #eee;">${condition || "N/A"}</td></tr>
                    <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold; color: #0F6B45;">Time Slot</td><td style="padding: 10px; border-bottom: 1px solid #eee;">${timeslot || "N/A"}</td></tr>
                    <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold; color: #0F6B45;">Duration</td><td style="padding: 10px; border-bottom: 1px solid #eee;">${duration || "N/A"}</td></tr>
                    <tr><td style="padding: 10px; font-weight: bold; color: #0F6B45;">Symptoms</td><td style="padding: 10px;">${symptoms || "N/A"}</td></tr>
                </table>
            </div>
            <div style="background: #f7faf8; padding: 16px; text-align: center; font-size: 12px; color: #888;">
                Sent from drjitendrashukla.com appointment form
            </div>
        </div>`;

        // Send email
        let emailSent = false;
        const transport = getTransporter();
        if (transport) {
            try {
                await transport.sendMail({
                    from: '"Sanjeevani Website" <' + process.env.GMAIL_USER + '>',
                    to: process.env.GMAIL_USER,
                    replyTo: email || undefined,
                    subject: "New Appointment: " + name + " (" + (condition || "General") + ")",
                    text: message,
                    html: htmlBody
                });
                emailSent = true;
                console.log("[OK] Appointment email sent for:", name);
            } catch (emailErr) {
                console.error("[ERROR] Email failed:", emailErr.message);
            }
        }

        // Build WhatsApp URL
        const waMessage = "\uD83C\uDFE5 NEW CONSULTATION BOOKING \uD83C\uDFE5\n\n" + message;
        const whatsappUrl = "https://api.whatsapp.com/send?phone=918400000666&text=" + encodeURIComponent(waMessage);

        res.json({
            success: true,
            emailSent: emailSent,
            whatsappUrl: whatsappUrl,
            message: emailSent 
                ? "Appointment request sent successfully! Redirecting to WhatsApp..." 
                : "Redirecting to WhatsApp to complete your booking..."
        });

    } catch (err) {
        console.error("[ERROR] Appointment endpoint:", err);
        res.status(500).json({ success: false, error: "Server error. Please try again." });
    }
});

// ============================================================
// ROUTE: GET /api/reviews
// ============================================================
app.get("/api/reviews", async (req, res) => {
    try {
        // Check cache
        const now = Date.now();
        if (reviewsCache.data && (now - reviewsCache.timestamp) < reviewsCache.TTL) {
            return res.json(reviewsCache.data);
        }

        // Try Google Places API
        const apiKey = process.env.GOOGLE_PLACES_API_KEY;
        const placeId = process.env.GOOGLE_PLACE_ID || "ChIJXQByVrjfnTkRPpboV_stKCk";

        if (!apiKey || apiKey === "your_google_api_key_here") {
            console.log("[INFO] Google API key not configured, using fallback reviews.");
            reviewsCache.data = FALLBACK_REVIEWS;
            reviewsCache.timestamp = now;
            return res.json(FALLBACK_REVIEWS);
        }

        // Google Places API (New) — Place Details
        const url = `https://places.googleapis.com/v1/places/${placeId}?fields=displayName,rating,userRatingCount,reviews&key=${apiKey}`;
        
        const response = await fetch(url, {
            headers: {
                "Content-Type": "application/json",
                "X-Goog-FieldMask": "displayName,rating,userRatingCount,reviews"
            }
        });

        if (!response.ok) {
            throw new Error("Google API returned " + response.status);
        }

        const data = await response.json();

        // Transform Google's response to our format
        const reviews = (data.reviews || []).map(function(r) {
            return {
                author_name: r.authorAttribution ? r.authorAttribution.displayName : "Patient",
                rating: r.rating || 5,
                relative_time_description: r.relativePublishTimeDescription || "",
                text: r.text ? (r.text.text || r.text) : "",
                profile_photo_url: r.authorAttribution ? r.authorAttribution.photoUri : ""
            };
        });

        const result = {
            rating: data.rating || 4.8,
            totalReviews: data.userRatingCount || reviews.length,
            source: "live",
            reviews: reviews.length > 0 ? reviews : FALLBACK_REVIEWS.reviews
        };

        // Cache the result
        reviewsCache.data = result;
        reviewsCache.timestamp = now;

        console.log("[OK] Fetched " + reviews.length + " live Google reviews (rating: " + result.rating + ")");
        res.json(result);

    } catch (err) {
        console.error("[ERROR] Reviews endpoint:", err.message);
        
        // Return fallback on error
        reviewsCache.data = FALLBACK_REVIEWS;
        reviewsCache.timestamp = Date.now();
        res.json(FALLBACK_REVIEWS);
    }
});

// ============================================================
// ROUTE: GET /api/health
// ============================================================
app.get("/api/health", (req, res) => {
    const gmailOk = !!(process.env.GMAIL_APP_PASSWORD && process.env.GMAIL_APP_PASSWORD !== "your_16_char_app_password_here");
    const placesOk = !!(process.env.GOOGLE_PLACES_API_KEY && process.env.GOOGLE_PLACES_API_KEY !== "your_google_api_key_here");
    
    res.json({
        status: "running",
        uptime: Math.floor(process.uptime()) + "s",
        services: {
            email: gmailOk ? "configured" : "not configured (using FormSubmit fallback)",
            googleReviews: placesOk ? "configured" : "not configured (using cached reviews)"
        }
    });
});

// ============================================================
// START SERVER
// ============================================================
app.listen(PORT, () => {
    console.log("");
    console.log("  ======================================");
    console.log("  Sanjeevani API Server");
    console.log("  ======================================");
    console.log("  Website:  http://localhost:" + PORT);
    console.log("  API:      http://localhost:" + PORT + "/api/health");
    console.log("  ======================================");
    console.log("");
    
    // Check configuration
    const transport = getTransporter();
    if (!transport) {
        console.log("  [!] Gmail not configured - copy .env.example to .env and add your App Password");
    } else {
        console.log("  [OK] Gmail configured for " + process.env.GMAIL_USER);
    }

    const apiKey = process.env.GOOGLE_PLACES_API_KEY;
    if (!apiKey || apiKey === "your_google_api_key_here") {
        console.log("  [!] Google Places API not configured - reviews will use cached data");
    } else {
        console.log("  [OK] Google Places API configured");
    }
    console.log("");
});
