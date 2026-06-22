let performanceChart = null;

function renderPerformanceChart(analysis, emotion) {
    const canvas = document.getElementById("performanceChart");

    if (!canvas) {
        console.log("Canvas not found");
        return;
    }

    const ctx = canvas.getContext("2d");

    // Destroy old chart if it exists
    if (performanceChart) {
        performanceChart.destroy();
    }

    performanceChart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: [
                "Confidence",
                "Technical Depth",
                "Readiness"
            ],
            datasets: [
                {
                    label: "Performance Metrics",
                    data: [
                        analysis.confidenceScore || 0,
                        analysis.technicalDepth || 0,
                        emotion.readiness || 0
                    ],
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}