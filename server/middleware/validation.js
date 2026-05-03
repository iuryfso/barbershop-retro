/**
 * MIDDLEWARE/VALIDATION.JS - Barbearia Clássica
 * Validação de dados de entrada
 */

/**
 * Valida dados de agendamento
 */
function validateBooking(req, res, next) {
    const {
        codigo,
        servico,
        servicoNome,
        barbeiro,
        data,
        hora,
        cliente,
        valor
    } = req.body;

    const errors = [];

    // Valida código
    if (!codigo || typeof codigo !== 'string' || codigo.length < 5) {
        errors.push('Código de agendamento inválido');
    }

    // Valida serviço
    const validServices = ['corte-classico', 'barba-tradicional', 'combo-cavalheiro', 'tratamento-capilar'];
    if (!servico || !validServices.includes(servico)) {
        errors.push('Serviço inválido');
    }

    // Valida barbeiro
    const validBarbers = ['1', '2', '3', 'any'];
    if (!barbeiro || !validBarbers.includes(barbeiro)) {
        errors.push('Barbeiro inválido');
    }

    // Valida data
    if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
        errors.push('Data inválida');
    } else {
        const dateObj = new Date(data + 'T00:00:00');
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (dateObj < today) {
            errors.push('Data não pode ser no passado');
        }
    }

    // Valida hora
    if (!hora || !/^\d{2}:\d{2}$/.test(hora)) {
        errors.push('Hora inválida');
    }

    // Valida cliente
    if (!cliente || typeof cliente !== 'object') {
        errors.push('Dados do cliente são obrigatórios');
    } else {
        // Valida nome
        if (!cliente.nome || cliente.nome.trim().length < 3) {
            errors.push('Nome do cliente deve ter pelo menos 3 caracteres');
        }

        // Valida telefone
        const phoneDigits = cliente.telefone ? cliente.telefone.replace(/\D/g, '') : '';
        if (phoneDigits.length < 10) {
            errors.push('Telefone inválido');
        }

        // Valida email (se fornecido)
        if (cliente.email && !isValidEmail(cliente.email)) {
            errors.push('E-mail inválido');
        }
    }

    // Valida valor
    if (!valor || isNaN(valor) || valor <= 0) {
        errors.push('Valor inválido');
    }

    // Se houver erros, retorna 400
    if (errors.length > 0) {
        return res.status(400).json({
            error: 'Dados inválidos',
            details: errors
        });
    }

    // Sanitiza dados
    req.body.cliente.nome = sanitizeString(req.body.cliente.nome);
    if (req.body.cliente.observacoes) {
        req.body.cliente.observacoes = sanitizeString(req.body.cliente.observacoes);
    }

    next();
}

/**
 * Valida email
 */
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Sanitiza string (remove tags HTML e caracteres perigosos)
 */
function sanitizeString(str) {
    if (!str) return '';
    return str
        .replace(/[<>]/g, '') // Remove < e >
        .trim();
}

module.exports = {
    validateBooking,
    isValidEmail,
    sanitizeString
};
