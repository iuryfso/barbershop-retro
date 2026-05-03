/**
 * SERVER.JS - Barbearia Clássica
 * Servidor Express com API de agendamento e pagamento Pix
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

// Importa rotas
const bookingRoutes = require('./routes/bookings');
const slotRoutes = require('./routes/slots');
const pixRoutes = require('./routes/pix');

// Importa middleware
const securityMiddleware = require('./middleware/security');
const { requestLogger, errorLogger } = require('./middleware/logging');

// Inicializa app
const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// MIDDLEWARE DE SEGURANÇA
// ============================================

// Helmet para headers de segurança
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            imgSrc: ["'self'", "https://images.unsplash.com", "data:"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            connectSrc: ["'self'"]
        }
    },
    crossOriginEmbedderPolicy: false
}));

// CORS configurado
app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// ============================================
// MIDDLEWARE DE PARSE
// ============================================

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ============================================
// LOGGING
// ============================================

app.use(requestLogger);

// ============================================
// ROTAS ESTÁTICAS
// ============================================

app.use(express.static(path.join(__dirname, '../public')));

// ============================================
// ROTAS DA API
// ============================================

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: process.env.npm_package_version || '1.0.0'
    });
});

// Rotas de agendamento
app.use('/api/bookings', bookingRoutes);

// Rotas de horários disponíveis
app.use('/api/slots', slotRoutes);

// Rotas de pagamento Pix
app.use('/api/pix', pixRoutes);

// ============================================
// ROTA PRINCIPAL
// ============================================

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// ============================================
// TRATAMENTO DE ERROS
// ============================================

// 404 - Rota não encontrada
app.use((req, res) => {
    res.status(404).json({
        error: 'Rota não encontrada',
        path: req.path
    });
});

// Handler de erros global
app.use(errorLogger);
app.use((err, req, res, next) => {
    console.error('Erro:', err);
    
    // Não expõe detalhes de erro em produção
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    res.status(err.status || 500).json({
        error: 'Erro interno do servidor',
        message: isDevelopment ? err.message : undefined
    });
});

// ============================================
// INICIALIZAÇÃO DO SERVIDOR
// ============================================

app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   BARBearia CLÁSSICA - Servidor Iniciado                   ║
║                                                            ║
║   URL: http://localhost:${PORT}                              ║
║   Ambiente: ${process.env.NODE_ENV || 'development'}                    ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);
});

module.exports = app;
