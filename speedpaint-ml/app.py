from fastapi import FastAPI, File, UploadFile, Form
from PIL import Image
from transformers import CLIPProcessor, CLIPModel
import torch
import io
import joblib

app = FastAPI(title="SpeedPaint ML Service")

# Загружаем CLIP
clip_model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32")
processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")

# Загружаем обученный классификатор
saved = joblib.load("models/classifier.joblib")

classifier = saved["classifier"]
labels = saved["labels"]

# Перевод тем из backend в названия классов датасета
THEME_TRANSLATION = {
    "кот": "cat",
    "собака": "dog",
    "дом": "house",
    "машина": "car",
    "дерево": "tree",
    "пицца": "pizza",
    "дракон": "dragon",


    # если вдруг тема придет уже на английском
    "cat": "cat",
    "dog": "dog",
    "house": "house",
    "car": "car",
    "tree": "tree",
    "pizza": "pizza",
    "dragon": "dragon",
}


def normalize_theme(theme: str) -> str:
    """
    Приводит тему к названию класса, на котором обучался классификатор.
    Например: 'Яблоко' -> 'apple', 'Дерево' -> 'tree'.
    """
    theme = theme.strip().lower()
    return THEME_TRANSLATION.get(theme, theme)


def get_embedding(image: Image.Image):
    """
    Получает embedding изображения через CLIP.
    Эти признаки потом используются обученным классификатором.
    """
    inputs = processor(
        images=image,
        return_tensors="pt"
    )

    with torch.no_grad():
        features = clip_model.get_image_features(**inputs)

    features = features / features.norm(dim=-1, keepdim=True)

    return features.squeeze().numpy()


def calculate_score(image: Image.Image, theme: str):
    """
    Считает процент соответствия рисунка заданной теме.
    """
    theme_key = normalize_theme(theme)

    embedding = get_embedding(image)

    probs = classifier.predict_proba([embedding])[0]

    class_scores = dict(zip(classifier.classes_, probs))

    predicted_theme = max(class_scores, key=class_scores.get)

    theme_score = class_scores.get(theme_key, 0)

    percent = round(float(theme_score) * 100, 2)

    return {
        "score": percent,
        "predicted_theme": predicted_theme,
        "theme_key": theme_key,
        "all_scores": class_scores
    }


@app.get("/")
def health():
    return {
        "ok": True,
        "service": "SpeedPaint ML",
        "classes": list(classifier.classes_)
    }


@app.post("/evaluate")
async def evaluate(
    theme: str = Form(...),
    img1: UploadFile = File(...),
    img2: UploadFile = File(...),
):
    image1 = Image.open(io.BytesIO(await img1.read())).convert("RGB")
    image2 = Image.open(io.BytesIO(await img2.read())).convert("RGB")

    result1 = calculate_score(image1, theme)
    result2 = calculate_score(image2, theme)

    score1 = result1["score"]
    score2 = result2["score"]

    if score1 > score2:
        winner = "player1"
    elif score2 > score1:
        winner = "player2"
    else:
        winner = "draw"

    return {
        "ok": True,
        "theme": theme,
        "theme_key": result1["theme_key"],

        "score1": score1,
        "score2": score2,

        "winner": winner,

        "predicted1": result1["predicted_theme"],
        "predicted2": result2["predicted_theme"],
    }