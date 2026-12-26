// Prepara www/ para la versión de Google Play: apaga las herramientas de prueba.
// Sin esto las compras se entregan gratis y aparece "Empezar de cero" en el Perfil.
// Lo corre .github/workflows/play.yml antes de compilar; el cambio no se guarda en el repositorio.
import { readFileSync, writeFileSync } from "node:fs";
const f = new URL("../www/data/theme.json", import.meta.url);
const antes = readFileSync(f, "utf8");
const despues = antes.replace(/("testTools"\s*:\s*)true/, "$1false");
if (JSON.parse(despues).testTools !== false) throw new Error("No se pudo apagar testTools en theme.json");
writeFileSync(f, despues);
console.log("testTools apagado: compras reales y sin botones de prueba.");
