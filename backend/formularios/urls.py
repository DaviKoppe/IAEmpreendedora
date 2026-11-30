"""Rotas do aplicativo de formulários."""
from django.urls import path
from . import views

urlpatterns = [
    path("status/", views.status, name="status"),
    path("csrf/", views.csrf, name="csrf"),
    path("questionario/", views.enviar_questionario, name="enviar_questionario"),
    path("dashboard/", views.dashboard, name="dashboard"),
    path("comentarios/", views.comentarios, name="comentarios"),
]