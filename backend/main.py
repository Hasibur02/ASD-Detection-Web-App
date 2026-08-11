from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from PIL import Image

import io
import base64

from model import load_model, transform
from gradcam import ASDGradCAM


# ============================================================
# FastAPI App
# ============================================================

app = FastAPI(
    title="ASD Detection API",
    description="ASD Detection using RegNetY-800MF with Grad-CAM",
    version="2.0"
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],
)


# ============================================================
# Load Model
# ============================================================

model = load_model()


# ============================================================
# Initialize Grad-CAM
# ============================================================

gradcam = ASDGradCAM(
    model=model,
    transform=transform
)


# ============================================================
# Helper Function
# Convert Image Array → Base64
# ============================================================

def image_to_base64(image_array):

    image = Image.fromarray(
        image_array
    )

    buffer = io.BytesIO()

    image.save(
        buffer,
        format="PNG"
    )

    return base64.b64encode(
        buffer.getvalue()
    ).decode("utf-8")


# ============================================================
# Root Endpoint
# ============================================================

@app.get("/")
def home():

    return {
        "message": "ASD Detection API is running",
        "model": "RegNetY-800MF",
        "gradcam": True
    }


# ============================================================
# Prediction + Grad-CAM Endpoint
# ============================================================

@app.post("/predict")
async def predict(
    file: UploadFile = File(...)
):

    # --------------------------------------------------------
    # Read Uploaded Image
    # --------------------------------------------------------

    image_bytes = await file.read()

    image = Image.open(
        io.BytesIO(image_bytes)
    ).convert("RGB")


    # --------------------------------------------------------
    # Model Prediction + Grad-CAM
    # --------------------------------------------------------

    result = gradcam.predict(
        image
    )


    # --------------------------------------------------------
    # Class
    # --------------------------------------------------------

    predicted_class = result["class"]


    if predicted_class == 0:

        prediction = "ASD Positive"

    else:

        prediction = "Non-ASD"


    # --------------------------------------------------------
    # Grad-CAM Overlay
    # --------------------------------------------------------

    overlay_base64 = image_to_base64(
        result["overlay"]
    )


    # --------------------------------------------------------
    # Grad-CAM Heatmap
    # --------------------------------------------------------

    heatmap_base64 = image_to_base64(
        result["heatmap"]
    )


    # --------------------------------------------------------
    # Response
    # --------------------------------------------------------

    return {

        # Prediction
        "prediction": prediction,

        # Class
        "class": predicted_class,

        # Confidence
        "confidence": round(
            result["confidence"],
            4
        ),

        # ASD Probability
        "asd_probability": round(
            result["asd_probability"],
            4
        ),

        # Non-ASD Probability
        "non_asd_probability": round(
            result["non_asd_probability"],
            4
        ),

        # Grad-CAM Heatmap
        "gradcam_heatmap": (
            "data:image/png;base64,"
            + heatmap_base64
        ),

        # Grad-CAM Overlay
        "gradcam_overlay": (
            "data:image/png;base64,"
            + overlay_base64
        )
    }
