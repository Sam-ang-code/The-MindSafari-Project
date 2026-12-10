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
        const filename = img.src.split("/").pop();
        img.src = `${moodFolders[mood]}${filename}`;
    });
}

// Get the mood from the URL query parameters
document.addEventListener("DOMContentLoaded", () => {
    const urlParams = new URLSearchParams(window.location.search);
    const mood = urlParams.get("mood") || "neutral"; // Default to 'neutral' if no mood is passed

    // Update the background images based on the mood
    updateBackgroundImages(mood);

    // Set the mood image
    const moodImage = document.getElementById("mood-image");
    moodImage.src = `images/kids_interface/momomood/${mood}3.svg`; // Set image source dynamically
    moodImage.alt = `${mood.charAt(0).toUpperCase() + mood.slice(1)} Mood Image`;

    // Handle elements
    const changeImageButton = document.getElementById("change-image-button");
    const logo = document.getElementById("fixed-logo");

});

/* BUTTON TO HOMESCREEN */
document.getElementById("homescreen-btn").addEventListener("click", function () {
    const urlParams = new URLSearchParams(window.location.search);
    const mood = urlParams.get("mood") || "neutral";
    window.location.href = `homescreen.html?mood=${mood}`; // Redirect to the page with the mood
});

