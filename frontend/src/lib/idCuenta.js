// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\lib\idCuenta.js
// ID corto de una cuenta para compartir sin dar el correo ni hacerse amigos (por ejemplo, para que el admin le preste
// un personaje): las 8 primeras cifras del id de la cuenta, en dos grupos. La base lo resuelve en prestamos_cuenta.
export const idCuenta = (uid = '') => {
  const h = String(uid).replace(/[^0-9a-f]/gi, '').slice(0, 8).toUpperCase();
  return h.length === 8 ? `ID ${h.slice(0, 4)}-${h.slice(4)}` : '';
};
