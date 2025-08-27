# OpenCV.js Object Detection

This project is a simple web page that uses OpenCV.js to perform object detection in a live video stream from a user's camera.


## How to use

1.  Serve the `public` directory on a local web server. A simple way to do this is to run `python -m http.server` inside the `public` directory.
2.  Open your web browser and navigate to the server address (e.g., `http://localhost:8000`).
3.  The application will load the MobileNet-SSD model and start detecting objects in the video stream.

-or-

4. Load directly from [github.io](https://dulani.github.io/euchre-bot/)

## Model

The object detection model is loaded from the following URLs:
-   **Prototxt:** `https://raw.githubusercontent.com/chuanqi305/MobileNet-SSD/master/deploy.prototxt`
-   **Caffemodel:** `https://raw.githubusercontent.com/chuanqi305/MobileNet-SSD/master/mobilenet_iter_73000.caffemodel`

The model is from the [chuanqi305/MobileNet-SSD](https://github.com/chuanqi305/MobileNet-SSD) repository on GitHub.
