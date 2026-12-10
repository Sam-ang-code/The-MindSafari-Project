const API_BASE_URL = "https://service-beta-mindsafari-549946783336.us-central1.run.app"; // update your URL
const sessionID = localStorage.getItem("sessionID");
const username = localStorage.getItem("username");

//colors based on mood
const moodColors = {
  neutral: "gray",
  happy: "yellow",
  sad: "blue",
  angry: "red",
  disgust: "green",
  scared: "purple",
};

//month
const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

const monthYearEl = document.getElementById("monthYear");
const daysEl = document.querySelector(".days");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const moodSelect = document.getElementById("mood-select");
const moodInfo = document.getElementById("mood-info");

document.addEventListener("DOMContentLoaded", () => {
  renderCalendar(currentMonth, currentYear);
});

//render calendar
async function renderCalendar(month, year) {
  const token = localStorage.getItem("token"); // get auth token
  
  const firstDay = new Date(year, month, 1).getDay(); //day of the week
  const lastDate = new Date(year, month + 1, 0).getDate(); // last date of the month
  monthYearEl.textContent = `${monthNames[month]} ${year}`;
  daysEl.innerHTML = "";

  // Empty slots at START of calendar
  for (let i = 0; i < firstDay; i++) {
    const emptyDiv = document.createElement("div");
    daysEl.appendChild(emptyDiv);
  }

  // FETCH ALL ENTRIES FROM THIS MONTH
  const hasEntry = [];

  try {
    const response = await fetch(`${API_BASE_URL}/monthlyEntries`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sessionID, username, year, month })
    });
  
    const monthlyEntries = await response.json(); // ✅ ADD THIS LINE
  
    monthlyEntries.forEach(entry => {
      const date = new Date(entry.date);
      const dayVal = date.getDate();
      hasEntry.push(dayVal);
    });
  } catch (err) {
    alert(`error in monthly fetch: ${err}`);
  }
  
  // Add days of the month
  for (let day = 1; day <= lastDate; day++) {
    const dayDiv = document.createElement("div");
    dayDiv.textContent = day;

    // FROM PREV ITERATION ; 
    // switch to this if we want moods displayed on past entries page as well
    // const dateKey = new Date(year, month, day).toLocaleDateString();
    // const storedMood = localStorage.getItem(dateKey);
    // if (storedMood) {

    // }

    // Check if there is an entry for this day:
    if (hasEntry.includes(day)) {
      // indicate there is an entry :
      dayDiv.style.backgroundColor = "#A6D8D4" || "transparent";
      // add hover effects specifically for these bubbles
      dayDiv.addEventListener('mouseover', () => {
        dayDiv.style.color = "white";
        dayDiv.style.cursor = "pointer";
      })
      
      dayDiv.addEventListener('mouseout', () => {
        dayDiv.style.color = "#555";
        dayDiv.style.cursor = "default";
      })
      // add redirect
      dayDiv.addEventListener('click', () =>{
        //alert("redirect based on calendar date");
        window.location.href = `view_entry.html?year=${year}&month=${month}&day=${day}`;
      })
    }
    // always append
    daysEl.appendChild(dayDiv);
  }
  
  // Add remaining grids in the month
  const totalCells = 42;
  const usedCells = firstDay + lastDate;
  const emptyCells = totalCells - usedCells;

  for (let i = 0; i < emptyCells; i++) {
    const emptyDiv = document.createElement("div");
    daysEl.appendChild(emptyDiv);
  }

}

//previous or next month
async function changeMonth(step) {
  // Disable buttons to prevent multiple rapid clicks
  prevBtn.disabled = true;
  nextBtn.disabled = true;

  currentMonth += step;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  } else if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }

  await renderCalendar(currentMonth, currentYear);

  // Re-enable buttons after rendering is complete
  prevBtn.disabled = false;
  nextBtn.disabled = false;
}

prevBtn.addEventListener("click", () => changeMonth(-1));
nextBtn.addEventListener("click", () => changeMonth(1));


//initialize calendar
// renderCalendar(currentMonth, currentYear);
// renderPastEntries(currentMonth, currentYear);

async function fetchMoods(month, year) {
  try {
    const token = localStorage.getItem("authToken");
    const response = await fetch(`/moods?month=${month + 1}&year=${year}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch moods");
    }
    const moods = await response.json();
    return moods.reduce((acc, moodEntry) => {
      acc[moodEntry.date] = moodEntry.mood;
      return acc;
    }, {});
  } catch (error) {
    console.error("Error fetching moods:", error);
    return {};
  }
}

async function saveMood(date, mood) {
  try {
    const token = localStorage.getItem("authToken");
    const response = await fetch("/mood", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ mood, description: "", date }),
    });
    if (!response.ok) {
      throw new Error("Failed to save mood");
    }
    //alert("Mood saved successfully!");
  } catch (error) {
    console.error("Error saving mood:", error);
    alert("Failed to save mood.");
  }
}

// Currently gets all past entries written by the user - not linked to the date
// system yet !!!
async function getPastEntries() {
  const token = localStorage.getItem("token");
  // const userId = localStorage.getItem("userId");
  
  try {
    const response = await fetch(`${API_BASE_URL}/journal`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sessionID, username })
    });
    
    const entries = await response.json();
    // alert(entries.toString());
    entries.forEach(item => {
      alert(item.entry);
      alert(item.date);
    })

    return entries;


  } catch (err) {
    alert(err);
    alert ("failed to retrieve journal entries");
    
  }
}