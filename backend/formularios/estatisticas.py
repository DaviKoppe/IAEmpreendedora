
"""Consultas estatísticas utilizadas pelo dashboard."""

from datetime import date
from typing import Any

from django.db.models import Count, QuerySet
from django.db.models.functions import TruncDate, TruncMonth

from .models import BeneficioResposta, RespostaQuestionario
from .validators import OPCOES


def filtrar_periodo(
    inicio: date | None = None,
    fim: date | None = None,
) -> QuerySet[RespostaQuestionario]:
    """Questionários enviados entre as datas (inclusive, horário local)."""
    respostas = RespostaQuestionario.objects.all()

    if inicio:
        respostas = respostas.filter(criado_em__date__gte=inicio)

    if fim:
        respostas = respostas.filter(criado_em__date__lte=fim)

    return respostas


def calcular_percentual(parte: int, total: int) -> float:
    """Calcula o percentual, evitando divisão por zero."""
    return round(100 * parte / total, 1) if total else 0.0


def distribuir_escolha_unica(
    respostas: QuerySet[RespostaQuestionario],
    campo: str,
) -> list[dict[str, Any]]:
    """Calcula quantidade e percentual de cada alternativa."""
    total = respostas.count()

    contagens = dict(
        respostas.order_by()
        .values_list(campo)
        .annotate(quantidade=Count("id"))
    )

    return [
        {
            "alternativa": alternativa,
            "quantidade": contagens.get(alternativa, 0),
            "percentual": calcular_percentual(
                contagens.get(alternativa, 0),
                total,
            ),
        }
        for alternativa in OPCOES[campo]
    ]


def distribuir_beneficios(
    respostas: QuerySet[RespostaQuestionario],
) -> list[dict[str, Any]]:
    """Conta quantos questionários selecionaram cada benefício."""
    total = respostas.count()

    contagens = dict(
        BeneficioResposta.objects.filter(resposta__in=respostas)
        .order_by()
        .values_list("beneficio")
        .annotate(questionarios=Count("resposta", distinct=True))
    )

    return [
        {
            "alternativa": beneficio,
            "questionarios": contagens.get(beneficio, 0),
            "percentual": calcular_percentual(
                contagens.get(beneficio, 0),
                total,
            ),
        }
        for beneficio in OPCOES["beneficios_ia"]
    ]


def contar_feedbacks(
    respostas: QuerySet[RespostaQuestionario],
) -> int:
    """Conta apenas feedbacks que possuem conteúdo."""
    return respostas.filter(feedback__regex=r"\S").count()


def evoluir_respostas(
    respostas: QuerySet[RespostaQuestionario],
    agrupar_por: type[TruncDate] | type[TruncMonth] = TruncDate,
) -> list[dict[str, Any]]:
    """Agrupa os questionários por dia ou por mês."""
    return list(
        respostas.annotate(periodo=agrupar_por("criado_em"))
        .values("periodo")
        .annotate(quantidade=Count("id"))
        .order_by("periodo")
    )


def obter_indicadores(
    inicio: date | None = None,
    fim: date | None = None,
) -> dict[str, Any]:
    """Reúne todos os indicadores para o dashboard."""
    todas_respostas = filtrar_periodo(inicio, fim)
    respostas = todas_respostas.filter(is_test_data=False)

    return {
        "total_questionarios": respostas.count(),
        "faixa_etaria": distribuir_escolha_unica(respostas, "faixa_etaria"),
        "conhecimento_financeiro": distribuir_escolha_unica(
            respostas, "conhecimento_financeiro"
        ),
        "ferramenta_financeira": distribuir_escolha_unica(
            respostas, "ferramenta_financeira"
        ),
        "uso_ia": distribuir_escolha_unica(respostas, "uso_ia"),
        "uso_ia_financas": distribuir_escolha_unica(
            respostas, "uso_ia_financas"
        ),
        "beneficios_ia": distribuir_beneficios(respostas),
        "confianca_ia": distribuir_escolha_unica(
            respostas, "confianca_ia"
        ),
        "interesse_ia": distribuir_escolha_unica(
            respostas, "interesse_ia"
        ),
        "feedbacks": contar_feedbacks(respostas),
        # Inclui registros sintéticos somente na série diária para testar o gráfico.
        "evolucao_diaria": evoluir_respostas(todas_respostas),
        "evolucao_mensal": evoluir_respostas(respostas, TruncMonth),
    }
