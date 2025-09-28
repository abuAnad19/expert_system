import easyocr
import cv2
import numpy as np

def extract_text_from_image(image_file):
    """استخراج النص من الصور باستخدام OCR"""
    reader = easyocr.Reader(['ar', 'en'])
    results = reader.readtext(image_file)
    text = ' '.join([result[1] for result in results])
    return text