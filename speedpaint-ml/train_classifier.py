import os
import torch
import joblib
from PIL import Image
from transformers import CLIPProcessor, CLIPModel
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, f1_score

DATASET_DIR = "dataset"
MODEL_DIR = "models"
MODEL_PATH = os.path.join(MODEL_DIR, "classifier.joblib")

clip_model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32")
processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")

os.makedirs(MODEL_DIR, exist_ok=True)


def get_image_embedding(image_path):
    image = Image.open(image_path).convert("RGB")

    inputs = processor(
        images=image,
        return_tensors="pt"
    )

    with torch.no_grad():
        image_features = clip_model.get_image_features(**inputs)

    image_features = image_features / image_features.norm(dim=-1, keepdim=True)
    return image_features.squeeze().numpy()


X = []
y = []

labels = sorted(os.listdir(DATASET_DIR))

for label in labels:
    folder = os.path.join(DATASET_DIR, label)

    if not os.path.isdir(folder):
        continue

    for filename in os.listdir(folder):
        if filename.lower().endswith((".png", ".jpg", ".jpeg")):
            path = os.path.join(folder, filename)
            print("Обработка:", path)

            embedding = get_image_embedding(path)
            X.append(embedding)
            y.append(label)

print("Классы:", labels)
print("Всего изображений:", len(X))

if len(X) < 2:
    raise ValueError("Слишком мало изображений для обучения.")

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.25,
    random_state=42,
    stratify=y if len(set(y)) > 1 else None
)

classifier = LogisticRegression(max_iter=1000)
classifier.fit(X_train, y_train)

y_pred = classifier.predict(X_test)

accuracy = accuracy_score(y_test, y_pred)
f1 = f1_score(y_test, y_pred, average="weighted")

print("Accuracy:", round(accuracy, 3))
print("F1-score:", round(f1, 3))

joblib.dump(
    {
        "classifier": classifier,
        "labels": labels
    },
    MODEL_PATH
)

print("Модель сохранена:", MODEL_PATH)