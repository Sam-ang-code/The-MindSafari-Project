const API_BASE_URL = "https://service-beta-mindsafari-549946783336.australia-southeast1.run.app"; // update if needed
const sessionID = localStorage.getItem("sessionID");
const username = localStorage.getItem("username");

const iconFilePaths = {
    neutral: "images/mood/neutral.svg",
    happy: "images/mood/happy.svg",
    sad: "images/mood/sad.svg",
    angry: "images/mood/angry.svg",
    disgust: "images/mood/disgust.svg",
    scared: "images/mood/scared.svg",
};

const textHexCode = {
    neutral : "#3C3C3C",
    happy : "#FFD714",
    sad : "#1888FE",
    angry : "#DC3020",
    disgust : "#51B022",
    scared : "#6018A4",
};
/* place timeout here for now??? */
let hideTimeout = null;

window.onresize = checkWindow;

document.addEventListener("DOMContentLoaded", () => {
    updateDailyMood();
    loadTasks();
    loadPoints();
    loadAnnouncements(); // Call the new announcement loading function

    checkWindow(); // Call in case of refresh on half screen
});

/* BUTTON FUNCTIONALITY */
document.getElementById("home-button").addEventListener("click", function() {
    window.location.reload();
})

document.getElementById("explorers-hut").addEventListener("click", () => {
    window.location.href = "./lockscreen.html"
})

document.getElementById("learn-more").addEventListener("click", () => {
    window.location.href="./lockscreen.html"
})

document.getElementById("change-mood").addEventListener("click", () => {
    window.location.href="./kid_interface.html"
})

/* UPDATE MOOD BASED ON USER SELECTION */
function updateDailyMood() {
    const dailyMoodIcon = document.getElementById("daily-mood-icon");
    const dailyMoodText = document.getElementById("daily-mood-text");

    // Get the selected mood based on local storage:
    const dateKey = new Date().toLocaleDateString();
    const mood = localStorage.getItem(dateKey);

    dailyMoodIcon.src = `${iconFilePaths[mood]}`;
    dailyMoodText.textContent = mood.charAt(0).toUpperCase() + mood.slice(1);
    dailyMoodText.style.color = `${textHexCode[mood]}`;

}

/* TASK LIST */
/* TASK LIST */
async function loadTasks() {
    const taskContainer = document.getElementById("task-container"); // Make sure this ID matches your HTML

    try {
        const response = await fetch(`${API_BASE_URL}/tasks`, {
            method: "GET",
        });

        const tasks = await response.json();
        
        if (response.ok) {
            taskContainer.innerHTML = ""; // Clear previous tasks

            tasks.forEach((task) => {
                const taskDiv = document.createElement("div");
                taskDiv.className = "task";

                // Add checkbox
                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.className = "checkbox";
                taskDiv.appendChild(checkbox);

                // Task title
                const taskTitle = document.createElement("h3");
                taskTitle.className = "name";
                taskTitle.textContent = task.name;
                taskDiv.appendChild(taskTitle);

                // Task details
                const taskDetails = document.createElement("p");
                taskDetails.className = "details";
                taskDetails.textContent = task.details;
                taskDiv.appendChild(taskDetails);

                // Hardcoded 20-point diamond
                const pointsDiv = document.createElement("div");
                pointsDiv.className = "points";

                const icon = document.createElement("img");
                icon.className = "icon";
                icon.src = "images/homescreen/pts_icon.svg";

                const total = document.createElement("p");
                total.className = "total";
                total.textContent = "20";

                pointsDiv.appendChild(icon);
                pointsDiv.appendChild(total);
                taskDiv.appendChild(pointsDiv);

                taskContainer.appendChild(taskDiv);
            });
        } else {
            console.error("Failed to load tasks:", tasks.message);
        }
    } catch (error) {
        console.error("Error loading tasks:", error);
    }
}



async function loadPoints() {
    try {
        const response = await fetch(`${API_BASE_URL}/points`, { // <-- you may need to add a new /points backend endpoint
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ sessionID, username }),
        });

        const data = await response.json();
        
        if (response.ok) {
            document.getElementById("points").textContent = data.points;
        } else {
            console.error("Failed to load points:", data.message);
        }
    } catch (error) {
        console.error("Error loading points:", error);
    }
}


/* ANNOUNCEMENT LIST */
async function loadAnnouncements() {
    const announcementContainer = document.getElementById("announcement-container");

    try {
        // Fetch announcements from the backend
        const response = await fetch(`${API_BASE_URL}/announcements`);
        const announcements = await response.json();

        // Clear the container (in case of reloading)
        announcementContainer.innerHTML = "";

        // Loop through and display each announcement
        announcements.forEach((announcement) => {
            const announcementDiv = document.createElement("div");
            announcementDiv.className = "announcement";

            const icon = document.createElement("img");
            icon.src = announcement.icon; // Dynamic icon URL from backend
            icon.className = "profile-icon";

            const bubble = document.createElement("div");
            bubble.className = "bubble-1"; // Adjust class as needed
            bubble.textContent = announcement.message;

            // Append elements to the announcement container
            announcementDiv.appendChild(icon);
            announcementDiv.appendChild(bubble);
            announcementContainer.appendChild(announcementDiv);

            // Optional: Add an <hr> for separation
            const hr = document.createElement("hr");
            announcementContainer.appendChild(hr);
        });
    } catch (error) {
        console.error("Failed to load announcements:", error);
    }
}

/* SIDE-MENU DYNAMIC CODE -- need to adjust this to only work
   for smaller screens !!! */
function hideSideMenu() {
    document.querySelector(".side-menu").classList.add("hidden");
    document.querySelector(".side-menu-bg").classList.add("hidden");
    document.querySelector(".side-menu-shadow").classList.add("hidden");
  }

function showSideMenu() {
    document.querySelector(".side-menu").classList.remove("hidden");
    document.querySelector(".side-menu-bg").classList.remove("hidden");
    document.querySelector(".side-menu-shadow").classList.remove("hidden");
  }

function scheduleHideMenu() {
    if (hideTimeout) clearTimeout(hideTimeout);
    hideTimeout = setTimeout(() => {
        hideSideMenu();
    }, 4000);
}

function triggerSideMenu(e) {
    if (e.clientX <= 80) {
        showSideMenu();
        scheduleHideMenu();
    }
}

function checkWindow() {
    if (window.innerWidth <= 960) {
        scheduleHideMenu();
        document.addEventListener("mousemove", triggerSideMenu(e));
        
    } else {
        document.removeEventListener("mousemove", triggerSideMenu)

        document.querySelector(".side-menu").classList.remove("hidden");
        document.querySelector(".side-menu-bg").classList.remove("hidden");
        document.querySelector(".side-menu-shadow").classList.remove("hidden");
    }
}