// No longer using API login
document.getElementById("startButton").onclick = function () {
    const username = document.getElementById("inputName").value.trim();

    if (!username) {
        alert("Please enter your name!");
        return;
    }

    // Generate or retrieve sessionID
    let sessionID = localStorage.getItem("sessionID");
    if (!sessionID) {
        sessionID = generateSessionID();
        localStorage.setItem("sessionID", sessionID);
    }

    // Save username
    localStorage.setItem("username", username);

    // Redirect to the student entry page
    location.href = "studentEntryPage.html";
};

// Helper function to generate random session ID
function generateSessionID() {
    return 'session-' + Math.random().toString(36).substr(2, 9) + '-' + Date.now();
}
