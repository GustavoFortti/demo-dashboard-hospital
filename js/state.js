const State = {
    // DADOS
    data: [],
    columns: [],
    cols: {},
    charts: {},
    
    // FILTROS
    filtered: [],
    currentFilter: 'all',
    
    // NAVEGAÇÃO
    currentView: 'dashboard',
    
    // PAGINAÇÃO PLANILHA
    currentPage: 1,
    pageSize: 10,
    
    // PAGINAÇÃO BUSCA
    searchResults: [],
    searchCurrentPage: 1,
    searchPageSize: 10,
    
    // DETALHE E CHAT
    selectedAsset: null,
    chatMessages: [],
};

const Config = {
    THRESHOLDS: {
        criticalRisk: 70,
        warningRisk: 50,
    }
};
