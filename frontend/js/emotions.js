function detectEmotion(answers) {
    let nervous = 0;
    let confident = 0;
    let positive = 0;

    const nervousWords = [
        "maybe",
        "not sure",
        "probably",
        "guess",
        "i think"
    ];

    const confidentWords = [
        "definitely",
        "clearly",
        "sure",
        "confident",
        "strong"
    ];

    const positiveWords = [
        "good",
        "great",
        "best",
        "success",
        "improve"
    ];

    answers.forEach(item => {
        const answer = item.answer.toLowerCase();

        nervousWords.forEach(word => {
            if (answer.includes(word)) nervous++;
        });

        confidentWords.forEach(word => {
            if (answer.includes(word)) confident++;
        });

        positiveWords.forEach(word => {
            if (answer.includes(word)) positive++;
        });
    });

    let readiness = confident + positive - nervous;

    if (readiness < 1) readiness = 1;
    if (readiness > 10) readiness = 10;

    return {
        nervous,
        confident,
        positive,
        readiness
    };
}