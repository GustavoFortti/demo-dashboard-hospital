function renderSearchHTML() {
    const searchView = document.getElementById('searchView');
    searchView.innerHTML = `
        <section id="searchSection">
            <div class="section-title">🔍 Busca Rápida de Equipamentos</div>
            
            <div class="search-layout">
                <!-- COLUNA ESQUERDA: BUSCA E RESULTADOS -->
                <div class="search-left">
                    <div class="search-container">
                        <div class="search-filters">
                            <input 
                                type="text" 
                                id="searchInput" 
                                placeholder="Buscar equipamento, modelo, tag..."
                                oninput="performSearch()"
                            >
                            <select id="searchField" onchange="performSearch()">
                                <option value="">Todos os campos</option>
                                <option value="equipamento">Equipamento</option>
                                <option value="modelo">Modelo</option>
                                <option value="fabricante">Fabricante</option>
                                <option value="setor">Setor</option>
                                <option value="tag">Tag</option>
                                <option value="numero_serie">Nº de Série</option>
                                <option value="estado">Estado</option>
                            </select>
                        </div>
                        <div class="search-info" id="searchInfo">Comece digitando para buscar...</div>
                        <div id="searchResultsContainer" class="search-results"></div>
                        <div id="searchPaginationContainer" class="search-pagination" style="display: none;">
                            <div class="search-pagination-info" id="searchPaginationInfo">—</div>
                            <div class="search-pagination-buttons">
                                <button class="search-pagination-btn" id="searchPrevBtn" onclick="searchPreviousPage()">◀</button>
                                <button class="search-pagination-btn" id="searchNextBtn" onclick="searchNextPage()">▶</button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- COLUNA DIREITA: DETALHE + CHAT -->
                <div class="search-right" id="searchRight">
                    <!-- DETALHE DO EQUIPAMENTO -->
                    <div class="asset-detail" id="assetDetail">
                        <div class="asset-detail-header">
                            <button class="asset-close-btn" onclick="closeAssetDetail()">✕</button>
                            <div class="asset-detail-title" id="assetTitle">—</div>
                            <div class="asset-detail-meta" id="assetMeta"></div>
                        </div>

                        <!-- TODOS OS CAMPOS -->
                        <div class="asset-detail-fields" id="assetFields"></div>

                        <!-- BOTÕES DE AÇÃO -->
                        <div class="asset-action-buttons">
                            <button class="asset-action-btn asset-action-validate" onclick="validateFields()">
                                ✓ Validar campos
                            </button>
                            <button class="asset-action-btn asset-action-fill-all" onclick="fillAllMissingFields()">
                                📝 Campos faltantes
                            </button>
                            <button class="asset-action-btn asset-action-chat" onclick="openChat()">
                                💬 Chat
                            </button>
                        </div>
                    </div>

                    <!-- CHAT SIMULADO -->
                    <div class="chat-container" id="chatContainer" style="display: none;">
                        <div class="chat-header">💬 Chat sobre o equipamento</div>
                        <div class="chat-messages" id="chatMessages"></div>
                        <div class="chat-input-area">
                            <textarea id="chatInput" class="chat-textarea" placeholder="Escreva sua dúvida sobre o equipamento..."></textarea>
                            <button class="chat-send-btn" onclick="sendChatMessage()">➤</button>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    `;
}

// ===== BUSCA =====
function performSearch() {
    const query = document.getElementById('searchInput').value.toLowerCase().trim();
    const field = document.getElementById('searchField').value;
    const searchInfo = document.getElementById('searchInfo');

    if (query.length === 0) {
        searchInfo.textContent = 'Comece digitando para buscar...';
        document.getElementById('searchResultsContainer').innerHTML = '';
        document.getElementById('searchPaginationContainer').style.display = 'none';
        return;
    }

    let results = State.data.filter(row => {
        if (field) {
            const colName = State.cols[field] || field;
            const val = String(row[colName] || '').toLowerCase();
            return val.includes(query);
        } else {
            return State.columns.some(col => {
                const val = String(row[col] || '').toLowerCase();
                return val.includes(query);
            });
        }
    });

    State.searchResults = results;
    State.searchCurrentPage = 1;

    searchInfo.textContent = results.length === 0 
        ? '❌ Nenhum resultado encontrado' 
        : `✅ ${results.length} resultado${results.length > 1 ? 's' : ''} encontrado${results.length > 1 ? 's' : ''}`;

    renderSearchResults();
}

function renderSearchResults() {
    const resultsContainer = document.getElementById('searchResultsContainer');
    const paginationContainer = document.getElementById('searchPaginationContainer');

    const totalPages = Math.ceil(State.searchResults.length / State.searchPageSize);
    const startIndex = (State.searchCurrentPage - 1) * State.searchPageSize;
    const endIndex = startIndex + State.searchPageSize;
    const pageResults = State.searchResults.slice(startIndex, endIndex);

    if (State.searchResults.length === 0) {
        resultsContainer.innerHTML = `
            <div class="search-no-results">
                <div style="font-size: 2rem;">🔍</div>
                <p>Nenhum equipamento encontrado</p>
            </div>
        `;
        paginationContainer.style.display = 'none';
    } else {
        resultsContainer.innerHTML = pageResults.map((row, idx) => {
            const eq = String(row[State.cols.eq] || 'N/A');
            const modelo = String(row[State.cols.modelo] || 'N/A');
            const setor = String(row[State.cols.setor] || 'N/A');
            const estado = String(row[State.cols.estado] || '').trim();
            const age = parseFloat(row[State.cols.age]) || 0;
            const life = parseFloat(row[State.cols.life]) || 1;
            const lifePercent = Math.round((age / life) * 100);

            const estadoClass = getEstadoClass(estado);
            const estadoEmoji = getEstadoEmoji(estado);

            return `
                <div class="search-result-card ${estadoClass}" onclick="openAssetDetail(${startIndex + idx})">
                    <div class="search-card-title">${eq}</div>
                    <div class="search-card-row">
                        <span class="search-card-label">Modelo:</span>
                        <span>${modelo}</span>
                    </div>
                    <div class="search-card-row">
                        <span class="search-card-label">Setor:</span>
                        <span>${setor}</span>
                    </div>
                    <div class="search-card-row">
                        <span class="search-card-label">Estado:</span>
                        <span>${estadoEmoji} ${estado}</span>
                    </div>
                    <div class="search-card-row">
                        <span class="search-card-label">Vida útil:</span>
                        <span>${lifePercent}%</span>
                    </div>
                </div>
            `;
        }).join('');

        if (State.searchResults.length > State.searchPageSize) {
            paginationContainer.style.display = 'flex';
            document.getElementById('searchPaginationInfo').textContent = `${startIndex + 1}–${Math.min(endIndex, State.searchResults.length)} de ${State.searchResults.length}`;
            document.getElementById('searchPrevBtn').disabled = State.searchCurrentPage === 1;
            document.getElementById('searchNextBtn').disabled = State.searchCurrentPage === totalPages;
        } else {
            paginationContainer.style.display = 'none';
        }
    }
}

function searchNextPage() {
    const totalPages = Math.ceil(State.searchResults.length / State.searchPageSize);
    if (State.searchCurrentPage < totalPages) {
        State.searchCurrentPage++;
        renderSearchResults();
    }
}

function searchPreviousPage() {
    if (State.searchCurrentPage > 1) {
        State.searchCurrentPage--;
        renderSearchResults();
    }
}

// ===== DETALHE DO EQUIPAMENTO =====
function openAssetDetail(index) {
    const asset = State.searchResults[index];
    State.selectedAsset = asset;
    
    const searchRight = document.getElementById('searchRight');
    const assetDetail = document.getElementById('assetDetail');
    const chatContainer = document.getElementById('chatContainer');
    
    searchRight.classList.add('active');
    assetDetail.style.display = 'block';
    chatContainer.style.display = 'none';

    renderAssetDetail();
}

function renderAssetDetail() {
    const asset = State.selectedAsset;
    if (!asset) return;

    const eq = String(asset[State.cols.eq] || 'N/A');
    const tag = String(asset[State.cols.tag] || '—');
    const setor = String(asset[State.cols.setor] || '—');
    const estado = String(asset[State.cols.estado] || '—').trim();
    const numeroSerie = String(asset[State.cols.numero_serie] || '—');

    document.getElementById('assetTitle').textContent = eq;
    
    const estadoBadge = getEstadoEmoji(estado) + ' ' + estado.toUpperCase();
    const badgeClass = getBadgeClass(estado);

    document.getElementById('assetMeta').innerHTML = `
        <div class="asset-meta-item"><strong>${tag}</strong></div>
        <div class="asset-meta-item"><strong>${numeroSerie}</strong></div>
        <div class="asset-meta-item"><strong>${setor}</strong></div>
        <div class="asset-meta-item"><span class="badge ${badgeClass}">${estadoBadge}</span></div>
    `;

    const missingFields = detectMissingFields(asset);

    const fieldsContainer = document.getElementById('assetFields');
    fieldsContainer.innerHTML = State.columns.map((col, colIdx) => {
        let val = asset[col];
        const isEmpty = val === null || val === undefined || String(val).trim() === '';
        if (isEmpty) val = '—';
        if (typeof val === 'number' && val !== '—') val = formatNumber(val);
        
        const isMissing = missingFields.some(f => f.field === col);
        
        return `
            <div class="asset-field ${isMissing ? 'asset-field-missing' : ''}">
                <div class="asset-field-header">
                    <div class="asset-field-label">${col}</div>
                    <div class="asset-field-buttons">
                        ${isMissing ? `<button class="asset-field-search-btn" onclick="searchMissingField('${col}')">🔍 Buscar</button>` : ''}
                        ${!isMissing ? `<button class="asset-field-validate-btn" onclick="validateFieldWithSimilar('${col}')">🔄 Validar valor</button>` : ''}
                    </div>
                </div>
                <div class="asset-field-value">${val}</div>
            </div>
        `;
    }).join('');
}

function detectMissingFields(asset) {
    const missing = [];
    State.columns.forEach(col => {
        const val = asset[col];
        if (val === null || val === undefined || String(val).trim() === '') {
            missing.push({ field: col, filled: false });
        }
    });
    return missing;
}

// ===== VALIDAÇÃO DE CAMPOS =====
function validateFields() {
    const asset = State.selectedAsset;
    if (!asset) return;

    const issues = [];
    const warnings = [];

    State.columns.forEach(col => {
        const val = asset[col];
        const isEmpty = val === null || val === undefined || String(val).trim() === '';

        if (isEmpty) {
            issues.push({
                field: col,
                type: 'missing',
                message: `Campo "${col}" está vazio`
            });
        } else {
            const lowerVal = String(val).toLowerCase();

            if (lowerVal.includes('[preenchido') || 
                lowerVal.includes('n/a') || 
                lowerVal.includes('desconhecido') ||
                lowerVal.includes('indefinido')) {
                warnings.push({
                    field: col,
                    type: 'suspicious',
                    message: `Campo "${col}" pode conter valor inválido ou placeholder: "${val}"`
                });
            }

            if (col === 'preço' || col === 'custo' || col === 'valor') {
                const numVal = parseFloat(val);
                if (isNaN(numVal) || numVal < 0) {
                    warnings.push({
                        field: col,
                        type: 'invalid_number',
                        message: `Campo "${col}" deve ser um número válido: "${val}"`
                    });
                }
                if (numVal === 0) {
                    warnings.push({
                        field: col,
                        type: 'zero_value',
                        message: `Campo "${col}" tem valor zero, que pode estar incorreto`
                    });
                }
            }

            if (col === 'idade' || col === 'age' || col === 'tempo') {
                const numVal = parseFloat(val);
                if (isNaN(numVal) || numVal < 0) {
                    warnings.push({
                        field: col,
                        type: 'invalid_number',
                        message: `Campo "${col}" deve ser um número válido: "${val}"`
                    });
                }
                if (numVal > 100) {
                    warnings.push({
                        field: col,
                        type: 'suspicious_age',
                        message: `Campo "${col}" parece muito grande: ${val}`
                    });
                }
            }

            if (col.includes('percent') || col.includes('%')) {
                const numVal = parseFloat(val);
                if (isNaN(numVal) || numVal < 0 || numVal > 100) {
                    warnings.push({
                        field: col,
                        type: 'invalid_percent',
                        message: `Campo "${col}" deve ser entre 0-100: "${val}"`
                    });
                }
            }

            if (typeof val === 'string') {
                if (val.length > 200) {
                    warnings.push({
                        field: col,
                        type: 'too_long',
                        message: `Campo "${col}" está muito longo (${val.length} caracteres)`
                    });
                }
                if (val.length < 2 && col !== 'tag') {
                    warnings.push({
                        field: col,
                        type: 'too_short',
                        message: `Campo "${col}" está muito curto`
                    });
                }
            }
        }
    });

    if (issues.length === 0 && warnings.length === 0) {
        const msgOk = `✅ Todos os campos estão válidos e preenchidos corretamente!

Equipamento: ${asset[State.cols.eq]}
Total de campos: ${State.columns.length}
Status: VALIDADO`;
        
        openChat();
        State.chatMessages.push({ type: 'user', text: msgOk });
        renderChatMessages();
    } else {
        let msgValidation = '⚠️ Validação concluída com problemas encontrados:\n\n';

        if (issues.length > 0) {
            msgValidation += `❌ PROBLEMAS CRÍTICOS (${issues.length}):\n`;
            issues.forEach(issue => {
                msgValidation += `• ${issue.message}\n`;
            });
            msgValidation += '\n';
        }

        if (warnings.length > 0) {
            msgValidation += `⚠️ AVISOS (${warnings.length}):\n`;
            warnings.forEach(warning => {
                msgValidation += `• ${warning.message}\n`;
            });
        }

        msgValidation += `\nEquipamento: ${asset[State.cols.eq]}\nRecomendação: Revisar e corrigir os campos acima.`;

        openChat();
        State.chatMessages.push({ type: 'user', text: msgValidation });
        renderChatMessages();
    }
}

// ===== NOVA FUNÇÃO CENTRAL =====
function sendFieldQuestionToChat(config) {
    const { fieldName, mode = 'single', assetContext } = config;
    
    if (!State.selectedAsset) return;

    const eq = String(assetContext[State.cols.eq] || 'N/A');
    const modelo = String(assetContext[State.cols.modelo] || 'N/A');
    const fabricante = String(assetContext[State.cols.fabricante] || 'N/A');

    let messageText = '';

    if (mode === 'single') {
        messageText = `Não tenho informação para o campo "${fieldName}".

Equipamento: ${eq}
Modelo: ${modelo}
Fabricante: ${fabricante}

Solicito buscar ou estimar este dado.`;
    } else if (mode === 'multiple') {
        const fieldList = Array.isArray(fieldName) 
            ? fieldName.map(f => `- ${f}`).join('\n')
            : fieldName;

        messageText = `Existem campos sem informação para este equipamento.

Campos faltantes:
${fieldList}

Solicito buscar, estimar ou orientar o preenchimento desses dados.`;
    }

    if (document.getElementById('chatContainer').style.display === 'none') {
        openChat();
    }

    State.chatMessages.push({ type: 'user', text: messageText });
    renderChatMessages();

    setTimeout(() => {
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }, 0);
}

// ===== searchMissingField() =====
function searchMissingField(fieldName) {
    const asset = State.selectedAsset;
    if (!asset) return;

    sendFieldQuestionToChat({
        fieldName: fieldName,
        mode: 'single',
        assetContext: asset
    });
}

// ===== fillAllMissingFields() =====
function fillAllMissingFields() {
    const asset = State.selectedAsset;
    if (!asset) return;

    const missingFields = detectMissingFields(asset);
    
    if (missingFields.length === 0) {
        openChat();
        return;
    }

    const fieldNames = missingFields.map(item => item.field);

    sendFieldQuestionToChat({
        fieldName: fieldNames,
        mode: 'multiple',
        assetContext: asset
    });
}

function closeAssetDetail() {
    const searchRight = document.getElementById('searchRight');
    searchRight.classList.remove('active');
    State.selectedAsset = null;
    State.chatMessages = [];
}

// ===== VALIDAÇÃO DE VALOR POR EQUIPAMENTOS SIMILARES =====

function findSimilarAssets(asset, fieldName) {
    /**
     * Encontra equipamentos similares que têm o campo preenchido
     * Usa: mesmo fabricante, mesmo modelo, mesmo setor
     */
    const fabricante = String(asset[State.cols.fabricante] || '').toLowerCase().trim();
    const modelo = String(asset[State.cols.modelo] || '').toLowerCase().trim();
    const setor = String(asset[State.cols.setor] || '').toLowerCase().trim();
    
    const similar = State.data.filter(otherAsset => {
        // Não incluir o próprio equipamento
        if (otherAsset === asset) return false;

        const otherFab = String(otherAsset[State.cols.fabricante] || '').toLowerCase().trim();
        const otherMod = String(otherAsset[State.cols.modelo] || '').toLowerCase().trim();
        const otherSet = String(otherAsset[State.cols.setor] || '').toLowerCase().trim();
        
        const fieldValue = otherAsset[fieldName];
        const hasFieldFilled = fieldValue !== null && fieldValue !== undefined && String(fieldValue).trim() !== '';

        // Prioridade: mesmo fabricante + modelo + setor
        if (fabricante && modelo && setor) {
            return otherFab === fabricante && otherMod === modelo && otherSet === setor && hasFieldFilled;
        }
        
        // Segunda prioridade: mesmo fabricante + modelo
        if (fabricante && modelo) {
            return otherFab === fabricante && otherMod === modelo && hasFieldFilled;
        }
        
        // Terceira prioridade: mesmo setor + modelo
        if (modelo && setor) {
            return otherMod === modelo && otherSet === setor && hasFieldFilled;
        }
        
        // Quarta prioridade: mesmo fabricante + setor
        if (fabricante && setor) {
            return otherFab === fabricante && otherSet === setor && hasFieldFilled;
        }
        
        // Última prioridade: mesmo modelo
        if (modelo) {
            return otherMod === modelo && hasFieldFilled;
        }

        return false;
    });

    return similar;
}

function validateFieldWithSimilar(fieldName) {
    /**
     * Abre chat para validar um valor específico
     * Mostra equipamentos similares que têm o campo preenchido
     */
    const asset = State.selectedAsset;
    if (!asset) return;

    const similar = findSimilarAssets(asset, fieldName);
    
    const eq = String(asset[State.cols.eq] || 'N/A');
    const modelo = String(asset[State.cols.modelo] || 'N/A');
    const fabricante = String(asset[State.cols.fabricante] || 'N/A');

    let messageText = `🔍 **Validar valor para: "${fieldName}"**\n\n`;
    messageText += `Equipamento: ${eq}\nModelo: ${modelo}\nFabricante: ${fabricante}\n\n`;

    if (similar.length === 0) {
        messageText += `❌ Nenhum equipamento similar encontrado com este campo preenchido.\n\n`;
        messageText += `Critérios de busca: Mesmo fabricante, modelo ou setor.\n`;
        messageText += `Recomendação: Pesquisar manualmente a especificação técnica do equipamento.`;
    } else {
        messageText += `✅ Encontrados ${similar.length} equipamento(s) similar(es) com este campo preenchido:\n\n`;
        
        const grouped = groupSimilarAssets(similar, fieldName);
        
        grouped.forEach((group, idx) => {
            const { value, assets, similarity } = group;
            messageText += `**Valor ${idx + 1}: ${formatFieldValue(value, fieldName)}** (${similarity})\n`;
            assets.forEach(a => {
                const aEq = String(a[State.cols.eq] || 'N/A');
                messageText += `  • ${aEq}\n`;
            });
            messageText += '\n';
        });

        messageText += `Recomendação: Compare os valores acima com a especificação do seu equipamento.`;
    }

    openChat();
    State.chatMessages.push({ type: 'user', text: messageText });
    renderChatMessages();

    setTimeout(() => {
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }, 0);
}

function groupSimilarAssets(assets, fieldName) {
    /**
     * Agrupa equipamentos similares pelo valor do campo
     * Retorna valores únicos com contagem e indicador de similaridade
     */
    const grouped = {};

    assets.forEach(asset => {
        const value = asset[fieldName];
        const key = String(value).toLowerCase().trim();

        if (!grouped[key]) {
            grouped[key] = {
                value: value,
                assets: [],
                count: 0
            };
        }
        grouped[key].assets.push(asset);
        grouped[key].count++;
    });

    // Converter para array e ordenar por frequência
    const result = Object.values(grouped)
        .sort((a, b) => b.count - a.count)
        .map(group => {
            let similarity = '1 equipamento';
            if (group.count === 2) similarity = '2 equipamentos';
            if (group.count > 2) similarity = `${group.count} equipamentos`;

            return {
                value: group.value,
                assets: group.assets,
                similarity: similarity,
                count: group.count
            };
        });

    return result;
}

function formatFieldValue(value, fieldName) {
    /**
     * Formata o valor do campo para exibição
     */
    if (value === null || value === undefined) return '—';

    const fieldLower = fieldName.toLowerCase();

    // Detectar se é campo de valores monetários
    if (fieldLower.includes('preço') || fieldLower.includes('custo') || 
        fieldLower.includes('valor') || fieldLower.includes('cost') ||
        fieldLower.includes('price')) {
        const numVal = parseFloat(value);
        if (!isNaN(numVal)) {
            return formatCurrency(numVal);
        }
    }

    // Detectar se é campo de números
    if (fieldLower.includes('idade') || fieldLower.includes('age') ||
        fieldLower.includes('tempo') || fieldLower.includes('time') ||
        fieldLower.includes('quantidade') || fieldLower.includes('qty')) {
        const numVal = parseFloat(value);
        if (!isNaN(numVal)) {
            return formatNumber(numVal);
        }
    }

    return String(value);
}

// ===== CHAT =====
function openChat() {
    const assetDetail = document.getElementById('assetDetail');
    const chatContainer = document.getElementById('chatContainer');
    
    assetDetail.style.display = 'none';
    chatContainer.style.display = 'flex';

    if (State.chatMessages.length === 0) {
        State.chatMessages = [];
        initializeChat();
    }
}

function initializeChat() {
    const asset = State.selectedAsset;
    if (!asset) return;

    const eq = String(asset[State.cols.eq] || 'N/A');
    const modelo = String(asset[State.cols.modelo] || 'N/A');
    const fabricante = String(asset[State.cols.fabricante] || 'N/A');
    const setor = String(asset[State.cols.setor] || 'N/A');
    const estado = String(asset[State.cols.estado] || 'N/A');
    const age = parseFloat(asset[State.cols.age]) || 0;
    const life = parseFloat(asset[State.cols.life]) || 1;
    const lifePercent = Math.round((age / life) * 100);
    const cost = parseFloat(asset[State.cols.cost]) || 0;

    const contextMessage = `🧠 Contexto do equipamento carregado:\n\nEquipamento: ${eq}\nModelo: ${modelo}\nFabricante: ${fabricante}\nSetor: ${setor}\nEstado: ${estado}\nVida útil: ${lifePercent}%\nValor de substituição: ${formatCurrency(cost)}\n\nVocê pode escrever sua dúvida sobre este equipamento abaixo.`;

    State.chatMessages.push({ type: 'system', text: contextMessage });
    renderChatMessages();
}

function renderChatMessages() {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;

    chatMessages.innerHTML = State.chatMessages.map(msg => `
        <div class="chat-message ${msg.type}">
            <div class="chat-bubble">${msg.text}</div>
        </div>
    `).join('');

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();

    if (text.length === 0) return;

    State.chatMessages.push({ type: 'user', text });
    input.value = '';
    renderChatMessages();

    setTimeout(() => {
        State.chatMessages.push({ 
            type: 'system', 
            text: 'Obrigado pela pergunta. Você pode consultar a documentação técnica ou contatar o administrador do sistema para mais informações.' 
        });
        renderChatMessages();
    }, 500);
}

function showNotification(message) {
    console.log('✅', message);
}