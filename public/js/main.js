/**
 * MAIN.JS - Barbearia Clássica
 * Funções utilitárias e inicialização geral
 */

// ============================================
// UTILITÁRIOS
// ============================================

/**
 * Debounce - limita a frequência de execução de uma função
 * @param {Function} func - Função a ser debounced
 * @param {number} wait - Tempo de espera em ms
 * @returns {Function}
 */
function debounce(func, wait = 100) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Formata um número de telefone brasileiro
 * @param {string} value - Valor do input
 * @returns {string}
 */
function formatPhone(value) {
    // Remove tudo que não é dígito
    const digits = value.replace(/\D/g, '');
    
    // Limita a 11 dígitos
    const limited = digits.slice(0, 11);
    
    // Aplica a máscara
    if (limited.length <= 2) {
        return limited;
    } else if (limited.length <= 6) {
        return `(${limited.slice(0, 2)}) ${limited.slice(2)}`;
    } else if (limited.length <= 10) {
        return `(${limited.slice(0, 2)}) ${limited.slice(2, 6)}-${limited.slice(6)}`;
    } else {
        return `(${limited.slice(0, 2)}) ${limited.slice(2, 7)}-${limited.slice(7)}`;
    }
}

/**
 * Formata uma data para exibição em português
 * @param {string} dateString - Data em formato ISO (YYYY-MM-DD)
 * @returns {string}
 */
function formatDateBR(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return date.toLocaleDateString('pt-BR', options);
}

/**
 * Formata um valor monetário
 * @param {number} value - Valor numérico
 * @returns {string}
 */
function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
}

/**
 * Gera um código de agendamento único
 * @returns {string}
 */
function generateBookingCode() {
    const prefix = 'BC';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
}

// ============================================
// ANIMAÇÕES DE SCROLL
// ============================================

/**
 * Observador de interseção para animações de entrada
 */
function initScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observa elementos com classe .animate-on-scroll
    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        observer.observe(el);
    });
}

// ============================================
// HEADER SCROLL EFFECT
// ============================================

/**
 * Adiciona classe ao header quando scrolla
 */
function initHeaderScroll() {
    const header = document.querySelector('.header');
    if (!header) return;

    const handleScroll = debounce(() => {
        if (window.scrollY > 50) {
            header.classList.add('header--scrolled');
        } else {
            header.classList.remove('header--scrolled');
        }
    }, 50);

    window.addEventListener('scroll', handleScroll, { passive: true });
}

// ============================================
// INICIALIZAÇÃO
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Inicializa animações de scroll
    initScrollAnimations();
    
    // Inicializa efeito de scroll no header
    initHeaderScroll();
    
    // Adiciona classe para animações de página
    document.body.classList.add('page-loaded');
});

// Exporta funções utilitárias para uso em outros módulos
window.BarbeariaUtils = {
    debounce,
    formatPhone,
    formatDateBR,
    formatCurrency,
    generateBookingCode
};
