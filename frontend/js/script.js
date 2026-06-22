const startBtn = document.getElementById("startBtn");
const interviewSection = document.getElementById("interviewSection");

const roleSelect = document.getElementById("roleSelect");
const companySelect = document.getElementById("companySelect");

const questionBox = document.getElementById("questionBox");
const answerBox = document.getElementById("answerBox");
const submitBtn = document.getElementById("submitBtn");

const progress = document.getElementById("progress");
const reportSection = document.getElementById("reportSection");
const reportBox = document.getElementById("reportBox");

const timer = document.getElementById("timer");
const downloadPdfBtn = document.getElementById("downloadPdfBtn");

downloadPdfBtn.addEventListener("click", generatePDF);

let questions = [];
let currentQuestionIndex = 0;
let answers = [];
let evaluations = [];
let finalReport = {};

let timeLeft = 120;
let timerInterval;


// =========================
// LOAD ROLES
// =========================
async function loadRoles() {
    const res = await fetch("data/roles.json");
    const data = await res.json();

    data.roles.forEach(role => {
        const option = document.createElement("option");
        option.value = role;
        option.textContent = role;
        roleSelect.appendChild(option);
    });
}


// =========================
// LOAD COMPANIES
// =========================
async function loadCompanies() {
    const res = await fetch("data/companies.json");
    const data = await res.json();

    data.companies.forEach(company => {
        const option = document.createElement("option");
        option.value = company;
        option.textContent = company;
        companySelect.appendChild(option);
    });
}


// =========================
// START INTERVIEW
// =========================
startBtn.addEventListener("click", async () => {
    const role = roleSelect.value;
    const company = companySelect.value;

    if (!role || !company) {
        alert("Please select role and company.");
        return;
    }

    if (!resumeText) {
        alert("Please upload your resume first.");
        return;
    }

    interviewSection.classList.remove("hidden");
    questionBox.innerText = "Generating questions...";

    try {
        questions = await generateQuestions(role, company, resumeText);

        currentQuestionIndex = 0;
        answers = [];
        evaluations = [];

        showQuestion();

    } catch (error) {
        questionBox.innerText = "Failed to generate questions.";
        console.error(error);
    }
});


// =========================
// SHOW QUESTION
// =========================
function showQuestion() {
    if (currentQuestionIndex < questions.length) {
        questionBox.innerText = questions[currentQuestionIndex];

        progress.innerText =
            `Question ${currentQuestionIndex + 1} / ${questions.length}`;

        answerBox.value = "";

        startTimer();
    } else {
        showFinalReport();
    }
}


// =========================
// TIMER
// =========================
function startTimer() {
    clearInterval(timerInterval);

    timeLeft = 120;
    timer.innerText = `${timeLeft}s`;

    timerInterval = setInterval(() => {
        timeLeft--;
        timer.innerText = `${timeLeft}s`;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);

            answers.push({
                question: questions[currentQuestionIndex],
                answer: answerBox.value.trim() || "No Answer"
            });

            evaluations.push({
                score: 0,
                confidence: "Low",
                summary: "No answer provided",
                strengths: [],
                weaknesses: ["No response"],
                suggestions: ["Answer within time"]
            });

            currentQuestionIndex++;
            showQuestion();
        }
    }, 1000);
}


// =========================
// SUBMIT ANSWER
// =========================
submitBtn.addEventListener("click", async () => {
    const answer = answerBox.value.trim();

    if (!answer) {
        alert("Please write your answer.");
        return;
    }

    clearInterval(timerInterval);

    questionBox.innerText = "Evaluating answer...";

    try {
        const evaluation = await evaluateAnswer(
            questions[currentQuestionIndex],
            answer
        );

        answers.push({
            question: questions[currentQuestionIndex],
            answer
        });

        evaluations.push(evaluation);

        currentQuestionIndex++;
        showQuestion();

    } catch (error) {
        console.error(error);
        questionBox.innerText = "Evaluation failed.";
    }
});


// =========================
// FINAL REPORT
// =========================
async function showFinalReport() {
    interviewSection.classList.add("hidden");
    reportSection.classList.remove("hidden");

    reportBox.innerHTML = "<h3>Generating Final AI Report...</h3>";

    try {
        const response = await fetch("http://localhost:5000/final-report", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                answers,
                evaluations
            })
        });

        const report = await response.json();

        if (report.error) {
            reportBox.innerHTML = `<h3>${report.error}</h3>`;
            return;
        }

        finalReport = report;

        reportBox.innerHTML = `
            <h2>Final AI Interview Report</h2>

            <p><strong>Overall Score:</strong> ${report.overallScore}/100</p>
            <p><strong>Technical Depth:</strong> ${report.technicalDepth}/100</p>
            <p><strong>Confidence Level:</strong> ${report.confidenceLevel}</p>
            <p><strong>Readiness:</strong> ${report.readiness}/10</p>

            <p><strong>Summary:</strong> ${report.summary}</p>

            <p><strong>Strengths:</strong> ${(report.strengths || []).join(", ")}</p>
            <p><strong>Weaknesses:</strong> ${(report.weaknesses || []).join(", ")}</p>
            <p><strong>Improvements:</strong> ${(report.improvements || []).join(", ")}</p>

            <p><strong>Hiring Chance:</strong> ${report.hiringChance}</p>
        `;

        renderPerformanceChart(
            {
                confidenceScore: report.overallScore,
                technicalDepth: report.technicalDepth
            },
            {
                readiness: report.readiness
            }
        );

    } catch (err) {
        console.error("Final Report Error:", err);
        reportBox.innerHTML = "Error generating final report.";
    }
}


// =========================
// GENERATE PDF
// =========================
function generatePDF() {
    const { jsPDF } = window.jspdf;

    if (!jsPDF) {
        alert("jsPDF library not loaded.");
        return;
    }

    const doc = new jsPDF();
    let y = 15;

    doc.setFontSize(18);
    doc.text("PrepPulse AI - Interview Report", 10, y);
    y += 15;

    if (finalReport.overallScore !== undefined) {
        doc.setFontSize(12);

        const summaryLines = [
            `Overall Score: ${finalReport.overallScore}/100`,
            `Technical Depth: ${finalReport.technicalDepth}/100`,
            `Confidence Level: ${finalReport.confidenceLevel}`,
            `Readiness: ${finalReport.readiness}/10`,
            `Hiring Chance: ${finalReport.hiringChance}`
        ];

        summaryLines.forEach(line => {
            doc.text(line, 10, y);
            y += 8;
        });

        y += 10;
    }

    answers.forEach((item, index) => {
        const evaluation = evaluations[index];

        const content = `
Q${index + 1}: ${item.question}

Answer:
${item.answer}

Score: ${evaluation.score || "N/A"}
Confidence: ${evaluation.confidence || "N/A"}

Summary:
${evaluation.summary || "N/A"}

Strengths:
${(evaluation.strengths || []).join(", ")}

Weaknesses:
${(evaluation.weaknesses || []).join(", ")}

Suggestions:
${(evaluation.suggestions || []).join(", ")}
`;

        const lines = doc.splitTextToSize(content, 180);

        if (y + lines.length * 7 > 280) {
            doc.addPage();
            y = 15;
        }

        doc.setFontSize(11);
        doc.text(lines, 10, y);

        y += lines.length * 7 + 10;
    });

    doc.save("PrepPulse_AI_Report.pdf");
}


// =========================
// INIT
// =========================
loadRoles();
loadCompanies();