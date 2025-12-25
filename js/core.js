// CÁLCULO DE ESTATÍSTICAS
function calculate(data) {
    const { cols } = State;
    let stats = {
        total: 0,
        priority: 0,
        deferrable: 0,
        byCondition: { BOM: 0, REGULAR: 0, RUIM: 0 },
        byLife: { '0-50%': 0, '50-75%': 0, '75-100%': 0, '>100%': 0 },
        byRisk: { low: 0, mid: 0, high: 0 },
        bySector: {},
        riskIndex: 0,
    };

    let totalRisk = 0;

    data.forEach(row => {
        const cost = parseFloat(row[cols.cost]) || 0;
        const age = parseFloat(row[cols.age]) || 0;
        const life = parseFloat(row[cols.life]) || 1;
        const ageRel = Math.min(age / life, 2);
        const estado = String(row[cols.estado] || '').toLowerCase();
        const estadoScore = estado.includes('ruim') ? 1 : estado.includes('regular') ? 0.5 : 0;
        const maint = String(row[cols.maint] || '').toLowerCase();
        const maintScore = maint.includes('expirada') ? 1 : 0;
        const risk = (ageRel * 0.5) + (estadoScore * 0.3) + (maintScore * 0.2);

        totalRisk += risk;
        stats.total += cost;

        if (risk >= 0.75) {
            stats.priority += cost;
            stats.byRisk.high++;
        } else if (risk >= 0.5) {
            stats.priority += cost * 0.5;
            stats.byRisk.mid++;
        } else {
            stats.byRisk.low++;
        }

        stats.deferrable = stats.total - stats.priority;

        const cond = String(row[cols.estado] || '').trim();
        stats.byCondition[cond] = (stats.byCondition[cond] || 0) + cost;

        const lifePercent = (age / life) * 100;
        if (lifePercent <= 50) stats.byLife['0-50%'] += cost;
        else if (lifePercent <= 75) stats.byLife['50-75%'] += cost;
        else if (lifePercent <= 100) stats.byLife['75-100%'] += cost;
        else stats.byLife['>100%'] += cost;

        const sec = String(row[cols.setor] || 'Unknown');
        if (!stats.bySector[sec]) {
            stats.bySector[sec] = { total: 0, critical: 0, bad: 0, over: 0, count: 0 };
        }
        stats.bySector[sec].total += cost;
        if (risk >= 0.75) stats.bySector[sec].critical += cost;
        if (estado.includes('ruim')) stats.bySector[sec].bad++;
        if (ageRel > 1) stats.bySector[sec].over++;
        stats.bySector[sec].count++;
    });

    stats.riskIndex = Math.round((totalRisk / data.length) * 100);
    return stats;
}

// RENDERIZAÇÃO PRINCIPAL
function render() {
    document.getElementById('uploadSec').style.display = 'none';
    document.getElementById('changeBtn').style.display = 'block';
    document.getElementById('headerInfo').style.display = 'flex';
    document.getElementById('statusContainer').style.display = 'block';
    document.getElementById('navTabs').style.display = 'flex';

    // HEADER
    document.getElementById('datasetTitle').textContent = `${State.data.length} ativos`;
    document.getElementById('datasetSub').textContent = new Date().toLocaleDateString('pt-BR');

    // STATUS BADGE
    const stats = calculate(State.data);
    const risk = stats.riskIndex;
    const badge = document.getElementById('statusBadge');
    if (risk >= 70) {
        badge.className = 'status-badge high';
        badge.textContent = '🔴 Crítico';
    } else if (risk >= 50) {
        badge.className = 'status-badge med';
        badge.textContent = '🟡 Atenção';
    } else {
        badge.className = 'status-badge low';
        badge.textContent = '🟢 Operacional';
    }

    // RENDERIZAR ABAS
    renderDashboardHTML(stats);
    renderSpreadsheetHTML();
    renderSearchHTML();
    renderPredictionsHTML();

    // MOSTRAR DASHBOARD
    switchView('dashboard');
}

// ALTERNAR VISUALIZAÇÃO
function switchView(view) {
    State.currentView = view;
    const dashboardView = document.getElementById('dashboardView');
    const spreadsheetView = document.getElementById('spreadsheetView');
    const searchView = document.getElementById('searchView');
    const predictionsView = document.getElementById('predictionsView');
    const dashboardTab = document.getElementById('dashboardTab');
    const spreadsheetTab = document.getElementById('spreadsheetTab');
    const searchTab = document.getElementById('searchTab');
    const predictionsTab = document.getElementById('predictionsTab');

    dashboardView.style.display = 'none';
    spreadsheetView.style.display = 'none';
    searchView.style.display = 'none';
    if (predictionsView) predictionsView.style.display = 'none';
    dashboardTab.classList.remove('active');
    spreadsheetTab.classList.remove('active');
    searchTab.classList.remove('active');
    if (predictionsTab) predictionsTab.classList.remove('active');

    if (view === 'dashboard') {
        dashboardView.style.display = 'block';
        dashboardTab.classList.add('active');
    } else if (view === 'spreadsheet') {
        spreadsheetView.style.display = 'block';
        spreadsheetTab.classList.add('active');
        State.currentPage = 1;
        renderSpreadsheet();
    } else if (view === 'search') {
        searchView.style.display = 'block';
        searchTab.classList.add('active');
        document.getElementById('searchInput').focus();
    } else if (view === 'predictions') {
        if (predictionsView) {
            predictionsView.style.display = 'block';
            predictionsTab.classList.add('active');
            renderPredictions();
        }
    }
}
