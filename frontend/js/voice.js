const voiceBtn = document.getElementById("voiceBtn");

voiceBtn.addEventListener("click", startVoiceInput);

function startVoiceInput() {
    const recognition = new webkitSpeechRecognition();

    recognition.lang = "en-US";
    recognition.interimResults = false;

    recognition.onresult = function(event) {
        const transcript = event.results[0][0].transcript;

        document.getElementById("answerBox").value = transcript;
    };

    recognition.onerror = function(event) {
        console.log("Voice Error:", event.error);
    };

    recognition.start();
}