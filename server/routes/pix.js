/**
 * ROUTES/PIX.JS - Barbearia Clássica
 * Rotas de pagamento Pix
 */

const express = require('express');
const router = express.Router();
const { getPixTransaction, createPixTransaction, updatePixTransaction } = require('../database/json-db');

// ============================================
// CONFIGURAÇÃO PIX
// ============================================
const PIX_CONFIG = {
    key: process.env.PIX_KEY || 'contato@barbeariaclassica.com.br',
    keyType: process.env.PIX_KEY_TYPE || 'EMAIL',
    merchantName: process.env.PIX_MERCHANT_NAME || 'Barbearia Classica LTDA',
    merchantCity: process.env.PIX_MERCHANT_CITY || 'SAO PAULO',
    txIdPrefix: 'BC'
};

// ============================================
// POST /api/pix/generate - Gera código Pix
// ============================================
router.post('/generate', (req, res) => {
    try {
        const { bookingId, amount, description } = req.body;
        
        if (!bookingId || !amount) {
            return res.status(400).json({
                error: 'bookingId e amount são obrigatórios'
            });
        }
        
        // Gera TXID único
        const txid = generateTxId();
        
        // Gera payload Pix (simplificado para demonstração)
        const pixPayload = generatePixPayload({
            key: PIX_CONFIG.key,
            amount: amount,
            description: description || 'Pagamento Barbearia Classica',
            txid: txid
        });
        
        // Salva transação no banco
        createPixTransaction({
            booking_id: bookingId,
            txid: txid,
            pix_code: pixPayload,
            valor: amount
        });
        
        res.json({
            success: true,
            txid: txid,
            pixCode: pixPayload,
            qrCode: generateQrCodeDataUrl(pixPayload)
        });
        
    } catch (error) {
        console.error('Erro ao gerar Pix:', error);
        res.status(500).json({
            error: 'Erro ao gerar código Pix'
        });
    }
});

// ============================================
// POST /api/pix/webhook - Webhook de confirmação
// ============================================
router.post('/webhook', (req, res) => {
    try {
        const { txid, status, paidAt } = req.body;
        
        // Validação básica
        if (!txid || !status) {
            return res.status(400).json({
                error: 'txid e status são obrigatórios'
            });
        }
        
        // Busca transação
        const transaction = getPixTransaction(txid);
        
        if (!transaction) {
            return res.status(404).json({
                error: 'Transação não encontrada'
            });
        }
        
        // Atualiza status da transação
        updatePixTransaction(txid, {
            status: status,
            paid_at: paidAt || new Date().toISOString()
        });
        
        console.log(`Webhook Pix processado: ${txid} -> ${status}`);
        
        res.json({
            success: true,
            message: 'Webhook processado com sucesso'
        });
        
    } catch (error) {
        console.error('Erro no webhook Pix:', error);
        res.status(500).json({
            error: 'Erro ao processar webhook'
        });
    }
});

// ============================================
// GET /api/pix/status/:txid - Consulta status
// ============================================
router.get('/status/:txid', (req, res) => {
    try {
        const { txid } = req.params;
        
        const transaction = getPixTransaction(txid);
        
        if (!transaction) {
            return res.status(404).json({
                error: 'Transação não encontrada'
            });
        }
        
        res.json({
            success: true,
            txid: transaction.txid,
            status: transaction.status,
            amount: transaction.valor,
            createdAt: transaction.created_at,
            paidAt: transaction.paid_at
        });
        
    } catch (error) {
        console.error('Erro ao consultar status Pix:', error);
        res.status(500).json({
            error: 'Erro ao consultar status'
        });
    }
});

// ============================================
// POST /api/pix/simulate - Simula pagamento (DEV apenas)
// ============================================
router.post('/simulate', (req, res) => {
    // Só permite em desenvolvimento
    if (process.env.NODE_ENV === 'production') {
        return res.status(403).json({
            error: 'Simulação não permitida em produção'
        });
    }
    
    try {
        const { txid } = req.body;
        
        if (!txid) {
            return res.status(400).json({
                error: 'txid é obrigatório'
            });
        }
        
        // Busca transação
        const transaction = getPixTransaction(txid);
        
        if (!transaction) {
            return res.status(404).json({
                error: 'Transação não encontrada'
            });
        }
        
        // Simula confirmação
        const paidAt = new Date().toISOString();
        
        updatePixTransaction(txid, {
            status: 'confirmed',
            paid_at: paidAt
        });
        
        console.log(`[SIMULAÇÃO] Pagamento confirmado: ${txid}`);
        
        res.json({
            success: true,
            message: 'Pagamento simulado com sucesso',
            txid: txid,
            paidAt: paidAt
        });
        
    } catch (error) {
        console.error('Erro na simulação:', error);
        res.status(500).json({
            error: 'Erro ao simular pagamento'
        });
    }
});

// ============================================
// FUNÇÕES AUXILIARES
// ============================================

/**
 * Gera TXID único
 */
function generateTxId() {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${PIX_CONFIG.txIdPrefix}${timestamp}${random}`;
}

/**
 * Gera payload Pix (simplificado para demonstração)
 * Em produção, use uma biblioteca como pix-payload
 */
function generatePixPayload({ key, amount, description, txid }) {
    const amountFormatted = parseFloat(amount).toFixed(2);
    
    // Payload Pix básico (formato EMV-QRPS simplificado)
    const payload = [
        '000201', // Payload Format Indicator
        '26330014BR.GOV.BCB.PIX', // GUI do Pix
        `0111${key}`, // Chave Pix
        '52040000', // Merchant Category Code
        '5303986', // Transaction Currency (986 = BRL)
        `5406${amountFormatted}`, // Transaction Amount
        '5802BR', // Country Code
        `5913${PIX_CONFIG.merchantName}`, // Merchant Name
        `6008${PIX_CONFIG.merchantCity}`, // Merchant City
        `62140510${txid}`, // Additional Data Field Template (TXID)
        '6304' // CRC16
    ].join('');
    
    return payload + '0000'; // Placeholder para CRC
}

/**
 * Gera Data URL do QR Code (simulação)
 */
function generateQrCodeDataUrl(payload) {
    return `data:image/svg+xml;base64,${Buffer.from(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
            <rect width="200" height="200" fill="white"/>
            <rect x="20" y="20" width="50" height="50" fill="black"/>
            <rect x="130" y="20" width="50" height="50" fill="black"/>
            <rect x="20" y="130" width="50" height="50" fill="black"/>
            <rect x="35" y="35" width="20" height="20" fill="white"/>
            <rect x="145" y="35" width="20" height="20" fill="white"/>
            <rect x="35" y="145" width="20" height="20" fill="white"/>
            <text x="100" y="110" text-anchor="middle" font-size="12" font-family="sans-serif">QR CODE PIX</text>
        </svg>
    `).toString('base64')}`;
}

module.exports = router;
