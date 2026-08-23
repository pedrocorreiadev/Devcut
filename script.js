// --- FALLBACK PARA IMAGENS QUE SUMIRAM NO ZIP ---

function escaparTextoSvg(texto) {
    return String(texto)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function criarImagemReserva(titulo, tipo) {
    const ehLogoNome = tipo === 'logo-nome';
    const ehLogo = tipo === 'logo';
    const ehAvatar = tipo === 'avatar';
    const largura = ehLogoNome ? 360 : 640;
    const altura = ehLogoNome ? 120 : (ehAvatar ? 640 : 420);
    const textoPrincipal = escaparTextoSvg(titulo || 'DevCut');
    const subtitulo = escaparTextoSvg(ehAvatar ? 'Barbeiro' : 'Barbearia');
    const fonteTitulo = ehLogoNome ? 54 : (ehLogo ? 150 : 46);
    const fonteSubtitulo = ehAvatar ? 30 : 24;

    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}">
            <defs>
                <linearGradient id="fundo" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#101010"/>
                    <stop offset="58%" stop-color="#1a1a1a"/>
                    <stop offset="100%" stop-color="#00bcd4"/>
                </linearGradient>
                <radialGradient id="brilho" cx="50%" cy="35%" r="70%">
                    <stop offset="0%" stop-color="#00e5ff" stop-opacity="0.28"/>
                    <stop offset="100%" stop-color="#00e5ff" stop-opacity="0"/>
                </radialGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#fundo)"/>
            <rect width="100%" height="100%" fill="url(#brilho)"/>
            <g opacity="0.2" stroke="#ffffff" stroke-width="2">
                <path d="M0 ${altura * 0.68} C ${largura * 0.25} ${altura * 0.55}, ${largura * 0.42} ${altura * 0.84}, ${largura} ${altura * 0.62}" fill="none"/>
                <path d="M0 ${altura * 0.78} C ${largura * 0.30} ${altura * 0.64}, ${largura * 0.58} ${altura}, ${largura} ${altura * 0.72}" fill="none"/>
            </g>
            ${ehAvatar ? `<circle cx="${largura / 2}" cy="${altura * 0.36}" r="${altura * 0.17}" fill="#161616" stroke="#00bcd4" stroke-width="10"/>
            <path d="M${largura * 0.30} ${altura * 0.83} C${largura * 0.35} ${altura * 0.60}, ${largura * 0.65} ${altura * 0.60}, ${largura * 0.70} ${altura * 0.83}" fill="#161616" stroke="#00bcd4" stroke-width="10"/>` : ''}
            ${ehLogo ? `<circle cx="${largura / 2}" cy="${altura / 2}" r="${Math.min(largura, altura) * 0.30}" fill="#111" stroke="#00bcd4" stroke-width="10"/>` : ''}
            <text x="50%" y="${ehLogoNome ? '58%' : (ehAvatar ? '72%' : '52%')}" text-anchor="middle" fill="#ffffff" font-family="Poppins, Arial, sans-serif" font-size="${fonteTitulo}" font-weight="700">${textoPrincipal}</text>
            ${!ehLogoNome && !ehLogo ? `<text x="50%" y="${ehAvatar ? '80%' : '64%'}" text-anchor="middle" fill="#00e5ff" font-family="Poppins, Arial, sans-serif" font-size="${fonteSubtitulo}" font-weight="600">${subtitulo}</text>` : ''}
        </svg>
    `;

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function detalhesImagemReserva(img) {
    const alt = img.getAttribute('alt') || '';
    const altMinusculo = alt.toLowerCase();

    if (img.closest('.logo') && altMinusculo.includes('nome')) {
        return { titulo: 'DevCut', tipo: 'logo-nome' };
    }

    if (img.closest('.logo')) {
        return { titulo: 'DC', tipo: 'logo' };
    }

    if (img.id === 'barbeiro-foto' || img.closest('.membro-equipe')) {
        return { titulo: alt.replace('Barbeiro', '').trim() || 'DevCut', tipo: 'avatar' };
    }

    if (img.closest('.sobre-imagem')) {
        return { titulo: 'Nossa Historia', tipo: 'barbearia' };
    }

    if (altMinusculo.includes('barba')) {
        return { titulo: 'Barba e Cuidados', tipo: 'barba' };
    }

    return { titulo: alt || 'Corte DevCut', tipo: 'corte' };
}

function aplicarImagemReserva(img) {
    if (img.dataset.fallbackAplicado === 'true' && img.src.startsWith('data:image/svg')) return;

    const detalhes = detalhesImagemReserva(img);
    img.dataset.originalSrc = img.getAttribute('src') || '';
    img.dataset.fallbackAplicado = 'true';
    img.src = criarImagemReserva(detalhes.titulo, detalhes.tipo);
}

function prepararFallbacksDeImagem() {
    document.querySelectorAll('img').forEach((img) => {
        img.addEventListener('error', () => aplicarImagemReserva(img));

        if (img.getAttribute('src') && img.complete && img.naturalWidth === 0) {
            aplicarImagemReserva(img);
        }
    });
}


// --- FUNÇÕES HELPER (Auxiliares) ---


/**
 * Remove todas as opções do select de horários.
 */
function limparHorarios() {
    const selectHora = document.getElementById('hora');
    if (!selectHora) return; // Garante que o elemento existe

    // Remove todas as opções
    while (selectHora.options.length > 0) {
        selectHora.remove(0);
    }
}

/**
 * Gera horários de 30 em 30 minutos, das 08:00 às 17:00.
 * ATENÇÃO: Esta função *não* verifica conflitos de agendamento no BD.
 */
function carregarHorariosDisponiveis() {
    const selectHora = document.getElementById('hora');
    
    if (!selectHora) return;

    limparHorarios();

    const horaInicio = 8; 
    const horaFim = 17; 
    const intervalo = 30; 

    // Adiciona a primeira opção "Selecione"
    const optionSelecione = document.createElement('option');
    optionSelecione.value = '';
    optionSelecione.textContent = 'Selecione um Horário';
    selectHora.appendChild(optionSelecione);

    for (let hora = horaInicio; hora < horaFim; hora++) {
        for (let minuto = 0; minuto < 60; minuto += intervalo) {
            // Garante que não ultrapasse a horaFim (17:00)
            if (hora === horaFim - 1 && minuto >= 60 - intervalo) {
                break; 
            }
            
            const horaFormatada = String(hora).padStart(2, '0');
            const minutoFormatado = String(minuto).padStart(2, '0');
            const horario = `${horaFormatada}:${minutoFormatado}:00`; // Incluir segundos (00) para o MySQL

            const option = document.createElement('option');
            option.value = horario;
            option.textContent = horario.substring(0, 5); // Exibe HH:MM
            
            selectHora.appendChild(option);
        }
    }
}

// --- FUNÇÃO DE FOTO DO BARBEIRO ---
function mostrarFotoBarbeiro() {
    const selectBarbeiro = document.getElementById('barbeiro');
    const fotoBarbeiro = document.getElementById('barbeiro-foto');
    const mensagemSelecao = document.getElementById('mensagem-selecao');

    if (!selectBarbeiro || !fotoBarbeiro || !mensagemSelecao) return;

    const fotoUrl = selectBarbeiro.options[selectBarbeiro.selectedIndex].getAttribute('data-foto');
    const barbeiroNome = selectBarbeiro.options[selectBarbeiro.selectedIndex].textContent;

    if (fotoUrl) {
        delete fotoBarbeiro.dataset.fallbackAplicado;
        fotoBarbeiro.alt = `Foto do ${barbeiroNome}`;
        fotoBarbeiro.src = fotoUrl;
        fotoBarbeiro.style.display = 'block';
        mensagemSelecao.style.display = 'none';
        carregarHorariosDisponiveis();
    } else {
        delete fotoBarbeiro.dataset.fallbackAplicado;
        fotoBarbeiro.style.display = 'none';
        fotoBarbeiro.src = '';
        mensagemSelecao.style.display = 'block';
        limparHorarios();
    }
}


/*--- Função do Modal ---*/
/* Abre o Modal com Mensagem Especifica */
function abrirModal(mensagem) {
    const overlay = document.getElementById('modal-overlay');
    const modal = document.getElementById('custom-modal');
    const modalMessage = document.getElementById('modal-message');

    if (overlay && modal && modalMessage) {
        modalMessage.textContent = mensagem; // Define a mensagem dinâmica
        overlay.style.display = 'block';
        modal.style.display = 'block';
    }
}

/**
 * Fecha o modal de confirmação e limpa o formulário.
 */
function fecharModal() {
    const overlay = document.getElementById('modal-overlay');
    const modal = document.getElementById('custom-modal');
    const formAgendamento = document.getElementById('form-agendamento');

    if (overlay && modal) {
        overlay.style.display = 'none';
        modal.style.display = 'none';
    }

    // Limpa o formulário e recarrega os horários APÓS fechar o modal
    if (formAgendamento) {
        formAgendamento.reset();
        // Chama a função para resetar a foto do barbeiro e os horários
        mostrarFotoBarbeiro(); 
    }
}

function salvarAgendamentoLocal(dados) {
    try {
        const chave = 'devcut_agendamentos';
        const agendamentos = JSON.parse(localStorage.getItem(chave) || '[]');
        agendamentos.push({
            ...dados,
            criado_em: new Date().toISOString()
        });
        localStorage.setItem(chave, JSON.stringify(agendamentos));
    } catch (error) {
        console.warn('Nao foi possivel salvar o agendamento localmente:', error.message);
    }
}

// --- INICIALIZAÇÃO E LISTENERS (DOMContentLoaded UNIFICADO) ---

document.addEventListener('DOMContentLoaded', () => {
    prepararFallbacksDeImagem();

    
    // --- GERAIS (Botões da Página Principal) ---
    const btnAgendar = document.getElementById('btn-agendar');
    const btnContato = document.getElementById('btn-contato'); 

    // Configuração do WhatsApp
    const numeroWhatsApp = '556884279137'; 
    const textoMensagem = 'Ol%C3%A1%2C%20gostaria%20de%20agendar%20um%20corte%20na%20DevCut.';
    const linkWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${textoMensagem}`;

    // Funcionalidade do botão "Agendar Horário"
    if (btnAgendar) {
         btnAgendar.addEventListener('click', (event) => {
             event.preventDefault(); 
             window.location.href = 'agendar-corte-index.html'; 
         });
    }

    // Funcionalidade do botão "Contato"
    if (btnContato) {
        btnContato.addEventListener('click', (event) => {
            event.preventDefault(); 
            window.open(linkWhatsApp, '_blank'); 
            console.log('Botão Contato clicado. Redirecionando para o WhatsApp.');
        });
    }
    
    // --- LÓGICA DO FORMULÁRIO (Agendamento) ---
    const selectBarbeiro = document.getElementById('barbeiro');
    const inputData = document.getElementById('data');
    const formAgendamento = document.getElementById('form-agendamento');

    // --- (NOVO) Listeners do Modal ---
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const overlay = document.getElementById('modal-overlay');

    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', fecharModal);
    }
    if (overlay) {
        overlay.addEventListener('click', fecharModal); // Fecha ao clicar fora
    }
    
    // 1. Listeners para a interatividade do formulário
    if (selectBarbeiro) {
        selectBarbeiro.addEventListener('change', mostrarFotoBarbeiro);
        carregarHorariosDisponiveis(); // Carga inicial
    }
    if (inputData) {
        inputData.addEventListener('change', carregarHorariosDisponiveis);
        // Opcional: Impedir agendamentos para datas passadas (se for um input type="date")
        const hoje = new Date().toISOString().split('T')[0];
        inputData.setAttribute('min', hoje);
    }
    
    // 2. Listener para o ENVIO do Formulário (MODIFICADO)
    if (formAgendamento) {
        formAgendamento.addEventListener('submit', function(event) {
            
            event.preventDefault(); 

            // Coleta os valores de todos os campos
            const nome = document.getElementById('nome').value;
            const barbeiroId = selectBarbeiro ? selectBarbeiro.value : '';
            const barbeiroNome = selectBarbeiro && selectBarbeiro.options[selectBarbeiro.selectedIndex] ? 
                                 selectBarbeiro.options[selectBarbeiro.selectedIndex].textContent : 
                                 '';
            const data = inputData ? inputData.value : '';
            const hora = document.getElementById('hora').value;

            // Validação básica
            if (!nome || !barbeiroId || !data || !hora) {
                // USA O MODAL PARA AVISAR O ERRO
                abrirModal('Por favor, preencha todos os campos do agendamento.');
                return; 
            }

            // Prepara os dados para envio
            const dadosParaEnvio = { 
                nome_cliente: nome, 
                servico: barbeiroNome, // CHAVE CORRETA: O PHP vai ler 'servico'
                data: data, 
                hora: hora 
            };

            const mensagemConfirmacao = `Agendamento de ${nome} com ${barbeiroNome} confirmado para ${data} às ${hora.substring(0, 5)}!`;

            const confirmarLocalmente = () => {
                salvarAgendamentoLocal(dadosParaEnvio);
                abrirModal(mensagemConfirmacao);
            };

            if (window.location.protocol === 'file:') {
                confirmarLocalmente();
                return;
            }

            // Envia os dados para o PHP (salvar_agendamento.php)
            fetch('salvar_agendamento.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(dadosParaEnvio)
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('O servidor nao confirmou o agendamento.');
                }

                return response.json();
            })
            .then(data => {
                if (data.status === 'success') {
                    console.log("✅ Dados salvos com sucesso no BD:", data);
                    abrirModal(mensagemConfirmacao);
                } else {
                    throw new Error(data.message || 'Erro retornado pelo servidor.');
                }
            })
            .catch(error => {
                console.error('❌ Erro de comunicação com o servidor. Detalhe:', error.message);
                confirmarLocalmente();
            });
        });
    } // Fim do if (formAgendamento)
    
});
