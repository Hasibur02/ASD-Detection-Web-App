import torch
import numpy as np

from pytorch_grad_cam import GradCAM
from pytorch_grad_cam.utils.model_targets import ClassifierOutputTarget
from pytorch_grad_cam.utils.image import show_cam_on_image


class ASDGradCAM:

    def __init__(self, model, transform):

        self.model = model
        self.transform = transform

        # RegNetY-800MF target layer
        self.target_layers = [
            model.trunk_output.block4[-1].f.c[0]
        ]

        self.cam = GradCAM(
            model=self.model,
            target_layers=self.target_layers
        )


    def predict(self, image):

        self.model.eval()

        # ==========================================
        # Image → Tensor
        # ==========================================

        input_tensor = self.transform(image).unsqueeze(0)


        # ==========================================
        # Prediction
        # ==========================================

        with torch.no_grad():

            output = self.model(input_tensor)

            probabilities = torch.softmax(
                output,
                dim=1
            )

            confidence, prediction = torch.max(
                probabilities,
                dim=1
            )


        predicted_class = prediction.item()


        asd_prob = probabilities[0][0].item()

        non_asd_prob = probabilities[0][1].item()


        # ==========================================
        # Grad-CAM
        # ==========================================

        targets = [
            ClassifierOutputTarget(
                predicted_class
            )
        ]


        grayscale_cam = self.cam(
            input_tensor=input_tensor,
            targets=targets
        )[0]


        # ==========================================
        # Original Image
        # ==========================================

        rgb_img = image.resize(
            (224, 224)
        )


        rgb_img = np.array(
            rgb_img
        ).astype(np.float32)


        rgb_img = rgb_img / 255.0


        # ==========================================
        # Heatmap Image
        # ==========================================

        heatmap = np.uint8(
            255 * grayscale_cam
        )


        # ==========================================
        # Overlay Image
        # ==========================================

        overlay = show_cam_on_image(
            rgb_img,
            grayscale_cam,
            use_rgb=True
        )


        return {

            "class": predicted_class,

            "confidence":
                confidence.item(),

            "asd_probability":
                asd_prob,

            "non_asd_probability":
                non_asd_prob,

            "grayscale_cam":
                grayscale_cam,

            "heatmap":
                heatmap,

            "overlay":
                overlay
        }
