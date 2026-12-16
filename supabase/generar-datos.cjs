// Crea 2-datos.sql a partir de db.original.json: node supabase/generar-datos.cjs
const fs = require('fs');
const path = require('path');

const datos = JSON.parse(fs.readFileSync(path.join(__dirname, '../db.original.json'), 'utf8'));
const insertar = (tabla) =>
  `insert into public.${tabla}\nselect * from json_populate_recordset(null::public.${tabla}, $datos$\n` +
  `[${datos[tabla].map((fila) => JSON.stringify(fila)).join(',\n')}]\n$datos$);\n`;

fs.writeFileSync(
  path.join(__dirname, '2-datos.sql'),
  `-- Generado con generar-datos.cjs: no editar a mano\n${insertar('convocatorias')}\n${insertar('viviendas')}`
);
