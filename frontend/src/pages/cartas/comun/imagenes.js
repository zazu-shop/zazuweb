// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\imagenes.js
// Subir arte a las cartas (D&D y Trench): formatos, peso y reducción para el editor de encuadre.

// Formatos y peso aceptados al subir arte
export const FORMATOS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
export const MAX_MB = 10;
export const pesoKB = (dataUrl) => Math.round(((dataUrl || '').length * 3) / 4 / 1024);

// Abre la imagen original reducida a un tamaño cómodo para el editor de encuadre (sin guardarla)
export function leerParaEditar(file, max = 2000) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        if (k === 1) return resolve(reader.result);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * k); canvas.height = Math.round(img.height * k);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
