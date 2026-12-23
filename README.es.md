# Un Peine

[Read in English](README.md)

Un Peine es un juego web en el que tienes que adivinar el precio de productos reales de Mercadona. ¿Sabes lo que vale un peine o has perdido el contacto con la realidad?

**Demo:** https://un-peine.vercel.app

![Página principal](docs/screenshots/home.png)

## Modos de juego

**Reto diario.** Cada día hay 5 productos, los mismos para todos los jugadores. Tienes un intento por producto y hasta 500 puntos en cada uno, así que el máximo son 2500. Al terminar puedes ver el top 10 del día, cómo queda tu puntuación respecto al resto y cómo se reparten las puntuaciones. Si entras en el top 10 puedes elegir un nombre para el ranking.

**Modo infinito.** Productos aleatorios uno detrás de otro, todos los que quieras. Sin ranking, solo para practicar.

La puntuación depende de lo lejos que te quedes del precio real, en proporción a ese precio. Si aciertas exacto te llevas 500 puntos, y si fallas por un 50% o más, 0.

![Reto diario](docs/screenshots/daily.png)

![Resultados del reto diario](docs/screenshots/summary.png)

## Tecnologías

* **Backend:** Java, Spring Boot 4, Spring Data JPA, Flyway
* **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
* **Base de datos:** PostgreSQL
* **Despliegue:** Docker, Render (backend), Vercel (frontend), Neon (base de datos)

```mermaid
flowchart LR
    Browser["Navegador"] --> Vercel["Next.js en Vercel"]
    Browser --> Render["API Spring Boot en Render"]
    Render --> Neon[("PostgreSQL en Neon")]
    Render --> Mercadona["API pública de Mercadona"]
```

## Cómo funciona

### Importación de productos

El backend tiene su propio cliente para la API pública de Mercadona. Recorre las categorías, recoge los productos con su precio, imagen y formato, y los guarda en PostgreSQL. La importación se lanza al arrancar si la base de datos está vacía y después cada lunes a las 00:00 (hora de Madrid) con una tarea programada. Un indicador evita que se ejecuten dos importaciones a la vez.

### Productos del día

Los 5 productos del día no se guardan en ningún sitio. Se calculan a partir de la fecha con una fórmula determinista, así que todos los jugadores reciben los mismos y cambian a medianoche sin necesidad de tareas ni tablas extra.

### Puntuación en el servidor

La primera versión calculaba la puntuación en el navegador y la enviaba al backend, lo que permitía a cualquiera mandar la puntuación que quisiera. Ahora el servidor es el único que conoce los precios y decide la puntuación:

1. Al empezar el reto diario, el servidor crea una partida y le da al navegador un UUID aleatorio que la identifica.
2. Cada intento se envía con ese UUID. El servidor comprueba que pertenece a la partida de hoy, lo compara con el precio real, guarda el intento y devuelve el resultado.
3. Tras el quinto intento, el servidor calcula la puntuación final y tu posición en el ranking.
4. Solo si estás en el top 10 puedes enviar un nombre, una única vez, y la puntuación se lee de la partida guardada, nunca de la petición.

El UUID se guarda en localStorage, así que si cierras la página puedes continuar la partida más tarde el mismo día.

### Formulario de sugerencias

Hay un pequeño formulario para enviar comentarios. Tiene validación en el backend, un campo oculto para atrapar bots sencillos y un límite de envíos por IP. Como Render está detrás de Cloudflare, la IP real se obtiene de la cabecera `CF-Connecting-IP`.

### Otros detalles

* Esquema de la base de datos versionado con migraciones de Flyway.
* Configuración global de CORS que solo admite el dominio del frontend.
* Un endpoint ligero, `/api/health`, al que un monitor externo llama cada pocos minutos para que la instancia gratuita de Render no se duerma.
* SEO: metadatos, Open Graph, `sitemap.xml` y `robots.txt` generados con Next.js, y la web dada de alta en Google Search Console.
* Diseño adaptado a móvil.

![Versión móvil](docs/screenshots/mobile.png)

## Ejecutarlo en local

### Requisitos

* JDK (la versión indicada en `backend/pom.xml`)
* Node.js y npm
* Docker (para el PostgreSQL local)

### 1. Base de datos

Arranca PostgreSQL con Docker Compose:

```bash
docker compose up -d
```

### 2. Backend

Crea un archivo `.env` en la raíz del repositorio:

```properties
DB_URL=jdbc:postgresql://localhost:5432/tu_base_de_datos
DB_USER=tu_usuario
DB_PASSWORD=tu_contraseña
FRONTEND_URL=http://localhost:3000
```

Y después:

```bash
cd backend
./mvnw spring-boot:run
```

En Windows, usa `mvnw.cmd` en lugar de `./mvnw`. Flyway crea las tablas en el primer arranque y, como la base de datos está vacía, empieza automáticamente la primera importación de productos. Tarda unos minutos.

### 3. Frontend

Crea `frontend/.env.local`:

```properties
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

Y después:

```bash
cd frontend
npm install
npm run dev
```

El juego estará en http://localhost:3000.

## Variables de entorno

| Variable | Dónde | Descripción |
|---|---|---|
| `DB_URL` | Backend | URL JDBC de la base de datos |
| `DB_USER` | Backend | Usuario de la base de datos |
| `DB_PASSWORD` | Backend | Contraseña de la base de datos |
| `FRONTEND_URL` | Backend | Origen permitido para CORS |
| `PORT` | Backend | Puerto del servidor (8080 por defecto, Render lo define) |
| `NEXT_PUBLIC_API_URL` | Frontend | URL base de la API |

## Endpoints principales

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/daily/round` | Los 5 productos de hoy |
| POST | `/api/daily/genuuid` | Crea una partida diaria nueva |
| POST | `/api/daily/score` | Envía un intento para el producto actual |
| GET | `/api/daily/getdata` | Recupera una partida en curso |
| POST | `/api/daily/savegame` | Guarda el nombre de un jugador del top 10 |
| GET | `/api/daily/ranking` | El top 10 de hoy |
| GET | `/api/daily/distribution` | Distribución de puntuaciones del día |
| GET | `/api/endless/round` | Un producto aleatorio |
| POST | `/api/guess` | Comprueba un intento del modo infinito |
| GET | `/api/health` | Comprobación de estado |

## Limitaciones conocidas

* No hay cuentas de usuario, así que quien borre los datos del navegador puede volver a jugar el reto diario. El servidor impide cambiar una puntuación, pero no empezar una partida nueva.
* La API de Mercadona es pública pero no está documentada, así que podría cambiar sin previo aviso.

## Ideas para el futuro

* Cuentas de usuario y estadísticas personales.
* Dar prioridad en la importación a los productos del reto diario.
* Tests automáticos y un pipeline de CI.

## Aviso

Proyecto personal hecho para aprender. No tiene ninguna relación con Mercadona. Los nombres, precios e imágenes de los productos pertenecen a sus propietarios.

## Autor

Sergio García Serrano · [GitHub](https://github.com/SRGGSS)