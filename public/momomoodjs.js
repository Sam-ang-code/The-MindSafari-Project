const API_BASE_URL = "https://service-beta-mindsafari-549946783336.australia-southeast1.run.app"; // Update your API if moving server
const sessionID = localStorage.getItem("sessionID");
const username = localStorage.getItem("username");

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
    moodImage.src = `images/kids_interface/momomood/${mood}.svg`; // Set image source dynamically
    moodImage.alt = `${mood.charAt(0).toUpperCase() + mood.slice(1)} Mood Image`;

    // Handle elements
    const changeImageButton = document.getElementById("change-image-button");
    const secondButton = document.getElementById("second-button");
    const submitButton = document.getElementById("submit-description");
    const logo = document.getElementById("fixed-logo");
    const bubbleContainer = document.getElementById("bubble-container");
    const characterImage = document.getElementById("character-image");

    // Initially hide the bubble, character image, and submit button
    bubbleContainer.style.display = "none";
    characterImage.style.display = "none";
    submitButton.style.display = "none";

    // Handle "Thanks Momo!" button click
    changeImageButton.addEventListener("click", () => {
        moodImage.src = `images/kids_interface/momomood/${mood}2.svg`; // Update the mood image
        changeImageButton.style.display = "none"; // Hide the first button
        secondButton.style.display = "block"; // Show the second button
    });

    // Handle second button click
    secondButton.addEventListener("click", () => {
        // Hide unnecessary elements
        logo.style.display = "none";
        moodImage.style.display = "none";
        secondButton.style.display = "none";

        // Show the bubble, character image, and submit button
        bubbleContainer.style.display = "block";
        characterImage.style.display = "block";
        submitButton.style.display = "block";

        // Set the placeholder text in the bubble's textarea
        const moodDescription = document.getElementById("mood-description");
        moodDescription.placeholder = `I am feeling ${mood} because of`;

        // Set the character image
        characterImage.src = `images/kids_interface/${mood}/ryan-${mood}.svg`;
        characterImage.alt = `${mood.charAt(0).toUpperCase() + mood.slice(1)} Mood Image`;


    });

    // Handle submit button click
    submitButton.addEventListener("click", async () => {
        const moodDescription = document.getElementById("mood-description");
        const description = moodDescription.value.trim();
    
        if (!description) {
            alert("Please enter a description for your mood.");
            return;
        }
    
        try {
            const response = await fetch(`${API_BASE_URL}/mood`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    sessionID,
                    username,
                    mood,
                    description
                }),
            });
    
            const data = await response.json();
    
            if (response.ok) {
                // Save mood in local storage (optional)
                const dateKey = new Date().toLocaleDateString();
                localStorage.setItem(dateKey, mood);
    
                // Redirect
                window.location.href = `transitiontomain.html?mood=${mood}`;
            } else {
                alert("Failed to save mood and description.");
            }
        } catch (error) {
            console.error("Error saving mood:", error);
            alert("An error occurred while saving.");
        }
    });
    
});
