const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const context = canvas.getContext('2d');

const prototxt = 'https://raw.githubusercontent.com/chuanqi305/MobileNet-SSD/master/deploy.prototxt';
const model = 'https://raw.githubusercontent.com/chuanqi305/MobileNet-SSD/master/mobilenet_iter_73000.caffemodel';

let net;

async function loadNet() {
    try {
        console.log('Loading model...');
        net = await cv.readNetFromCaffe(prototxt, model);
        console.log('Model loaded successfully');
    } catch (err) {
        console.error('Error loading model: ', err);
    }
}

async function main() {
    console.log('Main function started');
    // open camera
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    video.srcObject = stream;
    video.play();

    video.addEventListener('canplay', () => {
        console.log('Video can play');
        const FPS = 30;
        function processVideo() {
            let begin = Date.now();
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const src = cv.imread(canvas);
            let blob = cv.blobFromImage(src, 1.0, {width: 300, height: 300}, [104, 177, 123, 0]);
            net.setInput(blob);
            let out = net.forward();

            for (let i = 0; i < out.data32F.length; i += 7) {
                let confidence = out.data32F[i + 2];
                if (confidence > 0.5) {
                    let left = out.data32F[i + 3] * canvas.width;
                    let top = out.data32F[i + 4] * canvas.height;
                    let right = out.data32F[i + 5] * canvas.width;
                    let bottom = out.data32F[i + 6] * canvas.height;
                    context.strokeStyle = '#00FF00';
                    context.lineWidth = 2;
                    context.strokeRect(left, top, right - left, bottom - top);
                }
            }

            src.delete();
            blob.delete();
            out.delete();

            let delay = 1000/FPS - (Date.now() - begin);
            setTimeout(processVideo, delay);
        }
        setTimeout(processVideo, 0);
    });
}

// Load the model and then start the main function
cv.onRuntimeInitialized = async () => {
    console.log('OpenCV initialized');
    await loadNet();
    if (net) {
        main();
    }
};
