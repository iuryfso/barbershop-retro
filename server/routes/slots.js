/**
 * ROUTES/SLOTS.JS - Barbearia Clássica
 * Rotas de horários disponíveis
 */

const express = require('express');
const router = express.Router();
const { getAllBookings, getBlockedSlots } = require('../database/json-db');

// ============================================
// HORÁRIOS DE FUNCIONAMENTO
// ============================================
const BUSINESS_HOURS = {
    2: { open: 9, close: 19 },   // Terça
    3: { open: 9, close: 19 },   // Quarta
    4: { open: 9, close: 19 },   // Quinta
    5: { open: 9, close: 20 },   // Sexta
    6: { open: 9, close: 18 }    // Sábado
};

// Duração padrão dos serviços em minutos
const SERVICE_DURATION = 45;

// ============================================
// GET /api/slots - Lista horários disponíveis
// ============================================
router.get('/', (req, res) => {
    try {
        const { date, barbeiro, duration = SERVICE_DURATION } = req.query;
        
        // Valida data
        if (!date) {
            return res.status(400).json({
                error: 'Data é obrigatória',
                format: 'YYYY-MM-DD'
            });
        }
        
        // Valida formato da data
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(date)) {
            return res.status(400).json({
                error: 'Formato de data inválido',
                format: 'YYYY-MM-DD'
            });
        }
        
        const dateObj = new Date(date + 'T00:00:00');
        const dayOfWeek = dateObj.getDay();
        
        // Verifica se é dia de funcionamento
        const hours = BUSINESS_HOURS[dayOfWeek];
        
        if (!hours) {
            return res.json({
                success: true,
                date: date,
                isOpen: false,
                message: 'Estabelecimento fechado neste dia',
                slots: []
            });
        }
        
        // Gera todos os horários possíveis
        const allSlots = generateTimeSlots(hours.open, hours.close, 30);
        
        // Busca horários já reservados
        let bookedSlots = [];
        
        if (barbeiro && barbeiro !== 'any') {
            // Busca apenas para o barbeiro específico
            const bookings = getAllBookings({ date, barbeiro });
            bookedSlots = bookings
                .filter(b => b.status !== 'cancelled')
                .map(b => b.hora);
        } else {
            // Busca para todos os barbeiros
            const bookings = getAllBookings({ date });
            
            // Conta quantos barbeiros estão ocupados em cada horário
            const slotCounts = {};
            bookings
                .filter(b => b.status !== 'cancelled')
                .forEach(b => {
                    slotCounts[b.hora] = (slotCounts[b.hora] || 0) + 1;
                });
            
            // Se todos os barbeiros estiverem ocupados, marca como indisponível
            const totalBarbers = 3; // Mestre Antônio, Carlos, João
            bookedSlots = Object.entries(slotCounts)
                .filter(([hora, count]) => count >= totalBarbers)
                .map(([hora]) => hora);
        }
        
        // Busca horários bloqueados
        const blockedSlots = getBlockedSlots(date, barbeiro);
        const blockedHours = blockedSlots.map(s => s.hora);
        
        // Marca horários como disponíveis ou não
        const slots = allSlots.map(time => ({
            time: time,
            available: !bookedSlots.includes(time) && !blockedHours.includes(time),
            reason: bookedSlots.includes(time) ? 'reserved' : 
                    blockedHours.includes(time) ? 'blocked' : null
        }));
        
        res.json({
            success: true,
            date: date,
            isOpen: true,
            hours: hours,
            slots: slots
        });
        
    } catch (error) {
        console.error('Erro ao buscar horários:', error);
        res.status(500).json({
            error: 'Erro ao buscar horários disponíveis'
        });
    }
});

// ============================================
// FUNÇÕES AUXILIARES
// ============================================

/**
 * Gera slots de horário
 * @param {number} openHour - Hora de abertura
 * @param {number} closeHour - Hora de fechamento
 * @param {number} interval - Intervalo em minutos
 * @returns {Array} - Array de horários
 */
function generateTimeSlots(openHour, closeHour, interval) {
    const slots = [];
    
    for (let hour = openHour; hour < closeHour; hour++) {
        for (let minute = 0; minute < 60; minute += interval) {
            // Não inclui horários muito próximos do fechamento
            if (hour === closeHour - 1 && minute >= 30) continue;
            
            const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
            slots.push(time);
        }
    }
    
    return slots;
}

module.exports = router;
