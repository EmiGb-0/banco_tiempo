# Banco de Tiempo — Base de datos local SQLite

## Tecnología

La aplicación utiliza Expo SDK 58 y `expo-sqlite`. La base de datos se abre como `banco_de_tiempo.db` desde `src/database/db.js`.

## Arquitectura

- `src/database/db.js`: apertura de la conexión, creación de tablas, datos iniciales y migraciones.
- `src/repositories/`: consultas y operaciones SQL. Las pantallas no deberían ejecutar SQL directamente.
- `src/features/`: pantallas y componentes visuales.
- `src/app/`: rutas administradas por Expo Router.

## Tablas

Se conservan las 13 tablas del diseño SQL original: `roles`, `usuarios`, `categorias`, `habilidades`, `usuario_habilidad`, `servicios`, `servicio_habilidad`, `disponibilidad_servicio`, `solicitudes`, `intercambios`, `movimientos_credito`, `calificaciones` y `favoritos`.

La app también utiliza `reportes` (ya existente en la implementación), `ajustes_credito` y `avisos` para las funciones administrativas. Las migraciones están controladas con `PRAGMA user_version`; la versión actual del esquema es 6.

## Repositorios principales

- `usuariosRepository.js`: registro, autenticación, consulta y edición de usuarios.
- `categoriasRepository.js`: categorías administrativas y categorías activas para participantes.
- `habilidadesRepository.js`: catálogo y habilidades asociadas a cada usuario.
- `serviciosRepository.js`: publicación, consulta, edición, favoritos, habilidades y servicios tomados/ofrecidos.
- `solicitudesRepository.js`: creación y seguimiento de solicitudes. Al aceptar una solicitud se crea un intercambio.
- `intercambiosRepository.js`: confirmaciones y finalización de intercambios.
- `creditosRepository.js`: saldo, historial y ajustes administrativos.
- `disponibilidadRepository.js`: horarios disponibles por servicio.
- `calificacionesRepository.js`: evaluaciones de intercambios completados.
- `reportesRepository.js` y `avisosRepository.js`: estadísticas, reportes y avisos administrativos.

## Reglas de funcionamiento

1. Una hora de servicio equivale a un crédito.
2. Una solicitud pendiente no descuenta créditos.
3. Al aceptar una solicitud se crea el intercambio, pero todavía no se mueve el saldo.
4. El solicitante y el proveedor deben confirmar que el intercambio se realizó.
5. Cuando ambas personas confirman, se valida el saldo y se registra el débito y el crédito en una transacción.
6. Los participantes reciben cinco créditos de bienvenida al registrarse. La migración 6 aplica el mismo ajuste a las cuentas de demostración ya existentes.
7. Los identificadores de usuario se toman de la sesión; los repositorios ya no deben asignar automáticamente el usuario 2.

## Ejecutar

Desde la carpeta del proyecto:

```bash
npm install
npx expo start
```

La dependencia `expo-sqlite` ya está declarada en `package.json`; no es necesario instalar otra biblioteca SQLite.

## Datos locales y pruebas

Cada instalación de la app tiene su propio archivo SQLite. Los cambios hechos en un teléfono no se reflejan en otro dispositivo. Al desinstalar la app o borrar sus datos se puede perder la base local.

El proyecto conserva cuentas de demostración para probar las pantallas. El inicio de sesión de demostración `usuario / usuario` y `admin / admin` se mantiene en el repositorio de usuarios.

**Nota de seguridad:** el proyecto original guarda la contraseña directamente en la columna `contrasena_hash` y compara ese valor al iniciar sesión. Esto se conserva para no introducir una dependencia adicional ni romper el flujo actual, pero no es un almacenamiento seguro para producción. Antes de distribuir la app se debe implementar hash de contraseñas con una biblioteca criptográfica adecuada y eliminar las credenciales de demostración.
