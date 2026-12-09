
// ==========================================
// CONFIGURAÇÕES DA MGN VIDROS
// ==========================================

const TELEFONE_WHATSAPP = "558387743533";

// Acréscimo fixo do cartão: 14%
const ACRESCIMO_CARTAO = 0.14;

// Transpasse do box
const TRANSPASSE_BOX = 0.05;

// ==========================================
// ELEMENTOS DA PÁGINA
// ==========================================

const formItem = document.getElementById("form-item");
const areaLista = document.getElementById("area-lista");
const listaItensEl = document.getElementById("lista-itens");
const valorTotalEl = document.getElementById("valor-total");
const btnWhatsapp = document.getElementById("btn-whatsapp");

const avisoTranspasse = document.getElementById("aviso-transpasse");
const valorCartaoEl = document.getElementById("valor-cartao");
const parcelasCartaoEl = document.getElementById("parcelas-cartao");
const valorParcelasEl = document.getElementById("valor-parcelas");

let carrinho = [];

// ==========================================
// FORMATAÇÃO DE VALORES
// ==========================================

function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// ==========================================
// CALCULAR TRANSPASSE DO BOX
// ==========================================

function calcularLarguraBox(larguraOriginal, nomeProduto) {

    // Aplica somente ao Box de Banheiro
    if (!nomeProduto.toLowerCase().includes("box de banheiro")) {
        return larguraOriginal;
    }

    // Trabalhar em centímetros para evitar erros decimais
    const larguraCM = Math.round(larguraOriginal * 100);

    // Primeira faixa: 99 cm até 103 cm = 105 cm
    if (larguraCM >= 99 && larguraCM <= 103) {
        return 1.05;
    }

    // Demais faixas: cada intervalo de 5 cm
    if (larguraCM >= 104) {
        const larguraFinalCM =
            Math.floor((larguraCM - 104) / 5) * 5 + 110;

        return larguraFinalCM / 100;
    }

    // Para medidas abaixo de 99 cm, não altera
    return larguraOriginal;
}

// ==========================================
// CALCULAR PARCELAMENTO SEM DIFERENÇA DE CENTAVOS
// ==========================================

function calcularParcelamento(valorTotal, quantidadeParcelas) {

    const totalCentavos = Math.round(valorTotal * 100);

    // Arredondar o valor da parcela para cima
    const valorParcela =
        Math.ceil(totalCentavos / quantidadeParcelas);

    return `${quantidadeParcelas}x de R$ ${formatarMoeda(valorParcela / 100)}`;
}
// ==========================================
// ATUALIZAR PAGAMENTO
// ==========================================

function atualizarPagamento(totalGeral) {

    // Valor total no cartão
    const valorCartao = Math.round(
        totalGeral * (1 + ACRESCIMO_CARTAO) * 100
    ) / 100;

    // Quantidade de parcelas escolhida
    const quantidadeParcelas = Number(parcelasCartaoEl.value);

    // Calcular parcelas
    const textoParcelas = calcularParcelamento(
        valorCartao,
        quantidadeParcelas
    );

    valorTotalEl.textContent = formatarMoeda(totalGeral);

    valorCartaoEl.textContent = formatarMoeda(valorCartao);

    valorParcelasEl.textContent = textoParcelas;
}

// ==========================================
// ADICIONAR ITEM
// ==========================================

formItem.addEventListener("submit", function(event) {

    event.preventDefault();

    const selectProduto = document.getElementById("produto");

    const opcaoProduto =
        selectProduto.options[selectProduto.selectedIndex];

    const precoM2 = Number(selectProduto.value);

    const nomeProduto = opcaoProduto.dataset.nome;

    const quantidade =
        Number(document.getElementById("quantidade").value);

    const larguraOriginal =
        Number(document.getElementById("largura").value);

    const altura =
        Number(document.getElementById("altura").value);

    const selectCorVidro = document.getElementById("cor-vidro");

    const opcaoCor =
        selectCorVidro.options[selectCorVidro.selectedIndex];

    const corVidro = selectCorVidro.value;

    const acrescimoCor = Number(opcaoCor.dataset.acrescimo);

    const corAluminio =
        document.getElementById("cor-aluminio").value;

    // VALIDAR MEDIDAS E QUANTIDADE

    if (
        !Number.isInteger(quantidade) ||
        quantidade < 1 ||
        larguraOriginal <= 0 ||
        altura <= 0 ||
        !Number.isFinite(larguraOriginal) ||
        !Number.isFinite(altura)
    ) {

        alert("Confira a quantidade e as medidas informadas.");
        return;
    }

    // CALCULAR TRANSPASSE

    const larguraCalculada = calcularLarguraBox(
        larguraOriginal,
        nomeProduto
    );

    // CALCULAR ÁREA

    let areaUnitaria = larguraCalculada * altura;

    // COBRANÇA MÍNIMA DE 1 M² POR PEÇA

    if (areaUnitaria < 1) {
        areaUnitaria = 1;
    }

    // CALCULAR PREÇO

    const valorUnitario =
        areaUnitaria * precoM2 * (1 + acrescimoCor);

    const subtotal = valorUnitario * quantidade;

    // GUARDAR ITEM

    carrinho.push({

        quantidade,
        nome: nomeProduto,

        larguraOriginal,
        larguraCalculada,

        altura,
        areaUnitaria,

        corVidro,
        corAluminio,

        subtotal
    });

    // LIMPAR CAMPOS

    document.getElementById("quantidade").value = "1";
    document.getElementById("largura").value = "";
    document.getElementById("altura").value = "";

    atualizarTela();
});

// ==========================================
// REMOVER ITEM
// ==========================================

function removerItem(indice) {

    carrinho.splice(indice, 1);

    atualizarTela();
}

// ==========================================
// ATUALIZAR LISTA E VALORES
// ==========================================

function atualizarTela() {

    listaItensEl.innerHTML = "";

    let totalGeral = 0;

    if (carrinho.length === 0) {

        areaLista.classList.add("oculto");
        avisoTranspasse.classList.add("oculto");

        return;
    }

    areaLista.classList.remove("oculto");

    // VERIFICAR SE EXISTE BOX COM TRANSPASSE

    const existeTranspasse = carrinho.some(item =>
        item.nome.toLowerCase().includes("box de banheiro") &&
        item.larguraCalculada > item.larguraOriginal
    );

    if (existeTranspasse) {
        avisoTranspasse.classList.remove("oculto");
    } else {
        avisoTranspasse.classList.add("oculto");
    }

    carrinho.forEach((item, index) => {

        totalGeral += item.subtotal;

        const li = document.createElement("li");
        li.className = "item-card";

        const info = document.createElement("div");
        info.className = "item-info";

        const nome = document.createElement("strong");

        nome.textContent =
            `${item.quantidade}x ${item.nome}`;

        const medidas = document.createElement("span");

        if (item.larguraOriginal !== item.larguraCalculada) {

            medidas.textContent =
                `Vão informado: ${item.larguraOriginal.toFixed(2)}m | ` +
                `Largura com transpasse: ${item.larguraCalculada.toFixed(2)}m x ` +
                `${item.altura.toFixed(2)}m ` +
                `(${item.areaUnitaria.toFixed(2)} m² cada)`;

        } else {

            medidas.textContent =
                `Medidas: ${item.larguraOriginal.toFixed(2)}m x ` +
                `${item.altura.toFixed(2)}m ` +
                `(${item.areaUnitaria.toFixed(2)} m² cada)`;
        }

        const cores = document.createElement("span");

        cores.textContent =
            `Vidro: ${item.corVidro} | Alumínio: ${item.corAluminio}`;

        const preco = document.createElement("span");

        preco.className = "item-preco";

        preco.textContent =
            `R$ ${formatarMoeda(item.subtotal)}`;

        const remover = document.createElement("button");

        remover.type = "button";
        remover.className = "btn-remover";
        remover.textContent = "Remover";

        remover.addEventListener("click", function() {
            removerItem(index);
        });

        info.append(nome, medidas, cores, preco);

        li.append(info, remover);

        listaItensEl.appendChild(li);
    });

    // ATUALIZAR VALORES À VISTA E CARTÃO

    atualizarPagamento(totalGeral);
}

// ==========================================
// ALTERAR QUANTIDADE DE PARCELAS
// ==========================================

parcelasCartaoEl.addEventListener("change", function() {

    const totalGeral = carrinho.reduce(
        (total, item) => total + item.subtotal,
        0
    );

    atualizarPagamento(totalGeral);
});

// ==========================================
// ENVIAR ORÇAMENTO PELO WHATSAPP
// ==========================================

btnWhatsapp.addEventListener("click", function() {

    const nomeCliente =
        document.getElementById("cliente-nome").value.trim();

    const bairroCliente =
        document.getElementById("cliente-bairro").value.trim();

    if (!nomeCliente || !bairroCliente) {

        alert("Por favor, preencha seu Nome e Bairro/Cidade.");

        if (!nomeCliente) {
            document.getElementById("cliente-nome").focus();
        } else {
            document.getElementById("cliente-bairro").focus();
        }

        return;
    }

    if (carrinho.length === 0) {

        alert("Adicione pelo menos um item ao orçamento.");

        return;
    }

    let totalGeral = 0;
    let textoItens = "";

    // VERIFICAR TRANSPASSE

    const existeTranspasse = carrinho.some(item =>
        item.nome.toLowerCase().includes("box de banheiro") &&
        item.larguraCalculada > item.larguraOriginal
    );

    carrinho.forEach((item, index) => {

        totalGeral += item.subtotal;

        let textoMedidas = "";

        if (item.larguraOriginal !== item.larguraCalculada) {

            textoMedidas =
                `Vão informado: ${item.larguraOriginal.toFixed(2)}m\n` +
                `Largura considerada com transpasse: ${item.larguraCalculada.toFixed(2)}m\n`;

        } else {

            textoMedidas =
                `Medidas: ${item.larguraOriginal.toFixed(2)}m x ${item.altura.toFixed(2)}m\n`;
        }

        textoItens +=
            `*ITEM ${index + 1}*\n` +
            `Produto: ${item.nome}\n` +
            `Quantidade: ${item.quantidade}\n` +
            textoMedidas +
            `Altura: ${item.altura.toFixed(2)}m\n` +
            `Área cobrada: ${item.areaUnitaria.toFixed(2)} m² por peça\n` +
            `Vidro: ${item.corVidro}\n` +
            `Alumínio: ${item.corAluminio}\n` +
            `Subtotal: R$ ${formatarMoeda(item.subtotal)}\n\n`;
    });

    // CALCULAR CARTÃO

    const valorCartao = Math.round(
        totalGeral * (1 + ACRESCIMO_CARTAO) * 100
    ) / 100;

    const quantidadeParcelas = Number(parcelasCartaoEl.value);

    const textoParcelas = calcularParcelamento(
        valorCartao,
        quantidadeParcelas
    );

    // OBSERVAÇÃO DO TRANSPASSE

    let aviso = "";

    if (existeTranspasse) {

        aviso =
            `\nO valor estimado do box já considera o transpasse necessário.\n`;
    }

    // MENSAGEM FINAL

    const mensagemFinal =

        `Olá! Gostaria de solicitar um orçamento:\n\n` +

        `*CLIENTE:* ${nomeCliente}\n` +
        `*BAIRRO/CIDADE:* ${bairroCliente}\n\n` +

        `--------------------------\n\n` +

        textoItens +

        `--------------------------\n` +

        `*TOTAL À VISTA: R$ ${formatarMoeda(totalGeral)}*\n\n` +

        `*TOTAL NO CARTÃO: R$ ${formatarMoeda(valorCartao)}*\n` +

        `*PARCELAMENTO: ${textoParcelas}*\n` +

        aviso +

        `\nValor sujeito à medição técnica no local.\n\n` +

        `Aguardo retorno para agendar a medição!`;

    const telefone = TELEFONE_WHATSAPP.replace(/\D/g, "");

    const url =
        `https://wa.me/${telefone}?text=${encodeURIComponent(mensagemFinal)}`;

    window.open(url, "_blank");
});
