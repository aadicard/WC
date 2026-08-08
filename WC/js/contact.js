/* =========================================
   FAQ ACCORDION
========================================= */

document.querySelectorAll(".faq-question").forEach(question => {

    question.addEventListener("click", () => {

        const currentItem = question.parentElement;

        document.querySelectorAll(".faq-item").forEach(item => {

            if(item !== currentItem){

                item.classList.remove("active");

                item.querySelector("i").className =
                "fas fa-plus";

            }

        });

        currentItem.classList.toggle("active");

        const icon =
        currentItem.querySelector("i");

        icon.className =
        currentItem.classList.contains("active")
        ? "fas fa-minus"
        : "fas fa-plus";

    });

});
/* =========================================
   STATS COUNTER
========================================= */

const counters = document.querySelectorAll(".counter");

const observer = new IntersectionObserver(entries=>{

entries.forEach(entry=>{

if(!entry.isIntersecting) return;

const counter=entry.target;

const target=+counter.dataset.target;

let current=0;

const step=Math.ceil(target/120);

const update=()=>{

current+=step;

if(current>=target){

counter.innerText=target.toLocaleString()+"+";

return;

}

counter.innerText=current.toLocaleString();

requestAnimationFrame(update);

};

update();

observer.unobserve(counter);

});

},{threshold:.4});

counters.forEach(counter=>observer.observe(counter));  