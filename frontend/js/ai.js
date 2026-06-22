// ===============================
// PrepPulse AI - CLEAN ai.js
// Backend-based (FINAL FIXED)
// ===============================


// ===============================
// 1. GENERATE QUESTIONS
// ===============================
function safeParseAI(text) {
    try {
        if (typeof text !== "string") {
            text = JSON.stringify(text);
        }

        text = text.replace(/```json/g, "").replace(/```/g, "");

        return JSON.parse(text);
    } catch (err) {
        console.error("JSON Parse Failed:", text);
        return null;
    }
}
async function generateQuestions(role, company, resumeText) {
    try {
        const response = await fetch("http://localhost:5000/generate-questions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                role,
                company,
                resume: resumeText
            })
        });

        const data = await response.json();

        console.log("Questions API Response:", data);

        if (!data.text) {
            return loadFallbackQuestions(role, resumeText);
        }

        return data.text
            .split("\n")
            .map(q => q.trim())
            .filter(q => q.includes("?"))
            .slice(0, 5);

    } catch (error) {
        console.error("generateQuestions error:", error);
        return loadFallbackQuestions(role, resumeText);
    }
}


// ===============================
// 2. EVALUATE ANSWER
// ===============================
async function evaluateAnswer(question, answer) {
    try {
        const response = await fetch("http://localhost:5000/evaluate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question,
                answer
            })
        });

        const data = await response.json();

        if (!data.text) {
            return fallbackEvaluation(answer);
        }

        // Convert AI string → JSON object
        const result = safeParseAI(data.text);

     if (!result) {
        return fallbackEvaluation(answer);
     }

      return result;


    } catch (error) {
        console.error(error);
        return fallbackEvaluation(answer);
    }
}


// ===============================
// 3. FALLBACK QUESTIONS
// ===============================
function loadFallbackQuestions(role, resumeText) {
    let questions = [
        "Tell me about yourself.",
        "Explain your strongest project.",
        "What are your strengths?",
        "Why should we hire you?",
        "Where do you see yourself in 5 years?"
    ];

    if (resumeText.includes("Java")) {
        questions.push("Explain OOP concepts in Java.");
    }

    if (resumeText.includes("Python")) {
        questions.push("What are Python decorators?");
    }

    if (resumeText.includes("SQL")) {
        questions.push("What is the difference between INNER JOIN and LEFT JOIN?");
    }

    if (resumeText.includes("HTML")) {
        questions.push("What is semantic HTML?");
    }

    if (resumeText.includes("CSS")) {
        questions.push("What is Flexbox vs Grid?");
    }

    if (resumeText.includes("Data Structures")) {
        questions.push("Explain stack and queue.");
    }

    return questions.slice(0, 5);
}


// ===============================
// 4. FALLBACK EVALUATION
// ===============================
function fallbackEvaluation(answer) {
    let score = 5;
    let feedback = [];
    let suggestion = [];

    const words = answer.trim().split(/\s+/);

    if (words.length > 25) {
        score += 2;
        feedback.push("Good explanation length.");
    } else {
        feedback.push("Answer is too short.");
        suggestion.push("Expand your explanation.");
    }

    const techWords = ["function", "class", "object", "api", "database", "array", "loop"];

    let found = techWords.filter(w =>
        answer.toLowerCase().includes(w)
    );

    if (found.length > 0) {
        score += 2;
        feedback.push("Technical terms used.");
    } else {
        suggestion.push("Use technical terms.");
    }

    const weakWords = ["maybe", "i think", "probably", "not sure"];

    if (weakWords.some(w => answer.toLowerCase().includes(w))) {
        score -= 1;
        feedback.push("Lack of confidence.");
        suggestion.push("Be more confident.");
    }

    if (score > 10) score = 10;
    if (score < 1) score = 1;

    return `
Score: ${score}/10
Feedback: ${feedback.join(" ")}
Suggestions: ${suggestion.join(" ")}
`;
}