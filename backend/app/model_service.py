
import torch
from ultralytics import YOLO

from .config import MODEL_PATH


class ModelNotReady(Exception):
    pass


class VisionModel:

    def __init__(self):
        self.model = None
        self.error = None

        try:
            if not MODEL_PATH.exists():
                raise FileNotFoundError(
                    f"Model not found: {MODEL_PATH}"
                )

            self.model = YOLO(str(MODEL_PATH))

            self.device = 0 if torch.cuda.is_available() else "cpu"

            print("VisionAssist YOLO model loaded successfully.")
            print("Device:", self.device)
            print("Classes:", self.model.names)

        except Exception as e:
            self.error = str(e)
            print("Model loading error:", self.error)

    @property
    def ready(self):
        return self.model is not None

    def predict_rgb(self, image_rgb):

        if not self.ready:
            raise ModelNotReady(f"Model unavailable: {self.error}")

        try:
            results = self.model.predict(
                source=image_rgb,
                imgsz=416,
                conf=0.25,
                device=self.device,
                verbose=False
            )

            detections = []

            for box in results[0].boxes:
                class_id = int(box.cls[0])
                confidence = float(box.conf[0])

                coordinates = box.xyxy[0].cpu().numpy().tolist()

                detections.append({
                    "class_name": self.model.names[class_id],
                    "confidence": confidence,
                    "box": coordinates
                })

            return detections

        except Exception as e:
            raise ModelNotReady(f"Prediction failed: {str(e)}")


model_service = VisionModel()
