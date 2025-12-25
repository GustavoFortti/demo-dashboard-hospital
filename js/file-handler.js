function setupFileHandlers() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');

    uploadArea.addEventListener('click', () => fileInput.click());
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.background = 'rgba(59,130,246,0.05)';
    });
    
    uploadArea.addEventListener('dragleave', (e) => {
        uploadArea.style.background = '';
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.background = '';
        if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
    });
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length) handleFile(e.target.files[0]);
    });
}

function handleFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            let data = [];
            if (file.name.endsWith('.csv')) {
                data = parseCSV(e.target.result);
            } else {
                data = parseXLSX(e.target.result);
            }

            if (data.length === 0) {
                notify('Arquivo vazio', 'error');
                return;
            }

            loadData(data);
            notify('✓ Dashboard carregado', 'success');
        } catch (err) {
            notify(`Erro: ${err.message}`, 'error');
        }
    };
    reader.readAsBinaryString(file);
}

function parseCSV(csv) {
    const lines = csv.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const data = [];
    
    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        const row = {};
        headers.forEach((h, idx) => {
            let val = values[idx] || '';
            if (val && !isNaN(val)) val = parseFloat(val);
            row[h] = val || null;
        });
        data.push(row);
    }
    return data;
}

function parseXLSX(data) {
    const wb = XLSX.read(data, { type: 'binary' });
    const ws = wb.Sheets[wb.SheetNames[0]];
    return XLSX.utils.sheet_to_json(ws);
}

function loadData(data) {
    State.data = data;
    State.columns = Object.keys(data[0]);
    State.filtered = [...State.data];
    
    // MAPEAMENTO DE COLUNAS
    State.cols = {
        eq: findColumn(['equipamento']) || 'equipamento',
        setor: findColumn(['setor']) || 'setor',
        age: findColumn(['idade_parque', 'idade']) || 'idade_parque',
        life: findColumn(['vida_util_em_meses', 'vida_util']) || 'vida_util_em_meses',
        estado: findColumn(['estado_de_conservacao_bom_regular_ruim', 'estado']) || 'estado_de_conservacao_bom_regular_ruim',
        maint: findColumn(['manutencao_valida_expirada_ou_na', 'manutencao']) || 'manutencao_valida_expirada_ou_na',
        cost: findColumn(['valor_de_substituicao', 'valor']) || 'valor_de_substituicao',
        modelo: findColumn(['modelo']) || 'modelo',
        fabricante: findColumn(['fabricante']) || 'fabricante',
        tag: findColumn(['tag']) || 'tag',
        numero_serie: findColumn(['numero_serie', 'serie']) || 'numero_serie',
    };

    render();
}

function changeFile() {
    reset();
    document.getElementById('uploadSec').style.display = 'block';
    document.getElementById('dashboardView').style.display = 'none';
    document.getElementById('spreadsheetView').style.display = 'none';
    document.getElementById('searchView').style.display = 'none';
    document.getElementById('navTabs').style.display = 'none';
    document.getElementById('fileInput').value = '';
    document.getElementById('statusContainer').style.display = 'none';
    document.getElementById('changeBtn').style.display = 'none';
    document.getElementById('headerInfo').style.display = 'none';
}

function exportToExcel() {
    const ws = XLSX.utils.json_to_sheet(State.data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Dados');
    XLSX.writeFile(wb, `inventario_${new Date().toISOString().split('T')[0]}.xlsx`);
    notify('✓ Exportado para Excel', 'success');
}

function exportToCSV() {
    const csv = [
        State.columns.join(','),
        ...State.data.map(row => 
            State.columns.map(col => {
                let val = row[col] || '';
                if (typeof val === 'string' && val.includes(',')) val = `"${val}"`;
                return val;
            }).join(',')
        )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventario_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    notify('✓ Exportado para CSV', 'success');
}
