const questions = [
    "List 3 things that made you happy this week...",
    "What are three positive moments you experienced this week?",
    "Can you recall three instances that made you smile lately?",
    "Reflect on three things that made you happy in the past few days...",
    "Describe three things that lifted your spirits this week...",
    "Share three reasons you felt joyful or content recently...",
    "List three things that made your week enjoyable...",
    "What are three things that added happiness to your days recently..."
];

// Function to generate a random question
function getRandomQuestion() {
    const randomIndex = Math.floor(Math.random() * questions.length);
    return questions[randomIndex];
}

// Function to display the current question
function displayQuestion() {
    const questionContainer = document.getElementById('question-container');
    const randomQuestion = getRandomQuestion();
    questionContainer.textContent = randomQuestion;
}

// Initial display of a random question
displayQuestion();

// Event listener for the button to change prompts
document.getElementById('change-prompt-button').addEventListener('click', () => {
    window.location.href = "reflection_page_daily.html"; // Redirect to reflection_page_daily.html
});

// Event listener for input field changes
const userInput = document.getElementById('userInput');
userInput.addEventListener('input', () => {
    if (userInput.value.trim() !== '') {
        userInput.removeAttribute('placeholder');
    } else {
        userInput.setAttribute('placeholder', 'I am thankful for...');
    }
});

// Function to clear the input field and focus back on it
function clearInputAndFocus() {
    userInput.value = ''; // Clear the input field
    userInput.focus(); // Focus back on the input field
}

document.getElementById("submit-button").addEventListener('click', () => {
    saveEntry();
})

async function saveEntry() {
    const entry = document.getElementById("userInput").value;
    // const userId = localStorage.getItem("userId");
    const date = new Date().setHours(0, 0, 0, 0);

    try {

        const API_URL = "https://service-beta-mindsafari-549946783336.us-central1.run.app";
        const token = localStorage.getItem("token"); // Retrieve the token for authentication
        const response = await fetch(`${API_URL}/journal`, {
            method : "POST",
            headers : {
                "Content-Type" : "application/json",
            },
            body : JSON.stringify( {entry, date}),
        });

        const data = await response.json();
        if (response.status === 200) {
            alert("Journal entry saved to DB");
            location.href = "reflection_page_momo_talk.html";
        } else {
            alert("error: ", data.message);
        }
    } catch (err) {
        alert("error with uploading journal entry...");
    }
}
