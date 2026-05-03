# Estratégia de Design - Barbearia Retrô Premium

## Filosofia de Design

### Retro + Minimalismo Moderno (2026)

A identidade visual deste projeto nasce da fusão entre a **elegância atemporal das barbearias clássicas** (1920-1950) e a **clareza funcional do minimalismo contemporâneo**. O objetivo é criar uma experiência que evoque nostalgia sem parecer datada, transmitindo:

- **Tradição** - Herança de gerações de artesãos
- **Exclusividade** - Atendimento personalizado, não massificado
- **Masculinidade** - Força contida, sem agressividade
- **Autenticidade** - Genuíno, não fabricado

## Paleta de Cores

### Cores Primárias
| Cor | HEX | Uso |
|-----|-----|-----|
| Preto Carvão | `#1A1A1A` | Fundos principais, header, footer |
| Marrom Café | `#3D2914` | Seções alternadas, elementos de destaque |
| Verde Musgo Profundo | `#2C3E2D` | Toques de cor, hover states |

### Cores Secundárias
| Cor | HEX | Uso |
|-----|-----|-----|
| Creme Envelhecido | `#F5F0E6` | Fundo de texto, cards |
| Bege Pergaminho | `#E8E0D0` | Fundos alternados, seções |
| Marfim | `#FAF8F3` | Fundo principal do site |

### Cores de Destaque (Metálicas)
| Cor | HEX | Uso |
|-----|-----|-----|
| Ouro Mate | `#C9A962` | Botões primários, bordas, ícones |
| Cobre | `#B87333` | Hover states, elementos secundários |
| Bronze | `#8B7355` | Detalhes sutis, sombras |

### Neutros
| Cor | HEX | Uso |
|-----|-----|-----|
| Cinza Escuro | `#4A4A4A` | Texto secundário |
| Cinza Médio | `#8B8B8B` | Placeholders, bordas |
| Cinza Claro | `#D4D4D4` | Divisores, bordas sutis |

## Tipografia

### Fonte Principal (Títulos)
**Playfair Display** - Serif clássico com personalidade
- Uso: H1, H2, H3, navegação principal
- Pesos: 400 (Regular), 700 (Bold)
- Estilo: Maiúsculas com letter-spacing generoso
- Fallback: `'Playfair Display', 'Georgia', 'Times New Roman', serif`

### Fonte Secundária (Corpo)
**Inter** - Sans-serif moderna, altamente legível
- Uso: Parágrafos, formulários, labels
- Pesos: 400 (Regular), 500 (Medium), 600 (Semibold)
- Fallback: `'Inter', 'Helvetica Neue', 'Arial', sans-serif`

### Escala Tipográfica
| Elemento | Tamanho Desktop | Tamanho Mobile | Peso |
|----------|-----------------|----------------|------|
| H1 | 4rem (64px) | 2.5rem (40px) | 700 |
| H2 | 3rem (48px) | 2rem (32px) | 700 |
| H3 | 2rem (32px) | 1.5rem (24px) | 700 |
| H4 | 1.5rem (24px) | 1.25rem (20px) | 600 |
| Body | 1rem (16px) | 1rem (16px) | 400 |
| Small | 0.875rem (14px) | 0.875rem (14px) | 400 |

## Elementos Visuais

### Texturas
- **Papel Envelhecido**: Overlay sutil de 5% opacidade
- **Couro**: Padrão discreto em bordas de seção
- **Madeira**: Uso em elementos decorativos apenas

### Bordas e Sombras
- Bordas: 1px sólido com cores metálicas (30% opacidade)
- Sombras: `0 4px 20px rgba(0,0,0,0.1)` - suaves e elegantes
- Cantos: `border-radius: 4px` - quase reto, refinado

### Separadores
- Linhas horizontais com gradiente metálico
- Ornamentos SVG discretos entre seções
- Nunca chamativos, sempre elegantes

## Responsividade

### Breakpoints
| Dispositivo | Largura | Ajustes |
|-------------|---------|---------|
| Smartwatch | <= 280px | Layout mínimo, wizard em passos |
| Smartphone pequeno | 281-360px | Navegação colapsada, cards empilhados |
| Smartphone | 361-480px | Menu hamburguer, conteúdo simplificado |
| Tablet | 481-768px | Grid 2 colunas, navegação expandida |
| Desktop | 769-1200px | Layout completo, todas as features |
| Desktop grande | > 1200px | Container centralizado, máx. 1200px |

### Comportamento por Dispositivo

#### Smartwatch (<= 360px)
- Navegação: Ícone apenas, menu slide-up
- Hero: Título apenas, sem subtítulo
- Booking: Wizard de 1 passo por tela
- Contato: Botão flutuante ícone-only
- Imagens: Removidas, cores sólidas

#### Smartphone (361-768px)
- Navegação: Hamburguer menu
- Hero: Título + subtítulo curto
- Grid: 1 coluna
- Cards: Empilhados verticalmente
- Booking: Wizard compacto

#### Tablet (769-1024px)
- Navegação: Expandida
- Grid: 2 colunas
- Hero: Imagem + texto lado a lado
- Cards: Grid 2x2

#### Desktop (> 1024px)
- Layout completo
- Grid: 3-4 colunas
- Animações: Ativadas
- Efeitos hover: Completos

## Micro-interações

### Padrões
- **Duração**: 200-300ms (rápidas mas perceptíveis)
- **Easing**: `cubic-bezier(0.4, 0, 0.2, 1)` (suave)
- **Hover em botões**: Elevação + mudança de cor
- **Hover em links**: Underline animado da esquerda
- **Focus**: Outline dourado de 2px (acessibilidade)

### Estados
- **Default**: Estado base
- **Hover**: Interação do mouse
- **Focus**: Navegação por teclado
- **Active**: Clique/Toque
- **Disabled**: Desabilitado (50% opacidade)

## Acessibilidade

- Contraste mínimo: 4.5:1 para texto
- Tamanho de toque mínimo: 44x44px
- Suporte a `prefers-reduced-motion`
- Labels aria em todos os elementos interativos
- Navegação por teclado completa

## Modos de Operação

### Modo Simples (2 páginas)
- `index.html` - Home com serviços integrados
- `historia.html` - Institucional + contato
- Navegação mínima, foco em impacto visual

### Modo Complexo (5 páginas)
- `index.html` - Home
- `servicos.html` - Serviços detalhados
- `equipe.html` - Barbeiros
- `galeria.html` - Portfolio
- `agendamento.html` - Sistema completo
- Navegação completa, experiência imersiva

A troca entre modos é feita via configuração no arquivo `config/site.json`.
