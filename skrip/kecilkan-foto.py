"""Membuat versi kecil setiap foto di src/foto, supaya HP tidak mengunduh ukuran penuh.

Jalankan setelah menambah atau mengganti foto: python3 skrip/kecilkan-foto.py (butuh Pillow)
"""
from pathlib import Path
from PIL import Image

FOTO = Path(__file__).resolve().parent.parent / 'src' / 'foto'
KECIL = FOTO / 'kecil'
KECIL.mkdir(exist_ok=True)
for lama in KECIL.glob('*.webp'):
    lama.unlink()
for asal in sorted(FOTO.glob('*.webp')):
    foto = Image.open(asal).convert('RGB')
    for lebar in ((640, 960, 1280) if asal.stem == 'hero' else (160, 320)):
        if lebar < foto.width:
            kecil = foto.resize((lebar, round(foto.height * lebar / foto.width)), Image.LANCZOS)
            kecil.save(KECIL / f'{asal.stem}-{lebar}.webp', quality=76, method=6)
