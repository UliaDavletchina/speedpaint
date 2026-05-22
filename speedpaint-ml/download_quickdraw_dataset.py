import os
import numpy as np
import requests
from PIL import Image

# Категории для ML
CATEGORIES = [
    "cat",
    "dog",
    "dragon",
    "car",
    "tree",
    "house",
    "pizza"
]

# Сколько картинок скачать на категорию
IMAGES_PER_CATEGORY = 1000

# Куда сохранять dataset
OUTPUT_DIR = "dataset"

# Куда сохранять .npy файлы
NPY_DIR = "quickdraw_npy"


def download_npy_file(category):
    """
    Скачивает .npy файл QuickDraw,
    если его ещё нет.
    """

    os.makedirs(NPY_DIR, exist_ok=True)

    file_path = os.path.join(NPY_DIR, f"{category}.npy")

    if os.path.exists(file_path):
        print(f"{category}.npy уже существует.")
        return file_path

    url = (
        "https://storage.googleapis.com/"
        f"quickdraw_dataset/full/numpy_bitmap/{category}.npy"
    )

    print(f"\nСкачиваем {category}...")

    try:
        response = requests.get(url, stream=True, timeout=60)
        response.raise_for_status()

        with open(file_path, "wb") as file:
            for chunk in response.iter_content(chunk_size=8192):
                if chunk:
                    file.write(chunk)

        print(f"{category}.npy успешно скачан.")

        return file_path

    except requests.exceptions.RequestException as error:
        print(f"Ошибка скачивания {category}: {error}")
        return None


def convert_npy_to_png(npy_path, category):
    """
    Конвертирует QuickDraw .npy
    в PNG-картинки.
    """

    print(f"\nОбрабатываем категорию: {category}")

    data = np.load(npy_path)

    # Берём случайные изображения
    if len(data) > IMAGES_PER_CATEGORY:
        indices = np.random.choice(
            len(data),
            IMAGES_PER_CATEGORY,
            replace=False
        )

        selected_data = data[indices]

    else:
        selected_data = data

    category_dir = os.path.join(OUTPUT_DIR, category)

    os.makedirs(category_dir, exist_ok=True)

    # Сколько файлов уже есть
    existing_files = len(os.listdir(category_dir))

    for index, img_array in enumerate(selected_data):

        # QuickDraw хранит 28x28
        img_array = img_array.reshape(28, 28).astype(np.uint8)

        image = Image.fromarray(img_array, mode="L")

        # Увеличиваем размер
        image = image.resize((224, 224))

        # CLIP любит RGB
        image = image.convert("RGB")

        image.save(
            os.path.join(
                category_dir,
                f"{category}_{existing_files + index + 1}.png"
            )
        )

    print(
        f"Сохранено {len(selected_data)} изображений "
        f"в {category_dir}"
    )


def main():

    print("=== СОЗДАНИЕ DATASET QUICKDRAW ===")

    for category in CATEGORIES:

        npy_file_path = download_npy_file(category)

        if npy_file_path:
            convert_npy_to_png(
                npy_file_path,
                category
            )

    print("\nDATASET ГОТОВ!")


if __name__ == "__main__":
    main()