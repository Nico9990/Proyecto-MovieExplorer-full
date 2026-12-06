-- =============================================================================
-- Script de creación de la base de datos y tablas - Cinéverso (PostgreSQL)
-- =============================================================================
-- Nota: Si ejecutas este script desde psql, primero crea y selecciona la BD:
--   CREATE DATABASE movie;
--   \c movie
-- =============================================================================

-- 1. Tabla de usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(150) UNIQUE NOT NULL,
  contrasena VARCHAR(64) NOT NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de géneros
CREATE TABLE IF NOT EXISTS generos (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(50) UNIQUE NOT NULL
);

-- 3. Tabla de películas y series
CREATE TABLE IF NOT EXISTS peliculas (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(150) NOT NULL,
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('Película', 'Serie')),
  genero_id INTEGER NOT NULL REFERENCES generos(id),
  anio INTEGER NOT NULL,
  duracion VARCHAR(50) NOT NULL,
  imagen VARCHAR(255) NOT NULL,
  sinopsis TEXT NOT NULL
);

-- 4. Tabla de favoritos (relación N:M entre usuarios y películas)
CREATE TABLE IF NOT EXISTS favoritos (
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  pelicula_id INTEGER NOT NULL REFERENCES peliculas(id) ON DELETE CASCADE,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (usuario_id, pelicula_id)
);

-- 5. Tabla de compras simuladas (individuales o por membresía mensual/anual)
CREATE TABLE IF NOT EXISTS compras (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  pelicula_id INTEGER REFERENCES peliculas(id),
  tipo_compra VARCHAR(20) NOT NULL CHECK (tipo_compra IN ('individual', 'mensual', 'anual')),
  monto NUMERIC(10, 2) NOT NULL CHECK (monto > 0),
  fecha_compra TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_expiracion TIMESTAMP,
  CHECK (
    (tipo_compra = 'individual' AND pelicula_id IS NOT NULL AND fecha_expiracion IS NULL)
    OR
    (tipo_compra IN ('mensual', 'anual') AND pelicula_id IS NULL AND fecha_expiracion IS NOT NULL)
  )
);

-- =============================================================================
-- Datos iniciales: Géneros
-- =============================================================================
INSERT INTO generos (nombre) VALUES
  ('Acción'),
  ('Animación'),
  ('Aventura'),
  ('Ciencia ficción'),
  ('Drama'),
  ('Fantasía'),
  ('Misterio'),
  ('Suspenso')
ON CONFLICT (nombre) DO NOTHING;

-- =============================================================================
-- Datos iniciales: Catálogo de películas y series
-- =============================================================================
INSERT INTO peliculas (titulo, tipo, genero_id, anio, duracion, imagen, sinopsis) VALUES
(
  'Coco',
  'Película',
  (SELECT id FROM generos WHERE nombre = 'Animación'),
  2017,
  '105 min',
  '/posters/coco.jpg',
  'Miguel, un joven aspirante a músico, se adentra en la Tierra de los Muertos para descubrir la verdadera historia de su familia.'
),
(
  'Interestelar',
  'Película',
  (SELECT id FROM generos WHERE nombre = 'Ciencia ficción'),
  2014,
  '169 min',
  '/posters/interestelar.jpg',
  'Un grupo de exploradores viaja a través de un agujero de gusano en el espacio en un intento por asegurar la supervivencia de la humanidad.'
),
(
  'Breaking Bad',
  'Serie',
  (SELECT id FROM generos WHERE nombre = 'Drama'),
  2008,
  '5 temporadas',
  '/posters/breaking-bad.jpg',
  'Un profesor de química de secundaria con cáncer terminal se asocia con un exalumno para asegurar el futuro económico de su familia.'
),
(
  'El Viaje de Chihiro',
  'Película',
  (SELECT id FROM generos WHERE nombre = 'Fantasía'),
  2001,
  '125 min',
  '/posters/chihiro.jpg',
  'Una niña de diez años se adentra en un mundo misterioso gobernado por dioses, brujas y espíritus donde los humanos son transformados en bestias.'
),
(
  'Stranger Things',
  'Serie',
  (SELECT id FROM generos WHERE nombre = 'Ciencia ficción'),
  2016,
  '4 temporadas',
  '/posters/stranger-things.jpg',
  'Cuando un niño desaparece en un pequeño pueblo, sus amigos y familiares descubren experimentos secretos y fuerzas sobrenaturales.'
),
(
  'El Caballero de la Noche',
  'Película',
  (SELECT id FROM generos WHERE nombre = 'Acción'),
  2008,
  '152 min',
  '/posters/caballero-noche.jpg',
  'Batman se enfrenta a su mayor desafío psicológico y físico cuando el criminal conocido como el Guasón siembra el caos en Ciudad Gótica.'
),
(
  'Dark',
  'Serie',
  (SELECT id FROM generos WHERE nombre = 'Misterio'),
  2017,
  '3 temporadas',
  '/posters/dark.jpg',
  'La desaparición de dos niños en un pueblo alemán expone las dobles vidas y las relaciones fracturadas entre cuatro familias a través del tiempo.'
),
(
  'Superman',
  'Película',
  (SELECT id FROM generos WHERE nombre = 'Acción'),
  2025,
  '132 min',
  '/posters/superman.jpg',
  'Un hombre con poderes sobrehumanos se esfuerza por proteger la humanidad de amenazas que ponen en peligro el futuro del planeta.'
),
(
  'Chernóbil',
  'Serie',
  (SELECT id FROM generos WHERE nombre = 'Drama'),
  2019,
  '1 temporada',
  '/posters/chernobil.jpg',
  'Relato dramático sobre el desastre nuclear de 1986 en Ucrania y los valientes esfuerzos de quienes se sacrificaron para evitar una catástrofe mayor.'
),
(
  'El Origen',
  'Película',
  (SELECT id FROM generos WHERE nombre = 'Ciencia ficción'),
  2010,
  '148 min',
  '/posters/el-origen.jpg',
  'A un ladrón que roba secretos corporativos mediante el uso de la tecnología de sueños compartidos se le encarga la tarea inversa de implantar una idea.'
),
(
  'Arcane',
  'Serie',
  (SELECT id FROM generos WHERE nombre = 'Animación'),
  2021,
  '2 temporadas',
  '/posters/arcane.jpg',
  'En medio del conflicto entre las ciudades gemelas de Piltover y Zaun, dos hermanas luchan en bandos opuestos de una guerra entre tecnologías mágicas.'
),
(
  'Spider-Man: Un Nuevo Universo',
  'Película',
  (SELECT id FROM generos WHERE nombre = 'Animación'),
  2018,
  '117 min',
  '/posters/spiderman.jpg',
  'El adolescente Miles Morales se convierte en el Spider-Man de su universo y debe unirse a cinco contrapartes de otras dimensiones para detener una amenaza.'
),
(
  'The Mandalorian',
  'Serie',
  (SELECT id FROM generos WHERE nombre = 'Aventura'),
  2019,
  '3 temporadas',
  '/posters/mandalorian.jpg',
  'Los viajes de un cazarrecompensas solitario en los confines de la galaxia, lejos de la autoridad de la Nueva República.'
),
(
  'Gladiador',
  'Película',
  (SELECT id FROM generos WHERE nombre = 'Acción'),
  2000,
  '155 min',
  '/posters/gladiador.jpg',
  'Un exgeneral romano se propone vengarse del emperador corrupto que asesinó a su familia y lo condenó a la esclavitud.'
),
(
  'Gambito de Dama',
  'Serie',
  (SELECT id FROM generos WHERE nombre = 'Drama'),
  2020,
  '1 temporada',
  '/posters/gambito-dama.jpg',
  'En la década de 1950, una joven de un orfanato descubre que tiene un talento extraordinario para el ajedrez mientras lucha contra sus propios demonios.'
),
(
  'Whiplash',
  'Película',
  (SELECT id FROM generos WHERE nombre = 'Drama'),
  2014,
  '106 min',
  '/posters/whiplash.jpg',
  'Un joven y prometedor baterista se inscribe en un conservatorio de música donde sus sueños de grandeza son guiados por un instructor implacable.'
),
(
  'The Last of Us',
  'Serie',
  (SELECT id FROM generos WHERE nombre = 'Aventura'),
  2023,
  '2 temporadas',
  '/posters/last-of-us.jpg',
  'Después de que una pandemia global destruye la civilización, un sobreviviente endurecido se hace cargo de una niña de 14 años que puede ser la última esperanza.'
),
(
  'Duna',
  'Película',
  (SELECT id FROM generos WHERE nombre = 'Ciencia ficción'),
  2021,
  '155 min',
  '/posters/duna.jpg',
  'El hijo de una familia noble debe viajar al planeta más peligroso del universo para asegurar el futuro de su pueblo.'
),
(
  'Severance',
  'Serie',
  (SELECT id FROM generos WHERE nombre = 'Suspenso'),
  2022,
  '2 temporadas',
  '/posters/severance.jpg',
  'Un equipo de oficinistas cuyas memorias han sido divididas quirúrgicamente entre su trabajo y su vida personal comienza a descubrir la verdad sobre su empresa.'
),
(
  'Toy Story',
  'Película',
  (SELECT id FROM generos WHERE nombre = 'Animación'),
  1995,
  '81 min',
  '/posters/toy-story.jpg',
  'Un vaquero de juguete se siente profundamente amenazado y celoso cuando una nueva figura de acción espacial lo reemplaza como el juguete favorito de un niño.'
);
