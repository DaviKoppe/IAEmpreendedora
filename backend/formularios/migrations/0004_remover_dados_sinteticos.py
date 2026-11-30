"""Remove a amostra sintética criada para demonstração.

Preserva respostas reais: somente registros marcados explicitamente como
is_test_data=True são removidos. BeneficioResposta é removido em cascata.
"""
from django.db import migrations


def remover_dados_sinteticos(apps, schema_editor):
    Resposta = apps.get_model("formularios", "RespostaQuestionario")
    Resposta.objects.using(schema_editor.connection.alias).filter(
        is_test_data=True
    ).delete()


class Migration(migrations.Migration):
    dependencies = [("formularios", "0003_comentarios_demonstracao_naturais")]

    operations = [
        migrations.RunPython(
            remover_dados_sinteticos,
            migrations.RunPython.noop,
        ),
    ]
