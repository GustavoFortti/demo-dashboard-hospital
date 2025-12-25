// NOTIFICAÇÕES
function notify(msg, type) {
    const n = document.getElementById('notification');
    n.textContent = msg;
    n.className = `notification show`;
    n.style.background = type === 'error' ? 'var(--error)' : 'var(--success)';
    setTimeout(() => n.classList.remove('show'), 4000);
}

// FORMATAÇÃO
function formatCurrency(value) {
    return `R$ ${(value / 1000000).toFixed(1)}M`;
}

function formatCurrencyDetailed(value) {
    return `R$ ${(value / 1000000).toFixed(2)}M`;
}

function formatPercentage(value) {
    return `${Math.round(value)}%`;
}

function formatNumber(value) {
    if (typeof value === 'number') {
        return value.toLocaleString('pt-BR');
    }
    return value;
}

// UTILIDADES DE ESTADO
function reset() {
    State.data = [];
    State.columns = [];
    State.currentPage = 1;
    State.searchCurrentPage = 1;
    State.selectedAsset = null;
    State.chatMessages = [];
    Object.values(State.charts).forEach(c => c?.destroy?.());
    State.charts = {};
    State.filtered = [];
}

// CALCULADORA
function calculateRisk(row) {
    const { cols } = State;
    const age = parseFloat(row[cols.age]) || 0;
    const life = parseFloat(row[cols.life]) || 1;
    const ageRel = Math.min(age / life, 2);
    const estado = String(row[cols.estado] || '').toLowerCase();
    const estadoScore = estado.includes('ruim') ? 1 : estado.includes('regular') ? 0.5 : 0;
    const maint = String(row[cols.maint] || '').toLowerCase();
    const maintScore = maint.includes('expirada') ? 1 : 0;
    
    return (ageRel * 0.5) + (estadoScore * 0.3) + (maintScore * 0.2);
}

function getEstadoEmoji(estado) {
    const e = String(estado || '').toLowerCase();
    return e.includes('ruim') ? '🔴' : e.includes('regular') ? '🟡' : '🟢';
}

function getEstadoClass(estado) {
    const e = String(estado || '').toLowerCase();
    return e.includes('ruim') ? 'estado-ruim' : e.includes('regular') ? 'estado-regular' : 'estado-bom';
}

function getBadgeClass(estado) {
    const e = String(estado || '').toLowerCase();
    return e.includes('ruim') ? 'bad' : e.includes('regular') ? 'med' : 'ok';
}

// PARA BUSCAR COLUNA COM NOME FLEXÍVEL
function findColumn(possibleNames) {
    return State.columns.find(c => possibleNames.includes(c.toLowerCase()));
}
