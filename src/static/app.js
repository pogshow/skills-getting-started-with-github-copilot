document.addEventListener("DOMContentLoaded", () => {
const activitiesList = document.getElementById("activities-list");
const activitySelect = document.getElementById("activity");
const signupForm = document.getElementById("signup-form");
const messageDiv = document.getElementById("message");
function showMessage(text, type) {
messageDiv.textContent = text;
messageDiv.className = type;
messageDiv.classList.remove("hidden");
setTimeout(() => {
messageDiv.classList.add("hidden");
}, 5000);
}
async function fetchActivities() {
try {
const response = await fetch("/activities");
const activities = await response.json();
activitiesList.innerHTML = "";
activitySelect.innerHTML = '<option value="">-- Select an activity --</option>';
Object.entries(activities).forEach(([name, details]) => {
const activityCard = document.createElement("div");
activityCard.className = "activity-card";
const spotsLeft = details.max_participants - details.participants.length;
activityCard.innerHTML = `
<h4>${name}</h4>
<p>${details.description}</p>
<p><strong>Schedule:</strong> ${details.schedule}</p>
<p><strong>Availability:</strong> ${spotsLeft} spots left</p>
<div class="participants-section">
<h5>Participants</h5>
<ul class="participants-list"></ul>
</div>
`;
const list = activityCard.querySelector(".participants-list");
if (details.participants.length === 0) {
const empty = document.createElement("li");
empty.className = "no-participants";
empty.textContent = "No participants yet";
list.appendChild(empty);
} else {
details.participants.forEach((email) => {
const item = document.createElement("li");
const label = document.createElement("span");
label.textContent = email;
const deleteBtn = document.createElement("button");
deleteBtn.className = "delete-btn";
deleteBtn.type = "button";
deleteBtn.title = "Unregister " + email;
deleteBtn.textContent = "\u274C";
deleteBtn.addEventListener("click", () => unregister(name, email));
item.appendChild(label);
item.appendChild(deleteBtn);
list.appendChild(item);
});
}
activitiesList.appendChild(activityCard);
const option = document.createElement("option");
option.value = name;
option.textContent = name;
activitySelect.appendChild(option);
});
} catch (error) {
activitiesList.innerHTML = "<p>Failed to load activities. Please try again later.</p>";
console.error("Error fetching activities:", error);
}
}
async function unregister(activity, email) {
try {
const response = await fetch(
`/activities/${encodeURIComponent(activity)}/unregister?email=${encodeURIComponent(email)}`,
{
method: "DELETE",
}
);
const result = await response.json();
if (response.ok) {
showMessage(result.message, "success");
fetchActivities();
} else {
showMessage(result.detail || "An error occurred", "error");
}
} catch (error) {
showMessage("Failed to unregister. Please try again.", "error");
console.error("Error unregistering:", error);
}
}
signupForm.addEventListener("submit", async (event) => {
event.preventDefault();
const email = document.getElementById("email").value;
const activity = document.getElementById("activity").value;
try {
const response = await fetch(
`/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`,
{
method: "POST",
}
);
const result = await response.json();
if (response.ok) {
showMessage(result.message, "success");
signupForm.reset();
fetchActivities();
} else {
showMessage(result.detail || "An error occurred", "error");
}
} catch (error) {
showMessage("Failed to sign up. Please try again.", "error");
console.error("Error signing up:", error);
}
});
fetchActivities();
});
