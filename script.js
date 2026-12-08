
const form = document.getElementById("project-form");
const steps = document.querySelectorAll(".form-step");

const nextBtn = document.getElementById("next-btn");
const prevBtn = document.getElementById("prev-btn");
const submitBtn = document.getElementById("submit-btn");

const progressFill = document.getElementById("progress-fill");
const stepLabel = document.getElementById("step-label");
const progressPercent = document.getElementById("progress-percent");

const result = document.getElementById("result");
const estimatorCard = document.querySelector(".estimator-card");

let currentStep = 0;
const totalSteps = steps.length;

// Indicative prototype pricing assumptions in INR.
// These are not official Cynbit prices.
const projectPricing = {
    "Website": 15000,
    "E-commerce": 30000,
    "Mobile App": 40000,
    "AI Automation": 35000,
    "Custom Software": 45000
};

const featurePricing = {
    "User Authentication": 3000,
    "Admin Dashboard": 5000,
    "Payment Gateway": 6000,
    "Database Integration": 4000,
    "AI Chatbot": 8000,
    "API Integration": 4000,
    "Analytics": 3000,
    "Notifications": 2000
};

function getValue(name) {
    const selected = form.querySelector(
        `input[name="${name}"]:checked`
    );
    return selected ? selected.value : "";
}

function getSelectedFeatures() {
    return Array.from(
        form.querySelectorAll('input[name="features"]:checked')
    ).map(input => input.value);
}

// Validate the current step before moving forward.
function validateStep() {
    const activeStep = steps[currentStep];
    const requiredInputs = activeStep.querySelectorAll(
        "input[required]"
    );

    for (const input of requiredInputs) {
        if (!input.checkValidity()) {
            input.reportValidity();
            return false;
        }
    }

    return true;
}

// Update progress bar and navigation buttons.
function updateStep() {
    steps.forEach((step, index) => {
        step.classList.toggle("active", index === currentStep);
    });

    const progress = ((currentStep + 1) / totalSteps) * 100;

    progressFill.style.width = `${progress}%`;
    stepLabel.textContent = `STEP ${currentStep + 1} OF ${totalSteps}`;
    progressPercent.textContent = `${progress}% completed`;

    prevBtn.hidden = currentStep === 0;
    nextBtn.hidden = currentStep === totalSteps - 1;
    submitBtn.hidden = currentStep !== totalSteps - 1;
}

nextBtn.addEventListener("click", () => {
    if (!validateStep()) return;

    if (currentStep < totalSteps - 1) {
        currentStep++;
        updateStep();
    }
});

prevBtn.addEventListener("click", () => {
    if (currentStep > 0) {
        currentStep--;
        updateStep();
    }
});

// Calculate an illustrative cost range.
function calculateEstimate(project, features) {
    let base = projectPricing[project] || 15000;

    let additionalCost = 0;

    features.forEach(feature => {
        additionalCost += featurePricing[feature] || 0;
    });

    const total = base + additionalCost;

    const minimum = Math.round(total * 0.9);
    const maximum = Math.round(total * 1.2);

    return {
        minimum,
        maximum
    };
}

// Format numbers as Indian Rupees.
function formatCurrency(amount) {
    return "₹" + amount.toLocaleString("en-IN");
}

// Display a summary row safely.
function addSummaryRow(container, heading, value) {
    const row = document.createElement("div");
    row.className = "summary-row";

    const label = document.createElement("small");
    label.textContent = heading;

    const content = document.createElement("strong");
    content.textContent = value || "Not provided";

    row.append(label, content);
    container.appendChild(row);
}

// Generate the final project brief.
function generateBrief() {
    const project = getValue("project");
    const features = getSelectedFeatures();
    const budget = getValue("budget");
    const timeline = getValue("timeline");

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const description = document.getElementById("description").value.trim();

    const estimate = calculateEstimate(project, features);

    const summary = document.getElementById("summary-content");

    summary.replaceChildren();

    addSummaryRow(summary, "Client Name", name);
    addSummaryRow(summary, "Email Address", email);
    addSummaryRow(summary, "Phone Number", phone || "Not provided");
    addSummaryRow(summary, "Project Type", project);
    addSummaryRow(
        summary,
        "Required Features",
        features.length ? features.join(", ") : "No additional features selected"
    );
    addSummaryRow(summary, "Selected Budget", budget);
    addSummaryRow(summary, "Preferred Timeline", timeline);
    addSummaryRow(summary, "Project Description", description || "Not provided");

    document.getElementById("estimated-budget").textContent =
        `${formatCurrency(estimate.minimum)} – ${formatCurrency(estimate.maximum)}`;

    document.getElementById("estimated-timeline").textContent =
        `Your preferred timeline: ${timeline}`;

    form.hidden = true;
    document.querySelector(".progress-section").hidden = true;
    result.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    // Save the generated brief for the download button.
    window.generatedBrief = {
        name,
        email,
        phone,
        project,
        features,
        budget,
        timeline,
        description,
        estimate
    };
}

// Final form submission.
form.addEventListener("submit", event => {
    event.preventDefault();

    if (!validateStep()) return;

    generateBrief();
});

// Download the project brief.
document.getElementById("download-btn").addEventListener("click", () => {
    const data = window.generatedBrief;

    if (!data) return;

    const content = `
CYNBIT - PROJECT DISCOVERY BRIEF
================================

CLIENT DETAILS
Name: ${data.name}
Email: ${data.email}
Phone: ${data.phone || "Not provided"}

PROJECT DETAILS
Project Type: ${data.project}
Features: ${data.features.join(", ") || "None selected"}
Selected Budget: ${data.budget}
Preferred Timeline: ${data.timeline}

PROJECT DESCRIPTION
${data.description || "Not provided"}

INDICATIVE COST ESTIMATE
${formatCurrency(data.estimate.minimum)} - ${formatCurrency(data.estimate.maximum)}

Note: This is an illustrative prototype estimate,
not an official Cynbit quotation.

Generated using the Cynbit Project Discovery Prototype.
`;

    const blob = new Blob([content], {
        type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Cynbit-Project-Brief.txt";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
});

// Restart the complete form.
document.getElementById("restart-btn").addEventListener("click", () => {
    form.reset();

    currentStep = 0;

    result.hidden = true;
    form.hidden = false;
    document.querySelector(".progress-section").hidden = false;

    updateStep();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

// Initialize the application.
updateStep();
