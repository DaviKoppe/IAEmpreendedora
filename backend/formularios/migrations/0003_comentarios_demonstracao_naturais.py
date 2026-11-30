"""Reescreve os comentários sintéticos com linguagem natural, sem prefixo repetido."""
from django.db import migrations


COMENTARIOS = {
    "O conteúdo foi claro e fácil de acompanhar.": "Gostei, principalmente porque explica as coisas sem complicar.",
    "Gostei da proposta de aproximar tecnologia e educação financeira.": "Curti a ideia! Acho que pode ajudar bastante quem tem dificuldade de controlar o dinheiro.",
    "As informações ajudam a pensar melhor na organização do dinheiro.": "Gostei da parte sobre planejamento. É algo que eu preciso melhorar.",
    "Achei interessante conhecer novas formas de planejar os gastos.": "Não conhecia algumas dessas possibilidades de usar IA nas finanças.",
    "O projeto apresenta um tema importante de maneira acessível.": "Projeto importante, principalmente para pequenos negócios.",
    "A iniciativa pode ajudar quem está começando a organizar as finanças.": "Esse tipo de conteúdo faz falta, principalmente pra quem está começando a empreender.",
    "Gostei dos exemplos e da linguagem simples.": "Explicação direta, sem ficar usando termos difíceis.",
    "Seria interessante aprofundar ainda mais o uso consciente da IA.": "Seria legal ter mais exemplos de ferramentas que a gente pode usar no dia a dia.",
    "O questionário foi rápido e fácil de responder.": "Questionário rapidinho e bem tranquilo de responder.",
    "Aprendi que a tecnologia pode ser uma aliada no planejamento.": "Eu não sabia que dava para usar IA para organizar os gastos.",
    "O projeto tem uma proposta útil para pequenos empreendedores.": "Acho que pode ser bem útil pra quem toca um pequeno negócio.",
    "As explicações foram objetivas e interessantes.": "Gostei da proposta, dá vontade de pesquisar mais sobre o assunto.",
    "Gostei de conhecer possibilidades de ferramentas financeiras.": "Foi bom conhecer ferramentas que podem facilitar a organização financeira.",
    "A iniciativa incentiva decisões financeiras mais conscientes.": "Consegui entender melhor como a IA pode ajudar, mas também que é bom conferir as informações.",
    "Conteúdo relevante e apresentado de forma acessível.": "Conteúdo bem explicado. Acho que vale divulgar para mais pessoas.",
}


def atualizar_comentarios(apps, schema_editor):
    Resposta = apps.get_model("formularios", "RespostaQuestionario")
    banco = schema_editor.connection.alias
    prefixo = "[DADO DE TESTE] "

    for resposta in Resposta.objects.using(banco).filter(is_test_data=True).iterator():
        texto = resposta.feedback
        if texto.startswith(prefixo):
            texto = texto[len(prefixo):]
        texto = COMENTARIOS.get(texto, texto)
        if texto != resposta.feedback:
            Resposta.objects.using(banco).filter(pk=resposta.pk).update(feedback=texto)


def reverter_comentarios(apps, schema_editor):
    Resposta = apps.get_model("formularios", "RespostaQuestionario")
    banco = schema_editor.connection.alias
    reverso = {novo: antigo for antigo, novo in COMENTARIOS.items()}
    for resposta in Resposta.objects.using(banco).filter(is_test_data=True).iterator():
        original = reverso.get(resposta.feedback)
        if original:
            Resposta.objects.using(banco).filter(pk=resposta.pk).update(
                feedback="[DADO DE TESTE] " + original
            )


class Migration(migrations.Migration):
    dependencies = [("formularios", "0002_amostra_evolucao_diaria")]

    operations = [migrations.RunPython(atualizar_comentarios, reverter_comentarios)]
