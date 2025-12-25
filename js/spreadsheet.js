function renderSpreadsheetHTML() {
    const spreadsheetView = document.getElementById('spreadsheetView');
    spreadsheetView.innerHTML = `
        <section id="spreadsheetSection">
            <div class="section-title">📋 Visualização Completa dos Dados</div>
            <div class="spreadsheet-toolbar">
                <button onclick="exportToExcel()">📥 Exportar para Excel</button>
                <button onclick="exportToCSV()">💾 Exportar para CSV</button>
            </div>
            <div class="spreadsheet-info" id="spreadsheetInfo">—</div>
            <div class="table-wrapper" id="spreadsheetTableContainer">
                <table class="spreadsheet-table">
                    <thead id="spreadsheetTableHead"></thead>
                    <tbody id="spreadsheetTableBody"></tbody>
                </table>
            </div>
            <div class="pagination-container" id="paginationContainer">
                <div class="pagination-info" id="paginationInfo">—</div>
                <div class="pagination-buttons">
                    <button class="pagination-btn" id="prevBtn" onclick="previousPage()">◀ Anterior</button>
                    <button class="pagination-btn" id="nextBtn" onclick="nextPage()">Próxima ▶</button>
                </div>
            </div>
        </section>
    `;
}

function renderSpreadsheet() {
    const section = document.getElementById('spreadsheetSection');
    if (!section) return; // Se não estava renderizado ainda

    const info = document.getElementById('spreadsheetInfo');
    info.textContent = `Total de registros: ${State.data.length} | Colunas: ${State.columns.length}`;

    const totalPages = Math.ceil(State.data.length / State.pageSize);
    const startIndex = (State.currentPage - 1) * State.pageSize;
    const endIndex = startIndex + State.pageSize;
    const pageData = State.data.slice(startIndex, endIndex);

    const thead = document.getElementById('spreadsheetTableHead');
    thead.innerHTML = '<tr>' + State.columns.map(col => `<th>${col}</th>`).join('') + '</tr>';

    const tbody = document.getElementById('spreadsheetTableBody');
    tbody.innerHTML = pageData.map(row => 
        '<tr>' + State.columns.map(col => {
            let val = row[col];
            if (val === null || val === undefined) val = '—';
            if (typeof val === 'number') val = val.toLocaleString('pt-BR');
            return `<td>${val}</td>`;
        }).join('') + '</tr>'
    ).join('');

    const paginationInfo = document.getElementById('paginationInfo');
    const startRecord = State.data.length === 0 ? 0 : startIndex + 1;
    const endRecord = Math.min(endIndex, State.data.length);
    paginationInfo.textContent = `Mostrando ${startRecord}–${endRecord} de ${State.data.length} registros`;

    document.getElementById('prevBtn').disabled = State.currentPage === 1;
    document.getElementById('nextBtn').disabled = State.currentPage === totalPages;
}

function nextPage() {
    const totalPages = Math.ceil(State.data.length / State.pageSize);
    if (State.currentPage < totalPages) {
        State.currentPage++;
        renderSpreadsheet();
        document.getElementById('spreadsheetTableContainer').scrollIntoView({ behavior: 'smooth' });
    }
}

function previousPage() {
    if (State.currentPage > 1) {
        State.currentPage--;
        renderSpreadsheet();
        document.getElementById('spreadsheetTableContainer').scrollIntoView({ behavior: 'smooth' });
    }
}
