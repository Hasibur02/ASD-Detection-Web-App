// ==========================================
// ASD Detection System - Page 1
// ==========================================


// ==========================================
// Backend API
// ==========================================

const API_URL =
    "http://127.0.0.1:8000/predict";


// ==========================================
// Elements
// ==========================================

const imageInput =
    document.getElementById("imageInput");

const cameraBtn =
    document.getElementById("cameraBtn");

const cameraSection =
    document.getElementById("cameraSection");

const camera =
    document.getElementById("camera");

const captureBtn =
    document.getElementById("captureBtn");

const closeCameraBtn =
    document.getElementById("closeCameraBtn");

const previewSection =
    document.getElementById("previewSection");

const previewImage =
    document.getElementById("previewImage");

const predictBtn =
    document.getElementById("predictBtn");

const loading =
    document.getElementById("loading");


// ==========================================
// Selected Image
// ==========================================

let selectedFile = null;


// ==========================================
// Camera Stream
// ==========================================

let cameraStream = null;


// ==========================================
// Upload Image
// ==========================================

imageInput.addEventListener(
    "change",
    function () {

        const file =
            this.files[0];

        if (!file) {
            return;
        }


        // Save selected file
        selectedFile = file;


        // Stop camera if running
        stopCamera();


        // Create preview
        const imageURL =
            URL.createObjectURL(file);

        previewImage.src =
            imageURL;


        // Show preview
        previewSection.style.display =
            "block";


        // Enable prediction button
        predictBtn.disabled =
            false;
    }
);


// ==========================================
// Open Camera
// ==========================================

cameraBtn.addEventListener(
    "click",
    async function () {

        try {

            cameraStream =
                await navigator.mediaDevices.getUserMedia(
                    {
                        video: true
                    }
                );


            camera.srcObject =
                cameraStream;


            cameraSection.style.display =
                "block";

        }

        catch (error) {

            console.error(error);

            alert(
                "Unable to access camera. Please allow camera permission."
            );
        }
    }
);


// ==========================================
// Capture Image
// ==========================================

captureBtn.addEventListener(
    "click",
    function () {

        // Check camera
        if (
            !camera.videoWidth ||
            !camera.videoHeight
        ) {

            alert(
                "Camera is not ready yet."
            );

            return;
        }


        // Create canvas
        const canvas =
            document.createElement(
                "canvas"
            );


        canvas.width =
            camera.videoWidth;

        canvas.height =
            camera.videoHeight;


        // Canvas context
        const context =
            canvas.getContext("2d");


        // Draw camera frame
        context.drawImage(
            camera,
            0,
            0,
            canvas.width,
            canvas.height
        );


        // Convert canvas to image
        canvas.toBlob(
            function (blob) {

                if (!blob) {

                    alert(
                        "Unable to capture image."
                    );

                    return;
                }


                // Create File
                selectedFile =
                    new File(
                        [blob],
                        "camera_image.jpg",
                        {
                            type: "image/jpeg"
                        }
                    );


                // Preview captured image
                previewImage.src =
                    URL.createObjectURL(
                        blob
                    );


                // Show preview
                previewSection.style.display =
                    "block";


                // Enable prediction
                predictBtn.disabled =
                    false;


                // Stop camera
                stopCamera();

            },
            "image/jpeg"
        );
    }
);


// ==========================================
// Close Camera
// ==========================================

closeCameraBtn.addEventListener(
    "click",
    function () {

        stopCamera();

    }
);


// ==========================================
// Stop Camera
// ==========================================

function stopCamera() {

    if (cameraStream) {

        cameraStream
            .getTracks()
            .forEach(
                track => track.stop()
            );

        cameraStream = null;
    }


    camera.srcObject =
        null;


    cameraSection.style.display =
        "none";
}


// ==========================================
// Predict
// ==========================================

predictBtn.addEventListener(
    "click",
    async function () {


        // Check image
        if (!selectedFile) {

            alert(
                "Please upload or capture an image first."
            );

            return;
        }


        // Disable button
        predictBtn.disabled =
            true;


        // Show loading
        loading.style.display =
            "block";


        // ==========================================
        // Create FormData
        // ==========================================

        const formData =
            new FormData();


        formData.append(
            "file",
            selectedFile
        );


        try {


            // ==========================================
            // Send Image to Backend
            // ==========================================

            const response =
                await fetch(
                    API_URL,
                    {
                        method: "POST",
                        body: formData
                    }
                );


            // ==========================================
            // Check Response
            // ==========================================

            if (!response.ok) {

                throw new Error(
                    "Prediction request failed. HTTP Status: " +
                    response.status
                );
            }


            // ==========================================
            // Get JSON Result
            // ==========================================

            const result =
                await response.json();


            console.log(
                "Prediction Result:",
                result
            );


            // ==========================================
            // Save Prediction Result
            // ==========================================

            sessionStorage.setItem(
                "asdResult",
                JSON.stringify(result)
            );


            // ==========================================
            // Save Original Image
            // ==========================================

            const reader =
                new FileReader();


            reader.onload =
                function () {


                    sessionStorage.setItem(
                        "originalImage",
                        reader.result
                    );


                    // ==========================================
                    // Go to Result Page
                    // ==========================================

                    window.location.href =
                        "result.html";
                };


            reader.onerror =
                function () {

                    alert(
                        "Unable to read the selected image."
                    );

                    predictBtn.disabled =
                        false;
                };


            reader.readAsDataURL(
                selectedFile
            );


        }

        catch (error) {

            console.error(
                "Prediction Error:",
                error
            );


            alert(
                "ERROR: " +
                error.message
            );


            predictBtn.disabled =
                false;
        }


        finally {

            loading.style.display =
                "none";
        }

    }
);