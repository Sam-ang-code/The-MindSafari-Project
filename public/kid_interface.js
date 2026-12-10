// Map moods to their respective folder names
const moodFolders = {
    neutral: "images/kids_interface/neutral/",
    happy: "images/kids_interface/happy/",
    sad: "images/kids_interface/sad/",
    angry: "images/kids_interface/angry/",
    disgust: "images/kids_interface/disgust/",
    scared: "images/kids_interface/scared/",
};

// Function to update the background images
function updateBackgroundImages(mood) {
    const backgroundImages = document.querySelectorAll(".background-image");

    backgroundImages.forEach((img) => {
        // Extract the filename and replace its folder with the current mood folder
        const filename = img.src.split("/").pop();
        img.src = `${moodFolders[mood]}${filename}`;
    });
}

// Initialize the swiper
const swiper = new Swiper('.swiper-container', {
    slidesPerView: 3.5,
    spaceBetween: 20,
    loop: true,
    centeredSlides: true,
    slideToClickedSlide: true,
    grabCursor: true,
    navigation: {
        nextEl: '.arrow.right',
        prevEl: '.arrow.left',
    },
    pagination: {
        el: '.swiper-pagination',
        type: 'bullets',
        clickable: true,
    },
    breakpoints: {
        320: {
            slidesPerView: 1.5,
            spaceBetween: 10,
        },
        768: {
            slidesPerView: 2.5,
            spaceBetween: 15,
        },
        1024: {
            slidesPerView: 3.5,
            spaceBetween: 20,
        },
    },
    on: {
        slideChange: function () {
            document.querySelectorAll('.swiper-slide').forEach(slide => {
                slide.classList.remove('active-emoji');
            })

            const activeSlide = this.slides[this.activeIndex];
            activeSlide.classList.add('active-emoji');
            const mood = activeSlide.getAttribute("data-mood");
            updateBackgroundImages(mood); // Update background on mood change
            console.log("Active mood:", mood);
        },
    },
});

// Set initial mood to 'neutral'
document.addEventListener("DOMContentLoaded", () => {
    updateBackgroundImages("neutral");
});

// Choose Mood button logic
document.getElementById("ChooseMoodbtn").addEventListener("click", function () {
    const activeSlide = swiper.slides[swiper.activeIndex];
    const mood = activeSlide.getAttribute("data-mood"); // Get the selected mood

    const audio = new Audio('sounds/mood_click.mp3');
    audio.play();

    setTimeout(() => {
        window.location.href = `moodmomo.html?mood=${mood}`; // Redirect to the page with the mood
    }, 900);
});

