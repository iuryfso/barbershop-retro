/**
 * MIDDLEWARE/SECURITY.JS - Barbearia Clássica
 * Middleware de segurança adicional
 */

/**
 * Adiciona headers de segurança adicionais
 */
function securityHeaders(req, res, next) {
    // Previne MIME sniffing
    res.setHeader('X-Content-Type-Options', 'nosniff');
    
    // Prevents clickjacking
    res.setHeader('X-Frame-Options', 'DENY');
    
    // Habilita proteção XSS do navegador
    res.setHeader('X-XSS-Protection', '1; mode=block');
    
    // Política de referrer
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    // Política de permissões
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
    
    next();
}

/**
 * Valida origem da requisição
 */
function validateOrigin(req, res, next) {
    const allowedOrigins = process.env.ALLOWED_ORIGINS 
        ? process.env.ALLOWED_ORIGINS.split(',') 
        : ['http://localhost:3000', 'http://localhost:5500'];
    
    const origin = req.headers.origin;
    
    // Em desenvolvimento, permite todas as origens
    if (process.env.NODE_ENV === 'development') {
        return next();
    }
    
    // Verifica se origem está na lista permitida
    if (origin && !allowedOrigins.includes(origin)) {
        return res.status(403).json({
            error: 'Origem não permitida'
        });
    }
    
    next();
}

/**
 * Sanitiza input (proteção básica contra XSS)
 */
function sanitizeInput(req, res, next) {
    if (req.body && typeof req.body === 'object') {
        req.body = sanitizeObject(req.body);
    }
    
    if (req.query && typeof req.query === 'object') {
        req.query = sanitizeObject(req.query);
    }
    
    if (req.params && typeof req.params === 'object') {
        req.params = sanitizeObject(req.params);
    }
    
    next();
}

/**
 * Sanitiza objeto recursivamente
 */
function sanitizeObject(obj) {
    const sanitized = {};
    
    for (const [key, value] of Object.entries(obj)) {
        if (typeof value === 'string') {
            sanitized[key] = sanitizeString(value);
        } else if (typeof value === 'object' && value !== null) {
            sanitized[key] = sanitizeObject(value);
        } else {
            sanitized[key] = value;
        }
    }
    
    return sanitized;
}

/**
 * Sanitiza string
 */
function sanitizeString(str) {
    return str
        .replace(/[<>]/g, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+=/gi, '');
}

module.exports = {
    securityHeaders,
    validateOrigin,
    sanitizeInput
};
