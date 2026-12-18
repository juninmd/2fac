<div align="center">

<img src="public/icon.png" alt="Ícone do 2FAC: um cadeado com chave" width="96" height="96" />

# 🔐 2FAC - Gerenciador Universal de Autenticação 2FA

**Gerenciador desktop de códigos 2FA (TOTP), local e sem nuvem, para quem quer os segredos só na própria máquina.**<br/>
Códigos RFC 6238 gerados offline, backup em JSON e importação direta do Authy.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Electron](https://img.shields.io/badge/platform-Electron-lightgrey.svg)
![React](https://img.shields.io/badge/UI-React-blue.svg)
[![CI](https://img.shields.io/github/actions/workflow/status/juninmd/2fac/ci.yml?branch=main&label=ci)](https://github.com/juninmd/2fac/actions/workflows/ci.yml)

<br/>

<img src=".github/assets/screenshots/grid.png" alt="Tela principal do 2FAC em tema escuro: grade de seis cartões de contas fictícias com o código mascarado e o contador de tempo" width="860" />

</div>

O **2FAC** é um gerenciador de autenticação de dois fatores (2FA) desktop de alto desempenho, focado em privacidade e facilidade de uso. Desenvolvido com **Electron** e **React**, ele oferece uma alternativa robusta e local para gerenciar seus segredos TOTP com segurança total.

---

## ✨ Recursos de Elite

*   📱 **Gestão Unificada:** Gerencie múltiplas contas de serviços diversos em uma única interface elegante.
*   🔐 **TOTP Nativo:** Geração instantânea de códigos (Time-based One-Time Password) conforme RFC 6238.
*   📤 **Portabilidade Total:** Exportação e importação via JSON para backups fáceis e seguros.
*   🔑 **Migração do Authy:** Importe facilmente suas contas existentes do Authy.
*   🎯 **Experiência Fluida:** Interface responsiva com suporte a Drag-and-Drop para reordenação personalizada.
*   ⚡ **Leve & Rápido:** Construído para ser eficiente em recursos do sistema.

---

## 🖼️ Tour

Capturas feitas com contas fictícias (`example.com`).

| | |
| :---: | :---: |
| <img src=".github/assets/screenshots/lock.png" alt="Tela de bloqueio com campo de senha e botão Desbloquear" width="420" /><br/>**Bloqueio**<br/><kbd>Ctrl</kbd>+<kbd>L</kbd><br/>Senha mestra antes de qualquer código. | <img src=".github/assets/screenshots/grid.png" alt="Grade de cartões de contas com código mascarado e contador" width="420" /><br/>**Grade**<br/><kbd>Ctrl</kbd>+<kbd>F</kbd><br/>Todas as contas de uma vez, com busca. |
| <img src=".github/assets/screenshots/list.png" alt="Modo lista com a lista de contas à esquerda e o detalhe da conta selecionada à direita" width="420" /><br/>**Lista e detalhe**<br/>Alterna pelo botão da barra.<br/>Detalhe, edição e remoção da conta. | <img src=".github/assets/screenshots/add.png" alt="Painel lateral Adicionar Conta com botão de escanear QR da tela e formulário manual" width="420" /><br/>**Adicionar conta**<br/><kbd>Ctrl</kbd>+<kbd>N</kbd><br/>Escaneie o QR da tela ou digite a chave. |

Atalhos globais do app: <kbd>Ctrl</kbd>+<kbd>F</kbd> busca, <kbd>Ctrl</kbd>+<kbd>L</kbd> bloqueia, <kbd>Ctrl</kbd>+<kbd>N</kbd> adiciona, <kbd>Ctrl</kbd>+<kbd>,</kbd> abre Configurações, <kbd>Esc</kbd> fecha painéis (<kbd>Cmd</kbd> no macOS).

---

## 🧭 Como Funciona

```mermaid
flowchart LR
    UI["renderer/components/App.tsx"] -->|"window.electron"| PRE["preload/preload.ts"]
    PRE -->|"ipcRenderer.invoke"| MAIN["main/main.ts"]
    MAIN --> STORE["electron-store<br/>(main/store.ts)"]
    MAIN --> CRY["main/crypto.ts<br/>Argon2id + AES-256-GCM"]
    MAIN --> IMP["main/importers.ts<br/>Authy, Google Authenticator, backup"]
    MAIN --> UPD["main/updater.ts<br/>electron-updater"]
    UI --> TOK["hooks/useToken.ts<br/>código TOTP + contador"]
```

O renderer nunca importa módulos Node: tudo que toca disco, senha ou importação passa pelo preload e pelos handlers `ipcMain` do processo principal.

---

## 🔑 Primeiro uso e senha mestra

No primeiro acesso o app pede para criar uma **senha mestra** (mínimo 12 caracteres). Ela é armazenada só como hash **bcrypt** com salt; os seus tokens ficam em um cofre local cifrado em **AES-256-GCM**, com chave derivada por **Argon2id**.

*   A senha mestra pode ser alterada em **Configurações → Segurança** (o cofre é recifrado com a nova chave).
*   Após 5 tentativas erradas seguidas o desbloqueio e a exportação em texto puro ficam bloqueados por 30 segundos.
*   O bloqueio automático por inatividade e o desfoque ao perder foco são configuráveis na mesma aba.
*   Backups: use **Configurações → Dados** para exportar um backup cifrado (recomendado) ou JSON em texto puro (pede a senha mestra).

---

## 🛠️ Tecnologias Utilizadas

| Camada | Tecnologia |
| :--- | :--- |
| **Engine** | [Electron](https://www.electronjs.org/) 45 |
| **Interface** | [React](https://reactjs.org/) 19 + [TypeScript](https://www.typescriptlang.org/) 6 + [@juninmd/sonido](https://www.npmjs.com/package/@juninmd/sonido) |
| **Core 2FA** | [otpauth](https://github.com/hectorm/otpauth) (TOTP RFC 6238) + [protobufjs](https://protobufjs.github.io/protobuf.js/) + [jsQR](https://github.com/cozmo/jsQR) |
| **Criptografia** | Argon2id, bcrypt e AES-256-GCM (`src/main/crypto.ts`) |
| **Storage** | [electron-store](https://github.com/sindresorhus/electron-store) |
| **Build** | [esbuild](https://esbuild.github.io/) (main/preload) + [Webpack](https://webpack.js.org/) (renderer), [electron-builder](https://www.electron.build/) |

---

## 🚀 Como Iniciar

### Pré-requisitos

*   Node.js (v22+)
*   pnpm 10 (versão fixada em `packageManager` no `package.json`; também há `pnpm-lock.yaml`)

### Instalação & Desenvolvimento

```bash
# Clone o repositório
git clone https://github.com/juninmd/2fac.git

# Instale as dependências
pnpm install

# Inicie o modo de desenvolvimento (main em watch + webpack-dev-server + Electron)
pnpm run electron:dev
```

### Build para Produção

```bash
# Gere o instalador para sua plataforma em release/
pnpm run electron:build
```

### Comandos úteis

```bash
pnpm install --frozen-lockfile   # instala exatamente conforme o lockfile
pnpm run build                   # tsc --noEmit + bundle do main/preload + bundle de produção do renderer
pnpm exec jest --ci              # testes unitários (Jest)
pnpm run test:scripts            # testes do cálculo de versão do release (node --test)
pnpm run lint                    # ESLint
pnpm run build:main              # tsc --noEmit + bundle do processo principal/preload em dist/
pnpm run build:renderer          # bundle de produção da interface em dist/renderer
pnpm start                       # abre o Electron usando o build em dist/
```

### Releases e atualização automática

Cada commit no `main` gera tag, build dos instaladores e GitHub Release automaticamente (versão por Conventional Commits); o app se atualiza sozinho. Detalhes em [`docs/RELEASE.md`](docs/RELEASE.md).

---

## ⚙️ Configurações do App

Ficam em Configurações (<kbd>Ctrl</kbd>+<kbd>,</kbd>) e são salvas localmente. Chaves do objeto `AppSettings` em `src/main/types.ts`:

| Chave | Propósito |
| :--- | :--- |
| `autoLock` / `autoLockTimeout` | Bloqueia o app após o tempo de inatividade configurado. |
| `blurOnInactive` | Desfoca a interface quando a janela perde o foco. |
| `maskSecrets` | Mantém os códigos mascarados até clicar para revelar. |
| `minimizeToTray` | Minimiza para a bandeja do sistema. |
| `runOnStartup` | Inicia junto com o sistema. |
| `theme` / `accentColor` | Tema claro/escuro e cor de destaque da interface. |

---

## 🔒 Segurança em Primeiro Lugar

O **2FAC** adota uma política de **Zero Trust** e **Privacidade Local**:
*   **Isolamento Total:** `contextIsolation`, `sandbox` e `nodeIntegration: false` no renderer; a ponte é só o `preload` via `contextBridge`, com CSP restritiva e navegação externa bloqueada.
*   **Dados Locais:** tokens e configurações ficam só neste computador, cifrados em repouso com AES-256-GCM; não há sincronização em nuvem.
*   **Sem Telemetria:** O app não rastreia seu uso nem coleta métricas.
*   **Rede:** a única chamada externa é a verificação de atualizações no GitHub Releases (`api.github.com`), desativada quando o app não está empacotado. Detalhes em [`SECURITY.md`](SECURITY.md) e [`docs/RELEASE.md`](docs/RELEASE.md).

---

## 📂 Estrutura do Projeto

```text
src/
├── main/              # Processo principal: IPC, cofre, criptografia, importadores, updater
├── preload/           # Ponte segura (contextBridge) entre main e renderer
├── renderer/          # Interface React
│   ├── components/    # Telas, cartões, formulários, configurações e testes
│   ├── hooks/         # Geração de TOTP e status de atualização
│   └── utils/         # Código copiável, ícones de marca, reordenação
└── shared/            # Política de senha compartilhada entre main e renderer
scripts/               # Build do main/preload (esbuild) e cálculo de versão do release
docs/                  # Release/auto-update e comparação de UI
public/                # Ícone e HTML base
prototype/             # Protótipo estático de UI (fora do build do app)
```

---

## 📚 Documentação

| Arquivo | Conteúdo |
| :--- | :--- |
| [`QUICKSTART.md`](QUICKSTART.md) | Guia de início rápido do desenvolvimento. |
| [`docs/RELEASE.md`](docs/RELEASE.md) | Release automático, auto-update, assinatura e limites por plataforma. |
| [`docs/COMPARACAO_UI.md`](docs/COMPARACAO_UI.md) | Protótipo de UI × UI atual e paridade com o Authy. |
| [`ROADMAP.md`](ROADMAP.md) | Fases planejadas de evolução. |
| [`CAPABILITIES.md`](CAPABILITIES.md) | Funcionalidades e estrutura para desenvolvedores e agentes. |
| [`SECURITY.md`](SECURITY.md) | Política de segurança. |

---

## ⚠️ Limitações Conhecidas

*   **Sem sincronização multi-dispositivo** e sem app mobile (veja [`docs/COMPARACAO_UI.md`](docs/COMPARACAO_UI.md)).
*   Só **TOTP** é suportado na interface; contas HOTP aparecem como `ERROR` (o contador não é armazenado).
*   O auto-update consulta o GitHub Releases; no macOS exige app assinado e notarizado, no Linux só o AppImage se atualiza e no Windows só o instalador NSIS (detalhes em [`docs/RELEASE.md`](docs/RELEASE.md)).

> [!WARNING]
> Sem assinatura de código (Windows/macOS), a integridade do instalador depende do TLS do GitHub e do `sha512` publicado no mesmo release.

---

## 🤝 Contribuição

Contribuições são o que tornam a comunidade open source um lugar incrível para aprender, inspirar e criar.

1. Faça um **Fork** do projeto
2. Crie sua **Feature Branch** (`git checkout -b feature/AmazingFeature`)
3. Faça **Commit** de suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Faça **Push** para a branch (`git push origin feature/AmazingFeature`)
5. Abra um **Pull Request**

---

## 📄 Licença

Distribuído sob a licença **MIT** (declarada em `package.json`; o repositório ainda não tem um arquivo `LICENSE`).

---

*"Proteja seu acesso digital com simplicidade e soberania de dados."*
