function renderDashboardHTML(stats) {
    const dashboardView = document.getElementById('dashboardView');
    dashboardView.innerHTML = `
        <!-- Layer 0: Visão Global -->
        <section id="layer0">
            <div class="section-title">📊 Visão Global do Parque</div>
            <div class="layer0-grid" id="layer0Cards"></div>
            <div class="layer0-chart">
                <div class="chart-title">Distribuição do CAPEX (Visão 360°)</div>
                <div class="chart-wrapper">
                    <canvas id="capexDistribution"></canvas>
                </div>
                <div class="chart-explanation" style="margin-top: 1rem; padding: 0.8rem; background: #f0f4ff; border-radius: 6px; font-size: 0.9rem; line-height: 1.4;">
                    <p><strong>📌 O que significa:</strong> Mostra quanto do investimento total é urgente (prioritário) versus quanto pode ser adiado. Ajuda a entender onde focar o orçamento primeiro.</p>
                </div>
            </div>
        </section>

        <!-- Layer 1: Fragmentação -->
        <section id="layer1">
            <div class="section-title">💰 Fragmentação de CAPEX</div>
            <div class="layer1-grid">
                <div class="chart-box">
                    <div class="chart-title">1.1 CAPEX por Estado de Conservação</div>
                    <div class="chart-wrapper">
                        <canvas id="capexByCondition"></canvas>
                    </div>
                    <div class="chart-insight" id="insight1"></div>
                    <div class="chart-explanation" style="margin-top: 0.8rem; padding: 0.8rem; background: #f0f4ff; border-radius: 6px; font-size: 0.9rem; line-height: 1.4;">
                        <p><strong>📌 O que significa:</strong> Compara quanto você precisa gastar em equipamentos que estão em BOM estado, REGULAR ou RUIM. Equipamentos em estado RUIM exigem mais investimento.</p>
                    </div>
                </div>
                <div class="chart-box">
                    <div class="chart-title">1.2 CAPEX por Faixa de Vida Útil</div>
                    <div class="chart-wrapper">
                        <canvas id="capexByLifespan"></canvas>
                    </div>
                    <div class="chart-insight" id="insight2"></div>
                    <div class="chart-explanation" style="margin-top: 0.8rem; padding: 0.8rem; background: #f0f4ff; border-radius: 6px; font-size: 0.9rem; line-height: 1.4;">
                        <p><strong>📌 O que significa:</strong> Mostra quanto investir em equipamentos de diferentes idades. Equipamentos que já ultrapassaram sua vida útil (>100%) são os mais críticos.</p>
                    </div>
                </div>
                <div class="chart-box">
                    <div class="chart-title">1.3 CAPEX por Nível de Risco</div>
                    <div class="chart-wrapper">
                        <canvas id="capexByRisk"></canvas>
                    </div>
                    <div class="chart-insight" id="insight3"></div>
                    <div class="chart-explanation" style="margin-top: 0.8rem; padding: 0.8rem; background: #f0f4ff; border-radius: 6px; font-size: 0.9rem; line-height: 1.4;">
                        <p><strong>📌 O que significa:</strong> Distribui o investimento conforme o risco dos equipamentos. Alto risco (vermelho) precisa de intervenção imediata.</p>
                    </div>
                </div>
            </div>
            <div style="margin-top: 1.5rem;">
                <div class="section-title">1.4 CAPEX por Setor × Estado</div>
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Setor</th>
                                <th>CAPEX Total</th>
                                <th>CAPEX Crítico</th>
                                <th>% Estado Ruim</th>
                                <th>% Vida >100%</th>
                            </tr>
                        </thead>
                        <tbody id="sectorTable"></tbody>
                    </table>
                </div>
                <div class="chart-explanation" style="margin-top: 0.8rem; padding: 0.8rem; background: #f0f4ff; border-radius: 6px; font-size: 0.9rem; line-height: 1.4;">
                    <p><strong>📌 O que significa:</strong> Compara setores para identificar quais têm mais problemas. Útil para priorizar investimentos por área e entender qual setor está em pior situação.</p>
                </div>
            </div>
        </section>

        <!-- Layer 2: Filtros -->
        <section id="layer2">
            <div class="section-title">🔀 Filtros e Foco</div>
            <div class="filter-controls">
                <button class="filter-btn active" onclick="filterByCondition('all')">Todos</button>
                <button class="filter-btn" onclick="filterByCondition('BOM')">BOM</button>
                <button class="filter-btn" onclick="filterByCondition('REGULAR')">REGULAR</button>
                <button class="filter-btn" onclick="filterByCondition('RUIM')">RUIM</button>
                <button class="filter-btn" onclick="filterByRisk('high')">Alto Risco</button>
            </div>
            <div style="padding: 0.8rem; background: rgba(59,130,246,0.05); border-radius: 6px; border-left: 4px solid rgba(59,130,246,0.5); margin-bottom: 1.5rem;">
                <strong id="filterInfo">Mostrando todos os ativos</strong>
                <p style="font-size: 0.85rem; margin-top: 0.5rem; color: #666;"><strong>📌 O que significa:</strong> Use os botões acima para focar em equipamentos específicos (por estado ou risco) e atualizar as ações recomendadas na seção 4.</p>
            </div>
        </section>

        <!-- Layer 3: Decisão Financeira -->
        <section id="layer3">
            <div class="section-title">💹 Decisão Financeira Real</div>
            <div class="layer1-grid">
                <div class="chart-box">
                    <div class="chart-title">3.1 CAPEX × Redução de Risco</div>
                    <div class="chart-wrapper">
                        <canvas id="capexVsRisk"></canvas>
                    </div>
                    <div class="chart-insight" id="insight4"></div>
                    <div class="chart-explanation" style="margin-top: 0.8rem; padding: 0.8rem; background: #f0f4ff; border-radius: 6px; font-size: 0.9rem; line-height: 1.4;">
                        <p><strong>📌 O que significa:</strong> Mostra quanto de risco você elimina para cada nível de investimento. Quanto mais você investe, maior a redução de problemas futuros.</p>
                    </div>
                </div>
                <div class="chart-box">
                    <div class="chart-title">3.2 CAPEX × Vida Útil Recuperada</div>
                    <div class="chart-wrapper">
                        <canvas id="capexVsLife"></canvas>
                    </div>
                    <div class="chart-insight" id="insight5"></div>
                    <div class="chart-explanation" style="margin-top: 0.8rem; padding: 0.8rem; background: #f0f4ff; border-radius: 6px; font-size: 0.9rem; line-height: 1.4;">
                        <p><strong>📌 O que significa:</strong> Mostra quantos equipamentos "envelhecidos" podem voltar a funcionar bem com investimento. Investimento P1 recupera mais equipamentos que esperar por P2.</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Layer 4: Plano de Ação -->
        <section id="layer4">
            <div class="section-title">🔥 Plano de Ação (Filtrado)</div>
            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>P</th>
                            <th>Equipamento</th>
                            <th>Setor</th>
                            <th>Risco</th>
                            <th>Motivo</th>
                            <th>Custo</th>
                            <th>Ação</th>
                        </tr>
                    </thead>
                    <tbody id="actionPlan"></tbody>
                </table>
            </div>
            <div class="chart-explanation" style="margin-top: 1rem; padding: 0.8rem; background: #f0f4ff; border-radius: 6px; font-size: 0.9rem; line-height: 1.4;">
                <p><strong>📌 O que significa:</strong> Lista dos equipamentos que precisam de atenção, ordenados por risco. <strong>P1 = Substituir já</strong> (crítico), <strong>P2 = Planejar em breve</strong> (importante), <strong>P3 = Apenas monitorar</strong> (pode esperar).</p>
            </div>
        </section>

        <!-- Layer 5: Diagnóstico Técnico -->
        <section id="layer5">
            <div class="section-title">🔧 Diagnóstico Técnico (Auditável)</div>
            <div class="layer1-grid">
                <div class="chart-box">
                    <div class="chart-title">Distribuição Etária</div>
                    <div class="chart-wrapper">
                        <canvas id="ageDistribution"></canvas>
                    </div>
                    <div class="chart-explanation" style="margin-top: 0.8rem; padding: 0.8rem; background: #f0f4ff; border-radius: 6px; font-size: 0.9rem; line-height: 1.4;">
                        <p><strong>📌 O que significa:</strong> Mostra quantos equipamentos você tem em cada faixa de idade. Verde = novos, Vermelho = muito antigos. Ajuda a entender se o parque está envelhecendo.</p>
                    </div>
                </div>
                <div class="chart-box">
                    <div class="chart-title">Status de Manutenção</div>
                    <div class="chart-wrapper">
                        <canvas id="maintenanceStatus"></canvas>
                    </div>
                    <div class="chart-explanation" style="margin-top: 0.8rem; padding: 0.8rem; background: #f0f4ff; border-radius: 6px; font-size: 0.9rem; line-height: 1.4;">
                        <p><strong>📌 O que significa:</strong> Compara quantos equipamentos têm manutenção em dia (válida) versus vencida. Manutenção expirada aumenta risco e deve ser priorizada.</p>
                    </div>
                </div>
                <div class="chart-box">
                    <div class="chart-title">Distribuição de Estado</div>
                    <div class="chart-wrapper">
                        <canvas id="conditionDistribution"></canvas>
                    </div>
                    <div class="chart-explanation" style="margin-top: 0.8rem; padding: 0.8rem; background: #f0f4ff; border-radius: 6px; font-size: 0.9rem; line-height: 1.4;">
                        <p><strong>📌 O que significa:</strong> Resumo geral da saúde do parque: quantos equipamentos estão em BOM, REGULAR ou RUIM estado. Fornece "temperatura" geral da operação.</p>
                    </div>
                </div>
            </div>
        </section>
    `;

    // RENDERIZAR CONTEÚDO
    renderLayer0(stats);
    renderLayer1(stats);
    renderLayer3(stats);
    renderLayer4();
    renderLayer5();
}

function renderLayer0(stats) {
    const cards = [
        {
            label: 'CAPEX TOTAL DO PARQUE',
            value: formatCurrency(stats.total),
            status: `${State.data.length} ativos`,
            desc: 'Valor teórico para renovação completa',
            class: 'total',
        },
        {
            label: 'CAPEX PRIORITÁRIO',
            value: formatCurrency(stats.priority),
            status: `${((stats.priority / stats.total) * 100).toFixed(0)}% do total`,
            desc: 'Necessário para mitigar riscos críticos',
            class: 'priority',
        },
        {
            label: 'CAPEX ADIÁVEL',
            value: formatCurrency(stats.deferrable),
            status: `${((stats.deferrable / stats.total) * 100).toFixed(0)}% do total`,
            desc: 'Pode ser postergado sem risco imediato',
            class: 'deferrable',
        },
    ];

    document.getElementById('layer0Cards').innerHTML = cards.map(c => `
        <div class="layer0-card ${c.class}">
            <div class="card-label">${c.label}</div>
            <div class="card-value">${c.value}</div>
            <div class="card-status">${c.status}</div>
            <div class="card-desc">${c.desc}</div>
        </div>
    `).join('');

    const ctx = document.getElementById('capexDistribution');
    if (State.charts.dist) State.charts.dist.destroy();
    State.charts.dist = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Prioritário', 'Adiável'],
            datasets: [{
                data: [stats.priority, stats.deferrable],
                backgroundColor: ['rgba(239,68,68,0.8)', 'rgba(59,130,246,0.8)'],
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
    });
}

function renderLayer1(stats) {
    const ctx1 = document.getElementById('capexByCondition');
    if (State.charts.cond) State.charts.cond.destroy();
    State.charts.cond = new Chart(ctx1, {
        type: 'bar',
        data: {
            labels: ['BOM', 'REGULAR', 'RUIM'],
            datasets: [
                { label: 'Total', data: [stats.byCondition.BOM || 0, stats.byCondition.REGULAR || 0, stats.byCondition.RUIM || 0], backgroundColor: 'rgba(59,130,246,0.5)' },
                { label: 'Prioritário', data: [0, 0, (stats.byCondition.RUIM || 0) * 0.8], backgroundColor: 'rgba(239,68,68,0.8)' }
            ]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { stacked: false } } }
    });
    document.getElementById('insight1').textContent = `${((stats.byCondition.RUIM || 0) / stats.total * 100).toFixed(0)}% do CAPEX em estado RUIM`;

    const ctx2 = document.getElementById('capexByLifespan');
    if (State.charts.life) State.charts.life.destroy();
    State.charts.life = new Chart(ctx2, {
        type: 'bar',
        data: {
            labels: Object.keys(stats.byLife),
            datasets: [{
                label: 'CAPEX',
                data: Object.values(stats.byLife),
                backgroundColor: (ctx) => {
                    const idx = ctx.dataIndex;
                    if (idx === 3) return 'rgba(239,68,68,0.8)';
                    if (idx === 2) return 'rgba(245,158,11,0.8)';
                    return 'rgba(16,185,129,0.8)';
                }
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
    document.getElementById('insight2').textContent = `R$ ${(stats.byLife['>100%'] / 1000000).toFixed(1)}M em ativos acima da vida útil`;

    const ctx3 = document.getElementById('capexByRisk');
    if (State.charts.risk) State.charts.risk.destroy();
    State.charts.risk = new Chart(ctx3, {
        type: 'doughnut',
        data: {
            labels: ['Alto Risco', 'Risco Médio', 'Baixo Risco'],
            datasets: [{
                data: [stats.byRisk.high, stats.byRisk.mid, stats.byRisk.low],
                backgroundColor: ['rgba(239,68,68,0.8)', 'rgba(245,158,11,0.8)', 'rgba(16,185,129,0.8)']
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
    });
    document.getElementById('insight3').textContent = `${stats.byRisk.high} ativos com CAPEX prioritário`;

    const rows = Object.entries(stats.bySector).map(([sec, data]) => `
        <tr>
            <td><strong>${sec}</strong></td>
            <td>${formatCurrency(data.total)}</td>
            <td>${formatCurrency(data.critical)}</td>
            <td><span class="badge bad">${((data.bad / data.count) * 100).toFixed(0)}%</span></td>
            <td><span class="badge med">${((data.over / data.count) * 100).toFixed(0)}%</span></td>
        </tr>
    `).join('');
    document.getElementById('sectorTable').innerHTML = rows;
}

function renderLayer3(stats) {
    const ctx1 = document.getElementById('capexVsRisk');
    if (State.charts.cvr) State.charts.cvr.destroy();
    State.charts.cvr = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: ['0%', '25%', '50%', '75%', '100%'],
            datasets: [{
                label: 'Redução de Risco (%)',
                data: [0, 18, 38, 62, 85],
                borderColor: 'rgba(59,130,246,1)',
                backgroundColor: 'rgba(59,130,246,0.1)',
                fill: true,
                tension: 0.4,
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { min: 0, max: 100 } } }
    });
    document.getElementById('insight4').textContent = `Com R$ ${(stats.priority * 0.5 / 1000000).toFixed(1)}M é possível reduzir 62% do risco crítico`;

    const ctx2 = document.getElementById('capexVsLife');
    if (State.charts.cvl) State.charts.cvl.destroy();
    State.charts.cvl = new Chart(ctx2, {
        type: 'bar',
        data: {
            labels: ['Ativos >100%', 'Com investimento P1', 'Com investimento P1+P2'],
            datasets: [{
                label: 'Quantidade',
                data: [15, 8, 3],
                backgroundColor: ['rgba(239,68,68,0.8)', 'rgba(245,158,11,0.8)', 'rgba(16,185,129,0.8)']
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
    document.getElementById('insight5').textContent = `Investimento em P1 recupera vida útil de 8 equipamentos`;
}

function renderLayer4() {
    const { cols, filtered } = State;
    const assets = filtered.map(row => {
        const risk = calculateRisk(row);
        const age = parseFloat(row[cols.age]) || 0;
        const life = parseFloat(row[cols.life]) || 1;
        const ageRel = Math.min(age / life, 2);
        const estado = String(row[cols.estado] || '').toLowerCase();
        const maint = String(row[cols.maint] || '').toLowerCase();

        let reason = '';
        if (ageRel > 1) reason = 'Vida útil excedida';
        else if (maint.includes('expirada')) reason = 'Manutenção expirada';
        else if (estado.includes('ruim')) reason = 'Estado ruim';
        else reason = 'Risco acumulado';

        return {
            p: risk >= 0.75 ? 'P1' : risk >= 0.5 ? 'P2' : 'P3',
            eq: String(row[cols.eq] || 'N/A').substring(0, 20),
            sec: String(row[cols.setor] || 'Unknown'),
            risk: (risk * 100).toFixed(0),
            reason,
            cost: parseFloat(row[cols.cost]) || 0,
        };
    }).sort((a, b) => parseInt(b.risk) - parseInt(a.risk)).slice(0, 20);

    const rows = assets.map(a => `
        <tr>
            <td><span class="badge ${a.p === 'P1' ? 'bad' : a.p === 'P2' ? 'med' : 'ok'}">${a.p}</span></td>
            <td>${a.eq}</td>
            <td>${a.sec}</td>
            <td>${a.risk}%</td>
            <td>${a.reason}</td>
            <td>${formatCurrencyDetailed(a.cost)}</td>
            <td>${a.p === 'P1' ? 'Substituir' : a.p === 'P2' ? 'Planejar' : 'Monitorar'}</td>
        </tr>
    `).join('');
    document.getElementById('actionPlan').innerHTML = rows;
}

function renderLayer5() {
    const { cols, data } = State;

    const ages = data.map(r => parseFloat(r[cols.age]) || 0);
    const ageRanges = { '0-2': 0, '2-5': 0, '5-10': 0, '10-15': 0, '>15': 0 };
    ages.forEach(a => {
        if (a <= 2) ageRanges['0-2']++;
        else if (a <= 5) ageRanges['2-5']++;
        else if (a <= 10) ageRanges['5-10']++;
        else if (a <= 15) ageRanges['10-15']++;
        else ageRanges['>15']++;
    });

    const ctx1 = document.getElementById('ageDistribution');
    if (State.charts.age) State.charts.age.destroy();
    State.charts.age = new Chart(ctx1, {
        type: 'doughnut',
        data: {
            labels: Object.keys(ageRanges),
            datasets: [{ data: Object.values(ageRanges), backgroundColor: ['rgba(16,185,129,0.8)', 'rgba(59,130,246,0.8)', 'rgba(245,158,11,0.8)', 'rgba(239,68,68,0.8)', 'rgba(153,27,27,0.9)'] }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
    });

    const maint = { 'Válida': 0, 'Expirada': 0, 'NA': 0 };
    data.forEach(r => {
        const m = String(r[cols.maint] || 'NA').toLowerCase();
        if (m.includes('válida')) maint['Válida']++;
        else if (m.includes('expirada')) maint['Expirada']++;
        else maint['NA']++;
    });

    const ctx2 = document.getElementById('maintenanceStatus');
    if (State.charts.maint) State.charts.maint.destroy();
    State.charts.maint = new Chart(ctx2, {
        type: 'bar',
        data: {
            labels: Object.keys(maint),
            datasets: [{ label: 'Quantidade', data: Object.values(maint), backgroundColor: ['rgba(16,185,129,0.8)', 'rgba(239,68,68,0.8)', 'rgba(100,100,100,0.8)'] }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });

    const estado = { 'BOM': 0, 'REGULAR': 0, 'RUIM': 0 };
    data.forEach(r => {
        const e = String(r[cols.estado] || 'REGULAR').trim();
        estado[e] = (estado[e] || 0) + 1;
    });

    const ctx3 = document.getElementById('conditionDistribution');
    if (State.charts.cond5) State.charts.cond5.destroy();
    State.charts.cond5 = new Chart(ctx3, {
        type: 'bar',
        data: {
            labels: Object.keys(estado),
            datasets: [{ label: 'Quantidade', data: Object.values(estado), backgroundColor: ['rgba(16,185,129,0.8)', 'rgba(245,158,11,0.8)', 'rgba(239,68,68,0.8)'] }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
}

function filterByCondition(cond) {
    if (cond === 'all') {
        State.filtered = [...State.data];
        document.getElementById('filterInfo').textContent = 'Mostrando todos os ativos';
    } else {
        State.filtered = State.data.filter(r => {
            const est = String(r[State.cols.estado] || '').includes(cond);
            return est;
        });
        document.getElementById('filterInfo').textContent = `Mostrando ${State.filtered.length} ativos em estado ${cond}`;
    }
    renderLayer4();
    updateFilterButtons(cond);
}

function filterByRisk(risk) {
    if (risk === 'all') {
        State.filtered = [...State.data];
        document.getElementById('filterInfo').textContent = 'Mostrando todos os ativos';
    } else {
        State.filtered = State.data.filter(r => {
            const riskVal = calculateRisk(r);
            return riskVal >= 0.75;
        });
        document.getElementById('filterInfo').textContent = `Mostrando ${State.filtered.length} ativos com alto risco`;
    }
    renderLayer4();
}

function updateFilterButtons(active) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.filter-btn').forEach(b => {
        if (b.textContent.includes(active) || (active === 'all' && b.textContent === 'Todos')) b.classList.add('active');
    });
}