/**
 * QUICK-CONTACT.JS - Barbearia Clássica
 * Controle do componente de contato rápido flutuante
 */

(function() {
    'use strict';

    // ============================================
    // ELEMENTOS DO DOM
    // ============================================
    const quickContact = document.querySelector('.quick-contact');
    const toggleButton = document.querySelector('.quick-contact__toggle');
    const contactMenu = document.getElementById('quick-contact-menu');

    // ============================================
    // FUNÇÕES
    // ============================================

    /**
     * Abre o menu de contato
     */
    function openContactMenu() {
        if (!toggleButton || !contactMenu) return;
        
        toggleButton.setAttribute('aria-expanded', 'true');
        contactMenu.setAttribute('aria-hidden', 'false');
    }

    /**
     * Fecha o menu de contato
     */
    function closeContactMenu() {
        if (!toggleButton || !contactMenu) return;
        
        toggleButton.setAttribute('aria-expanded', 'false');
        contactMenu.setAttribute('aria-hidden', 'true');
    }

    /**
     * Alterna o estado do menu
     */
    function toggleContactMenu() {
        const isExpanded = toggleButton.getAttribute('aria-expanded') === 'true';
        if (isExpanded) {
            closeContactMenu();
        } else {
            openContactMenu();
        }
    }

    // ============================================
    // EVENT LISTENERS
    // ============================================

    if (toggleButton) {
        toggleButton.addEventListener('click', toggleContactMenu);
    }

    // Fecha menu ao clicar em um link
    if (contactMenu) {
        const links = contactMenu.querySelectorAll('a');
        links.forEach(link => {
            link.addEventListener('click', closeContactMenu);
        });
    }

    // Fecha menu ao pressionar Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && contactMenu?.getAttribute('aria-hidden') === 'false') {
            closeContactMenu();
        }
    });

    // Fecha menu ao clicar fora
    document.addEventListener('click', (e) => {
        if (contactMenu?.getAttribute('aria-hidden') === 'false') {
            if (!quickContact.contains(e.target)) {
                closeContactMenu();
            }
        }
    });

    // ============================================
    // DETECÇÃO DE DISPOSITIVO
    // ============================================

    /**
     * Detecta se é um dispositivo touch
     */
    function isTouchDevice() {
        return window.matchMedia('(pointer: coarse)').matches;
    }

    /**
     * Adapta o comportamento para smartwatches
     */
    function adaptForSmartwatch() {
        const width = window.innerWidth;
        
        // Em telas muito pequenas, simplifica o componente
        if (width <= 360 && quickContact) {
            // Remove o label de texto, mantém apenas o ícone
            const label = quickContact.querySelector('.quick-contact__label');
            if (label) {
                label.style.display = 'none';
            }
            
            // Reduz o tamanho do botão
            toggleButton.style.padding = '12px';
            toggleButton.style.borderRadius = '50%';
        }
    }

    // Adapta ao carregar
    adaptForSmartwatch();
    
    // Adapta ao redimensionar
    window.addEventListener('resize', adaptForSmartwatch);

})();
