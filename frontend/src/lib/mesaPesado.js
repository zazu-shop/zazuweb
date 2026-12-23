// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\lib\mesaPesado.js
// Modo mesa: separa lo pesado del estado de la mesa (el mapa y, con una campaña propia, su definición y las
// escenas visitadas) para guardarlo en su propia columna y descargarlo solo cuando cambia.
export const separar = (estado) => {
  const { tactico, ...resto } = estado || {};
  if (resto.campana && typeof resto.campana === 'object') {
    const { def, guardadas, ...campana } = resto.campana;
    return [{ ...resto, campana }, { tactico: tactico || null, def: def || null, guardadas: guardadas || null }];
  }
  return [resto, { tactico: tactico || null, def: null, guardadas: null }];
};
export const juntar = (ligero, p) => {
  if (!p) return ligero;
  const e = { ...ligero, ...(p.tactico ? { tactico: p.tactico } : {}) };
  if (e.campana && typeof e.campana === 'object') e.campana = { ...e.campana, ...(p.def ? { def: p.def } : {}), ...(p.guardadas ? { guardadas: p.guardadas } : {}) };
  return e;
};