// =========================================================
// ASD DETECTION SYSTEM
// FINAL PAGE 1 SCRIPT
// Upload + Camera + Mobile + Desktop + Prediction
// =========================================================


// =========================================================
// BACKEND API
// =========================================================

// LOCAL DEVELOPMENT
const API_URL = "http://127.0.0.1:8000/predict";

// IMPORTANT:
// যখন Render backend deploy করবে, উপরের URL পরিবর্তন করে:
//
// const API_URL = "https://YOUR-BACKEND.onrender.com/predict";
//
// করবে।
//
// Mobile phone থেকে 127.0.0.1 ব্যবহার করলে backend phone-এর
// নিজের device-এ খুঁজবে, তাই deployed backend URL লাগবে.


// =========================================================
// DOM ELEMENTS
// =========================================================

const imageInput = document.getElementById("imageInput");
const cameraBtn = document.getElementById("cameraBtn");

const cameraSection = document.getElementById("cameraSection");
const camera = document.getElementById("camera");

const captureBtn = document.getElementById("captureBtn");
const closeCameraBtn = document.getElementById("closeCameraBtn");

const previewSection = document.getElementById("previewSection");
const previewImage = document.getElementById("previewImage");

const predictBtn = document.getElementById("predictBtn");
const loading = document.getElementById("loading");


// =========================================================
// STATE
// =========================================================

let selectedFile = null;
let cameraStream = null;
let previewObjectURL = null;
let isPredicting = false;


// =========================================================
// INITIAL STATE
// =========================================================

function resetUI() {

    selectedFile = null;
    isPredicting = false;

    predictBtn.disabled = true;

    previewSection.style.display = "none";
    loading.style.display = "none";

    stopCamera();

}


// =========================================================
// IMAGE PREVIEW
// =========================================================

function showImagePreview(file) {

    if (!file) {
        return;
    }

    // Release previous object URL
    if (previewObjectURL) {
        URL.revokeObjectURL(previewObjectURL);
    }

    previewObjectURL =
        URL.createObjectURL(file);

    previewImage.src =
        previewObjectURL;

    previewSection.style.display =
        "block";

    predictBtn.disabled =
        false;

}


// =========================================================
// UPLOAD IMAGE
// =========================================================

imageInput.addEventListener(
    "change",
    function () {

        const file =
            this.files && this.files[0];

        if (!file) {
            return;
        }


        // Validate image
        if (!file.type.startsWith("image/")) {

            alert(
                "Please select a valid image file."
            );

            this.value = "";

            return;
        }


        // Optional size validation
        const maxSize =
            10 * 1024 * 1024;

        if (file.size > maxSize) {

            alert(
                "Image size must be less than 10 MB."
            );

            this.value = "";

            return;
        }


        // Save selected file
        selectedFile =
            file;


        // Stop camera
        stopCamera();


        // Show preview
        showImagePreview(
            selectedFile
        );


        // Clear previous result
        sessionStorage.removeItem(
            "asdResult"
        );

        sessionStorage.removeItem(
            "originalImage"
        );

    }
);


// =========================================================
// OPEN CAMERA
// =========================================================

cameraBtn.addEventListener(
    "click",
    async function () {

        // If camera already open
        if (cameraStream) {
            return;
        }


        // Browser support check
        if (
            !navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia
        ) {

            alert(
                "Camera is not supported by this browser."
            );

            return;
        }


        try {

            cameraStream =
                await navigator.mediaDevices.getUserMedia(
                    {
                        video: {
                            facingMode: {
                                ideal: "user"
                            },

                            width: {
                                ideal: 1280
                            },

                            height: {
                                ideal: 720
                            }
                        },

                        audio: false
                    }
                );


            camera.srcObject =
                cameraStream;


            cameraSection.style.display =
                "block";


            // Make sure camera has started
            await camera.play();


        }

        catch (error) {

            console.error(
                "Camera Error:",
                error
            );


            let message =
                "Unable to access camera.";


            if (
                error.name ===
                "NotAllowedError"
            ) {

                message =
                    "Camera permission was denied. Please allow camera access and try again.";

            }

            else if (
                error.name ===
                "NotFoundError"
            ) {

                message =
                    "No camera was found on this device.";

            }

            else if (
                error.name ===
                "NotReadableError"
            ) {

                message =
                    "Camera is already being used by another application.";

            }


            alert(message);


            stopCamera();

        }

    }
);


// =========================================================
// CAPTURE IMAGE
// =========================================================

captureBtn.addEventListener(
    "click",
    function () {

        if (!cameraStream) {

            alert(
                "Camera is not active."
            );

            return;
        }


        if (
            !camera.videoWidth ||
            !camera.videoHeight
        ) {

            alert(
                "Camera is not ready yet. Please wait a moment."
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


        const context =
            canvas.getContext(
                "2d"
            );


        if (!context) {

            alert(
                "Unable to capture image."
            );

            return;
        }


        // Draw camera frame
        context.drawImage(
            camera,
            0,
            0,
            canvas.width,
            canvas.height
        );


        // Convert to JPEG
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
                            type:
                                "image/jpeg"
                        }
                    );


                // Show preview
                showImagePreview(
                    selectedFile
                );


                // Stop camera
                stopCamera();


                // Clear old result
                sessionStorage.removeItem(
                    "asdResult"
                );

                sessionStorage.removeItem(
                    "originalImage"
                );

            },

            "image/jpeg",

            0.92
        );

    }
);


// =========================================================
// CLOSE CAMERA
// =========================================================

closeCameraBtn.addEventListener(
    "click",
    function () {

        stopCamera();

    }
);


// =========================================================
// STOP CAMERA
// =========================================================

function stopCamera() {

    if (cameraStream) {

        cameraStream
            .getTracks()
            .forEach(
                function (track) {

                    track.stop();

                }
            );

        cameraStream =
            null;
    }


    camera.srcObject =
        null;


    cameraSection.style.display =
        "none";

}


// =========================================================
// PREDICT BUTTON
// =========================================================

predictBtn.addEventListener(
    "click",
    async function () {

        // Prevent duplicate clicks
        if (isPredicting) {
            return;
        }


        // Check image
        if (!selectedFile) {

            alert(
                "Please upload or capture an image first."
            );

            return;
        }


        // Start prediction state
        isPredicting =
            true;


        predictBtn.disabled =
            true;


        loading.style.display =
            "block";


        // Clear old result
        sessionStorage.removeItem(
            "asdResult"
        );

        sessionStorage.removeItem(
            "originalImage"
        );


        // =====================================================
        // FORM DATA
        // =====================================================

        const formData =
            new FormData();


        formData.append(
            "file",
            selectedFile
        );


        try {

            // =================================================
            // SEND REQUEST
            // =================================================

            const response =
                await fetch(
                    API_URL,
                    {
                        method: "POST",
                        body: formData
                    }
                );


            // =================================================
            // HTTP ERROR
            // =================================================

            if (!response.ok) {

                let errorMessage =
                    "Prediction request failed.";


                try {

                    const errorData =
                        await response.json();


                    if (
                        errorData.detail
                    ) {

                        errorMessage =
                            errorData.detail;

                    }

                }

                catch (e) {

                    // Ignore JSON parsing error

                }


                throw new Error(
                    errorMessage +
                    " HTTP Status: " +
                    response.status
                );
            }


            // =================================================
            // JSON RESULT
            // =================================================

            const result =
                await response.json();


            console.log(
                "Prediction Result:",
                result
            );


            // =================================================
            // VALIDATE RESULT
            // =================================================

            if (!result) {

                throw new Error(
                    "Backend returned an empty result."
                );
            }


            if (
                !result.prediction
            ) {

                throw new Error(
                    "Prediction result is missing."
                );
            }


            // =================================================
            // SAVE RESULT
            // =================================================

            sessionStorage.setItem(
                "asdResult",
                JSON.stringify(result)
            );


            // =================================================
            // SAVE ORIGINAL IMAGE
            // =================================================

            const reader =
                new FileReader();


            reader.onload =
                function () {

                    try {

                        sessionStorage.setItem(
                            "originalImage",
                            reader.result
                        );


                        // =====================================
                        // SUCCESS
                        // GO TO RESULT PAGE
                        // =====================================

                        window.location.href =
                            "result.html";

                    }

                    catch (storageError) {

                        console.error(
                            "Storage Error:",
                            storageError
                        );


                        alert(
                            "Unable to save image for the result page."
                        );


                        isPredicting =
                            false;

                        predictBtn.disabled =
                            false;

                    }

                };


            reader.onerror =
                function () {

                    console.error(
                        "FileReader Error"
                    );


                    alert(
                        "Unable to read the selected image."
                    );


                    isPredicting =
                        false;

                    predictBtn.disabled =
                        false;

                };


            reader.readAsDataURL(
                selectedFile
            );

        }


        // =====================================================
        // FETCH ERROR
        // =====================================================

        catch (error) {

            console.error(
                "Prediction Error:",
                error
            );


            let message =
                error.message;


            // Connection error
            if (
                error.name ===
                "TypeError"
            ) {

                message =
                    "Unable to connect to the prediction server. Please make sure the backend is running.";

            }


            alert(
                "Prediction Error:\n\n" +
                message
            );


            isPredicting =
                false;


            predictBtn.disabled =
                false;

        }


        // =====================================================
        // LOADING
        // =====================================================

        finally {

            loading.style.display =
                "none";

        }

    }
);


// =========================================================
// PAGE CLEANUP
// =========================================================

window.addEventListener(
    "beforeunload",
    function () {

        stopCamera();

        if (previewObjectURL) {

            URL.revokeObjectURL(
                previewObjectURL
            );

        }

    }
);


// =========================================================
// INITIALIZE
// =========================================================

resetUI();