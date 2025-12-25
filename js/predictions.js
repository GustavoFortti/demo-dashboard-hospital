/**
 * ABA ESTIMATIVAS - REFORMULADA
 * Foco: Análise financeira e CAPEX inevitável
 * Sem ML preditivo, sem listas de equipamentos
 * Apenas: CAPEX 12/24/36m, Mediana de vida, Pressão financeira
 */

function renderPredictionsHTML() {
    const predictionsView = document.getElementById('predictionsView');
    predictionsView.innerHTML = `
        <section id="predictionsSection">
            <div class="section-title">📊 Estimativas de CAPEX</div>
            <div class="section-subtitle">Análise financeira baseada no envelhecimento natural do parque</div>

            <!-- BLOCO 1: CARDS EXECUTIVOS -->
            <section id="executiveCardsSection">
                <div class="predictions-grid">
                    <div class="prediction-card">
                        <div class="card-label">CAPEX 12 MESES</div>
                        <div class="card-value" id="capex12m">—</div>
                        <div class="card-desc">Substituições inevitáveis</div>
                    </div>
                    <div class="prediction-card">
                        <div class="card-label">CAPEX 24 MESES</div>
                        <div class="card-value" id="capex24m">—</div>
                        <div class="card-desc">Próximos 2 anos</div>
                    </div>
                    <div class="prediction-card">
                        <div class="card-label">CAPEX 36 MESES</div>
                        <div class="card-value" id="capex36m">—</div>
                        <div class="card-desc">Próximos 3 anos</div>
                    </div>
                    <div class="prediction-card">
                        <div class="card-label">MEDIANA DE VIDA</div>
                        <div class="card-value" id="medianLife">—</div>
                        <div class="card-desc">50% do parque (meses)</div>
                    </div>
                </div>
            </section>

            <!-- BLOCO 2: VISÃO DE PRESSÃO DE INVESTIMENTO -->
            <section id="investmentPressureSection" style="margin-top: 2.5rem;">
                <div class="chart-box">
                    <div class="chart-title">💰 Pressão de Investimento por Janela</div>
                    <div class="chart-subtitle">CAPEX necessário para substituir ativos que atingem fim de vida</div>
                    <div class="chart-wrapper">
                        <canvas id="capexWindowsChart"></canvas>
                    </div>
                    <div class="chart-insight" id="investmentInsight"></div>
                </div>
            </section>

            <!-- BLOCO 3: TIMING DO COLAPSO -->
            <section id="collapseTimingSection" style="margin-top: 2.5rem;">
                <div class="chart-box">
                    <div class="chart-title">⏰ Timeline de Envelhecimento do Parque</div>
                    <div class="chart-subtitle">Distribuição de vida útil restante - Mediana destacada</div>
                    <div class="chart-wrapper">
                        <canvas id="lifeRemainingChart"></canvas>
                    </div>
                    <div class="chart-insight" id="collapseInsight"></div>
                </div>
            </section>

            <!-- BLOCO 4: INSIGHT FINAL -->
            <section id="insightSection" style="margin-top: 2.5rem;">
                <div class="insight-card">
                    <div class="insight-title">📌 Insight Estratégico</div>
                    <div class="insight-content" id="strategicInsight"></div>
                </div>
            </section>

            <div class="loading-spinner" id="predictionsLoading" style="display: none;">
                <p>Calculando análise financeira...</p>
            </div>
        </section>
    `;
}

async function renderPredictions() {
    try {
        // Validar dados
        if (!State.data || State.data.length === 0) {
            notify('Erro: Nenhum dado carregado', 'error');
            return;
        }
        
        if (!State.cols || !State.cols.age) {
            notify('Erro: Colunas não mapeadas', 'error');
            return;
        }
        
        // Calcular métricas
        const metrics = calculateFinancialMetrics(State.data);
        
        // Validar métricas
        if (!metrics) {
            notify('Erro: Falha ao calcular métricas', 'error');
            return;
        }
        
        // Renderizar cards
        renderExecutiveCards(metrics);
        
        // Renderizar gráficos
        renderCapexWindowsChart(metrics);
        renderLifeRemainingChart(metrics);
        
        // Gerar insights
        generateInsights(metrics);
        
    } catch (error) {
        console.error('Erro ao renderizar predictions:', error);
        notify('Erro ao calcular estimativas: ' + error.message, 'error');
    }
}

/**
 * CÁLCULO CENTRAL: MÉTRICAS FINANCEIRAS - ESTIMATIVAS DE CAPEX
 * 
 * Corrige exclusivamente a lógica numérica de cálculo de CAPEX
 * Sem alterações em HTML, CSS, gráficos ou textos da UI
 */

function calculateFinancialMetrics(data) {
    if (!data || data.length === 0) return null;
    
    const { cols } = State;
    
    // ===== MAPEAR COLUNAS DISPONÍVEIS =====
    const colunas = {
        meses_depreciados: findColumn(['meses_depreciados', 'meses_deprecados']) || null,
        dias_desde_aquisicao: findColumn(['dias_desde_aquisicao', 'dias_aquisicao']) || null,
        idade_anos: findColumn(['idade_do_parque_anos', 'idade_anos', 'anos']) || null,
        vida_util: findColumn(['vida_util_em_meses', 'vida_util']) || null,
        valor: findColumn(['valor_de_substituicao', 'valor']) || null,
    };
    
    // ===== VALIDAÇÃO CRÍTICA: VIDA ÚTIL =====
    const valid_life_count = data.filter(row => {
        const vida = parseFloat(row[colunas.vida_util]);
        return !isNaN(vida) && vida > 0;
    }).length;
    
    const invalid_life_pct = ((data.length - valid_life_count) / data.length) * 100;
    
    if (invalid_life_pct > 30) {
        console.error('❌ ERRO CRÍTICO: Vida útil não mapeada corretamente. Esperado: vida_util_em_meses');
        console.error(`   ${invalid_life_pct.toFixed(1)}% dos equipamentos com vida útil inválida`);
        return null;
    }
    
    // ===== PARSEAR EQUIPAMENTOS =====
    const assets = data
        .map((row, idx) => {
            // --- Calcular idade em meses (prioridade) ---
            let idade_em_meses = null;
            
            // 1. Tentar meses_depreciados
            if (colunas.meses_depreciados) {
                const meses = parseFloat(row[colunas.meses_depreciados]);
                if (!isNaN(meses) && meses >= 0) {
                    idade_em_meses = meses;
                }
            }
            
            // 2. Tentar dias_desde_aquisicao
            if (idade_em_meses === null && colunas.dias_desde_aquisicao) {
                const dias = parseFloat(row[colunas.dias_desde_aquisicao]);
                if (!isNaN(dias) && dias >= 0) {
                    idade_em_meses = dias / 30.4375;
                }
            }
            
            // 3. Tentar idade em anos
            if (idade_em_meses === null && colunas.idade_anos) {
                const anos = parseFloat(row[colunas.idade_anos]);
                if (!isNaN(anos) && anos >= 0) {
                    idade_em_meses = anos * 12;
                }
            }
            
            // 4. Fallback: considerar 0 meses
            if (idade_em_meses === null) {
                idade_em_meses = 0;
            }
            
            // --- Vida útil em meses ---
            const vida_util_em_meses = parseFloat(row[colunas.vida_util]);
            
            // --- Validação: descartar se vida útil inválida ---
            if (isNaN(vida_util_em_meses) || vida_util_em_meses <= 0) {
                return null;  // Será filtrado
            }
            
            // --- Valor de substituição ---
            const valor = parseFloat(row[colunas.valor]) || 0;
            
            // --- Calcular vida útil restante ---
            const vida_util_restante_meses = vida_util_em_meses - idade_em_meses;
            
            return {
                idx,
                idade_em_meses,
                vida_util_em_meses,
                vida_util_restante_meses,
                valor,
                is_overdue: vida_util_restante_meses < 0,
            };
        })
        .filter(a => a !== null);  // Remover equipamentos com vida útil inválida
    
    // ===== CALCULAR CAPEX POR JANELA =====
    const capex_12m = assets
        .filter(a => a.vida_util_restante_meses <= 12)
        .reduce((sum, a) => sum + a.valor, 0);
    
    const capex_24m = assets
        .filter(a => a.vida_util_restante_meses <= 24)
        .reduce((sum, a) => sum + a.valor, 0);
    
    const capex_36m = assets
        .filter(a => a.vida_util_restante_meses <= 36)
        .reduce((sum, a) => sum + a.valor, 0);
    
    // ===== CALCULAR MEDIANAS =====
    const ages_sorted = assets.map(a => a.idade_em_meses).sort((a, b) => a - b);
    const lives_sorted = assets.map(a => a.vida_util_em_meses).sort((a, b) => a - b);
    const remaining_sorted = assets.map(a => a.vida_util_restante_meses).sort((a, b) => a - b);
    
    const median_idade = ages_sorted[Math.floor(ages_sorted.length / 2)];
    const median_vida_util = lives_sorted[Math.floor(lives_sorted.length / 2)];
    const median_remaining = remaining_sorted[Math.floor(remaining_sorted.length / 2)];
    
    // ===== DISTRIBUIÇÃO POR JANELA =====
    const qty_12m = assets.filter(a => a.vida_util_restante_meses <= 12).length;
    const qty_24m = assets.filter(a => a.vida_util_restante_meses <= 24).length;
    const qty_36m = assets.filter(a => a.vida_util_restante_meses <= 36).length;
    const qty_overdue = assets.filter(a => a.is_overdue).length;
    
    // ===== BUCKETS DE DISTRIBUIÇÃO =====
    const life_buckets = {
        'VENCIDO': assets.filter(a => a.vida_util_restante_meses < 0).length,
        '0-6m': assets.filter(a => a.vida_util_restante_meses >= 0 && a.vida_util_restante_meses <= 6).length,
        '6-12m': assets.filter(a => a.vida_util_restante_meses > 6 && a.vida_util_restante_meses <= 12).length,
        '12-24m': assets.filter(a => a.vida_util_restante_meses > 12 && a.vida_util_restante_meses <= 24).length,
        '24-36m': assets.filter(a => a.vida_util_restante_meses > 24 && a.vida_util_restante_meses <= 36).length,
        '>36m': assets.filter(a => a.vida_util_restante_meses > 36).length,
    };
    
    // ===== PERCENTUAIS =====
    const pct_overdue = (life_buckets['VENCIDO'] / assets.length) * 100;
    const pct_critical_0_6 = (life_buckets['0-6m'] / assets.length) * 100;
    const pct_alert_6_12 = (life_buckets['6-12m'] / assets.length) * 100;
    
    // ===== PRESSÃO FINANCEIRA =====
    const pressure_scores = assets.map(a => ({
        cost: a.valor,
        pressure: a.valor * (a.idade_em_meses / a.vida_util_em_meses),
        months_remaining: a.vida_util_restante_meses,
    }));
    
    const total_pressure = pressure_scores.reduce((sum, p) => sum + p.pressure, 0);
    const avg_pressure = total_pressure / pressure_scores.length;
    
    // ===== DEBUG LOG OBRIGATÓRIO =====
    console.log('📊 DEBUG CAPEX - ESTIMATIVAS');
    console.log('───────────────────────────────');
    console.log(`Total de ativos analisados: ${assets.length}`);
    console.log(`Ativos ignorados (vida útil inválida): ${data.length - assets.length}`);
    console.log('');
    console.log('CAPEX por janela:');
    console.log(`  12 meses: R$ ${(capex_12m / 1000000).toFixed(2)}M (${qty_12m} ativos)`);
    console.log(`  24 meses: R$ ${(capex_24m / 1000000).toFixed(2)}M (${qty_24m} ativos)`);
    console.log(`  36 meses: R$ ${(capex_36m / 1000000).toFixed(2)}M (${qty_36m} ativos)`);
    console.log('');
    console.log('Medianas:');
    console.log(`  Idade (meses): ${median_idade.toFixed(1)}`);
    console.log(`  Vida útil (meses): ${median_vida_util.toFixed(1)}`);
    console.log(`  Vida útil restante (meses): ${median_remaining.toFixed(1)}`);
    console.log('');
    console.log(`Ativos vencidos: ${qty_overdue} (${pct_overdue.toFixed(1)}%)`);
    console.log('───────────────────────────────');
    
    return {
        capex_12m,
        capex_24m,
        capex_36m,
        median_life: median_remaining,
        total_assets: assets.length,
        overdue_count: life_buckets['VENCIDO'],
        qty_12m,
        qty_24m,
        qty_36m,
        pressure_scores,
        avg_pressure,
        total_pressure,
        life_buckets,
        pct_overdue,
        pct_critical_0_6,
        pct_alert_6_12,
    };
}

/**
 * RENDERIZAR CARDS EXECUTIVOS
 */
function renderExecutiveCards(metrics) {
    if (!metrics) return;
    
    const format = (value) => {
        if (value === 0) return 'R$ 0,0M';
        if (value < 1000000) return 'R$ ' + (value / 1000).toFixed(1) + 'K';
        return 'R$ ' + (value / 1000000).toFixed(2) + 'M';
    };
    
    const capex12Elem = document.getElementById('capex12m');
    const capex24Elem = document.getElementById('capex24m');
    const capex36Elem = document.getElementById('capex36m');
    const medianElem = document.getElementById('medianLife');
    
    if (capex12Elem) capex12Elem.textContent = format(metrics.capex_12m);
    if (capex24Elem) capex24Elem.textContent = format(metrics.capex_24m);
    if (capex36Elem) capex36Elem.textContent = format(metrics.capex_36m);
    
    if (medianElem) {
        const lifeText = metrics.median_life <= 0 
            ? 'JÁ VENCIDO' 
            : `~${Math.round(metrics.median_life)}m`;
        medianElem.textContent = lifeText;
    }
}

/**
 * GRÁFICO 1: PRESSÃO DE INVESTIMENTO (Barras - 12/24/36m)
 */
function renderCapexWindowsChart(metrics) {
    const canvasElem = document.getElementById('capexWindowsChart');
    if (!canvasElem) return;
    
    const ctx = canvasElem.getContext('2d');
    
    if (State.charts.capexWindows) {
        State.charts.capexWindows.destroy();
    }
    
    // Converter para milhões para exibição
    const capex12m_m = metrics.capex_12m / 1000000;
    const capex24m_m = metrics.capex_24m / 1000000;
    const capex36m_m = metrics.capex_36m / 1000000;
    
    State.charts.capexWindows = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['12 meses', '24 meses', '36 meses'],
            datasets: [{
                label: 'CAPEX Necessário (R$ Milhões)',
                data: [capex12m_m, capex24m_m, capex36m_m],
                backgroundColor: [
                    'rgba(239, 68, 68, 0.8)',    // Red para 12m (urgente)
                    'rgba(245, 158, 11, 0.8)',   // Orange para 24m
                    'rgba(59, 130, 246, 0.8)'    // Blue para 36m
                ],
                borderColor: [
                    'rgb(239, 68, 68)',
                    'rgb(245, 158, 11)',
                    'rgb(59, 130, 246)'
                ],
                borderWidth: 2,
                borderRadius: 8,
                barThickness: 60,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'x',
            plugins: {
                legend: { display: true },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return 'R$ ' + context.parsed.y.toFixed(2) + 'M';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'CAPEX (Milhões R$)'
                    }
                }
            }
        }
    });
    
    // Insight automático
    const insightElem = document.getElementById('investmentInsight');
    if (insightElem && capex36m_m > 0) {
        const growth = capex12m_m > 0 
            ? ((capex36m_m - capex12m_m) / capex12m_m * 100).toFixed(0)
            : 0;
        insightElem.innerHTML = `
            <p><strong>📊 Análise:</strong> O CAPEX em 36 meses é ${growth}% superior ao dos próximos 12 meses. 
            Grande parte do investimento está contratada pelo envelhecimento natural do parque.</p>
        `;
    }
}

/**
 * GRÁFICO 2: TIMELINE DE ENVELHECIMENTO (Histograma com Mediana)
 */
function renderLifeRemainingChart(metrics) {
    const canvasElem = document.getElementById('lifeRemainingChart');
    if (!canvasElem) return;
    
    const ctx = canvasElem.getContext('2d');
    
    if (State.charts.lifeRemaining) {
        State.charts.lifeRemaining.destroy();
    }
    
    // Preparar dados para histograma (ordem: Vencido, 0-6m, 6-12m, 12-24m, 24-36m, >36m)
    const buckets = metrics.life_buckets;
    
    State.charts.lifeRemaining = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Vencido', '0-6m', '6-12m', '12-24m', '24-36m', '>36m'],
            datasets: [{
                label: 'Quantidade de Ativos',
                data: [
                    buckets['VENCIDO'],
                    buckets['0-6m'],
                    buckets['6-12m'],
                    buckets['12-24m'],
                    buckets['24-36m'],
                    buckets['>36m'],
                ],
                backgroundColor: [
                    'rgba(107, 114, 128, 0.9)',  // Vencido (cinza)
                    'rgba(239, 68, 68, 0.9)',    // Crítico (0-6m, vermelho)
                    'rgba(245, 158, 11, 0.9)',   // Alerta (6-12m, laranja)
                    'rgba(251, 191, 36, 0.7)',   // Cuidado (12-24m, amarelo)
                    'rgba(59, 130, 246, 0.7)',   // Normal (24-36m, azul)
                    'rgba(16, 185, 129, 0.7)',   // OK (>36m, verde)
                ],
                borderRadius: 6,
                barThickness: 50,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.parsed.y + ' equipamento(s)';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
    
    // Insight automático
    const insightElem = document.getElementById('collapseInsight');
    if (insightElem) {
        const medianText = metrics.median_life <= 0 
            ? 'O parque já ultrapassou a mediana de vida útil!' 
            : `Sem renovação, 50% do parque ultrapassa a vida útil em aproximadamente <strong>${Math.round(metrics.median_life)} meses</strong>.`;
        
        const pct_text = metrics.pct_overdue > 0 
            ? ` Atualmente, <strong>${metrics.pct_overdue.toFixed(1)}%</strong> dos equipamentos já está vencido.`
            : '';
        
        insightElem.innerHTML = `
            <p><strong>⚠️ Timeline:</strong> ${medianText}${pct_text}</p>
        `;
    }
}

/**
 * INSIGHTS ESTRATÉGICOS FINAIS
 */
function generateInsights(metrics) {
    const insightDiv = document.getElementById('strategicInsight');
    if (!insightDiv) return;
    
    let insights = [];
    
    // Insight 1: Natureza estrutural do CAPEX
    insights.push('📍 <strong>O CAPEX futuro não é eventual, é estrutural.</strong> ' +
        `Sua origem é o envelhecimento natural do parque, não falhas imprevistas.`);
    
    // Insight 2: Concentração de desembolso
    if (metrics.capex_36m > 0) {
        const concentration = ((metrics.capex_12m / metrics.capex_36m) * 100).toFixed(0);
        insights.push(`📍 <strong>Risco de concentração:</strong> ${concentration}% do CAPEX de 3 anos ` +
            `deve ocorrer nos próximos 12 meses. Postergar investimento aumenta a concentração de desembolso.`);
    } else {
        insights.push(`📍 <strong>Sem pressão imediata:</strong> O parque não possui ativos vencendo nos próximos 36 meses.`);
    }
    
    // Insight 3: Risco é financeiro antes de técnico
    if (metrics.pressure_scores && metrics.pressure_scores.length > 0) {
        const total_val = metrics.pressure_scores.reduce((sum, p) => sum + p.cost, 0);
        insights.push(`📍 <strong>Risco é financeiro antes de técnico.</strong> ` +
            `O parque concentra R$ ${(total_val / 1000000).toFixed(1)}M em ativos. O risco não é de quebra, é de passivo.`);
    }
    
    // Insight 4: Overage (ativos já vencidos)
    if (metrics.pct_overdue > 0) {
        insights.push(`📍 <strong>Situação crítica:</strong> ${metrics.pct_overdue.toFixed(1)}% do parque ` +
            `(${metrics.overdue_count} equipamentos) já opera além da vida útil planejada. Risco imediato de falha.`);
    } else if (metrics.total_assets > 0) {
        insights.push(`📍 <strong>Parque dentro de ciclo:</strong> Nenhum equipamento ultrapassou a vida útil planejada até o momento.`);
    }
    
    // Renderizar
    insightDiv.innerHTML = insights
        .map(insight => `<p>${insight}</p>`)
        .join('');
}