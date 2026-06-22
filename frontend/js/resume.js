pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js";
let resumeText = "";

const resumeUpload = document.getElementById("resumeUpload");

resumeUpload.addEventListener("change", handleResumeUpload);

async function handleResumeUpload(event) {
    const file = event.target.files[0];

    if (!file) {
        alert("Please upload a PDF file.");
        return;
    }

    const fileReader = new FileReader();

    fileReader.onload = async function () {
        const typedArray = new Uint8Array(this.result);

        const pdf = await pdfjsLib.getDocument(typedArray).promise;

        let fullText = "";

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const textContent = await page.getTextContent();

            const pageText = textContent.items
                .map(item => item.str)
                .join(" ");

            fullText += pageText + " ";
        }

        resumeText = fullText;

        console.log("Extracted Resume Text:");
        console.log(resumeText);

        alert("Resume uploaded successfully!");
    };

    fileReader.readAsArrayBuffer(file);
}