/**
 * Machine Learning Simplificado em JavaScript
 * Sem dependências externas - apenas lógica pura
 * 
 * Modelos:
 * 1. Probabilidade de Falha (Classificação)
 * 2. CAPEX Previsto (Regressão)
 * 3. RUL - Remaining Useful Life (Regressão)
 */

class MLPredictor {
    constructor(data = []) {
        this.data = data;
        this.predictions = [];
        this.stats = {
            idade_media: 0,
            vida_util_media: 0,
            capex_media: 0,
            risco_medio: 0
        };
    }

    /**
     * FEATURE ENGINEERING
     * Cria features a partir dos dados brutos
     */
    engineerFeatures(df) {
        return df.map(row => {
            const { cols } = State;
            
            // === PARSE DOS VALORES ===
            const idade = parseFloat(row[cols.age]) || 0;
            const vida_util = parseFloat(row[cols.life]) || 1;
            const valor = parseFloat(row[cols.cost]) || 0;
            const estado = String(row[cols.estado] || '').toLowerCase();
            const manutencao = String(row[cols.maint] || '').toLowerCase();
            
            // === FEATURES NUMÉRICAS ===
            const idade_relativa_pct = (idade / vida_util) * 100;
            const vida_util_restante = Math.max(vida_util - idade, 0);
            const vida_util_restante_anos = vida_util_restante / 12;
            
            // === FEATURES DE ESTADO (CATEGORIAS) ===
            const estado_num = estado.includes('ruim') ? 2 : estado.includes('regular') ? 1 : 0;
            const manutencao_num = manutencao.includes('expirada') ? 1 : 0;
            
            // === CÁLCULO DE RISCO (FÓRMULA CENTRAL) ===
            // risco = 0.5 * idade_relativa + 0.3 * estado + 0.2 * manutenção
            const risco_idade = Math.min(idade_relativa_pct / 100, 1.0);
            const risco_estado = estado_num / 2;
            const risco_manutencao = manutencao_num;
            
            const risco_composite = (0.5 * risco_idade) + (0.3 * risco_estado) + (0.2 * risco_manutencao);
            
            // === TARGET: FALHA EM 12 MESES ===
            const falha_12m = (risco_composite > 0.65) || 
                             (estado_num === 2) || 
                             (manutencao_num === 1) ||
                             (idade_relativa_pct > 120);
            
            // === IMPACTO (CUSTO × RISCO) ===
            const impacto = (valor / 1000000) * risco_composite;
            
            return {
                // Identificadores
                equipamento: row[cols.eq],
                modelo: row[cols.modelo],
                fabricante: row[cols.fabricante],
                setor: row[cols.setor],
                
                // Features originais
                idade: idade,
                vida_util: vida_util,
                valor: valor,
                estado: estado,
                manutencao: manutencao,
                
                // Features engineered
                idade_relativa_pct,
                vida_util_restante,
                vida_util_restante_anos,
                risco_idade,
                risco_estado,
                risco_manutencao,
                risco_composite,
                falha_12m,
                impacto,
                
                // Para cálculos posteriores
                estado_num,
                manutencao_num,
            };
        });
    }

    /**
     * MODELO 1: PROBABILIDADE DE FALHA
     * Prediz: prob_falha_12m [0, 1]
     * Método: Regressão Logística Simplificada
     */
    predictFailureProbability(features) {
        return features.map(f => {
            // Função logística: 1 / (1 + e^(-x))
            // x = risco_composite (já normalizando)
            const x = f.risco_composite * 2;  // Amplifica o sinal
            const prob = 1 / (1 + Math.exp(-x));
            
            return Math.round(prob * 1000) / 1000;  // 3 casas decimais
        });
    }

    /**
     * MODELO 2: CAPEX PREVISTO
     * Prediz: capex_previsto (R$)
     * Método: Regressão Linear com Ajuste por Risco
     */
    predictCapex(features) {
        return features.map(f => {
            // Base: valor de substituição original
            let capex_previsto = f.valor;
            
            // Ajuste: se risco muito alto, equipamento mais caro para substituir
            // (maior custo = equipamento crítico)
            if (f.risco_composite > 0.75) {
                capex_previsto *= 1.2;  // +20% para equipamentos críticos
            } else if (f.risco_composite > 0.5) {
                capex_previsto *= 1.1;  // +10% para equipamentos em alerta
            }
            
            return Math.round(capex_previsto);
        });
    }

    /**
     * MODELO 3: REMAINING USEFUL LIFE (RUL)
     * Prediz: rul_meses_previsto
     * Método: Linear com Ajuste por Idade Relativa
     */
    predictRUL(features) {
        return features.map(f => {
            // Base: vida útil restante
            let rul = f.vida_util_restante;
            
            // Ajuste: degradação acelerada se há problemas
            if (f.estado_num === 2) {  // RUIM
                rul *= 0.5;  // Degrada 50%
            } else if (f.estado_num === 1) {  // REGULAR
                rul *= 0.8;  // Degrada 20%
            }
            
            if (f.manutencao_num === 1) {  // Expirada
                rul *= 0.7;  // Degrada 30%
            }
            
            return Math.max(Math.round(rul), 0);
        });
    }

    /**
     * RECOMENDAÇÃO DE AÇÃO
     * Based on: probabilidade de falha e RUL
     */
    recommendAction(prob_falha, rul_meses) {
        if (prob_falha > 0.8 || rul_meses < 6) {
            return 'Substituir';
        } else if (prob_falha > 0.5 || rul_meses < 12) {
            return 'Planejar';
        } else {
            return 'Monitorar';
        }
    }

    /**
     * CLASSIFICAÇÃO DE RISCO
     */
    classifyRisk(prob_falha) {
        if (prob_falha > 0.8) return 'ALTO';
        if (prob_falha > 0.5) return 'MÉDIO';
        return 'BAIXO';
    }

    /**
     * TREINAR (Na verdade, organizar dados)
     * ML.js não precisa de "treino" - usa heurísticas diretas
     */
    train(data) {
        this.data = data;
        const features = this.engineerFeatures(data);
        
        // Calcular estatísticas globais
        this.stats = {
            idade_media: this.mean(features.map(f => f.idade)),
            vida_util_media: this.mean(features.map(f => f.vida_util)),
            capex_media: this.mean(features.map(f => f.valor)),
            risco_medio: this.mean(features.map(f => f.risco_composite)),
        };
        
        return features;
    }

    /**
     * PREDICT: Gera todas as predições
     */
    predict(data) {
        const features = this.engineerFeatures(data);
        
        const prob_falha = this.predictFailureProbability(features);
        const capex_previsto = this.predictCapex(features);
        const rul_meses = this.predictRUL(features);
        
        this.predictions = features.map((f, idx) => ({
            // Dados originais
            equipamento: f.equipamento,
            modelo: f.modelo,
            fabricante: f.fabricante,
            setor: f.setor,
            valor_real: f.valor,
            
            // Predições
            prob_falha_12m: prob_falha[idx],
            rul_meses_previsto: rul_meses[idx],
            capex_previsto: capex_previsto[idx],
            
            // Classificações
            risco_nivel: this.classifyRisk(prob_falha[idx]),
            acao_sugerida: this.recommendAction(prob_falha[idx], rul_meses[idx]),
            
            // Dados internos para cálculos
            risco_composite: f.risco_composite,
            impacto: f.impacto,
        }));
        
        // Ordenar por risco (maior primeiro)
        this.predictions.sort((a, b) => b.prob_falha_12m - a.prob_falha_12m);
        
        return this.predictions;
    }

    /**
     * UTILITÁRIOS MATEMÁTICOS
     */
    mean(arr) {
        if (arr.length === 0) return 0;
        return arr.reduce((a, b) => a + b, 0) / arr.length;
    }

    sum(arr) {
        return arr.reduce((a, b) => a + b, 0);
    }

    /**
     * PROJEÇÃO DE CAPEX
     * Retorna CAPEX necessário para próximos períodos (12, 24, 36 meses)
     */
    projectCapex(periods = [12, 24, 36]) {
        const projection = {};
        
        periods.forEach(period => {
            // Equipamentos que terão vida < period meses
            const will_fail = this.predictions.filter(p => p.rul_meses_previsto < period);
            projection[period] = this.sum(will_fail.map(p => p.capex_previsto));
        });
        
        return projection;
    }

    /**
     * PROJEÇÃO POR SETOR
     */
    projectBySector(period = 12) {
        const will_fail = this.predictions.filter(p => p.rul_meses_previsto < period);
        const bySetor = {};
        
        will_fail.forEach(p => {
            if (!bySetor[p.setor]) bySetor[p.setor] = 0;
            bySetor[p.setor] += p.capex_previsto;
        });
        
        return bySetor;
    }

    /**
     * TIMELINE: CAPEX ao longo do tempo
     */
    projectTimeline(months = 36, step = 3) {
        const timeline = [];
        
        for (let m = 0; m <= months; m += step) {
            const will_fail = this.predictions.filter(p => p.rul_meses_previsto <= m);
            timeline.push({
                mes: m,
                capex_acumulado: this.sum(will_fail.map(p => p.capex_previsto)),
                quantidade: will_fail.length,
            });
        }
        
        return timeline;
    }

    /**
     * SIMULADOR: E se eu investir X?
     */
    simulate(budget) {
        // Calcula baseline
        const risco_baseline = this.mean(this.predictions.map(p => p.prob_falha_12m));
        const criticos_baseline = this.predictions.filter(p => p.prob_falha_12m > 0.8).length;
        
        // Ordena por risco decrescente e "compra" os mais críticos
        const ordenado = [...this.predictions].sort((a, b) => 
            (b.prob_falha_12m * b.capex_previsto) - (a.prob_falha_12m * a.capex_previsto)
        );
        
        let capex_usado = 0;
        const substituidos = [];
        
        for (const asset of ordenado) {
            if (capex_usado + asset.capex_previsto <= budget) {
                capex_usado += asset.capex_previsto;
                substituidos.push(asset);
            }
        }
        
        // Calcula novo risco (equipamentos substituídos têm risco = 0)
        const predictionsPosInvestimento = this.predictions.map(p => ({
            ...p,
            prob_falha_novo: substituidos.some(s => s.equipamento === p.equipamento) ? 0 : p.prob_falha_12m,
        }));
        
        const risco_novo = this.mean(predictionsPosInvestimento.map(p => p.prob_falha_novo));
        const criticos_novo = predictionsPosInvestimento.filter(p => p.prob_falha_novo > 0.8).length;
        
        return {
            budget,
            capex_utilizado: capex_usado,
            capex_nao_utilizado: Math.max(0, budget - capex_usado),
            equipamentos_substituidos: substituidos.length,
            risco_baseline,
            risco_novo,
            reducao_risco_pct: ((risco_baseline - risco_novo) / risco_baseline) * 100,
            criticos_baseline,
            criticos_novo,
            criticos_resolvidos: criticos_baseline - criticos_novo,
            equipamentos_detalhes: substituidos,
        };
    }
}

// Instância global
const ml = new MLPredictor();
