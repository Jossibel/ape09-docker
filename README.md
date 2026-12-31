# APE 09: Dockerfile multi-stage y Docker Compose

API para registrar estudiantes hecha con Express, TypeScript y MongoDB. La API se construye con un Dockerfile de dos etapas y se levanta junto con la base de datos usando Docker Compose.

Autora: Jossibel Pérez. Computación en la Nube, 6to A, Universidad Nacional de Loja.

## Requisitos

- Docker con Docker Compose v2 (Docker Desktop ya trae los dos)
- Git

No hace falta instalar Node.js ni MongoDB. En Windows, ejecuta los comandos en Git Bash.

## Archivos

| Archivo | Contenido |
|---|---|
| `Dockerfile` | Imagen de dos etapas: compilación y ejecución |
| `Dockerfile.simple` | Imagen de una sola etapa, para comparar el tamaño |
| `docker-compose.yml` | Servicios `app` y `db`, red y volumen |
| `.env.example` | Variables que necesita Compose |
| `src/` | Código de la API |

## Levantar los servicios

```bash
git clone https://github.com/Jossibel/ape09-docker.git
cd ape09-docker
cp .env.example .env
docker compose up -d --build
docker compose ps
```

`ape09-db` debe aparecer como `healthy` y `ape09-app` como `Up`.

| Variable | Uso |
|---|---|
| `APP_PORT` | Puerto de tu máquina donde se publica la API |
| `MONGO_USER` | Usuario de MongoDB |
| `MONGO_PASSWORD` | Contraseña de MongoDB (solo letras y números, porque va dentro de una URL) |
| `MONGO_DB` | Nombre de la base de datos |

MongoDB crea el usuario la primera vez que arranca. Si cambias el usuario o la contraseña después, borra el volumen con `docker compose down -v` y vuelve a levantar los servicios.

## Probar la API

```bash
curl http://localhost:3000/salud

curl -X POST http://localhost:3000/estudiantes \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Ana Torres","correo":"ana@unl.edu.ec","ciclo":6}'

curl http://localhost:3000/estudiantes
```

## Logs y comandos dentro del contenedor

```bash
docker compose logs app
docker compose exec app ls
docker compose exec app env
docker compose exec db mongosh -u admin -p cambiar123 --eval "db.getSiblingDB('estudiantes').estudiantes.find()"
```

El último comando usa los valores de `.env.example`.

## Comprobar la persistencia

```bash
docker compose down
docker compose up -d
sleep 5
curl http://localhost:3000/estudiantes
```

El estudiante registrado sigue ahí porque los datos están en el volumen `datos-mongo`. Con `docker compose down -v` se borra también el volumen.

## CMD y ENTRYPOINT

La imagen tiene `ENTRYPOINT ["node"]` y `CMD ["dist/server.js"]`.

```bash
# Reemplaza el CMD: se ejecuta "node --version"
docker run --rm ape09-app:multistage --version

# Reemplaza el ENTRYPOINT: se ejecuta "ls dist"
docker run --rm --entrypoint ls ape09-app:multistage dist
```

## Comparar el tamaño de las imágenes

```bash
docker build -f Dockerfile.simple -t ape09-app:simple .
docker build --target compilacion -t ape09-app:compilacion .
docker build -t ape09-app:multistage .
docker images ape09-app
```

## Apagar todo

```bash
docker compose down
```
