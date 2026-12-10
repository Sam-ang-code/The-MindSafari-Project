// Login_teacherpage.js
(function () {
  function uid() {
    return Array.from(crypto.getRandomValues(new Uint8Array(12)))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");
  }

  document.getElementById("startButton")?.addEventListener("click", () => {
    const name = (document.getElementById("inputName")?.value || "").trim();
    if (!name) {
      alert("Please enter your name");
      return;
    }

    localStorage.setItem("teacherSessionID", uid());
    localStorage.setItem("teacherName", name);
    localStorage.setItem("role", "teacher");

    window.location.href = "teacherEntryPage.html";
  });
})();
