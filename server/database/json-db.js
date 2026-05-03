/**
 * DATABASE/JSON-DB.JS - Barbearia Clássica
 * Banco de dados baseado em JSON (alternativa ao SQLite)
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

// Estrutura inicial do banco
const initialData = {
    bookings: [],
    blockedSlots: [],
    pixTransactions: [],
    createdAt: new Date().toISOString()
};

/**
 * Garante que o diretório e arquivo de dados existam
 */
function ensureDataFile() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    
    if (!fs.existsSync(DB_FILE)) {
        fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    }
}

/**
 * Lê o banco de dados
 */
function readDB() {
    ensureDataFile();
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
}

/**
 * Escreve no banco de dados
 */
function writeDB(data) {
    ensureDataFile();
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// ============================================
// BOOKINGS
// ============================================

/**
 * Busca todos os agendamentos
 */
function getAllBookings(filters = {}) {
    const db = readDB();
    let bookings = db.bookings;
    
    if (filters.date) {
        bookings = bookings.filter(b => b.data === filters.date);
    }
    
    if (filters.barbeiro) {
        bookings = bookings.filter(b => b.barbeiro === filters.barbeiro);
    }
    
    if (filters.status) {
        bookings = bookings.filter(b => b.status === filters.status);
    }
    
    return bookings.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

/**
 * Busca um agendamento por ID
 */
function getBookingById(id) {
    const db = readDB();
    return db.bookings.find(b => b.id === parseInt(id)) || null;
}

/**
 * Busca um agendamento por código
 */
function getBookingByCode(codigo) {
    const db = readDB();
    return db.bookings.find(b => b.codigo === codigo) || null;
}

/**
 * Cria um novo agendamento
 */
function createBooking(bookingData) {
    const db = readDB();
    
    const newBooking = {
        id: Date.now(),
        ...bookingData,
        status: 'confirmed',
        payment_status: 'pending',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
    
    db.bookings.push(newBooking);
    writeDB(db);
    
    return newBooking;
}

/**
 * Atualiza um agendamento
 */
function updateBooking(id, updates) {
    const db = readDB();
    const index = db.bookings.findIndex(b => b.id === parseInt(id));
    
    if (index === -1) return null;
    
    db.bookings[index] = {
        ...db.bookings[index],
        ...updates,
        updated_at: new Date().toISOString()
    };
    
    writeDB(db);
    return db.bookings[index];
}

/**
 * Cancela um agendamento (soft delete)
 */
function cancelBooking(id) {
    return updateBooking(id, { status: 'cancelled' });
}

// ============================================
// SLOTS
// ============================================

/**
 * Busca horários bloqueados
 */
function getBlockedSlots(date, barbeiro) {
    const db = readDB();
    return db.blockedSlots.filter(s => 
        s.data === date && (!barbeiro || s.barbeiro === barbeiro)
    );
}

/**
 * Bloqueia um horário
 */
function blockSlot(barbeiro, data, hora, motivo = '') {
    const db = readDB();
    
    // Verifica se já existe
    const exists = db.blockedSlots.some(s => 
        s.barbeiro === barbeiro && s.data === data && s.hora === hora
    );
    
    if (exists) return false;
    
    db.blockedSlots.push({
        id: Date.now(),
        barbeiro,
        data,
        hora,
        motivo,
        created_at: new Date().toISOString()
    });
    
    writeDB(db);
    return true;
}

// ============================================
// PIX TRANSACTIONS
// ============================================

/**
 * Busca uma transação Pix por TXID
 */
function getPixTransaction(txid) {
    const db = readDB();
    return db.pixTransactions.find(t => t.txid === txid) || null;
}

/**
 * Cria uma transação Pix
 */
function createPixTransaction(transactionData) {
    const db = readDB();
    
    const newTransaction = {
        id: Date.now(),
        ...transactionData,
        status: 'pending',
        created_at: new Date().toISOString()
    };
    
    db.pixTransactions.push(newTransaction);
    writeDB(db);
    
    return newTransaction;
}

/**
 * Atualiza o status de uma transação Pix
 */
function updatePixTransaction(txid, updates) {
    const db = readDB();
    const index = db.pixTransactions.findIndex(t => t.txid === txid);
    
    if (index === -1) return null;
    
    db.pixTransactions[index] = {
        ...db.pixTransactions[index],
        ...updates,
        paid_at: updates.status === 'confirmed' ? new Date().toISOString() : null
    };
    
    writeDB(db);
    return db.pixTransactions[index];
}

module.exports = {
    // Bookings
    getAllBookings,
    getBookingById,
    getBookingByCode,
    createBooking,
    updateBooking,
    cancelBooking,
    
    // Slots
    getBlockedSlots,
    blockSlot,
    
    // Pix
    getPixTransaction,
    createPixTransaction,
    updatePixTransaction
};
