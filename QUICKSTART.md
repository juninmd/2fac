# 🚀 Quick Start — 2FAC

Guia curto para rodar, desenvolver e usar o **2FAC** (Electron + React, TOTP local).

## 1. Pré-requisitos

- Node.js 22+
- pnpm 10 (versão fixada em `packageManager` no `package.json`)

## 2. Instalação

```bash
git clone https://github.com/juninmd/2fac.git
cd 2fac
pnpm install --frozen-lockfile
```

## 3. Desenvolvimento

```bash
pnpm run electron:dev
```

Esse comando compila o processo principal (`scripts/build-main.mjs`), sobe o
webpack-dev-server em `http://localhost:3000` e abre o Electron apontando para ele.

Comandos isolados:

```bash
pnpm run dev:main        # esbuild do main/preload em watch
pnpm run dev:renderer    # webpack-dev-server (porta 3000)
pnpm run build           # tsc --noEmit + build do main/preload + build do renderer
pnpm run lint            # ESLint
pnpm exec jest --ci      # testes unitários (Jest)
pnpm run test:scripts    # testes do cálculo de versão do release
pnpm start               # executa o app já buildado em dist/
```

## 4. Build de produção

```bash
pnpm run electron:build
```

Gera os instaladores da sua plataforma via `electron-builder` em `release/`
(Windows: NSIS/portable; macOS: DMG/zip; Linux: AppImage/deb). Nada é publicado
por esse comando (`--publish never`).

## 5. Primeiro uso

1. Na primeira abertura, crie a **senha mestra** (mínimo 12 caracteres). Ela
   protege o cofre local cifrado com AES-256-GCM; no disco fica apenas o hash
   bcrypt com salt.
2. Adicione uma conta pelo botão **+** no topo (ou <kbd>Ctrl</kbd>+<kbd>N</kbd>):
   - **Escanear QR da Tela** lê um QR `otpauth://` visível na tela;
   - ou preencha conta, emissor e chave Base32 manualmente.
3. O código TOTP é gerado a cada 30 s (algoritmos SHA1/SHA256/SHA512, 6–8
   dígitos). Clique no código para copiar; códigos ficam mascarados por padrão
   (`Configurações → Segurança → Ocultar códigos 2FA`).
4. Use a barra para alternar entre **grade** e **lista + detalhe**; arraste para
   reordenar (com a busca vazia).

### Atalhos

| Atalho | Ação |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>F</kbd> | Buscar conta |
| <kbd>Ctrl</kbd>+<kbd>N</kbd> | Abrir/fechar painel de adicionar conta |
| <kbd>Ctrl</kbd>+<kbd>,</kbd> | Abrir Configurações |
| <kbd>Ctrl</kbd>+<kbd>L</kbd> | Bloquear o app |
| <kbd>Esc</kbd> | Fechar painéis / limpar busca |
| <kbd>↑</kbd>/<kbd>↓</kbd> | Navegar na lista (modo lista) |

No macOS use <kbd>Cmd</kbd> no lugar de <kbd>Ctrl</kbd>.

## 6. Importar e exportar

Em **Configurações → Dados**:

- **Backup cifrado (recomendado):** exporta/restaura um `.enc` protegido pela
  senha informada na hora (Argon2id + AES-256-GCM).
- **JSON em texto puro:** exportar exige a senha mestra; o arquivo sai com
  permissão restrita (`0600`). Importar aceita o backup do próprio 2FAC e ignora
  segredos duplicados.
- **Authy / URIs:** arquivo JSON do Authy ou lista de linhas `otpauth://` (ou
  segredos Base32 soltos).
- **Google Authenticator:** link `otpauth-migration://offline?data=...` em um
  arquivo `.txt`.

Também é possível abrir um link `otpauth://` pelo protocolo registrado do app.

## 7. Configurações

- **Geral:** tema claro/escuro, cor de destaque, minimizar para a bandeja ao
  fechar, iniciar com o sistema.
- **Segurança:** bloqueio automático por inatividade (minutos), desfocar ao
  perder foco, ocultar códigos, trocar a senha mestra (recifra o cofre).
- **Dados:** backups e importações acima.
- **Dispositivos:** apenas este desktop (sem sincronização em nuvem).
- **Sobre:** versão, contagem de contas e atualização automática.

Após 5 tentativas erradas seguidas de senha mestra, desbloqueio e exportação em
texto puro ficam bloqueados por 30 segundos.

## 8. Onde ficam os dados

- Cofre e configurações no `electron-store` do usuário (diretório de dados do
  app: ex. `~/.config/2fac` no Linux, `%APPDATA%/2fac` no Windows,
  `~/Library/Application Support/2fac` no macOS).
- Tokens ficam cifrados em `encryptedVault`; nunca são enviados para servidores.
- A única chamada de rede é a checagem de atualizações no GitHub Releases
  (`api.github.com`), ativa somente no app empacotado.

## 9. Troubleshooting

- **Porta 3000 em uso:** encerre o processo que a ocupa (ex.:
  `ss -ltnp 'sport = :3000'` no Linux, `netstat -ano | findstr :3000` no
  Windows) ou altere `devServer.port` em `webpack.config.ts`.
- **Erros após atualizar dependências:** remova `node_modules` e reinstale com
  `pnpm install --frozen-lockfile`.
- **App não abre após build:** rode `pnpm run build` antes de `pnpm start`.
- **Backup não importa:** confira se é um JSON válido (backup em texto puro) ou
  um `.enc` gerado pelo 2FAC com a senha correta.

## 10. Documentação

- [`README.md`](README.md) — visão geral, stack e segurança.
- [`docs/RELEASE.md`](docs/RELEASE.md) — release automático e auto-update.
- [`SECURITY.md`](SECURITY.md) — política de segurança.
- [`AGENTS.md`](AGENTS.md) — regras para contribuições e agentes.
