USE banco_de_tiempo;

-- 1. TABLA ROLES
CREATE TABLE roles (
    id_rol INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(30) NOT NULL UNIQUE,
    descripcion VARCHAR(100)
);

-- 2. TABLA USUARIOS
CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    id_rol INT NOT NULL,
    nombre VARCHAR(50) NOT NULL,
    apellido_paterno VARCHAR(50) NOT NULL,
    apellido_materno VARCHAR(50),
    correo VARCHAR(100) NOT NULL UNIQUE,
    contrasena_hash VARCHAR(255) NOT NULL,
    telefono VARCHAR(15),
    descripcion TEXT,
    foto_url VARCHAR(255),
    estado VARCHAR(20) NOT NULL DEFAULT 'Activo',
    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
);

-- 3. TABLA CATEGORIAS
CREATE TABLE categorias (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(255),
    estado VARCHAR(20) NOT NULL DEFAULT 'Activa'
);

-- 4. TABLA HABILIDADES
CREATE TABLE habilidades (
    id_habilidad INT AUTO_INCREMENT PRIMARY KEY,
    id_categoria INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(255),

    FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria)
);

-- 5. TABLA USUARIO_HABILIDAD
CREATE TABLE usuario_habilidad (
    id_usuario INT NOT NULL,
    id_habilidad INT NOT NULL,
    nivel VARCHAR(20) NOT NULL,
    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id_usuario, id_habilidad),

    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_habilidad) REFERENCES habilidades(id_habilidad)
);

-- 6. TABLA SERVICIOS
CREATE TABLE servicios (
    id_servicio INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_categoria INT NOT NULL,
    titulo VARCHAR(100) NOT NULL,
    descripcion TEXT NOT NULL,
    duracion_estimada DECIMAL(5,2) NOT NULL,
    modalidad VARCHAR(20) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'Publicado',
    fecha_publicacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria)
);

-- 7. TABLA SERVICIO_HABILIDAD
CREATE TABLE servicio_habilidad (
    id_servicio INT NOT NULL,
    id_habilidad INT NOT NULL,

    PRIMARY KEY (id_servicio, id_habilidad),

    FOREIGN KEY (id_servicio) REFERENCES servicios(id_servicio),
    FOREIGN KEY (id_habilidad) REFERENCES habilidades(id_habilidad)
);

-- 8. TABLA DISPONIBILIDAD_SERVICIO
CREATE TABLE disponibilidad_servicio (
    id_disponibilidad INT AUTO_INCREMENT PRIMARY KEY,
    id_servicio INT NOT NULL,
    dia_semana TINYINT NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,

    FOREIGN KEY (id_servicio) REFERENCES servicios(id_servicio)
);

-- 9. TABLA SOLICITUDES
CREATE TABLE solicitudes (
    id_solicitud INT AUTO_INCREMENT PRIMARY KEY,
    id_servicio INT NOT NULL,
    id_solicitante INT NOT NULL,
    horas_solicitadas DECIMAL(5,2) NOT NULL,
    mensaje TEXT,
    fecha_solicitud DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(20) NOT NULL DEFAULT 'Pendiente',

    FOREIGN KEY (id_servicio) REFERENCES servicios(id_servicio),
    FOREIGN KEY (id_solicitante) REFERENCES usuarios(id_usuario)
);

-- 10. TABLA INTERCAMBIOS
CREATE TABLE intercambios (
    id_intercambio INT AUTO_INCREMENT PRIMARY KEY,
    id_solicitud INT NOT NULL UNIQUE,
    fecha_programada DATETIME NOT NULL,
    horas_acordadas DECIMAL(5,2) NOT NULL,
    horas_realizadas DECIMAL(5,2),
    confirmado_solicitante BOOLEAN NOT NULL DEFAULT FALSE,
    confirmado_proveedor BOOLEAN NOT NULL DEFAULT FALSE,
    estado VARCHAR(20) NOT NULL DEFAULT 'Programado',
    fecha_finalizacion DATETIME,

    FOREIGN KEY (id_solicitud) REFERENCES solicitudes(id_solicitud)
);

-- 11. TABLA MOVIMIENTOS_CREDITO
CREATE TABLE movimientos_credito (
    id_movimiento INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_intercambio INT NOT NULL,
    tipo_movimiento VARCHAR(20) NOT NULL,
    cantidad DECIMAL(5,2) NOT NULL,
    descripcion VARCHAR(255),
    fecha_movimiento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_intercambio) REFERENCES intercambios(id_intercambio)
);

-- 12. TABLA CALIFICACIONES
CREATE TABLE calificaciones (
    id_calificacion INT AUTO_INCREMENT PRIMARY KEY,
    id_intercambio INT NOT NULL,
    id_evaluador INT NOT NULL,
    id_evaluado INT NOT NULL,
    puntuacion TINYINT NOT NULL,
    comentario TEXT,
    fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_intercambio) REFERENCES intercambios(id_intercambio),
    FOREIGN KEY (id_evaluador) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_evaluado) REFERENCES usuarios(id_usuario),

    UNIQUE (id_intercambio, id_evaluador, id_evaluado)
);

-- 13. TABLA FAVORITOS
CREATE TABLE favoritos (
    id_favorito INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_servicio INT NOT NULL,
    fecha_agregado DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_servicio) REFERENCES servicios(id_servicio),

    UNIQUE (id_usuario, id_servicio)
);