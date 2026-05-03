/**
 * NAVIGATION.JS - Barbearia Clássica
 * Controle do menu mobile e navegação
 */

(function() {
    'use strict';

    // ============================================
    // ELEMENTOS DO DOM
    // ============================================
    const menuToggle = document.querySelector('.menu-toggle');
    const menuMobile = document.getElementById('menu-mobile');
    const mobileLinks = document.querySelectorAll('.menu-mobile__link');

    // ============================================
    // FUNÇÕES DO MENU MOBILE
    // ============================================

    /**
     * Abre o menu mobile
     */
    function openMenu() {
        if (!menuToggle || !menuMobile) return;
        
        menuToggle.setAttribute('aria-expanded', 'true');
        menuMobile.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        
        // Foca no primeiro link do menu para acessibilidade
        const firstLink = menuMobile.querySelector('.menu-mobile__link');
        if (firstLink) {
            firstLink.focus();
        }
    }

    /**
     * Fecha o menu mobile
     */
    function closeMenu() {
        if (!menuToggle || !menuMobile) return;
        
        menuToggle.setAttribute('aria-expanded', 'false');
        menuMobile.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        
        // Retorna o foco ao botão de toggle
        menuToggle.focus();
    }

    /**
     * Alterna o estado do menu
     */
    function toggleMenu() {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
        if (isExpanded) {
            closeMenu();
        } else {
            openMenu();
        }
    }

    // ============================================
    // EVENT LISTENERS
    // ============================================

    // Toggle do menu
    if (menuToggle) {
        menuToggle.addEventListener('click', toggleMenu);
    }

    // Fecha menu ao clicar em um link
    mobileLinks.forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // Fecha menu ao pressionar Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menuMobile?.getAttribute('aria-hidden') === 'false') {
            closeMenu();
        }
    });

    // Fecha menu ao clicar fora
    document.addEventListener('click', (e) => {
        if (menuMobile?.getAttribute('aria-hidden') === 'false') {
            if (!menuMobile.contains(e.target) && !menuToggle.contains(e.target)) {
                closeMenu();
            }
        }
    });

    // Fecha menu ao redimensionar para desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && menuMobile?.getAttribute('aria-hidden') === 'false') {
            closeMenu();
        }
    });

    // ============================================
    // NAVEGAÇÃO POR TECLADO (TRAP FOCUS)
    // ============================================

    if (menuMobile) {
        menuMobile.addEventListener('keydown', (e) => {
            if (e.key !== 'Tab') return;

            const focusableElements = menuMobile.querySelectorAll(
                'a[href], button, input, textarea, select, [tabindex]:not([tabindex="-1"])'
            );
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            // Shift + Tab no primeiro elemento vai para o último
            if (e.shiftKey && document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            }
            // Tab no último elemento vai para o primeiro
            else if (!e.shiftKey && document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        });
    }

})();
