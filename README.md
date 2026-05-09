# Barbearia Clássica

Um site completo para barbearia premium com tema retrô (1920-1950), implementado com práticas modernas de 2026. Inclui sistema de agendamento online com pagamento via Pix.

![Barbearia Clássica](docs/preview.png)

## Características

- **Design Retrô Premium**: Estética clássica de 1920-1950 combinada com minimalismo moderno
- **Sistema de Agendamento**: Wizard completo com seleção de serviço, barbeiro, data/hora
- **Pagamento Pix**: Integração completa com geração de QR Code e código copia-e-cola
- **Responsivo**: Adaptado para desktop, tablet, smartphone e smartwatch
- **Acessível**: Navegação por teclado, leitores de tela, alto contraste
- **Seguro**: Headers de segurança, rate limiting, validação de inputs, anti-spam

## Stack Tecnológico

### Frontend
- HTML5 semântico
- CSS3 com variáveis e Grid/Flexbox
- JavaScript vanilla (ES6+)
- Sem frameworks (performance máxima)

### Backend
- Node.js 18+
- Express.js
- SQLite (better-sqlite3)

## Estrutura do Projeto

```
barbearia-retro/
├── public/                 # Arquivos estáticos (frontend)
│   ├── css/               # Folhas de estilo
│   │   ├── variables.css  # Variáveis de cores e tipografia
│   │   ├── base.css       # Estilos base e reset
│   │   ├── components.css # Componentes UI
│   │   ├── responsive.css # Media queries
│   │   └── booking.css    # Estilos do agendamento
│   ├── js/                # Scripts JavaScript
│   │   ├── main.js        # Funções utilitárias
│   │   ├── navigation.js  # Menu mobile
│   │   ├── quick-contact.js # Contato flutuante
│   │   ├── gallery.js     # Galeria de imagens
│   │   └── booking.js     # Wizard de agendamento
│   ├── icons/             # Ícones SVG
│   ├── index.html         # Página inicial
│   ├── servicos.html      # Página de serviços
│   ├── equipe.html        # Página da equipe
│   ├── galeria.html       # Página da galeria
│   └── agendamento.html   # Página de agendamento
├── server/                # Backend Node.js
│   ├── server.js          # Servidor Express
│   ├── database/          # Banco de dados
│   │   ├── init.js        # Inicialização do DB
│   │   └── connection.js  # Conexão SQLite
│   ├── routes/            # Rotas da API
│   │   ├── bookings.js    # Agendamentos
│   │   ├── slots.js       # Horários disponíveis
│   │   └── pix.js         # Pagamentos Pix
│   └── middleware/        # Middlewares
│       ├── validation.js  # Validação de dados
│       ├── security.js    # Segurança
│       └── logging.js     # Logging
├── config/                # Configurações
│   └── site.json          # Configurações do site
├── docs/                  # Documentação
│   └── DESIGN_STRATEGY.md # Estratégia de design
├── data/                  # Dados do SQLite (criado automaticamente)
├── .env.example           # Exemplo de variáveis de ambiente
├── package.json           # Dependências Node.js
└── README.md              # Este arquivo
```

## Instalação

### Pré-requisitos
- Node.js 18 ou superior
- npm ou yarn

### Passos

1. **Clone ou extraia o projeto**
```bash
cd barbearia-retro
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure as variáveis de ambiente**
```bash
cp .env.example .env
# Edite o arquivo .env com suas configurações
```

4. **Inicialize o banco de dados**
```bash
npm run init-db
```

5. **Inicie o servidor**
```bash
# Modo desenvolvimento (com auto-reload)
npm run dev

# Modo produção
npm start
```

6. **Acesse o site**
```
https://iuryfso.github.io/barbershop-retro/
```

## Modos de Operação

O site suporta dois modos de operação, configuráveis em `config/site.json`:

### Modo Simples (2 páginas)
```json
{
  "mode": "simple"
}
```

Neste modo, apenas as páginas essenciais são exibidas:
- `index.html` - Home com serviços integrados
- `historia.html` - Institucional e contato

### Modo Complexo (5 páginas) - Padrão
```json
{
  "mode": "complex"
}
```

Navegação completa:
- `index.html` - Home
- `servicos.html` - Serviços detalhados
- `equipe.html` - Perfil dos barbeiros
- `galeria.html` - Portfolio de fotos
- `agendamento.html` - Sistema de agendamento

## Configuração

### Personalização de Cores

Edite `public/css/variables.css`:

```css
:root {
  --color-primary: #1A1A1A;      /* Cor principal */
  --color-gold: #C9A962;          /* Cor de destaque */
  --color-cream: #F5F0E6;         /* Fundo claro */
  /* ... */
}
```

### Configuração do Site

Edite `config/site.json`:

```json
{
  "info": {
    "nome": "Sua Barbearia",
    "telefone": "+55 11 99999-9999",
    "endereco": "Rua Exemplo, 123"
  },
  "social": {
    "instagram": "https://instagram.com/suabarbearia",
    "whatsapp": "https://wa.me/5511999999999"
  },
  "servicos": [
    {
      "id": "corte-classico",
      "nome": "Corte Clássico",
      "preco": 65.00
    }
  ]
}
```

### Configuração Pix

Edite `.env`:

```env
PIX_KEY=sua_chave_pix@email.com
PIX_KEY_TYPE=EMAIL
PIX_MERCHANT_NAME=Sua Barbearia
```

## API Endpoints

### Agendamentos

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/bookings` | Lista agendamentos |
| GET | `/api/bookings/:id` | Detalhes de um agendamento |
| POST | `/api/bookings` | Cria novo agendamento |
| PUT | `/api/bookings/:id` | Atualiza agendamento |
| DELETE | `/api/bookings/:id` | Cancela agendamento |

### Horários

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/slots?date=YYYY-MM-DD` | Horários disponíveis |

### Pix

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/pix/generate` | Gera código Pix |
| POST | `/api/pix/webhook` | Webhook de confirmação |
| GET | `/api/pix/status/:txid` | Consulta status |
| POST | `/api/pix/simulate` | Simula pagamento (DEV) |

## Segurança

### Headers Implementados
- `Content-Security-Policy`
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `X-XSS-Protection`
- `Referrer-Policy`

### Proteções
- Rate limiting (100 req/15min)
- Validação de inputs
- Sanitização de dados
- Honeypot anti-spam
- Time-to-submit heuristic

### Dados Sensíveis
- Nunca logados
- Nunca expostos em APIs públicas
- Armazenados apenas quando necessário

## Responsividade

### Breakpoints

| Dispositivo | Largura | Ajustes |
|-------------|---------|---------|
| Smartwatch | ≤ 360px | Wizard em passos, elementos mínimos |
| Smartphone | ≤ 768px | Menu hamburguer, cards empilhados |
| Tablet | 769-1024px | Grid 2 colunas |
| Desktop | > 1024px | Layout completo |

### Smartwatch
- Navegação: ícone apenas
- Booking: 1 passo por tela
- Contato: botão flutuante simplificado

## Personalização de Imagens

As imagens são carregadas do Unsplash. Para usar suas próprias imagens:

1. Edite `config/site.json`
2. Substitua as URLs nas propriedades do objeto `imagens`
3. Ou hospede localmente em `public/images/`

## Deploy em Produção

### 1. Preparação
```bash
# Instale dependências de produção apenas
npm install --production

# Configure variáveis de ambiente
export NODE_ENV=production
export PORT=80
```

### 2. Banco de Dados
```bash
# Inicialize o banco de dados
npm run init-db
```

### 3. Inicie o servidor
```bash
npm start
```

### Recomendações
- Use PM2 para gerenciamento de processos
- Configure HTTPS com Let's Encrypt
- Use um reverse proxy (Nginx)
- Faça backups regulares do banco de dados

## Integração Pix em Produção

Para integração real com um PSP (Provedor de Serviço de Pagamento):

1. Cadastre-se em um PSP (Mercado Pago, Pagar.me, etc.)
2. Obtenha as credenciais de API
3. Substitua a função `generatePixPayload` em `server/routes/pix.js`
4. Configure o webhook do PSP para apontar para `/api/pix/webhook`
5. Remova ou proteja a rota de simulação

## Licença

MIT License - Livre para uso comercial e pessoal.

## Suporte

Para dúvidas ou sugestões, entre em contato através do email: contato@barbeariaclassica.com.br

---

**Barbearia Clássica** - Tradição em cada corte desde 1925.
