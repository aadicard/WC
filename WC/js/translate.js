function googleTranslateElementInit() {

    new google.translate.TranslateElement(
    {
        pageLanguage: "en",
        includedLanguages: "hi",
        autoDisplay: false
    },
    "google_translate_element");

    const saved =
    localStorage.getItem("siteLanguage");

    if(saved === "hi") {

        setTimeout(() => {

            const combo =
            document.querySelector(".goog-te-combo");

            if(combo){

                combo.value = "hi";

                combo.dispatchEvent(
                    new Event("change")
                );
            }

        },1500);

    }

}

document.addEventListener("DOMContentLoaded", () => {

    const btn =
    document.getElementById("translateBtn");

    if(!btn) return;

    let isHindi =
    localStorage.getItem("siteLanguage") === "hi";

    updateButton();

    btn.addEventListener("click", () => {

        const combo =
        document.querySelector(".goog-te-combo");

        if(!combo) return;

        if(!isHindi){

            combo.value = "hi";

            combo.dispatchEvent(
                new Event("change")
            );

            localStorage.setItem(
                "siteLanguage",
                "hi"
            );

            isHindi = true;

            updateButton();

        } else {

            localStorage.removeItem(
                "siteLanguage"
            );

            document.cookie =
            "googtrans=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/";

            location.href =
            location.pathname;

        }

    });

    function updateButton(){

        if(isHindi){

            btn.innerHTML =
            '<i class="fa-solid fa-language"></i> English';

            btn.classList.add("active");

        } else {

            btn.innerHTML =
            '<i class="fa-solid fa-language"></i> हिन्दी';

            btn.classList.remove("active");
        }
    }

});