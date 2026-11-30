"""Visões HTTP do aplicativo de formulários."""
import json
from datetime import date
from django.http import JsonResponse
from django.views.decorators.http import require_GET, require_POST
from django.views.decorators.csrf import ensure_csrf_cookie, csrf_exempt
from .estatisticas import obter_indicadores
from .persistencia import salvar_respostas
from .models import RespostaQuestionario
from .validators import validar_respostas
from django.middleware.csrf import get_token


def status(request):
    """Informa que a API está disponível."""
    return JsonResponse({"status": "ok", "mensagem": "API do IAEmpreendedora funcionando."})

@require_GET
@ensure_csrf_cookie
def csrf(request):
    return JsonResponse({
        "status": "ok",
        "csrfToken": get_token(request)
    })


@csrf_exempt
@require_POST
def enviar_questionario(request):
    """Valida as respostas públicas e anônimas e as armazena no banco."""
    try:
        dados = json.loads(request.body)
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse(
            {"status": "erro", "mensagem": "O corpo da requisição deve conter um JSON válido."},
            status=400,
        )

    erros = validar_respostas(dados)
    if erros:
        return JsonResponse(
            {"status": "erro", "mensagem": "Existem respostas inválidas.", "erros": erros},
            status=400,
        )

    salvar_respostas(dados)

    return JsonResponse(
        {
            "status": "ok",
            "mensagem": "Respostas validadas com sucesso.",
        },
        status=201,
    )

@require_GET
def dashboard(request):
    """Retorna os indicadores estatísticos do dashboard."""
    try:
        inicio = (
            date.fromisoformat(request.GET["inicio"])
            if "inicio" in request.GET
            else None
        )
        fim = (
            date.fromisoformat(request.GET["fim"])
            if "fim" in request.GET
            else None
        )
    except ValueError:
        return JsonResponse(
            {
                "status": "erro",
                "mensagem": "As datas devem estar no formato AAAA-MM-DD.",
            },
            status=400,
        )

    if inicio and fim and inicio > fim:
        return JsonResponse(
            {
                "status": "erro",
                "mensagem": "A data inicial não pode ser posterior à data final.",
            },
            status=400,
        )

    indicadores = obter_indicadores(inicio, fim)
    return JsonResponse(indicadores)


@require_GET
def comentarios(request):
    """Retorna os comentários não vazios enviados pelos participantes."""
    comentarios_publicos = (
        RespostaQuestionario.objects
        .filter(feedback__regex=r"\S")
        .order_by("-criado_em")
        .values_list("feedback", flat=True)
    )
    return JsonResponse({"comentarios": list(comentarios_publicos)})
