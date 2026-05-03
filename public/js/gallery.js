/**
 * GALLERY.JS - Barbearia Clássica
 * Funcionalidades da galeria de imagens
 */

(function() {
    'use strict';

    // ============================================
    // ELEMENTOS DO DOM
    // ============================================
    const filterButtons = document.querySelectorAll('.gallery-filter');
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = lightbox?.querySelector('.lightbox__image');
    const lightboxCaption = lightbox?.querySelector('.lightbox__caption');
    const lightboxClose = lightbox?.querySelector('.lightbox__close');
    const lightboxPrev = lightbox?.querySelector('.lightbox__nav--prev');
    const lightboxNext = lightbox?.querySelector('.lightbox__nav--next');

    // Estado da galeria
    let currentImageIndex = 0;
    let visibleItems = [];

    // ============================================
    // FILTROS DA GALERIA
    // ============================================

    /**
     * Filtra os itens da galeria
     * @param {string} category - Categoria a filtrar
     */
    function filterGallery(category) {
        galleryItems.forEach(item => {
            const itemCategory = item.dataset.category;
            
            if (category === 'all' || itemCategory === category) {
                item.style.display = '';
                item.classList.add('is-visible');
            } else {
                item.style.display = 'none';
                item.classList.remove('is-visible');
            }
        });

        // Atualiza lista de itens visíveis
        updateVisibleItems();
    }

    /**
     * Atualiza a lista de itens visíveis
     */
    function updateVisibleItems() {
        visibleItems = Array.from(galleryItems).filter(item => 
            item.style.display !== 'none'
        );
    }

    // Event listeners dos filtros
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove classe active de todos os botões
            filterButtons.forEach(btn => {
                btn.classList.remove('active');
                btn.setAttribute('aria-pressed', 'false');
            });

            // Adiciona classe active ao botão clicado
            button.classList.add('active');
            button.setAttribute('aria-pressed', 'true');

            // Filtra a galeria
            const filter = button.dataset.filter;
            filterGallery(filter);
        });
    });

    // ============================================
    // LIGHTBOX
    // ============================================

    /**
     * Abre o lightbox com uma imagem
     * @param {HTMLElement} item - Item da galeria
     */
    function openLightbox(item) {
        if (!lightbox || !lightboxImage) return;

        const img = item.querySelector('img');
        const caption = item.querySelector('.gallery-item__title')?.textContent;

        lightboxImage.src = img.src;
        lightboxImage.alt = img.alt || caption;
        if (lightboxCaption) {
            lightboxCaption.textContent = caption;
        }

        // Encontra o índice atual
        currentImageIndex = visibleItems.indexOf(item);

        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
        
        // Foca no botão de fechar
        lightboxClose?.focus();
    }

    /**
     * Fecha o lightbox
     */
    function closeLightbox() {
        if (!lightbox) return;

        lightbox.hidden = true;
        document.body.style.overflow = '';
        lightboxImage.src = '';
    }

    /**
     * Navega para a imagem anterior
     */
    function prevImage() {
        if (visibleItems.length === 0) return;
        
        currentImageIndex--;
        if (currentImageIndex < 0) {
            currentImageIndex = visibleItems.length - 1;
        }
        
        openLightbox(visibleItems[currentImageIndex]);
    }

    /**
     * Navega para a próxima imagem
     */
    function nextImage() {
        if (visibleItems.length === 0) return;
        
        currentImageIndex++;
        if (currentImageIndex >= visibleItems.length) {
            currentImageIndex = 0;
        }
        
        openLightbox(visibleItems[currentImageIndex]);
    }

    // Event listeners do lightbox
    galleryItems.forEach(item => {
        item.addEventListener('click', () => openLightbox(item));
        item.style.cursor = 'pointer';
    });

    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }

    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', (e) => {
            e.stopPropagation();
            prevImage();
        });
    }

    if (lightboxNext) {
        lightboxNext.addEventListener('click', (e) => {
            e.stopPropagation();
            nextImage();
        });
    }

    // Fecha lightbox ao clicar no fundo
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    // Navegação por teclado
    document.addEventListener('keydown', (e) => {
        if (lightbox?.hidden) return;

        switch (e.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowLeft':
                prevImage();
                break;
            case 'ArrowRight':
                nextImage();
                break;
        }
    });

    // ============================================
    // INICIALIZAÇÃO
    // ============================================

    // Inicializa lista de itens visíveis
    updateVisibleItems();

})();
