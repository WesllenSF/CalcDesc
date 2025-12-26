document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('intervals-container');
    const addBtn = document.getElementById('add-interval-btn');
    const calcBtn = document.getElementById('calcular-btn');

    // Função para adicionar novo intervalo
    function addInterval() {
        const id = Date.now(); // ID único
        const html = `
            <div class="interval-item" data-id="${id}">
                <div class="interval-header">
                    <span class="interval-title">Período de Desconexão</span>
                    <button type="button" class="remove-interval-btn" aria-label="Remover intervalo">Remover</button>
                </div>
                <div class="time-row">
                    <div class="time-block">
                        <label>Início</label>
                        <div class="time-inputs">
                            <input type="number" class="hora-inicio" min="0" max="23" placeholder="HH" oninput="if(this.value.length > 2) this.value = this.value.slice(0, 2);">
                            <input type="number" class="min-inicio" min="0" max="59" placeholder="MM" oninput="if(this.value.length > 2) this.value = this.value.slice(0, 2);">
                        </div>
                    </div>
                    <div class="time-block">
                        <label>Fim (Reconexão)</label>
                        <div class="time-inputs">
                            <input type="number" class="hora-fim" min="0" max="23" placeholder="HH" oninput="if(this.value.length > 2) this.value = this.value.slice(0, 2);">
                            <input type="number" class="min-fim" min="0" max="59" placeholder="MM" oninput="if(this.value.length > 2) this.value = this.value.slice(0, 2);">
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', html);
        updateRemoveButtons();
    }

    // Função para atualizar visibilidade dos botões de remover
    function updateRemoveButtons() {
        const items = container.querySelectorAll('.interval-item');
        const removeBtns = container.querySelectorAll('.remove-interval-btn');
        
        removeBtns.forEach(btn => {
            if (items.length === 1) {
                btn.style.display = 'none';
            } else {
                btn.style.display = 'block';
            }
        });
    }

    // Event Listener para adicionar intervalo
    addBtn.addEventListener('click', addInterval);

    // Event Delegation para remover intervalo
    container.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-interval-btn')) {
            e.target.closest('.interval-item').remove();
            updateRemoveButtons();
        }
    });

    // Inicializar com um intervalo
    addInterval();

    // Theme Toggle Logic
    const themeToggle = document.getElementById('theme-toggle');
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Máscara de Moeda para o campo de mensalidade
    const mensalidadeInput = document.getElementById('mensalidade');
    
    mensalidadeInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value === '') {
            e.target.value = '';
            return;
        }
        value = (Number(value) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        e.target.value = value;
    });

    // Check local storage or system preference
    const currentTheme = localStorage.getItem('theme');
    if (currentTheme) {
        document.body.setAttribute('data-theme', currentTheme);
    } else if (prefersDarkScheme.matches) {
        document.body.setAttribute('data-theme', 'dark');
    }

    themeToggle.addEventListener('click', () => {
        let theme = document.body.getAttribute('data-theme');
        if (theme === 'dark') {
            document.body.setAttribute('data-theme', 'light');
            localStorage.setItem('theme', 'light');
        } else {
            document.body.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
        }
    });

    // Lógica de cálculo
    calcBtn.addEventListener('click', function() {
        // Remover caracteres não numéricos para obter o valor puro (centavos)
        let mensalidadeStr = document.getElementById('mensalidade').value.replace(/\D/g, '');
        const mensalidade = parseFloat(mensalidadeStr) / 100;
        
        if (isNaN(mensalidade) || mensalidade === 0) {
            alert('Por favor, insira o valor da mensalidade.');
            return;
        }

        const intervalos = document.querySelectorAll('.interval-item');
        let totalMinutosDesconectado = 0;

        for (const intervalo of intervalos) {
            const horaInicio = parseInt(intervalo.querySelector('.hora-inicio').value);
            const minInicio = parseInt(intervalo.querySelector('.min-inicio').value);
            const horaFim = parseInt(intervalo.querySelector('.hora-fim').value);
            const minFim = parseInt(intervalo.querySelector('.min-fim').value);

            if (isNaN(horaInicio) || isNaN(minInicio) || isNaN(horaFim) || isNaN(minFim)) {
                alert('Por favor, preencha todos os campos de horário.');
                return;
            }

            if (horaInicio < 0 || horaInicio > 23 || minInicio < 0 || minInicio > 59 ||
                horaFim < 0 || horaFim > 23 || minFim < 0 || minFim > 59) {
                alert('Por favor, insira horários válidos (00:00 - 23:59).');
                return;
            }

            // Converter para minutos do dia
            let inicioTotalMinutos = (horaInicio * 60) + minInicio;
            let fimTotalMinutos = (horaFim * 60) + minFim;

            // Tratamento de virada de dia
            if (fimTotalMinutos < inicioTotalMinutos) {
                fimTotalMinutos += 24 * 60;
            }

            totalMinutosDesconectado += (fimTotalMinutos - inicioTotalMinutos);
        }

        // Cálculo do desconto
        // Mensalidade / 30 dias / 24 horas / 60 minutos = Valor por minuto
        const minutosNoMes = 30 * 24 * 60;
        const valorPorMinuto = mensalidade / minutosNoMes;
        const desconto = totalMinutosDesconectado * valorPorMinuto;

        // Formatar tempo total desconectado
        const horasTotal = Math.floor(totalMinutosDesconectado / 60);
        const minutosTotal = totalMinutosDesconectado % 60;

        // Exibir resultados
        document.getElementById('tempo-total').textContent = `${horasTotal}h ${minutosTotal}min`;
        document.getElementById('valor-desconto').textContent = desconto.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        
        document.getElementById('resultado').classList.remove('hidden');
    });
});
