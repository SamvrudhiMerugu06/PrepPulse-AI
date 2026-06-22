function analyzePerformance(answers) {
    let totalWords = 0;
    let confidenceScore = 0;
    let weakWordCount = 0;
    let technicalWordCount = 0;

    const weakWords = [
        "maybe",
        "i think",
        "probably",
        "not sure",
        "guess"
    ];

    const technicalWords = [
        "function",
        "class",
        "object",
        "api",
        "database",
        "algorithm",
        "array",
        "loop",
        "stack",
        "queue"
    ];

    answers.forEach(item => {
        const answer = item.answer.toLowerCase();
        const words = answer.split(/\s+/);

        totalWords += words.length;

        // Weak words
        weakWords.forEach(word => {
            if (answer.includes(word)) {
                weakWordCount++;
            }
        });

        // Technical words
        technicalWords.forEach(word => {
            if (answer.includes(word)) {
                technicalWordCount++;
            }
        });
    });

    const avgWords = Math.round(totalWords / answers.length);

    confidenceScore =
        Math.max(1, 10 - weakWordCount + technicalWordCount);

    if (confidenceScore > 10) confidenceScore = 10;

    return {
        avgWords,
        confidenceScore,
        weakWordCount,
        technicalWordCount
    };
}