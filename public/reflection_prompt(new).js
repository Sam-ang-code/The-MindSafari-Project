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

async function saveEntry() {
    // Get token for authorisation - IMPORTANT !!!
    const token = localStorage.getItem("token");
    // Get data to be stored in DB
    const userId = localStorage.getItem("userId");
    const prompt = document.getElementById('question-container').textContent;
    const entry = document.getElementById("userInput").value;
    // Clarify how journal entries will work - only one prompt per day?
    const date = new Date().setHours(0, 0, 0, 0);

    try {
        const API_URL = "https://service-beta-mindsafari-549946783336.us-central1.run.app";

        const response = await fetch(`${API_URL}/journal`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ token, userId, prompt, entry, date }),
        });        

        const data = await response.json();
        if (response.status === 200) {
            alert("Journal entry saved to DB");
            return location.href = "reflection_page_momo_talk.html";
        }
        else if (response.status === 301) {
            alert("You've already completed a journal entry today! Please try some other activities :) ");
            return location.reload();
        } 
        else {
            alert("Error with saving to database.");
        }
    } catch (err) {
        alert("error with uploading journal entry...");
    }
}

