# Sistema JF Hospitalar

        Sistema web full-stack para gestão de clínicas e fluxos hospitalares. O projeto foca na descentralização de agendamentos, digitalização de prontuários e controle de acesso estrito baseado em perfis (RBAC).

---

## Pré-requisitos

        - Node.js (versão 18 ou superior)  
        - MongoDB (rodando localmente na porta 27017 ou via URI do Atlas)

---

## Configuração e Execução

    O projeto é dividido em dois diretórios principais: `backend` e `frontend`. É necessário rodar ambos simultaneamente.

### Backend (Servidor e API)

1. Acesse o diretório do backend:

        ```bash
        cd backend

        Instale as dependências:

        npm install

        Crie um arquivo .env na raiz da pasta backend com as seguintes variáveis:

        PORT=3000
        MONGO_URI=mongodb://localhost:27017/hospital_db
        JWT_SECRET=insira_uma_chave_segura_aqui

        Popule o banco de dados com o usuário administrador inicial (Secretária):

        npx ts-node src/db/seed.ts

        As credenciais de acesso geradas serão exibidas no terminal.

        Inicie o servidor em modo de desenvolvimento:

        npm run dev
        Frontend (Interface)

        Acesse o diretório do frontend:

        cd frontend

        Instale as dependências:

        npm install

        Inicie a aplicação:

        npm run dev

        A interface estará disponível no navegador através do endereço: http://localhost:5117
        .

        Observações de Sistema Operacional

        macOS / Linux: Caso ocorram erros de permissão de rede ou pastas, utilize sudo antes dos comandos de instalação. Certifique-se de que o serviço do MongoDB está ativo:

        brew services start mongodb-community

        ou

        systemctl start mongod

        Windows: Recomenda-se o uso do PowerShell. Se houver bloqueio na execução de scripts, abra o PowerShell como Administrador e rode:

        Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
        Arquitetura de Perfis (Módulos)

O acesso ao sistema é restrito e definido por três perfis principais:

1. Secretária (Administração)

        Cadastro centralizado de usuários (Médicos e Pacientes) garantindo validação de identidade.

        Acompanhamento do dashboard com métricas da clínica.

        Gerenciamento de internações e controle de entrada/saída de visitantes.

        Aprovação ou rejeição de documentos médicos emitidos.

2. Médico (Corpo Clínico)

        Configuração da própria grade de horários e dias de atendimento.

        Acesso à agenda diária e controle de ocupação.

        Preenchimento digital de prontuários ao final de cada atendimento.

        Emissão de documentos (receitas e atestados) sujeitos à triagem da secretaria.

3. Paciente

        Agendamento autônomo de novas consultas com base na grade disponível dos médicos.

        Recebimento de alertas de cancelamento.

        Acesso ao histórico clínico próprio.

        Download direto de documentos e atestados aprovados em formato PDF.

Stack Tecnológica

        Backend: Node.js, Express, TypeScript, MongoDB (Mongoose)

        Segurança: JSON Web Tokens (JWT), Bcrypt.js, Helmet, Express-Mongo-Sanitize

        Validação e Utilitários: Zod (Schema Validation), PDFKit.

        Frontend: React, Vite, TypeScript, Tailwind CSS, Axios

Estrutura de Diretórios

            sistema-hospitalar/
    ├── backend/            # API REST (Node.js + Express + TypeScript)
    │   ├── src/
    │   │   ├── models/     # Esquemas do MongoDB (Mongoose)
    │   │   ├── routes/     # Definição das rotas da API
    │   │   └── app.ts      # Entrada principal do servidor
    │   └── uploads/        # Armazenamento de imagens e documentos
    ├── frontend/           # Interface (React + Vite + TypeScript)
    │   ├── src/
    │   │   ├── components/ # Componentes reutilizáveis (Tailwind CSS)
    │   │   ├── pages/      # Telas principais do sistema
    │   │   └── assets/     # Estilos e imagens estáticas
    └── README.md           # Este arquivo