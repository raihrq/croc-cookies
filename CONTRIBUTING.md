# Como trabalhar neste projeto

Usamos **Git Flow** com commits no padrão **Conventional Commits**. Vale para todo mundo.

## Branches

| Branch | Para quê | Sai de | Volta para |
|---|---|---|---|
| `main` | o que está no ar | — | — |
| `develop` | integração do dia a dia | `main` | — |
| `feat/*`, `fix/*`, `docs/*`, `style/*`, `refactor/*`, `chore/*` | uma tarefa | `develop` | `develop` |
| `hotfix/*` | correção urgente no que está no ar | `main` | `main` e `develop` |

- **Nunca commite direto na `main` nem na `develop`.** Toda mudança nasce numa branch de tarefa.
- Nome da branch: `tipo/descricao-curta`, em minúsculas, sem acento, com hífens. Exemplo: `feat/carrinho-de-sabores`.
- Não existe mais `master`. A branch padrão é a `main`.

## Fluxo de uma tarefa

```bash
git switch develop
git pull
git switch -c feat/minha-tarefa

# ... trabalha e commita ...

git switch develop
git pull
git merge --no-ff feat/minha-tarefa
git push
git branch -d feat/minha-tarefa
```

## Commits

Formato: `tipo(escopo opcional): descrição`

- Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Descrição em português, no presente, minúscula, sem ponto final, até 72 caracteres.
- Um commit, um assunto.

Exemplos:

```
feat(sabores): adiciona sabor pistache
fix: corrige link do whatsapp no rodapé
docs: atualiza horário da loja
```

## Versões

Quando a `develop` estiver pronta para ir ao ar, ela entra na `main` e ganha uma tag:

- `v1.0.1`: ajuste de texto, foto ou correção
- `v1.1.0`: seção ou recurso novo
- `v2.0.0`: reformulação do site

```bash
git switch main
git pull
git merge --no-ff develop
git tag -a v1.1.0 -m "v1.1.0: resumo do que mudou"
git push origin main v1.1.0
```

## Ainda está na `master`?

Se você clonou antes da troca, rode uma vez na pasta do projeto:

```bash
git branch -m master main
git fetch origin --prune
git branch -u origin/main main
git remote set-head origin -a
git switch develop
```

Se tiver commits na `master` que ainda não foram enviados, antes disso crie uma branch com eles (`git switch -c feat/minha-mudanca`) e junte essa branch na `develop`.
