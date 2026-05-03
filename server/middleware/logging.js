/**
 * MIDDLEWARE/LOGGING.JS - Barbearia Clássica
 * Middleware de logging de requisições e erros
 */

/**
 * Logger de requisições
 * Não loga dados sensíveis
 */
function requestLogger(req, res, next) {
    const timestamp = new Date().toISOString();
    const method = req.method;
    const url = req.url;
    const ip = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];
    
    // Log básico da requisição
    console.log(`[${timestamp}] ${method} ${url} - IP: ${ip}`);
    
    // Log de user agent apenas em desenvolvimento
    if (process.env.NODE_ENV === 'development' && userAgent) {
        console.log(`  User-Agent: ${userAgent.substring(0, 50)}...`);
    }
    
    next();
}

/**
 * Logger de erros
 * Não expõe detalhes sensíveis
 */
function errorLogger(err, req, res, next) {
    const timestamp = new Date().toISOString();
    
    // Log do erro (sem dados sensíveis)
    console.error(`[${timestamp}] ERRO:`, {
        message: err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
        url: req.url,
        method: req.method
    });
    
    next(err);
}

module.exports = {
    requestLogger,
    errorLogger
};
