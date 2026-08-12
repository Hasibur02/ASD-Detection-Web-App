import torch
import torch.nn as nn
from torchvision.models import regnet_y_800mf
from torchvision import transforms
import os
import torch
import torch.nn as nn
from torchvision.models import regnet_y_800mf
from torchvision import transforms


# -------------------------------------------------
# Image Transform
# -------------------------------------------------

transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])


# -------------------------------------------------
# Load Model
# -------------------------------------------------

def load_model():

    model = regnet_y_800mf(weights=None)

    in_features = model.fc.in_features

    model.fc = nn.Sequential(
        nn.Dropout(0.3),
        nn.Linear(in_features, 2)
    )

    #checkpoint_path = r"E:\ASD_Web_App\models\regnet_y800mf.pth"
    checkpoint_path = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "models",
    "regnet_y800mf.pth"
)

    checkpoint = torch.load(
        checkpoint_path,
        map_location="cpu"
    )

    # Different checkpoint formats
    if isinstance(checkpoint, dict):

        if "state_dict" in checkpoint:
            checkpoint = checkpoint["state_dict"]

        elif "model_state_dict" in checkpoint:
            checkpoint = checkpoint["model_state_dict"]

    # Remove DataParallel prefix
    new_state_dict = {}

    for k, v in checkpoint.items():

        if k.startswith("module."):
            k = k[7:]

        new_state_dict[k] = v

    model.load_state_dict(new_state_dict)

    model.eval()

    return model