"""Configurações do projeto IAEmpreendedora."""
import os
from pathlib import Path

import dj_database_url
from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

# Carrega o arquivo backend/.env, quando existir. Variáveis já definidas
# no ambiente (por exemplo, no painel do Render) têm prioridade.
load_dotenv(BASE_DIR / ".env")

EM_RENDER = os.environ.get("RENDER") == "true"

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY")
if not SECRET_KEY:
    if EM_RENDER:
        raise ImproperlyConfigured(
            "A variável DJANGO_SECRET_KEY não foi definida. Configure uma "
            "chave secreta nas variáveis de ambiente do serviço no Render."
        )
    SECRET_KEY = "chave-temporaria-apenas-para-desenvolvimento"

DEBUG = os.environ.get("DJANGO_DEBUG", "0" if EM_RENDER else "1") == "1"
ALLOWED_HOSTS = [
    host.strip()
    for host in os.environ.get("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")
    if host.strip()
]

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "corsheaders",
    "formularios",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

# Origens permitidas para o servidor de desenvolvimento do Vite.
# A lista pode ser sobrescrita pela variável CORS_ALLOWED_ORIGINS,
# separando as origens por vírgula.
CORS_ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get(
        "CORS_ALLOWED_ORIGINS",
        (
            "http://localhost:5173,"
            "http://127.0.0.1:5173,"
            "http://localhost:5174,"
            "http://127.0.0.1:5174"
        ),
    ).split(",")
    if origin.strip()
]

CORS_ALLOW_CREDENTIALS = True

# Origens confiáveis para proteção CSRF.
CSRF_TRUSTED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get(
        "CSRF_TRUSTED_ORIGINS",
        (
            "http://localhost:5173,"
            "http://127.0.0.1:5173,"
            "http://localhost:5174,"
            "http://127.0.0.1:5174"
        ),
    ).split(",")
    if origin.strip()
]

# O frontend será servido pela Vercel com proxy /api, mantendo as requisições
# na mesma origem do navegador. Lax evita depender de cookies third-party.
CSRF_COOKIE_SAMESITE = "Lax"
CSRF_COOKIE_SECURE = EM_RENDER
SESSION_COOKIE_SECURE = EM_RENDER

# O Render termina HTTPS no proxy e encaminha o protocolo original neste header.
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

# Em produção, o Render fornece DATABASE_URL para conectar ao PostgreSQL.
# Localmente, sem essa variável, o projeto continua usando SQLite.
DATABASE_URL = os.environ.get("DATABASE_URL", "").strip()

if DATABASE_URL:
    DATABASES = {
        "default": dj_database_url.parse(
            DATABASE_URL,
            conn_max_age=600,
            conn_health_checks=True,
        )
    }
elif os.environ.get("RENDER") == "true":
    raise ImproperlyConfigured(
        "A variável DATABASE_URL não foi definida. Configure a URL interna "
        "do PostgreSQL nas variáveis de ambiente do serviço no Render."
    )
else:
    # Mantém o banco SQLite para desenvolvimento local.
    caminho_banco = os.environ.get("SQLITE_DB_PATH", "").strip()
    SQLITE_DB_PATH = Path(caminho_banco or "db.sqlite3")
    if not SQLITE_DB_PATH.is_absolute():
        SQLITE_DB_PATH = BASE_DIR / SQLITE_DB_PATH

    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": SQLITE_DB_PATH,
        }
    }

AUTH_PASSWORD_VALIDATORS = []

LANGUAGE_CODE = "pt-br"
TIME_ZONE = "America/Sao_Paulo"
USE_I18N = True
USE_TZ = True

STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

STORAGES = {
    "default": {
        "BACKEND": "django.core.files.storage.FileSystemStorage",
    },
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
    },
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
        },
    },
    "loggers": {
        "django.security.csrf": {
            "handlers": ["console"],
            "level": "WARNING",
            "propagate": False,
        },
    },
}
