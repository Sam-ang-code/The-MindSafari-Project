const API_BASE_URL = "https://service-beta-mindsafari-549946783336.australia-southeast1.run.app"; // update
const sessionID = localStorage.getItem("sessionID");
const username = localStorage.getItem("username");

const months = ['January', 'February', 'March', 
  'April', 'May', 'June', 'July', 
  'August', 'September', 'October', 
  'November', 'December'];

document.addEventListener("DOMContentLoaded", () => {
getJournalEntry();
})

document.getElementById("back-btn").addEventListener("click", () => {
window.location.href = "./reflection_page_past_entries.html"
})

async function getJournalEntry() {
    const urlParams = new URLSearchParams(window.location.search);
    const year = urlParams.get("year");
    let month = urlParams.get("month");
    const day = urlParams.get("day");
  
    month = parseInt(month); // convert to number
    if (!isNaN(month)) {
      month -= 1; // fix for zero-indexed months
    }
  
    try {
        const response = await fetch(`${API_BASE_URL}/dailyEntry/${year}/${month}/${day}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ sessionID, username }),
        });
  
        const journalEntry = await response.json();
  
        if (response.ok) {
            if (journalEntry) {
                // Now populate the page
                document.getElementById("entry-date").textContent = `${day} ${months[month]} ${year}`;
                document.getElementById("entry-prompt").textContent = journalEntry.prompt || "";
                document.getElementById("entry-text").textContent = journalEntry.entry || "";
  
                if (journalEntry.image) {
                    document.getElementById("drawing").src = journalEntry.image;
                }
            } else {
                alert("No journal entry found for this day!");
            }
        } else {
            console.error("Failed to load journal entry:", journalEntry.message);
        }
    } catch (err) {
        alert("Error loading journal entry: " + err);
    }
  }
  