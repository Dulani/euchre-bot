console.log("Script.js execution started.");
const video = document.getElementById('video');
const resultsDiv = document.getElementById('results');
const canvas = document.getElementById('outputCanvas');
const ctx = canvas.getContext('2d');
const templateImage = document.getElementById('templateImage');

let template;
let cardSlots = [];
const NUM_SLOTS = 5;
const CONFIDENCE_THRESHOLD = 0.7;

function defineCardSlots() {
    const videoWidth = video.videoWidth;
    const videoHeight = video.videoHeight;
    canvas.width = videoWidth;
    canvas.height = videoHeight;

    const slotWidth = videoWidth / NUM_SLOTS;
    const slotHeight = slotWidth * 1.4; // Approximate card aspect ratio
    const y_offset = (videoHeight - slotHeight) / 2;

    for (let i = 0; i < NUM_SLOTS; i++) {
        cardSlots.push(new cv.Rect(i * slotWidth, y_offset, slotWidth, slotHeight));
    }
}

function processVideo() {
    if (video.paused || video.ended) {
        return;
    }

    let src = new cv.Mat(video.videoHeight, video.videoWidth, cv.CV_8UC4);
    let cap = new cv.VideoCapture(video);
    cap.read(src);

    let gray = new cv.Mat();
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);

    let detectedCards = [];

    for (let i = 0; i < NUM_SLOTS; i++) {
        let slotRoi = gray.roi(cardSlots[i]);
        let result = new cv.Mat();
        let mask = new cv.Mat(); // Mask is needed for TM_CCOEFF_NORMED

        // Resize template to match a fraction of the slot size for better matching
        let dsize = new cv.Size(cardSlots[i].width * 0.8, cardSlots[i].height * 0.8);
        let resizedTemplate = new cv.Mat();
        cv.resize(template, resizedTemplate, dsize, 0, 0, cv.INTER_AREA);

        cv.matchTemplate(slotRoi, resizedTemplate, result, cv.TM_CCOEFF_NORMED, mask);
        let { maxVal } = cv.minMaxLoc(result, mask);

        if (maxVal > CONFIDENCE_THRESHOLD) {
            detectedCards[i] = `10C (${maxVal.toFixed(2)})`;
        } else {
            detectedCards[i] = 'Empty';
        }

        // Draw rectangles around the slots
        let point1 = new cv.Point(cardSlots[i].x, cardSlots[i].y);
        let point2 = new cv.Point(cardSlots[i].x + cardSlots[i].width, cardSlots[i].y + cardSlots[i].height);
        let color = maxVal > CONFIDENCE_THRESHOLD ? [0, 255, 0, 255] : [255, 0, 0, 255]; // Green for match, Red for no match
        cv.rectangle(src, point1, point2, color, 2);

        result.delete();
        mask.delete();
        slotRoi.delete();
        resizedTemplate.delete();
    }

    resultsDiv.innerHTML = detectedCards.join(' | ');

    cv.imshow('outputCanvas', src);
    src.delete();
    gray.delete();

    requestAnimationFrame(processVideo);
}

async function setupCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'environment'
            }
        });
        video.srcObject = stream;
        video.addEventListener('loadeddata', () => {
            defineCardSlots();
            requestAnimationFrame(processVideo);
        });
    } catch (err) {
        console.error("Error accessing the camera: ", err);
        resultsDiv.innerHTML = "Error accessing the camera. Please grant permission and refresh.";
    }
}

function onOpenCvReady() {
    if (cv.getBuildInformation) {
        console.log("OpenCV.js is ready.");
        // Load the template image and convert it to grayscale
        let colorTemplate = cv.imread(templateImage);
        template = new cv.Mat();
        cv.cvtColor(colorTemplate, template, cv.COLOR_RGBA2GRAY, 0);
        colorTemplate.delete();

        // Now that the template is ready, setup the camera
        setupCamera();
    } else {
        console.error("OpenCV.js is not ready.");
    }
}

// Main entry point: When OpenCV is loaded, it will call this function.
window.cv.onRuntimeInitialized = () => {
    onOpenCvReady();
};
