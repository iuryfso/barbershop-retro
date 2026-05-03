/**
 * BOOKING.JS - Barbearia Clássica
 * Wizard de agendamento e fluxo de pagamento Pix
 */

(function() {
    'use strict';

    // ============================================
    // CONFIGURAÇÃO
    // ============================================
    const API_BASE_URL = 'http://localhost:3000/api';
    
    // Horários de funcionamento
    const BUSINESS_HOURS = {
        2: { open: 9, close: 19 },  // Terça
        3: { open: 9, close: 19 },  // Quarta
        4: { open: 9, close: 19 },  // Quinta
        5: { open: 9, close: 20 },  // Sexta
        6: { open: 9, close: 18 }   // Sábado
    };

    // Duração dos serviços em minutos
    const SERVICE_DURATION = {
        'corte-classico': 45,
        'barba-tradicional': 30,
        'combo-cavalheiro': 75,
        'tratamento-capilar': 30
    };

    // Nomes dos serviços
    const SERVICE_NAMES = {
        'corte-classico': 'Corte Clássico',
        'barba-tradicional': 'Barba Tradicional',
        'combo-cavalheiro': 'Combo do Cavalheiro',
        'tratamento-capilar': 'Tratamento Capilar'
    };

    // Nomes dos barbeiros
    const BARBER_NAMES = {
        '1': 'Mestre Antônio',
        '2': 'Carlos Silva',
        '3': 'João Pedro',
        'any': 'Qualquer Barbeiro'
    };

    // ============================================
    // ESTADO DO AGENDAMENTO
    // ============================================
    const bookingState = {
        step: 1,
        servico: null,
        servicoNome: null,
        servicoPreco: 0,
        barbeiro: '1',
        barbeiroNome: null,
        data: null,
        hora: null,
        cliente: {
            nome: '',
            telefone: '',
            email: '',
            observacoes: ''
        },
        bookingId: null,
        paymentStatus: 'pending'
    };

    // Timestamp de início do formulário (anti-spam)
    const formStartTime = Date.now();

    // ============================================
    // ELEMENTOS DO DOM
    // ============================================
    const form = document.getElementById('booking-form');
    const steps = document.querySelectorAll('.booking-step');
    const progressSteps = document.querySelectorAll('.booking-progress__step');
    const nextButtons = document.querySelectorAll('.btn--next');
    const prevButtons = document.querySelectorAll('.btn--prev');
    const dateInput = document.getElementById('data');
    const timeSlotsContainer = document.getElementById('time-slots');
    const horaInput = document.getElementById('hora-input');
    const telefoneInput = document.getElementById('telefone');

    // ============================================
    // UTILITÁRIOS
    // ============================================

    /**
     * Formata telefone
     */
    function formatPhone(value) {
        const digits = value.replace(/\D/g, '');
        const limited = digits.slice(0, 11);
        
        if (limited.length <= 2) return limited;
        if (limited.length <= 6) return `(${limited.slice(0, 2)}) ${limited.slice(2)}`;
        if (limited.length <= 10) return `(${limited.slice(0, 2)}) ${limited.slice(2, 6)}-${limited.slice(6)}`;
        return `(${limited.slice(0, 2)}) ${limited.slice(2, 7)}-${limited.slice(7)}`;
    }

    /**
     * Formata data para exibição
     */
    function formatDateBR(dateString) {
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('pt-BR', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    }

    /**
     * Formata valor monetário
     */
    function formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }

    /**
     * Gera código de agendamento
     */
    function generateBookingCode() {
        const prefix = 'BC';
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).substring(2, 5).toUpperCase();
        return `${prefix}-${timestamp}-${random}`;
    }

    /**
     * Valida email
     */
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // ============================================
    // NAVEGAÇÃO DO WIZARD
    // ============================================

    /**
     * Mostra uma etapa específica
     */
    function showStep(stepNumber) {
        // Esconde todas as etapas
        steps.forEach(step => step.hidden = true);
        
        // Mostra a etapa atual
        const currentStep = document.getElementById(`step-${stepNumber}`);
        if (currentStep) {
            currentStep.hidden = false;
            currentStep.classList.add('active');
        }

        // Atualiza o progresso
        updateProgress(stepNumber);
        
        // Atualiza estado
        bookingState.step = stepNumber;
        
        // Scroll para o topo do formulário
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    /**
     * Atualiza o indicador de progresso
     */
    function updateProgress(currentStep) {
        progressSteps.forEach((step, index) => {
            const stepNum = index + 1;
            step.classList.remove('active', 'completed');
            step.removeAttribute('aria-current');
            
            if (stepNum === currentStep) {
                step.classList.add('active');
                step.setAttribute('aria-current', 'step');
            } else if (stepNum < currentStep) {
                step.classList.add('completed');
            }
        });
    }

    /**
     * Valida uma etapa antes de avançar
     */
    function validateStep(stepNumber) {
        switch (stepNumber) {
            case 1:
                return validateStep1();
            case 2:
                return validateStep2();
            case 3:
                return validateStep3();
            case 4:
                return validateStep4();
            default:
                return true;
        }
    }

    /**
     * Valida etapa 1 (Serviço)
     */
    function validateStep1() {
        const selectedService = document.querySelector('input[name="servico"]:checked');
        if (!selectedService) {
            alert('Por favor, selecione um serviço.');
            return false;
        }
        
        bookingState.servico = selectedService.value;
        bookingState.servicoNome = SERVICE_NAMES[selectedService.value];
        bookingState.servicoPreco = parseFloat(selectedService.dataset.preco);
        
        return true;
    }

    /**
     * Valida etapa 2 (Barbeiro)
     */
    function validateStep2() {
        const selectedBarber = document.querySelector('input[name="barbeiro"]:checked');
        if (!selectedBarber) {
            alert('Por favor, selecione um barbeiro.');
            return false;
        }
        
        bookingState.barbeiro = selectedBarber.value;
        bookingState.barbeiroNome = BARBER_NAMES[selectedBarber.value];
        
        return true;
    }

    /**
     * Valida etapa 3 (Data e Hora)
     */
    function validateStep3() {
        if (!dateInput.value) {
            alert('Por favor, selecione uma data.');
            dateInput.focus();
            return false;
        }
        
        if (!horaInput.value) {
            alert('Por favor, selecione um horário.');
            return false;
        }
        
        bookingState.data = dateInput.value;
        bookingState.hora = horaInput.value;
        
        return true;
    }

    /**
     * Valida etapa 4 (Dados do Cliente)
     */
    function validateStep4() {
        const nome = document.getElementById('nome');
        const telefone = document.getElementById('telefone');
        const email = document.getElementById('email');
        
        // Limpa erros anteriores
        clearErrors();
        
        let isValid = true;
        
        // Valida nome
        if (!nome.value.trim() || nome.value.trim().length < 3) {
            showError('nome', 'Por favor, informe seu nome completo.');
            isValid = false;
        }
        
        // Valida telefone
        const telefoneDigits = telefone.value.replace(/\D/g, '');
        if (telefoneDigits.length < 10) {
            showError('telefone', 'Por favor, informe um telefone válido.');
            isValid = false;
        }
        
        // Valida email (se preenchido)
        if (email.value && !isValidEmail(email.value)) {
            showError('email', 'Por favor, informe um e-mail válido.');
            isValid = false;
        }
        
        // Anti-spam: verifica tempo mínimo de preenchimento
        const timeElapsed = Date.now() - formStartTime;
        if (timeElapsed < 3000) { // Mínimo 3 segundos
            alert('Por favor, aguarde um momento antes de enviar.');
            return false;
        }
        
        // Anti-spam: honeypot
        const honeypot = document.querySelector('input[name="website"]');
        if (honeypot && honeypot.value) {
            console.log('Honeypot detectado - possível spam');
            return false;
        }
        
        if (isValid) {
            bookingState.cliente.nome = nome.value.trim();
            bookingState.cliente.telefone = telefone.value;
            bookingState.cliente.email = email.value;
            bookingState.cliente.observacoes = document.getElementById('observacoes').value;
        }
        
        return isValid;
    }

    /**
     * Mostra mensagem de erro
     */
    function showError(fieldId, message) {
        const errorElement = document.getElementById(`${fieldId}-error`);
        const field = document.getElementById(fieldId);
        
        if (errorElement) {
            errorElement.textContent = message;
        }
        
        if (field) {
            field.classList.add('has-error');
            field.setAttribute('aria-invalid', 'true');
        }
    }

    /**
     * Limpa mensagens de erro
     */
    function clearErrors() {
        document.querySelectorAll('.form-error').forEach(el => el.textContent = '');
        document.querySelectorAll('.has-error').forEach(el => {
            el.classList.remove('has-error');
            el.removeAttribute('aria-invalid');
        });
    }

    // ============================================
    // CARREGAMENTO DE HORÁRIOS
    // ============================================

    /**
     * Carrega horários disponíveis para uma data
     */
    async function loadTimeSlots(date) {
        if (!date) return;
        
        timeSlotsContainer.innerHTML = '<p class="time-slots__hint">Carregando horários...</p>';
        
        try {
            // Verifica se é dia útil
            const dateObj = new Date(date + 'T00:00:00');
            const dayOfWeek = dateObj.getDay();
            
            if (dayOfWeek === 0 || dayOfWeek === 1) {
                timeSlotsContainer.innerHTML = '<p class="time-slots__hint">Estabelecimento fechado neste dia.</p>';
                return;
            }
            
            // Busca horários da API
            const response = await fetch(`${API_BASE_URL}/slots?date=${date}`);
            
            if (!response.ok) {
                throw new Error('Erro ao carregar horários');
            }
            
            const data = await response.json();
            renderTimeSlots(data.slots);
            
        } catch (error) {
            console.error('Erro ao carregar horários:', error);
            // Fallback: gera horários padrão
            generateDefaultTimeSlots(date);
        }
    }

    /**
     * Renderiza os horários disponíveis
     */
    function renderTimeSlots(slots) {
        timeSlotsContainer.innerHTML = '';
        
        if (slots.length === 0) {
            timeSlotsContainer.innerHTML = '<p class="time-slots__hint">Nenhum horário disponível para esta data.</p>';
            return;
        }
        
        slots.forEach(slot => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = `time-slot ${slot.available ? '' : 'time-slot--disabled'}`;
            button.textContent = slot.time;
            button.disabled = !slot.available;
            
            if (slot.available) {
                button.addEventListener('click', () => selectTimeSlot(button, slot.time));
            }
            
            timeSlotsContainer.appendChild(button);
        });
    }

    /**
     * Gera horários padrão (fallback)
     */
    function generateDefaultTimeSlots(date) {
        const dateObj = new Date(date + 'T00:00:00');
        const dayOfWeek = dateObj.getDay();
        const hours = BUSINESS_HOURS[dayOfWeek];
        
        if (!hours) {
            timeSlotsContainer.innerHTML = '<p class="time-slots__hint">Estabelecimento fechado neste dia.</p>';
            return;
        }
        
        const slots = [];
        for (let hour = hours.open; hour < hours.close; hour++) {
            slots.push({ time: `${hour.toString().padStart(2, '0')}:00`, available: true });
            slots.push({ time: `${hour.toString().padStart(2, '0')}:30`, available: true });
        }
        
        renderTimeSlots(slots);
    }

    /**
     * Seleciona um horário
     */
    function selectTimeSlot(button, time) {
        // Remove seleção anterior
        document.querySelectorAll('.time-slot').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        // Seleciona novo horário
        button.classList.add('selected');
        horaInput.value = time;
    }

    // ============================================
    // RESUMO E PAGAMENTO
    // ============================================

    /**
     * Atualiza o resumo do agendamento
     */
    function updateSummary() {
        document.getElementById('summary-servico').textContent = bookingState.servicoNome;
        document.getElementById('summary-barbeiro').textContent = bookingState.barbeiroNome;
        document.getElementById('summary-data').textContent = formatDateBR(bookingState.data);
        document.getElementById('summary-hora').textContent = bookingState.hora;
        document.getElementById('summary-nome').textContent = bookingState.cliente.nome;
        document.getElementById('summary-total').textContent = formatCurrency(bookingState.servicoPreco);
    }

    /**
     * Gera código Pix
     */
    function generatePixCode() {
        // Simulação de código Pix (em produção, viria da API do PSP)
        const pixKey = 'contato@barbeariaclassica.com.br';
        const amount = bookingState.servicoPreco.toFixed(2);
        const description = `Barbearia Classica - ${bookingState.servicoNome}`;
        
        // Payload Pix simplificado (apenas para demonstração)
        const pixPayload = `00020126330014BR.GOV.BCB.PIX0111${pixKey}5204000053039865406${amount}5802BR5913Barbearia Class6008SAO PAULO62140510${generateBookingCode()}6304`;
        
        const pixCodeInput = document.getElementById('pix-code');
        if (pixCodeInput) {
            pixCodeInput.value = pixPayload;
        }
        
        return pixPayload;
    }

    /**
     * Copia código Pix para clipboard
     */
    async function copyPixCode() {
        const pixCodeInput = document.getElementById('pix-code');
        if (!pixCodeInput) return;
        
        try {
            await navigator.clipboard.writeText(pixCodeInput.value);
            
            const btn = document.getElementById('btn-copy-pix');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<span>Copiado!</span>';
            
            setTimeout(() => {
                btn.innerHTML = originalText;
            }, 2000);
            
        } catch (err) {
            console.error('Erro ao copiar:', err);
            alert('Não foi possível copiar. Selecione o texto manualmente.');
        }
    }

    /**
     * Simula confirmação de pagamento (ambiente DEV)
     */
    async function simulatePayment() {
        const paymentStatus = document.getElementById('payment-status');
        const statusIcon = document.getElementById('payment-status-icon');
        const statusText = document.getElementById('payment-status-text');
        const pixPayment = document.getElementById('pix-payment');
        
        // Mostra status de processamento
        if (pixPayment) pixPayment.hidden = true;
        if (paymentStatus) paymentStatus.hidden = false;
        
        // Simula delay de processamento
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Atualiza para sucesso
        if (statusIcon) {
            statusIcon.classList.remove('payment-status__icon--pending');
            statusIcon.classList.add('payment-status__icon--success');
            statusIcon.innerHTML = `
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                    <circle cx="24" cy="24" r="28" stroke="currentColor" stroke-width="2"/>
                    <path d="M16 24L22 30L32 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            `;
        }
        
        if (statusText) {
            statusText.textContent = 'Pagamento confirmado!';
        }
        
        bookingState.paymentStatus = 'confirmed';
        
        // Finaliza o agendamento
        setTimeout(() => finalizeBooking(), 1000);
    }

    /**
     * Finaliza o agendamento
     */
    async function finalizeBooking() {
        try {
            const bookingData = {
                servico: bookingState.servico,
                servicoNome: bookingState.servicoNome,
                barbeiro: bookingState.barbeiro,
                data: bookingState.data,
                hora: bookingState.hora,
                cliente: bookingState.cliente,
                valor: bookingState.servicoPreco,
                codigo: generateBookingCode()
            };
            
            // Envia para a API
            const response = await fetch(`${API_BASE_URL}/bookings`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(bookingData)
            });
            
            if (!response.ok) {
                throw new Error('Erro ao salvar agendamento');
            }
            
            const result = await response.json();
            bookingState.bookingId = result.id;
            
            // Mostra tela de sucesso
            showSuccessScreen(bookingData);
            
        } catch (error) {
            console.error('Erro ao finalizar agendamento:', error);
            alert('Erro ao finalizar agendamento. Por favor, tente novamente ou entre em contato.');
        }
    }

    /**
     * Mostra tela de sucesso
     */
    function showSuccessScreen(bookingData) {
        document.getElementById('success-code').textContent = bookingData.codigo;
        document.getElementById('success-data').textContent = formatDateBR(bookingData.data);
        document.getElementById('success-hora').textContent = bookingData.hora;
        document.getElementById('success-servico').textContent = bookingData.servicoNome;
        
        showStep(6);
    }

    // ============================================
    // EVENT LISTENERS
    // ============================================

    // Botões próximo
    nextButtons.forEach(button => {
        button.addEventListener('click', () => {
            const nextStep = parseInt(button.dataset.next);
            
            if (validateStep(bookingState.step)) {
                // Se for para etapa 5, atualiza resumo e gera Pix
                if (nextStep === 5) {
                    updateSummary();
                    generatePixCode();
                }
                
                showStep(nextStep);
            }
        });
    });

    // Botões anterior
    prevButtons.forEach(button => {
        button.addEventListener('click', () => {
            const prevStep = parseInt(button.dataset.prev);
            showStep(prevStep);
        });
    });

    // Mudança de data
    if (dateInput) {
        // Define data mínima como amanhã
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.min = tomorrow.toISOString().split('T')[0];
        
        dateInput.addEventListener('change', (e) => {
            loadTimeSlots(e.target.value);
        });
    }

    // Máscara de telefone
    if (telefoneInput) {
        telefoneInput.addEventListener('input', (e) => {
            e.target.value = formatPhone(e.target.value);
        });
    }

    // Copiar código Pix
    const copyPixBtn = document.getElementById('btn-copy-pix');
    if (copyPixBtn) {
        copyPixBtn.addEventListener('click', copyPixCode);
    }

    // Simular pagamento
    const simulateBtn = document.getElementById('btn-simulate-payment');
    if (simulateBtn) {
        simulateBtn.addEventListener('click', simulatePayment);
    }

    // ============================================
    // INICIALIZAÇÃO
    // ============================================

    // Verifica parâmetros da URL
    const urlParams = new URLSearchParams(window.location.search);
    const servicoParam = urlParams.get('servico');
    const barbeiroParam = urlParams.get('barbeiro');

    if (servicoParam) {
        const serviceInput = document.querySelector(`input[value="${servicoParam}"]`);
        if (serviceInput) {
            serviceInput.checked = true;
        }
    }

    if (barbeiroParam) {
        const barberInput = document.querySelector(`input[value="${barbeiroParam}"]`);
        if (barberInput) {
            barberInput.checked = true;
        }
    }

})();
