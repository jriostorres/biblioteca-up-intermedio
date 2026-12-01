# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Proyecto

Biblioteca UP: gestor de libros y préstamos en Node.js (ESM, sin dependencias) sobre SQLite vía `node:sqlite` (Node >= 22.13). Es el proyecto del taller intermedio Claude Code + Git de UP Phygital Lab: además del código, se diseña y modifica el esquema con migraciones versionadas en Git. README y comentarios están en español.

## Comandos

```bash
npm run migrar                       # crea datos/biblioteca.db y aplica migraciones pendientes
npm start                            # lista el catálogo (cli.js listar)
npm run cli -- <comando>             # otros comandos de la CLI
npm test                             # unit + integración (SQLite en memoria)
node --disable-warning=ExperimentalWarning --test test/unit/multas.test.js   # una sola prueba
npm run sql -- "SELECT * FROM libros"                    # consulta de SOLO LECTURA a la base de desarrollo
npm run sql -- --escribir "UPDATE ... WHERE ..."         # modifica datos (--escribir debe ir como primer argumento)
npm run db:reiniciar                 # BORRA la base de desarrollo y la recrea
```

No hay linter ni build. CI (`.github/workflows/ci.yml`) corre `npm test` en Node 22 y 24 en cada push, sin Pull Requests.

## Arquitectura

- `src/biblioteca.js`: lógica de negocio (clase `Biblioteca`, cálculo de multas). Recibe un repositorio por constructor y nunca toca SQL.
- `src/datos/repositorio.js`: todas las consultas SQL (`crearRepositorio(db)`).
- `src/datos/conexion.js`: abre SQLite; `':memory:'` para pruebas, `BIBLIOTECA_DB` para cambiar la ruta de desarrollo; activa `foreign_keys`.
- `src/datos/migraciones.js` (lee/valida archivos) y `migrador.js` (aplica y registra en `schema_migraciones` con checksum).
- Pruebas: `test/unit/` sin base de datos; `test/integracion/` usa `prepararBase()` (`ayuda.js`), que crea una base en memoria con todas las migraciones aplicadas.

## Reglas de las migraciones

El esquema vive en `migraciones/NNN_descripcion.sql`; `docs/modelo.md` es solo el diagrama Mermaid.

1. Una migración por cambio de esquema, numeración continua sin repetidos (lo verifica `test/unit/migraciones.test.js`).
2. Una migración ya en `main` **no se edita** ni se renumera: se corrige con otra nueva (el migrador falla por checksum/nombre).
3. Si cambia datos existentes, debe migrarlos, no solo crear columnas vacías.
4. Cada migración corre en una transacción: no escribir `BEGIN`/`COMMIT` en el archivo.
5. Actualizar `docs/modelo.md` en la misma rama que la migración.

## Cómo trabajar

**Base de datos**
- Usa consultas parametrizadas (`?`), nunca concatenes valores en SQL.
- Nunca ejecutes `DROP TABLE` ni `DELETE` sin `WHERE` contra la base de desarrollo, ni borres `datos/biblioteca.db`.
- `npm run db:reiniciar` borra la base de desarrollo: solo lo corre la persona, nunca tú.
- Cuando cambies el esquema, actualiza `docs/modelo.md` y muestra el `EXPLAIN QUERY PLAN` si el cambio afecta consultas.
- Nunca edites una migración que ya existe en `origin/main`; crea una nueva con el siguiente número.

**Flujo**
- Cambios de esquema y tareas de más de un archivo: primero modo plan.
- Prueba primero: escribe la prueba, muestra que falla y después implementa hasta que pase.
- Nunca modifiques un test existente solo para que pase.
- No hagas `commit`, `push`, `merge`, `rebase` ni `reset` sin que la persona lo pida.
- Commits en español con Conventional Commits; las migraciones usan `feat(db):` o `fix(db):`.

**Estilo**
- Nombres en español, camelCase en JS, snake_case en SQL.
- Comillas simples, punto y coma, 2 espacios.
- Mensajes de error con el dato que falló.

## Notas

- `datos/*.db` no se sube a Git; `CLAUDE.local.md` y `.claude/settings.local.json` son configuración personal ignorada.
- El repositorio trae etiquetas `ref-m1`, `ref-m3`, `ref-m4`, `ref-m5` con la configuración de Claude Code de referencia de cada módulo del taller (`git show ref-m1:CLAUDE.md`).
