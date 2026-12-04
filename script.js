
// Google Apps Script URL
let db_url = "https://script.google.com/macros/s/AKfycbymDUOmD6_KUtwnLfiBwBkDu5Zdbq8tkYGM-sn7E-sNeddreOCip5GzpoqQ3ifjGTEw/exec";

// Upcoming Events
let events = [
    {
        name: "Tech Hackathon",
        date: "15 January 2027",
        description: "A coding competition for students."
    },
    {
        name: "Cultural Fest",
        date: "20 January 2027",
        description: "A celebration of music, dance and culture."
    },
    {
        name: "AI Workshop",
        date: "25 January 2027",
        description: "Learn about Artificial Intelligence."
    }
];

// Display Events Dynamically
let eventList = document.getElementById("event-list");
let eventSelect = document.getElementById("event_select");

events.forEach(event => {
    let card = document.createElement("div");
    card.className = "event-card";

    let title = document.createElement("h3");
    title.textContent = event.name;

    let date = document.createElement("p");
    date.textContent = "Date: " + event.date;

    let description = document.createElement("p");
    description.textContent = event.description;

    card.append(title, date, description);
    eventList.appendChild(card);

    let option = document.createElement("option");
    option.value = event.name;
    option.textContent = event.name;
    eventSelect.appendChild(option);
});

// Admin Login - Show When Clicked
let adminLink = document.querySelector('a[href="#admin-login"]');

adminLink.addEventListener("click", function() {
    document.getElementById("admin-login").style.display = "block";
    document.getElementById("admin-dashboard").style.display = "none";
});

// Generate Unique Registration ID
function generateRegistrationID() {
    return "REG-" + Date.now() + "-" +
        Math.floor(Math.random() * 1000);
}

// Event Registration
let registrationForm = document.getElementById("registration-form");

registrationForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    let name = document.getElementById("name_input").value.trim();
    let email = document.getElementById("email_input").value.trim();
    let phone = document.getElementById("phone_input").value.trim();
    let selectedEvent = eventSelect.value;

    if (!name || !email || !phone || !selectedEvent) {
        alert("Please fill in all fields.");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Please enter a valid email.");
        return;
    }

    if (!/^\d{10}$/.test(phone)) {
        alert("Please enter a valid 10-digit phone number.");
        return;
    }

    let registrationID = generateRegistrationID();

    try {
        let response = await fetch(db_url, {
            method: "POST",
            headers: {
                "Content-Type": "text/plain; charset=utf-8"
            },
            body: JSON.stringify({
                action: "register",
                registrationId: registrationID,
                name: name,
                email: email,
                phone: phone,
                event: selectedEvent
            })
        });

        let result = await response.json();

        if (result.success) {
            alert("Registration Successful!\nYour Registration ID is: " + registrationID);

            registrationForm.reset();
        } else {
            alert(result.message);
        }

    } catch (error) {
        console.error(error);
        alert("Registration failed. Please try again.");
    }
});

// Admin Login
let adminToken = "";
let adminForm = document.getElementById("admin-form");

adminForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    let username = document.getElementById("input_username").value;
    let password = document.getElementById("input_password").value;

    try {
        let response = await fetch(db_url, {
            method: "POST",
            headers: {
                "Content-Type": "text/plain; charset=utf-8"
            },
            body: JSON.stringify({
                action: "login",
                username: username,
                password: password
            })
        });

        let result = await response.json();

        if (result.success) {
            alert("Login Successful!");

            adminToken = result.token;

            document.getElementById("admin-login").style.display = "none";
            document.getElementById("admin-dashboard").style.display = "block";

            getRegistrations();
        } else {
            alert(result.message);
        }

    } catch (error) {
        console.error(error);
        alert("Login failed. Please try again.");
    }
});

// Display Registration Records
async function getRegistrations() {
    try {
        let response = await fetch(db_url, {
            method: "POST",
            headers: {
                "Content-Type": "text/plain; charset=utf-8"
            },
            body: JSON.stringify({
                action: "getRegistrations",
                token: adminToken
            })
        });

        let result = await response.json();

        if (!result.success) {
            alert(result.message);
            return;
        }

        let records = document.getElementById("registration-records");
        records.innerHTML = "";

        result.registrations.forEach(registration => {
            let card = document.createElement("div");
            card.className = "registration-card";

            let details = [
                "Registration ID: " + registration.registrationId,
                "Name: " + registration.name,
                "Email: " + registration.email,
                "Phone: " + registration.phone,
                "Event: " + registration.event,
                "Date: " + registration.date,
                "Time: " + registration.time
            ];

            details.forEach(detail => {
                let paragraph = document.createElement("p");
                paragraph.textContent = detail;
                card.appendChild(paragraph);
            });

            records.appendChild(card);
        });

    } catch (error) {
        console.error(error);
        alert("Unable to fetch registration records.");
    }
}

// Light and Dark Theme
let themeButton = document.getElementById("toggle-theme");

// Load Saved Theme
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-theme");
    themeButton.textContent = "Light Mode";
}

// Change Theme
themeButton.addEventListener("click", function() {
    document.body.classList.toggle("dark-theme");

    if (document.body.classList.contains("dark-theme")) {
        localStorage.setItem("theme", "dark");
        themeButton.textContent = "Light Mode";
    } else {
        localStorage.setItem("theme", "light");
        themeButton.textContent = "Dark Mode";
    }
});
