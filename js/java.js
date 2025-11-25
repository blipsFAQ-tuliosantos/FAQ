// ===================================
// Lógica para o WhatsApp
// ===================================

function whatsappLink(number, message) {
    const cleanNumber = number.replace(/\D/g, ''); 
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/55${cleanNumber}?text=${encodedMessage}`;
}

// ===================================
// Lógica de Transição de Tela
// ===================================

/**
 * Aplica um fade-out suave na tela VISÍVEL e executa o callback após a transição.
 * @param {function} callback A função a ser executada após o fade-out.
 */
function fadeScreenOut(callback) {
    // Encontra a tela atualmente VISÍVEL entre as 3 principais.
    const visibleScreen = document.querySelector('#login-screen:not(.oculto), #sector-selection-screen:not(.oculto), #app-container:not(.oculto)');

    if (visibleScreen) {
        visibleScreen.classList.add('fade-out');
    }
    
    // Tempo de espera (0.4s corresponde ao CSS transition-duration)
    setTimeout(() => {
        // Esconde a tela atual
        if (visibleScreen) {
            visibleScreen.classList.add('oculto');
            visibleScreen.classList.remove('fade-out'); 
        }

        // Executa a função que irá MOSTRAR (remover 'oculto') a próxima tela
        if (callback) {
            callback();
        }

    }, 400); 
}


// ===================================
// Lógica de Autenticação e Fluxo de Telas
// ===================================

const USERNAME_VALIDO = "ADMIN";
const PASSWORD_VALIDA = "ADMIN";

function handleLogin(event) {
    event.preventDefault(); 
    
    const username = document.getElementById('username').value.trim().toUpperCase();
    const password = document.getElementById('password').value.trim().toUpperCase();
    const errorEl = document.getElementById('login-error');

    if (username === USERNAME_VALIDO && password === PASSWORD_VALIDA) {
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.removeItem('currentSector'); 
        errorEl.textContent = '';
        
        // Inicia a transição para a seleção de setor
        fadeScreenOut(renderSectorSelectionContent); 
        
    } else {
        errorEl.textContent = '❌ Usuário ou senha inválidos. Tente ADMIN/ADMIN.';
    }
}

/**
 * Função interna que renderiza o CONTEÚDO da tela de seleção de setor e a MOSTRA.
 */
function renderSectorSelectionContent() {
    
    const sectorScreen = document.getElementById('sector-selection-screen');
    
    // 1. Oculta outras telas
    document.getElementById('login-screen').classList.add('oculto');
    document.getElementById('app-container').classList.add('oculto');
    
    // 2. Preenche o conteúdo do seletor (incluindo o container)
    sectorScreen.innerHTML = `
        <div class="card login-container">
            <h2>Selecione sua Área 🎯</h2>
            
            <div class="sector-grid">
                
                <div class="sector-card" onclick="selectSector('vendas')">
                    <span class="icon">💰</span>
                    <h3>VENDAS</h3>
                </div>

                <div class="sector-card" onclick="selectSector('documentacao')">
                    <span class="icon">📑</span>
                    <h3>DOCUMENTAÇÃO</h3>
                </div>

                <div class="sector-card" onclick="selectSector('onboarding_instalacao')">
                    <span class="icon">🚀</span>
                    <h3>ONBOARDING / INSTALAÇÃO</h3>
                </div>
                
                <div class="sector-card" onclick="selectSector('ongoing')">
                    <span class="icon">🔄</span>
                    <h3>ONGOING (Pós-Venda)</h3>
                </div>
                
                <div class="sector-card" onclick="selectSector('sac')">
                    <span class="icon">📞</span>
                    <h3>SAC (Atendimento)</h3>
                </div>
                
            </div>
            <button class="card-btn active" onclick="handleLogout()">Sair do Acesso</button>
        </div>
    `;
    
    // 3. Mostra a tela de seleção
    sectorScreen.classList.remove('oculto');
}

/**
 * Função pública para forçar a renderização da tela de seleção (usada para voltar).
 */
function renderSectorSelection() {
    fadeScreenOut(renderSectorSelectionContent);
}


function selectSector(sector) {
    localStorage.setItem('currentSector', sector);
    
    // Transição suave para a tela do aplicativo
    fadeScreenOut(() => {
        document.getElementById('sector-selection-screen').classList.add('oculto');
        
        const appContainer = document.getElementById('app-container');
        appContainer.classList.remove('oculto');
        loadMenu(sector);
    });
}

function handleLogout() {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('currentSector');

    // Transição suave para a tela de login
    fadeScreenOut(() => {
        document.getElementById('app-container').classList.add('oculto');
        document.getElementById('sector-selection-screen').classList.add('oculto');
        
        document.getElementById('login-screen').classList.remove('oculto');
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
    });
    
    alert('Sessão encerrada com sucesso.');
}

/**
 * Carrega o menu específico do setor e o conteúdo inicial.
 */
function loadMenu(sector) {
    const menuEl = document.getElementById('menu-area-content');
    const sidebarTitle = document.querySelector('.sidebar h2');
    const conteudo = document.getElementById("conteudo");
    
    const sectorConfigs = {
        'onboarding_instalacao': {
            title: "FAQ INSTALAÇÃO",
            menu: `
                <a class="menu-item" onclick="loadContent('colaboradores', this)">👥 Colaboradores</a>
                <a class="menu-item" onclick="loadContent('pré_despacho', this)">🚚 Pré Despacho</a>
                <a class="menu-item" onclick="loadContent('maquina_chegou', this)">📦 Máquina Chegou</a>
                <a class="menu-item" onclick="loadContent('conclusao', this)">🏆 Conclusão</a>
                <a class="menu-item" onclick="loadContent('links_uteis', this)">🔗 Links Úteis</a>
                <a class="menu-item" onclick="loadContent('dicas', this)">💡 Dicas</a>
            `,
            initialContent: 'maquina_chegou'
        },
        'vendas': { title: "FAQ VENDAS", menu: '<li>Guia Vendas (Em Construção)</li>', initialContent: 'em_construcao' },
        'documentacao': { title: "FAQ DOCUMENTAÇÃO", menu: '<li>Guia Documentação (Em Construção)</li>', initialContent: 'em_construcao' },
        'ongoing': { title: "FAQ ONGOING", menu: '<li>Guia Ongoing (Em Construção)</li>', initialContent: 'em_construcao' },
        'sac': { title: "FAQ SAC", menu: '<li>Guia SAC (Em Construção)</li>', initialContent: 'em_construcao' }
    };
    
    const config = sectorConfigs[sector];

    if (config) {
        sidebarTitle.textContent = config.title;
        
        const backButton = `
            <a href="#" class="menu-item" style="background-color: #FCBA28; color: #000; font-weight: 700; margin-bottom: 15px;" onclick="renderSectorSelection()">
                ⬅️ Voltar ao Seletor
            </a>
            <ul style="list-style: none; padding: 0; margin: 0;">
                ${config.menu}
            </ul>
        `;
        menuEl.innerHTML = backButton;
        
        if (config.initialContent === 'em_construcao') {
            conteudo.innerHTML = `
                <h2>🚧 ${config.title}</h2>
                <div class="card card-alerta-erro">
                    <h3>Ops! Calma lá...</h3>
                    <p style="font-size: 1.1em; font-weight: 600;">Este guia está "em construção"! Por favor, **volte ao seletor** e escolha sua área. 😉</p>
                </div>
            `;
        } else {
            const initialItem = document.querySelector(`[onclick="loadContent('${config.initialContent}', this)"]`);
            if (initialItem) {
                 loadContent(config.initialContent, initialItem);
            }
        }
    } else {
        sidebarTitle.textContent = "Área Não Definida";
        menuEl.innerHTML = '';
        conteudo.innerHTML = `
            <h2>ERRO</h2>
            <div class="card card-alerta-erro">
                <p>Setor não configurado. Por favor, faça logout e tente novamente.</p>
            </div>
        `;
    }
}


/**
 * Verifica o estado da sessão ao carregar a página.
 */
window.onload = function() {
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
    const currentSector = localStorage.getItem('currentSector');
    
    // Esconde todas as telas para garantir que o fluxo comece do zero
    document.getElementById('login-screen').classList.add('oculto');
    document.getElementById('sector-selection-screen').classList.add('oculto');
    document.getElementById('app-container').classList.add('oculto');
    
    if (isAuthenticated && currentSector) {
        document.getElementById('app-container').classList.remove('oculto');
        loadMenu(currentSector);
    } else if (isAuthenticated) {
        renderSectorSelectionContent();
    } else {
        document.getElementById('login-screen').classList.remove('oculto');
    }
};


// ===================================
// Lógica para o Fluxo de Decisão (Sim/Não) - MANTIDA
// ===================================
function nextFlow(questionId, answer, element = null) {
    
    const questionContainer = element ? element.closest('.card') : null;
    const arrowElement = document.getElementById('flow-arrow-' + questionId);

    document.querySelectorAll('[id^="flow-' + questionId + '-"]').forEach(flow => {
        flow.classList.add('oculto');
    });
    
    if (questionContainer) {
        questionContainer.querySelectorAll('.botoes-fluxo .card-btn').forEach(btn => {
            btn.classList.remove('active');
        });
    }

    if (arrowElement) {
        arrowElement.classList.add('oculto');
    }

    if (answer === 'sim' || answer === 'nao') {
        const flowToShow = document.getElementById('flow-' + questionId + '-' + answer);
        if (flowToShow) {
            flowToShow.classList.remove('oculto');
            
            if (answer === 'sim' && arrowElement && flowToShow.querySelector('.card')) {
                arrowElement.classList.remove('oculto');
            }
        }
        if (element) {
            element.classList.add('active'); 
        }
    } 
}


// ===================================
// Lógica para carregar o conteúdo na área principal - MANTIDA
// ===================================

function loadContent(section, element) {

    document.querySelectorAll('.menu-item').forEach(i => i.classList.remove("active"));
    
    if (element) {
        element.classList.add("active");
    }

    const conteudo = document.getElementById("conteudo");

    // =================================
    // Se a aba for COLABORADORES (Hierarquia)
    // =================================
    if (section === "colaboradores") {
        conteudo.innerHTML = `
            <h2>👥 Colaboradores</h2>
            <p>Contatos e hierarquia para resolução de problemas e dúvidas específicas.</p>

            <div class="hierarquia">

                <button class="card-btn menu-item" onclick="toggleNivel('diretor', this, true)">
                    Diretor de Operações - Fernando Motta
                </button>

                <div id="diretor" class="nivel oculto">

                    <button class="card-btn sub" onclick="toggleNivel('tecnico', this)">Gerente dos Técnicos — Marcelo Ramos</button>
                    <div id="tecnico" class="nivel oculto">
                        <div class="card-mini">
                            <h3>BackOffice</h3>
                            <p><h4>Kathiúcia: <a class="contato-rapido" href="${whatsappLink('34998285621', 'Olá Kathiúcia, preciso de ajuda com um pagamento/peça remanejada.')}" target="_blank">📞 (34) 9 9828-5621</a></h4></p>
                            <p>Responsável por fazer o pagamento dos técnicos, acompanhar envio de peça de máquinas remanejadas e autoriza a troca de técnicos responsáveis pela instalação.</p>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('logistica', this)">Gerente de Logística — Thiago Machado</button>
                    <div id="logistica" class="nivel oculto">
                        <div class="card-mini">
                            <p><h4>Thiago Machado: <a class="contato-rapido" href="${whatsappLink('34996439323', 'Olá Thiago, preciso de auxílio com checklist/fases pré despacho.')}" target="_blank">📞 (34) 9 9643-9323</a></h4></p>
                            <p>Responsável por checklist de envio e fases pré despacho.</p>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('estoque', this)">Supervisor de Estoque — Fabiano Carvalho (BOI)</button>
                    <div id="estoque" class="nivel oculto">
                        <div class="card-mini">
                            <p><h4>Fabiano Carvalho: <a class="contato-rapido" href="${whatsappLink('34999067831', 'Olá Fabiano, preciso de auxílio urgente com um despacho/estoque.')}" target="_blank">📞 (34) 9 9906-7831</a></h4></p>
                            <p>Responsável pelo estoque e despacho via sedex.</p>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('cs', this)">Customer Services — Mayara Resende</button>
                    <div id="cs" class="nivel oculto">
                        <div class="card-time">
                            <h3>Supervisor SAC — Bruno Moura</h3>
                            <p>Colaboradores: Responsáveis por resolver RA (Reclame Aqui).</p>
                            <ul>
                                <li>Camilla Souza</li><li>Matheus Silva</li><li>Zarrara Alves</li>
                                <li>Waliane Mendes</li><li>Rayane Cristina</li>
                            </ul>
                        </div>

                        <div class="card-time">
                            <h3>Supervisor Ongoing — Vinícius Leal</h3>
                            <p>Colaboradores: Responsáveis por resolverem problemas e acompanhar o sucesso do cliente pós instalação.</p>
                            <ul>
                                <li>Lucas Santos</li><li>Thiago Garcia</li><li>Suhyene Nina Alves</li>
                                <li>Rafael Gomes</li><li>José Vieira</li><li>Sabrina Mendonça</li>
                                <li>Mariane Brito</li><li>Wesley (Retenção)</li><li>Mychelle Rosa (Retenção)</li>
                                <li>Rayanne Duarte Brasil (Retenção)</li><li>Thayanne Tomé (Retenção)</li>
                            </ul>
                        </div>

                        <div class="card-time">
                            <h3>Supervisor Suporte ao Cliente — Hebert Cardoso</h3>
                            <p>Colaboradores: Focais que auxiliam em problemas técnicos durante e pós instalação.</p>
                            <ul>
                                <li>Izabela Aparecida</li><li>Diogo Soares</li><li>Paulo Ferreira</li>                          
                            </ul>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('operacao', this)">Operação — Mariane Carvalho</button>
                    <div id="operacao" class="nivel oculto">
                        <div class="card-time">
                            <h3>Supervisora Instalação/CV — Débora</h3>
                            <p>Analistas:</p>
                            <ul>
                                <li>Natalia Akemi </li><li>Guilherme França</li><li>Tulio de Paula</li><li>Rubia </li>
                                <li>Marilia </li><li>Jheyme</li><li>Gabrielle</li>
                            </ul>
                        </div>

                        <div class="card-time">
                            <h3>Supervisora Instalação/Estética,Fitness e food — Paula</h3>
                            <p>Analistas:</p>
                            <ul>
                                <li>João Victor</li><li>Gustavo Magoso</li><li>Hugo</li><li>Cecilia</li><li>Taís</li>
                            </ul>
                        </div>

                        <div class="card-time">
                            <h3>Supervisor Documentação — Gabriel</h3>
                            <p>Analistas: Responsáveis por fazer a formalização da venda através das documentações, garantia de checklist e que o pagameto estejam liberados para a máquina ser enviada.</p>
                            <ul>
                                <li>Suzana</li><li>Sabrina</li><li>Ayna</li><li>Thiago</li>
                                <li>Gustavo franco</li><li>Pedro</li><li>João Teixeira</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const diretorEl = document.getElementById('diretor');
        const diretorBtn = document.querySelector('.hierarquia .card-btn.menu-item');
        if (diretorEl && diretorBtn) {
            diretorEl.classList.add('oculto');
            diretorBtn.classList.remove('active');
        }

        return;
    }

    // =================================
    // SEÇÃO: PRÉ DESPACHO 
    // =================================
    if (section === "pré_despacho") {
        conteudo.innerHTML = `
            <h2>🚚 Pré Despacho</h2>
            <p>Fases e Status do pedido antes da máquina ser entregue ao cliente.</p>

            <div class="hierarquia">

                <button class="card-btn menu-item" onclick="toggleNivel('fases_despacho', this, true)">
                    Fases e Checklist
                </button>

                <div id="fases_despacho" class="nivel oculto">
                    <button class="card-btn sub" onclick="toggleNivel('neuronio', this)">1. Aguardando Neurônio</button>
                    <div id="neuronio" class="nivel oculto">
                        <div class="card-mini">
                            <h3>Aguardando Neurônio</h3>
                            <p><strong>Descrição:</strong> A máquina está aguardando a configuração inicial e o link com o sistema Blips.</p>
                            <p><strong>Ação:</strong> Não há intervenção manual. Processo de **preparação técnica**.</p>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('vincular_ativo', this)">2. Aguardando Vincular Ativo</button>
                    <div id="vincular_ativo" class="nivel oculto">
                        <div class="card-mini">
                            <h3>Aguardando Vincular Ativo</h3>
                            <p><strong>Descrição:</strong> O número de série da máquina (ativo) está sendo associado à conta do cliente no sistema.</p>
                            <p><strong>Ação:</strong> Confirmação do time de logística/estoque.</p>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('checklist', this)">3. Checklist de Envio</button>
                    <div id="checklist" class="nivel oculto">
                        <div class="card-mini">
                            <h3>Checklist de Envio</h3>
                            <p><strong>Descrição:</strong> Verificação final de todos os itens e documentos necessários antes de a máquina sair do estoque.</p>
                            <p><strong>Itens:</strong> Máquina correta, acessórios, contrato, pagamento liberado.</p>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('remessa', this)">4. Remessa</button>
                    <div id="remessa" class="nivel oculto">
                        <div class="card-mini">
                            <h3>Remessa</h3>
                            <p><strong>Descrição:</strong> O documento fiscal é gerado, e o pedido é transferido para a transportadora.</p>
                            <p><strong>Ação:</strong> Acompanhar o código de rastreio e prazo de entrega.</p>
                        </div>
                    </div>

                    <button class="card-btn sub" onclick="toggleNivel('despacho', this)">5. Despacho</button>
                    <div id="despacho" class="nivel oculto">
                        <div class="card-mini">
                            <h3>Despacho</h3>
                            <p><strong>Descrição:</strong> Máquina foi liberada e está fisicamente em trânsito para o endereço do cliente.</p>
                            <p><strong>Ação:</strong> Monitoramento ativo do transporte.</p>
                        </div>
                    </div>

                </div>
            </div>
        `;

        const fasesEl = document.getElementById('fases_despacho');
        const fasesBtn = document.querySelector('.hierarquia .card-btn.menu-item');
        if (fasesEl && fasesBtn) {
            fasesEl.classList.add('oculto');
            fasesBtn.classList.remove('active');
        }
        
        return;
    }
    
    // =================================
    // SEÇÃO: MÁQUINA CHEGOU
    // =================================
    if (section === "maquina_chegou") {
        conteudo.innerHTML = `
            <h2>📦 Máquina Chegou</h2>
            
            <div class="hierarquia" id="maquina-chegou-flow">
                
                <div class="card-mini">
                    <h3>Primeiro Passo: Conferir Suprimentos</h3>
                    <p>Ao receber a máquina, verifique a chegada de todos os itens essenciais (toner, kit de papel, etc.).</p>
                </div>
                
                <div class="card" id="q1-conferir-suprimentos">
                    <h3>1. Os suprimentos (toner, kits) chegaram?</h3>
                    <div class="botoes-fluxo botoes-fluxo-mini">
                        <button class="card-btn mini" onclick="nextFlow('q1', 'sim', this)">✅ SIM</button>
                        <button class="card-btn mini" onclick="nextFlow('q1', 'nao', this)">❌ NÃO</button>
                    </div>
                </div>

                <div id="flow-arrow-q1" class="flow-arrow oculto">
                    <p>➡️ Próximo Passo</p>
                </div>

                <div id="flow-q1-sim" class="card-mini oculto">
                    <h3>✅ Suprimentos Conferidos! Próximo: Agendamento</h3>
                    <p>Ótimo! O próximo foco é confirmar se o **agendamento da instalação** já foi realizado e confirmado com o cliente.</p>
                    
                    <div class="card" id="q2-agendou-instalacao">
                        <h3>2. O cliente já agendou a data e horário?</h3>
                        <div class="botoes-fluxo botoes-fluxo-mini">
                            <button class="card-btn mini" onclick="nextFlow('q2', 'sim', this)">✅ SIM</button>
                            <button class="card-btn mini" onclick="nextFlow('q2', 'nao', this)">❌ NÃO</button>
                        </div>
                    </div>
                    
                    <div id="flow-arrow-q2" class="flow-arrow oculto">
                        <p>➡️ Próximo Passo</p>
                    </div>
                    
                    <div id="flow-q2-sim" class="card-mini oculto">
                        <h3>🏆 Fim do Checklist Pré-Instalação!</h3>
                        <p>Excelente! Com tudo confirmado, a instalação pode seguir. Siga o **Checklist de Preparo da Máquina**.</p>
                        <p>**Próxima Ação:** Instalação Física e Lógica.</p>
                    </div>

                    <div id="flow-q2-nao" class="card-mini oculto card-alerta-erro">
                        <h3>❌ FLUXO DE REAGENDAMENTO</h3>
                        <p><strong>Ação:</strong> Não prossiga. Entre em contato com o cliente ou analista de vendas para confirmar/reagendar.</p>
                        <button class="card-btn sub" onclick="nextFlow('q2', 'reset', document.getElementById('q2-agendou-instalacao').querySelector('.botoes-fluxo-mini button'))">Voltar ao Passo 2</button>
                    </div>
                </div>

                <div id="flow-q1-nao" class="card-mini oculto card-alerta-erro">
                    <h3>🚨 URGENTE: Falta de Suprimentos</h3>
                    <p><strong>Ação Urgente:</strong> Não prossiga. Contate o Supervisor de Estoque (Fabiano) para despacho imediato dos itens faltantes.</p>
                    <p>Contato Fabiano: <a class="contato-rapido" href="${whatsappLink('34999067831', 'Olá Fabiano, a máquina chegou no cliente mas está faltando suprimentos. Preciso de auxílio urgente.')}" target="_blank">📞 (34) 9 9906-7831</a></p>
                    <button class="card-btn sub" onclick="nextFlow('q1', 'reset', document.getElementById('q1-conferir-suprimentos').querySelector('.botoes-fluxo-mini button'))">Refazer Checagem</button>
                </div>

            </div>
        `;
        return;
    }
    
    // =================================
    // OUTRAS PÁGINAS (Para Onboarding/Instalação)
    // =================================
    const pages = {
        conclusao: `
            <h2>🏆 Conclusão</h2>
            <div class="card"><p>Informações e checklist de encerramento da instalação.</p></div>
        `,
        links_uteis: `
            <h2>🔗 Links Úteis</h2>
            <div class="card"><p>Acesso rápido a sistemas e documentos importantes.</p></div>
        `,
        dicas: `
            <h2>💡 Dicas</h2>
            <div class="card"><p>Dicas gerais de instalação, segurança e atendimento ao cliente.</p></div>
        `
    };

    conteudo.innerHTML = pages[section] || "<p>Erro ao carregar conteúdo.</p>";
}


// ===================================
// Lógica para abrir/fechar os níveis da hierarquia - MANTIDA
// ===================================
function toggleNivel(id, buttonElement = null, isDirector = false) {
    const el = document.getElementById(id);
    
    if (!el) return;
    
    if (buttonElement && !isDirector) {
        
        const parentNivel = buttonElement.closest('.nivel');
        
        if (parentNivel) {
            parentNivel.querySelectorAll('.nivel').forEach(nivel => {
                if (nivel.id !== id && !nivel.classList.contains('oculto')) {
                    nivel.classList.add('oculto');
                }
            });
            
            parentNivel.querySelectorAll('.card-btn.sub').forEach(btn => {
                if (btn !== buttonElement && btn.classList.contains('active')) {
                    btn.classList.remove('active');
                }
            });
        }
    }
    
    el.classList.toggle('oculto');
    
    if (buttonElement && buttonElement.classList.contains('card-btn')) {
        buttonElement.classList.toggle('active', !el.classList.contains('oculto'));
    }
}


// ===================================
// Lógica para o Dark/Light Mode - MANTIDA
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    const toggleTheme = document.getElementById('toggleTheme');
    const body = document.body;

    const applyTheme = (isDark) => {
        if (isDark) {
            body.classList.add('dark-mode');
            toggleTheme.textContent = '☀️'; 
            localStorage.setItem('theme', 'dark');
        } else {
            body.classList.remove('dark-mode');
            toggleTheme.textContent = '🌙'; 
            localStorage.setItem('theme', 'light');
        }
    };

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        applyTheme(true);
    } else {
        applyTheme(false); 
    }

    toggleTheme.addEventListener('click', () => {
        const isDark = body.classList.contains('dark-mode');
        applyTheme(!isDark);
    });
});