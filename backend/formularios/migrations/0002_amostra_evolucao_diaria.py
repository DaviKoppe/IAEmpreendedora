"""Marca dados sintéticos e cria amostra para testar a evolução diária."""
from datetime import date, datetime, time

from django.db import migrations, models
from django.utils import timezone


AMOSTRA = [
    # Data, quantidade de respostas sintéticas naquele dia.
    (date(2026, 11, 25), 2),
    (date(2026, 11, 26), 3),
    (date(2026, 11, 27), 1),
    (date(2026, 11, 28), 4),
    (date(2026, 11, 29), 2),
    (date(2026, 11, 30), 3),
]

COMENTARIOS = [
    "O conteúdo foi claro e fácil de acompanhar.",
    "Gostei da proposta de aproximar tecnologia e educação financeira.",
    "As informações ajudam a pensar melhor na organização do dinheiro.",
    "Achei interessante conhecer novas formas de planejar os gastos.",
    "O projeto apresenta um tema importante de maneira acessível.",
    "A iniciativa pode ajudar quem está começando a organizar as finanças.",
    "Gostei dos exemplos e da linguagem simples.",
    "Seria interessante aprofundar ainda mais o uso consciente da IA.",
    "O questionário foi rápido e fácil de responder.",
    "Aprendi que a tecnologia pode ser uma aliada no planejamento.",
    "O projeto tem uma proposta útil para pequenos empreendedores.",
    "As explicações foram objetivas e interessantes.",
    "Gostei de conhecer possibilidades de ferramentas financeiras.",
    "A iniciativa incentiva decisões financeiras mais conscientes.",
    "Conteúdo relevante e apresentado de forma acessível.",
]


def inserir_amostra(apps, schema_editor):
    Resposta = apps.get_model("formularios", "RespostaQuestionario")
    Beneficio = apps.get_model("formularios", "BeneficioResposta")
    banco = schema_editor.connection.alias

    # Os feedbacks anteriores eram comentários de teste; limpa somente esse campo.
    Resposta.objects.using(banco).exclude(feedback="").update(feedback="")

    respostas = []
    datas_respostas = []
    indice = 0
    for dia, quantidade in AMOSTRA:
        for _ in range(quantidade):
            respostas.append(Resposta(
                faixa_etaria="18 a 24 anos",
                conhecimento_financeiro="Moderado",
                ferramenta_financeira="Aplicativos financeiros",
                uso_ia="Algumas vezes",
                uso_ia_financas="Organizar gastos",
                confianca_ia="Confiança moderada",
                interesse_ia="Sim",
                feedback="[DADO DE TESTE] " + COMENTARIOS[indice],
                is_test_data=True,
            ))
            datas_respostas.append(timezone.make_aware(datetime.combine(dia, time(12, 0))))
            indice += 1

    Resposta.objects.using(banco).bulk_create(respostas)
    # auto_now_add sobrescreve datas passadas durante bulk_create; atualiza depois.
    for resposta, criado_em in zip(respostas, datas_respostas):
        Resposta.objects.using(banco).filter(pk=resposta.pk).update(criado_em=criado_em)
    criadas = list(Resposta.objects.using(banco).filter(is_test_data=True).order_by("-id")[:len(respostas)])
    Beneficio.objects.using(banco).bulk_create([
        Beneficio(resposta=resposta, beneficio="Organização de gastos")
        for resposta in criadas
    ])


def remover_amostra(apps, schema_editor):
    Resposta = apps.get_model("formularios", "RespostaQuestionario")
    Resposta.objects.using(schema_editor.connection.alias).filter(is_test_data=True).delete()


class Migration(migrations.Migration):
    dependencies = [("formularios", "0001_initial")]

    operations = [
        migrations.AddField(
            model_name="respostaquestionario",
            name="is_test_data",
            field=models.BooleanField(db_index=True, default=False, verbose_name="dado de teste"),
        ),
        migrations.RunPython(inserir_amostra, remover_amostra),
    ]
