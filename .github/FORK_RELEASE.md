# Release do fork

## Invariantes

- `appId`: `com.stablyai.orca`
- `productName`: `Orca`
- identidade empacotada: `Orca`
- dados compartilhados: `~/.orca`, `%APPDATA%\orca` e `~/Library/Application Support/Orca`
- origem de atualização: releases de `hugolrf/orca`

`node config/scripts/release/verify-fork-identity.mjs` bloqueia a release quando um desses identificadores estruturais ou o owner do updater diverge.

## Disparo

1. Abra Actions → Fork Release → Run workflow.
2. Escolha `ref`, `kind` e mantenha `dry_run=true` na primeira execução.
3. Confira todos os gates do `Cut Release` e os artefatos previstos.
4. Rode novamente com `dry_run=false` somente depois da autorização do Hugo.

O fluxo oficial produz macOS arm64, Windows x64 e os artefatos de servidor/orcad. O fork precisa configurar os mesmos secrets de assinatura e notarização exigidos por `release-cut.yml`; sem eles, o instalador pode ser gerado para diagnóstico, mas não deve ser tratado como auto-update válido.

## Preservação do perfil

Antes da primeira publicação e em toda mudança de empacotamento:

1. Instale a release anterior num usuário descartável ou runner isolado.
2. Crie dados sintéticos representando projeto, grupo, cor, pareamento e servidor nos diretórios padrão.
3. Registre hashes e caminhos do perfil e de `~/.orca`.
4. Instale a nova release por cima, sem remover a anterior.
5. Rode `verify-fork-identity.mjs` e compare hashes, caminhos e registros.
6. Abra o build oculto por CDP e confirme que os cinco tipos de dados continuam visíveis.
7. Bloqueie a publicação se qualquer caminho mudar ou dado desaparecer.

## Runtimes remotos

A release publica o servidor da mesma revisão do app. Depois da publicação, com autorização separada, atualize os runtimes do Desktop e do M1 para essa revisão e confirme as capabilities `task-source-context.v1` e `azure-tasks.v1`. Não misture app novo com orcad antigo na validação final das fontes remotas.
