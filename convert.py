import os
from PIL import Image

def convert_jpg_to_pdf(source_folder):
    for filename in os.listdir(source_folder):
        if filename.lower().endswith(('.jpg', '.jpeg', '.png')):
            img_path = os.path.join(source_folder, filename)
            pdf_path = os.path.join(source_folder, os.path.splitext(filename)[0] + '.pdf')
            
            image = Image.open(img_path)
            img_rgb = image.convert('RGB')
            img_rgb.save(pdf_path, "PDF")
            print(f"Сконвертирован: {filename} -> {os.path.basename(pdf_path)}")

# Точный путь к твоей папке с сертификатами
convert_jpg_to_pdf(r"C:\Users\Lenovo\Desktop\ТОВАРЫ")