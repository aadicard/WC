const slides = document.querySelectorAll(".slide");

let current = 0;

function showSlide(index){

    slides.forEach(slide=>{
        slide.classList.remove("active");
    });

    slides[index].classList.add("active");
}

setInterval(()=>{

    current++;

    if(current >= slides.length){
        current = 0;
    }

    showSlide(current);

},5000);  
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