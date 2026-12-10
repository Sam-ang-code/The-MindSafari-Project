const API_BASE_URL = "https://service-beta-mindsafari-549946783336.australia-southeast1.run.app"; // update if needed
const sessionID = localStorage.getItem("sessionID");
const username = localStorage.getItem("username");

document.addEventListener('DOMContentLoaded', () => {
    const questionContainer = document.getElementById('question-container');
    const storedQuestion = localStorage.getItem('reflectionQuestion');

    if (storedQuestion) {
        questionContainer.textContent = storedQuestion;
    } else {
        fetch('questions_daily.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to load questions: ' + response.statusText);
                }
                return response.json();
            })
            .then(data => {
                const firstQuestion = data.questions[0] || "What are three positive moments you experienced this week?";
                questionContainer.textContent = firstQuestion;
                localStorage.setItem('reflectionQuestion', firstQuestion);
            })
            .catch(error => {
                console.error('Error fetching the questions:', error);
                questionContainer.textContent = "Unable to load the prompt of the day.";
            });
    }

    const submitButton = document.getElementById('submit-button');
    const userInput = document.getElementById('userInput');

    document.getElementById('change-prompt-button').addEventListener('click', () => {
        window.location.href = "reflection_page_daily.html";
    });

    submitButton.addEventListener('click', () => {
        const userAnswer = userInput.value.trim();
        if (userAnswer) {
            console.log(`Reflection saved: ${userAnswer}`);
            saveEntry();
            userInput.value = '';
            // alert('Your reflection has been saved!');
        } else {
            alert('Please write something before submitting!');
        }
    });
});

async function saveEntry({ text, image }) {
    const prompt = document.getElementById("question-container").textContent;
    const entry = text;
    const date = new Date().setHours(0, 0, 0, 0); // Same date logic

    try {
        const response = await fetch(`${API_BASE_URL}/journal`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                sessionID,
                username,
                prompt,
                entry,
                date,
                image, // optional, only if you have drawings
            }),
        });

        const data = await response.json();

        if (response.status === 200) {
            location.href = "reflection_page_momo_talk.html"; // redirect after success
        } else if (response.status === 301) {
            alert("You've already completed a journal entry today!");
            location.reload();
        } else {
            alert("Error saving to database.");
        }
    } catch (err) {
        console.error("Error uploading journal entry:", err);
        alert("Failed to upload journal entry...");
    }
}



