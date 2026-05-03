/**
 * ROUTES/BOOKINGS.JS - Barbearia Clássica
 * Rotas de agendamentos
 */

const express = require('express');
const router = express.Router();
const { 
    getAllBookings, 
    getBookingById, 
    createBooking, 
    updateBooking, 
    cancelBooking 
} = require('../database/json-db');
const { validateBooking } = require('../middleware/validation');

// ============================================
// GET /api/bookings - Lista agendamentos
// ============================================
router.get('/', (req, res) => {
    try {
        const { date, barbeiro, status } = req.query;
        
        const filters = {};
        if (date) filters.date = date;
        if (barbeiro) filters.barbeiro = barbeiro;
        if (status) filters.status = status;
        
        const bookings = getAllBookings(filters);
        
        // Remove dados sensíveis
        const sanitizedBookings = bookings.map(booking => ({
            id: booking.id,
            codigo: booking.codigo,
            servico: booking.servicoNome,
            barbeiro: booking.barbeiro,
            data: booking.data,
            hora: booking.hora,
            valor: booking.valor,
            status: booking.status,
            payment_status: booking.payment_status,
            created_at: booking.created_at
        }));
        
        res.json({
            success: true,
            count: sanitizedBookings.length,
            bookings: sanitizedBookings
        });
        
    } catch (error) {
        console.error('Erro ao listar agendamentos:', error);
        res.status(500).json({
            error: 'Erro ao listar agendamentos'
        });
    }
});

// ============================================
// GET /api/bookings/:id - Detalhes de um agendamento
// ============================================
router.get('/:id', (req, res) => {
    try {
        const { id } = req.params;
        
        const booking = getBookingById(id);
        
        if (!booking) {
            return res.status(404).json({
                error: 'Agendamento não encontrado'
            });
        }
        
        // Remove dados sensíveis da resposta pública
        const sanitizedBooking = {
            id: booking.id,
            codigo: booking.codigo,
            servico: booking.servicoNome,
            barbeiro: booking.barbeiro,
            data: booking.data,
            hora: booking.hora,
            valor: booking.valor,
            status: booking.status,
            payment_status: booking.payment_status,
            created_at: booking.created_at
        };
        
        res.json({
            success: true,
            booking: sanitizedBooking
        });
        
    } catch (error) {
        console.error('Erro ao buscar agendamento:', error);
        res.status(500).json({
            error: 'Erro ao buscar agendamento'
        });
    }
});

// ============================================
// POST /api/bookings - Cria novo agendamento
// ============================================
router.post('/', validateBooking, (req, res) => {
    try {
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
        
        // Verifica se já existe agendamento no mesmo horário
        const existingBookings = getAllBookings({ date: data, barbeiro });
        const conflict = existingBookings.find(b => 
            b.hora === hora && b.status !== 'cancelled'
        );
        
        if (conflict) {
            return res.status(409).json({
                error: 'Horário já reservado',
                message: 'Este horário já foi reservado por outro cliente. Por favor, escolha outro horário.'
            });
        }
        
        // Cria o agendamento
        const newBooking = createBooking({
            codigo,
            servico,
            servicoNome,
            barbeiro,
            data,
            hora,
            cliente_nome: cliente.nome,
            cliente_telefone: cliente.telefone,
            cliente_email: cliente.email || null,
            cliente_observacoes: cliente.observacoes || null,
            valor
        });
        
        console.log(`Novo agendamento criado: ${codigo} (ID: ${newBooking.id})`);
        
        res.status(201).json({
            success: true,
            message: 'Agendamento criado com sucesso',
            id: newBooking.id,
            codigo: codigo
        });
        
    } catch (error) {
        console.error('Erro ao criar agendamento:', error);
        res.status(500).json({
            error: 'Erro ao criar agendamento'
        });
    }
});

// ============================================
// PUT /api/bookings/:id - Atualiza agendamento
// ============================================
router.put('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { status, payment_status } = req.body;
        
        // Verifica se agendamento existe
        const booking = getBookingById(id);
        
        if (!booking) {
            return res.status(404).json({
                error: 'Agendamento não encontrado'
            });
        }
        
        // Atualiza campos permitidos
        const updates = {};
        if (status) updates.status = status;
        if (payment_status) updates.payment_status = payment_status;
        
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                error: 'Nenhum campo para atualizar'
            });
        }
        
        updateBooking(id, updates);
        
        res.json({
            success: true,
            message: 'Agendamento atualizado com sucesso'
        });
        
    } catch (error) {
        console.error('Erro ao atualizar agendamento:', error);
        res.status(500).json({
            error: 'Erro ao atualizar agendamento'
        });
    }
});

// ============================================
// DELETE /api/bookings/:id - Cancela agendamento
// ============================================
router.delete('/:id', (req, res) => {
    try {
        const { id } = req.params;
        
        // Verifica se agendamento existe
        const booking = getBookingById(id);
        
        if (!booking) {
            return res.status(404).json({
                error: 'Agendamento não encontrado'
            });
        }
        
        // Soft delete - apenas marca como cancelado
        cancelBooking(id);
        
        console.log(`Agendamento cancelado: ${booking.codigo}`);
        
        res.json({
            success: true,
            message: 'Agendamento cancelado com sucesso'
        });
        
    } catch (error) {
        console.error('Erro ao cancelar agendamento:', error);
        res.status(500).json({
            error: 'Erro ao cancelar agendamento'
        });
    }
});

module.exports = router;
