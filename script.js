// ==========================================
// SCHOLARSHIP ELIGIBILITY CHECKER
// ==========================================

let applicants = JSON.parse(
    localStorage.getItem("scholarshipApplicants") || "[]"
);

const thresholds = {
    "Academic Scholarship": 95,
    "Merit Scholarship": 90,
    "General Scholarship": 85
};

// Each scholarship has its own requirements.
// These are sample project requirements.
const scholarshipRequirements = {
    "Academic Scholarship": [
        { id: "goodMoral", label: "Good Moral Certificate" },
        { id: "enrolled", label: "Currently Enrolled" },
        { id: "noFailing", label: "No Failing Grades" }
    ],
    "Merit Scholarship": [
        { id: "goodMoral", label: "Good Moral Certificate" },
        { id: "enrolled", label: "Currently Enrolled" },
        { id: "noFailing", label: "No Failing Grades" }
    ],
    "General Scholarship": [
        { id: "goodMoral", label: "Good Moral Certificate" },
        { id: "enrolled", label: "Currently Enrolled" },
        { id: "indigency", label: "Certificate of Indigency" }
    ]
};

const majors = {
    "BS Business Administration": [
        "Operations Management",
        "Financial Management"
    ],
    "BS Mathematics": [
        "Computer Information Technology",
        "Pure Mathematics",
        "Statistics"
    ],
    "Bachelor of Industrial Technology": [
        "Automotive",
        "Drafting",
        "Electrical",
        "Electronics",
        "Food Service Management",
        "Garments",
        "Fashion and Design",
        "Mechanical Technology"
    ]
};


// ==========================================
// LIVE DATE AND TIME (PHILIPPINE TIME)
// ==========================================

function updateDateTime() {
    const now = new Date();
    const dateElement = document.getElementById("currentDate");
    const timeElement = document.getElementById("currentTime");

    if (!dateElement || !timeElement) return;

    dateElement.textContent = new Intl.DateTimeFormat("en-PH", {
        timeZone: "Asia/Manila",
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    }).format(now);

    timeElement.textContent = new Intl.DateTimeFormat("en-PH", {
        timeZone: "Asia/Manila",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    }).format(now);
}

updateDateTime();
setInterval(updateDateTime, 1000);

// ==========================================
// OPENING SCREEN
// ==========================================

function startSystem() {
    const intro = document.getElementById("introScreen");
    const button = document.getElementById("startButton");
    const loading = document.getElementById("loadingText");

    button.disabled = true;
    button.textContent = "STARTING...";
    intro.classList.add("leaving");

    const messages = [
        "Lighting the lantern...",
        "Preparing scholarship portal...",
        "Loading application records...",
        "Welcome!"
    ];

    let count = 0;
    loading.textContent = messages[count];

    const interval = setInterval(() => {
        count++;

        if (count < messages.length) {
            loading.textContent = messages[count];
        } else {
            clearInterval(interval);
            document.getElementById("mainApp").classList.remove("hidden");
            intro.remove();

            updateDashboard();
            renderRecords();
            renderRanking();
            renderReports();
        }
    }, 550);
}

// ==========================================
// NAVIGATION
// ==========================================

function showSection(sectionId) {
    document.querySelectorAll(".section").forEach(section => {
        section.classList.remove("active");
    });

    document.querySelectorAll(".sidebar button").forEach(button => {
        button.classList.remove("active");
    });

    const target = document.getElementById(sectionId);

    if (target) {
        target.classList.add("active");
    }

    document.querySelectorAll(".sidebar button").forEach(button => {
        if (button.getAttribute("onclick")?.includes(sectionId)) {
            button.classList.add("active");
        }
    });

    if (sectionId === "dashboard") updateDashboard();
    if (sectionId === "records") renderRecords();
    if (sectionId === "ranking") renderRanking();
    if (sectionId === "reports") renderReports();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// ==========================================
// COURSE AND MAJOR SELECTION
// ==========================================

document.getElementById("course").addEventListener("change", function () {
    const course = this.value;
    const majorGroup = document.getElementById("majorGroup");
    const majorSelect = document.getElementById("major");

    majorSelect.innerHTML = '<option value="">Select Major</option>';

    if (majors[course]) {
        majorGroup.style.display = "block";

        majors[course].forEach(major => {
            const option = document.createElement("option");
            option.value = major;
            option.textContent = major;
            majorSelect.appendChild(option);
        });

        majorSelect.required = true;
    } else {
        majorGroup.style.display = "none";
        majorSelect.required = false;
        majorSelect.value = "";
    }
});

// ==========================================
// SCHOLARSHIP REQUIREMENTS
// ==========================================

document.getElementById("category").addEventListener("change", function () {
    displayRequirements(this.value);
});

function displayRequirements(category, savedValues = {}) {
    const area = document.getElementById("requirementsArea");
    area.innerHTML = "";

    const requirements = scholarshipRequirements[category];

    if (!requirements) {
        area.innerHTML = `
            <p class="empty-message">
                Choose a scholarship category to see its requirements.
            </p>`;
        return;
    }

    requirements.forEach(requirement => {
        const row = document.createElement("div");
        row.className = "requirement-row";

        const label = document.createElement("label");
        label.textContent = requirement.label;

        const select = document.createElement("select");
        select.id = "req_" + requirement.id;
        select.required = true;

        const options = [
            { value: "", text: "Select" },
            { value: "Yes", text: "Yes" },
            { value: "No", text: "No" }
        ];

        options.forEach(item => {
            const option = document.createElement("option");
            option.value = item.value;
            option.textContent = item.text;
            select.appendChild(option);
        });

        if (savedValues[requirement.id]) {
            select.value = savedValues[requirement.id];
        }

        row.appendChild(label);
        row.appendChild(select);
        area.appendChild(row);
    });
}

function getRequirementAnswers(category) {
    const answers = {};
    const requirements = scholarshipRequirements[category] || [];

    requirements.forEach(requirement => {
        const field = document.getElementById("req_" + requirement.id);
        answers[requirement.id] = field ? field.value : "";
    });

    return answers;
}

// ==========================================
// ELIGIBILITY EVALUATION
// ==========================================

function evaluateApplicant(applicant) {
    const minimum = thresholds[applicant.category];
    const unmet = [];

    if (Number(applicant.average) < minimum) {
        unmet.push(
            `Minimum General Average: ${minimum}% required. Applicant has ${applicant.average}%.`
        );
    }

    const requirements =
        scholarshipRequirements[applicant.category] || [];

    requirements.forEach(requirement => {
        if (applicant.requirements[requirement.id] !== "Yes") {
            unmet.push(requirement.label + " is required.");
        }
    });

    return {
        eligible: unmet.length === 0,
        unmet: unmet
    };
}

// ==========================================
// FORM SUBMISSION
// ==========================================

function showSuccessNotification(message) {
    const notification = document.getElementById("successNotification");
    if (!notification) return;

    notification.textContent = message;
    notification.classList.remove("hidden");
    notification.classList.add("show");

    clearTimeout(window.successNotificationTimer);
    window.successNotificationTimer = setTimeout(() => {
        notification.classList.remove("show");
        setTimeout(() => notification.classList.add("hidden"), 300);
    }, 3500);
}

document.getElementById("applicantForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const editIndex = Number(document.getElementById("editIndex").value);
    const fullname = document.getElementById("fullname").value.trim();
    const studentId = document.getElementById("studentId").value.trim().toUpperCase();
    const course = document.getElementById("course").value;
    const major = document.getElementById("major").value;
    const category = document.getElementById("category").value;
    const average = Number(document.getElementById("average").value);

    // Validate student ID
    if (!/^26-LN-\d{4}$/.test(studentId)) {
        alert("Invalid Student ID. Use this format: 26-LN-0000");
        return;
    }

    // Validate average
    if (average < 0 || average > 100) {
        alert("General Average must be between 0 and 100.");
        return;
    }

    // Validate duplicate ID
    const duplicate = applicants.some((applicant, index) =>
        applicant.studentId === studentId && index !== editIndex
    );

    if (duplicate) {
        alert("This Student ID is already registered.");
        return;
    }

    // Validate major selection
    if (majors[course] && !major) {
        alert("Please select a major or specialization.");
        return;
    }

    const requirements = getRequirementAnswers(category);
    const hasIncomplete = Object.values(requirements).some(value => !value);

    if (hasIncomplete) {
        alert("Please answer all scholarship requirements.");
        return;
    }

    const existingApplicant =
        editIndex >= 0 ? applicants[editIndex] : null;

    // Record the exact submission date and time for new applications.
    // Editing an existing record keeps its original submission timestamp.
    const submittedAt = existingApplicant && existingApplicant.submittedAt
        ? existingApplicant.submittedAt
        : existingApplicant
            ? new Date().toISOString()
            : new Date().toISOString();

    const applicant = {
        fullname,
        studentId,
        course,
        major: major || "",
        category,
        average,
        requirements,
        status: existingApplicant ? existingApplicant.status : "Pending",
        date: existingApplicant ? existingApplicant.date : new Date().toLocaleDateString("en-PH"),
        submittedAt
    };

    const evaluation = evaluateApplicant(applicant);
    applicant.result = evaluation.eligible ? "Eligible" : "Not Eligible";
    applicant.unmet = evaluation.unmet;

    if (editIndex >= 0 && applicants[editIndex]) {
        applicants[editIndex] = applicant;
        showSuccessNotification("Applicant record updated successfully!");
    } else {
        applicants.push(applicant);
        const submittedDateTime = formatSubmissionDateTime(applicant.submittedAt);
        showSuccessNotification(`Applicant registered successfully! Submitted: ${submittedDateTime}`);
    }

    saveData();
    displayResult(applicant);

    this.reset();
    document.getElementById("editIndex").value = "-1";
    document.getElementById("formTitle").textContent = "Applicant Registration";
    document.getElementById("submitButton").textContent = "Evaluate Application";
    document.getElementById("majorGroup").style.display = "none";
    document.getElementById("major").required = false;
    document.getElementById("requirementsArea").innerHTML =
        '<p class="empty-message">Choose a scholarship category to see its requirements.</p>';
});

// ==========================================
// DISPLAY RESULT
// ==========================================

function formatSubmissionDateTime(value) {
    if (!value) return "Not available";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Not available";
    return date.toLocaleString("en-PH", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    });
}

function displayResult(applicant) {
    const box = document.getElementById("resultBox");

    box.classList.remove("hidden", "result-eligible", "result-not");

    const isEligible = applicant.result === "Eligible";
    box.classList.add(isEligible ? "result-eligible" : "result-not");

    let unmetHTML = "";

    if (applicant.unmet.length > 0) {
        unmetHTML = `
            <h4>Unmet Requirements:</h4>
            <ul>
                ${applicant.unmet.map(item => `<li>${escapeHTML(item)}</li>`).join("")}
            </ul>
        `;
    }

    box.innerHTML = `
        <h3>${isEligible ? "✓ ELIGIBLE" : "✕ NOT ELIGIBLE"}</h3>
        <p><strong>Applicant:</strong> ${escapeHTML(applicant.fullname)}</p>
        <p><strong>Scholarship:</strong> ${escapeHTML(applicant.category)}</p>
        <p><strong>General Average:</strong> ${applicant.average}%</p>
        ${unmetHTML}
    `;

    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ==========================================
// SAVE DATA
// ==========================================

function saveData() {
    localStorage.setItem(
        "scholarshipApplicants",
        JSON.stringify(applicants)
    );

    updateDashboard();
    renderRecords();
    renderRanking();
    renderReports();
}

// ==========================================
// DASHBOARD
// ==========================================

function updateDashboard() {
    const total = applicants.length;
    const eligible = applicants.filter(a => a.result === "Eligible").length;
    const notEligible = applicants.filter(a => a.result === "Not Eligible").length;
    const pending = applicants.filter(a => a.status === "Pending").length;

    document.getElementById("totalApplicants").textContent = total;
    document.getElementById("eligibleCount").textContent = eligible;
    document.getElementById("notEligibleCount").textContent = notEligible;
    document.getElementById("pendingCount").textContent = pending;

    document.getElementById("reportTotal").textContent = total;
    document.getElementById("reportEligible").textContent = eligible;
    document.getElementById("reportNotEligible").textContent = notEligible;
}

// ==========================================
// APPLICANT RECORDS
// ==========================================

function renderRecords() {
    const body = document.getElementById("recordsBody");
    if (!body) return;

    const search = (document.getElementById("searchInput")?.value || "")
        .toLowerCase();

    const filter = document.getElementById("filterStatus")?.value || "All";

    const filtered = applicants
        .map((applicant, index) => ({ applicant, index }))
        .filter(item => {
            const a = item.applicant;

            const matchesSearch =
                a.fullname.toLowerCase().includes(search) ||
                a.studentId.toLowerCase().includes(search);

            const matchesFilter =
                filter === "All" || a.result === filter;

            return matchesSearch && matchesFilter;
        });

    if (filtered.length === 0) {
        body.innerHTML = `
            <tr><td colspan="9">No applicant records found.</td></tr>
        `;
        return;
    }

    body.innerHTML = filtered.map(item => {
        const a = item.applicant;
        const index = item.index;

        return `
            <tr>
                <td>${escapeHTML(a.studentId)}</td>
                <td>${escapeHTML(a.fullname)}</td>
                <td>${escapeHTML(a.course)}</td>
                <td>${escapeHTML(a.category)}</td>
                <td>${a.average}%</td>
                <td>
                    <span class="badge ${a.result === "Eligible" ? "badge-yes" : "badge-no"}">
                        ${escapeHTML(a.result)}
                    </span>
                </td>
                <td>${escapeHTML(formatSubmissionDateTime(a.submittedAt))}</td>
                <td>
                    <select onchange="changeStatus(${index}, this.value)">
                        ${["Pending", "Under Review", "Approved", "Rejected"].map(status => `
                            <option value="${status}" ${a.status === status ? "selected" : ""}>
                                ${status}
                            </option>
                        `).join("")}
                    </select>
                </td>
                <td>
                    <button class="action-btn" onclick="viewDetails(${index})">View</button>
                    <button class="action-btn" onclick="editApplicant(${index})">Edit</button>
                    <button class="action-btn delete" onclick="deleteApplicant(${index})">Delete</button>
                </td>
            </tr>
        `;
    }).join("");
}

// ==========================================
// CHANGE APPLICATION STATUS
// ==========================================

function changeStatus(index, status) {
    if (!applicants[index]) return;

    const allowedStatuses = [
        "Pending",
        "Under Review",
        "Approved",
        "Rejected"
    ];

    if (!allowedStatuses.includes(status)) return;

    applicants[index].status = status;
    saveData();
}

// ==========================================
// VIEW APPLICANT DETAILS
// ==========================================

function viewDetails(index) {
    const a = applicants[index];
    if (!a) return;

    const requirements = scholarshipRequirements[a.category] || [];

    const requirementsHTML = requirements.map(requirement => {
        const answer = a.requirements[requirement.id] || "Not answered";

        return `<li>${escapeHTML(requirement.label)}: <strong>${escapeHTML(answer)}</strong></li>`;
    }).join("");

    const unmetHTML = a.unmet.length
        ? `<ul>${a.unmet.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>`
        : "<p>None</p>";

    document.getElementById("detailsContent").innerHTML = `
        <p><strong>Full Name:</strong> ${escapeHTML(a.fullname)}</p>
        <p><strong>Student ID:</strong> ${escapeHTML(a.studentId)}</p>
        <p><strong>Program:</strong> ${escapeHTML(a.course)}</p>
        <p><strong>Major:</strong> ${escapeHTML(a.major || "N/A")}</p>
        <p><strong>Scholarship:</strong> ${escapeHTML(a.category)}</p>
        <p><strong>General Average:</strong> ${a.average}%</p>
        <p><strong>Eligibility:</strong> ${escapeHTML(a.result)}</p>
        <p><strong>Application Status:</strong> ${escapeHTML(a.status)}</p>
        <p><strong>Date Registered:</strong> ${escapeHTML(a.date)}</p>
        <p><strong>Submission Date &amp; Time:</strong> ${escapeHTML(formatSubmissionDateTime(a.submittedAt))}</p>
        <hr>
        <h3>Scholarship Requirements</h3>
        <ul>${requirementsHTML}</ul>
        <h3>Unmet Requirements</h3>
        ${unmetHTML}
    `;

    document.getElementById("detailsModal").classList.remove("hidden");
}

function closeDetails() {
    document.getElementById("detailsModal").classList.add("hidden");
}

// ==========================================
// EDIT APPLICANT
// ==========================================

function editApplicant(index) {
    const a = applicants[index];
    if (!a) return;

    showSection("registration");

    document.getElementById("editIndex").value = index;
    document.getElementById("fullname").value = a.fullname;
    document.getElementById("studentId").value = a.studentId;
    document.getElementById("course").value = a.course;

    document.getElementById("course").dispatchEvent(
        new Event("change")
    );

    document.getElementById("major").value = a.major || "";
    document.getElementById("category").value = a.category;

    displayRequirements(a.category, a.requirements);

    document.getElementById("average").value = a.average;
    document.getElementById("formTitle").textContent = "Edit Applicant";
    document.getElementById("submitButton").textContent = "Update Applicant";
    document.getElementById("resultBox").classList.add("hidden");

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// ==========================================
// DELETE APPLICANT
// ==========================================

function deleteApplicant(index) {
    const a = applicants[index];
    if (!a) return;

    if (confirm(`Delete the record of ${a.fullname}?`)) {
        applicants.splice(index, 1);
        saveData();
        alert("Applicant record deleted.");
    }
}

// ==========================================
// RANKING
// ==========================================

let activeRankingCategory = "Academic Scholarship";

function renderRanking(category = activeRankingCategory) {
    activeRankingCategory = category;

    const body = document.getElementById("rankingBody");
    if (!body) return;

    const minimum = thresholds[category] || 0;
    const summary = document.getElementById("rankingSummary");
    if (summary) {
        summary.textContent = `${category} · Minimum average: ${minimum}%`;
    }

    document.querySelectorAll(".ranking-tab").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.category === category
        );
    });

    const eligible = applicants
        .filter(a =>
            a.result === "Eligible" &&
            a.category === category &&
            Number(a.average) >= minimum
        )
        .sort((a, b) => Number(b.average) - Number(a.average));

    if (eligible.length === 0) {
        body.innerHTML = `
            <tr><td colspan="4">No eligible applicants in this category yet.</td></tr>
        `;
        return;
    }

    let previousAverage = null;
    let currentRank = 0;

    body.innerHTML = eligible.map((a, index) => {
        const average = Number(a.average);

        if (average !== previousAverage) {
            currentRank = index + 1;
            previousAverage = average;
        }

        return `
            <tr>
                <td>${currentRank}</td>
                <td>${escapeHTML(a.studentId)}</td>
                <td>${escapeHTML(a.fullname)}</td>
                <td>${average.toFixed(2)}%</td>
            </tr>
        `;
    }).join("");
}

// ==========================================
// REPORTS
// ==========================================

function renderReports() {
    const area = document.getElementById("unmetReport");
    if (!area) return;

    const withUnmet = applicants.filter(a => a.unmet.length > 0);

    if (withUnmet.length === 0) {
        area.innerHTML = "<p>No unmet requirements found.</p>";
        return;
    }

    area.innerHTML = withUnmet.map(a => `
        <div class="panel">
            <h3>${escapeHTML(a.fullname)}</h3>
            <p><strong>Student ID:</strong> ${escapeHTML(a.studentId)}</p>
            <p><strong>Category:</strong> ${escapeHTML(a.category)}</p>
            <p><strong>Result:</strong> ${escapeHTML(a.result)}</p>
            <ul>
                ${a.unmet.map(item => `<li>${escapeHTML(item)}</li>`).join("")}
            </ul>
        </div>
    `).join("");
}

// ==========================================
// RESET FORM
// ==========================================

function resetForm() {
    document.getElementById("editIndex").value = "-1";
    document.getElementById("formTitle").textContent = "Applicant Registration";
    document.getElementById("submitButton").textContent = "Evaluate Application";
    document.getElementById("majorGroup").style.display = "none";
    document.getElementById("major").required = false;

    document.getElementById("requirementsArea").innerHTML = `
        <p class="empty-message">
            Choose a scholarship category to see its requirements.
        </p>
    `;

    document.getElementById("resultBox").classList.add("hidden");
}

// ==========================================
// BASIC HTML ESCAPING
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

// ==========================================
// INITIAL DISPLAY
// ==========================================

updateDashboard();

// ==========================================
// INSTALL APP (PWA)
// ==========================================

let deferredInstallPrompt = null;

(function setupInstallButton() {
    const installButton = document.getElementById("installAppButton");
    if (!installButton) return;

    const isInstalled = window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true;

    if (isInstalled) {
        installButton.hidden = true;
        return;
    }

    // Keep the button visible so users can find installation instructions.
    installButton.hidden = false;

    window.addEventListener("beforeinstallprompt", event => {
        event.preventDefault();
        deferredInstallPrompt = event;
        installButton.textContent = "⬇ INSTALL APP";
    });

    window.addEventListener("appinstalled", () => {
        deferredInstallPrompt = null;
        installButton.hidden = true;
    });

    installButton.addEventListener("click", async () => {
        if (deferredInstallPrompt) {
            deferredInstallPrompt.prompt();
            await deferredInstallPrompt.userChoice;
            deferredInstallPrompt = null;
            return;
        }

        alert(
            "To install this app on Android:\n\n" +
            "1. Open this website using Google Chrome.\n" +
            "2. Tap the three dots (⋮) in Chrome.\n" +
            "3. Choose 'Install app' or 'Add to Home screen'.\n\n" +
            "If the option is missing, make sure the website is deployed using HTTPS and then reload the page."
        );
    });
})();
