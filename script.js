
// Início da Futura API

// ============================================
// CONSTANTES
// ============================================
const CONVERSAO_CV_WATTS = 735.5; // 1 CV = 735.5 Watts
const RAIZ_3 = Math.sqrt(3);

// ============================================
// ELEMENTOS DO DOM
// ============================================
function obterElementos() {
    return {
        tensao: document.getElementById('tensao'),
        corrente: document.getElementById('corrente'),
        potencia: document.getElementById('potencia'),
        fatorPotencia: document.getElementById('fator_potencia'),
        tipoCalculo: document.getElementById('tipo_calculo'),
        tipoSistema: document.getElementById('tipo_sistema'),
        unidadePotencia: document.getElementById('unidade_potencia'),
        resultado: document.getElementById('resultado'),
        historicoDiv: document.getElementById('historico'),
        grupoTensao: document.getElementById('grupo_tensao'),
        grupoCorrente: document.getElementById('grupo_corrente'),
        grupoPotencia: document.getElementById('grupo_potencia'),
        grupoFP: document.getElementById('grupo_fp'),
        labelPotencia: document.getElementById('label_potencia')
    };
}

let historico = [];

// ============================================
// CONVERSÃO DE UNIDADES
// ============================================
function cvParaWatts(cv) {
    return cv * CONVERSAO_CV_WATTS;
}

function wattsParaCV(watts) {
    return watts / CONVERSAO_CV_WATTS;
}

// ============================================
// OBTER POTÊNCIA EM WATTS (independente da unidade)
// ============================================
function obterPotenciaEmWatts() {
    const elementos = obterElementos();
    const valorPotencia = Number(elementos.potencia.value) || 0;
    const unidade = elementos.unidadePotencia.value;
    
    // Se o usuário digitou em CV, converte para Watts
    if (unidade === 'cv') {
        return cvParaWatts(valorPotencia);
    }
    
    // Se digitou em Watts, retorna direto
    return valorPotencia;
}

// ============================================
// CONVERTER POTÊNCIA PARA UNIDADE ESCOLHIDA
// ============================================
function converterPotenciaParaUnidade(potenciaWatts) {
    const elementos = obterElementos();
    const unidade = elementos.unidadePotencia.value;
    
    if (unidade === 'cv') {
        return {
            valor: wattsParaCV(potenciaWatts),
            unidade: 'CV'
        };
    }
    
    return {
        valor: potenciaWatts,
        unidade: 'W'
    };
}

// ============================================
// AJUSTAR CAMPOS
// ============================================
function ajustarCampos() {
    const elementos = obterElementos();
    const tipoCalculo = elementos.tipoCalculo.value;
    const tipoSistema = elementos.tipoSistema.value;
    const unidadePotencia = elementos.unidadePotencia.value;
    
    // Limpar campos
    elementos.tensao.value = "";
    elementos.corrente.value = "";
    elementos.potencia.value = "";
    elementos.fatorPotencia.value = "";
    elementos.resultado.innerText = "";
    
    // Resetar visibilidade
    elementos.grupoTensao.style.display = "block";
    elementos.grupoCorrente.style.display = "block";
    elementos.grupoPotencia.style.display = "block";
    
    // ✅ Ajustar label e placeholder conforme unidade escolhida
    if (unidadePotencia === 'cv') {
        elementos.labelPotencia.innerText = "Potência (CV):";
        elementos.potencia.placeholder = "Ex: 1.5";
    } else {
        elementos.labelPotencia.innerText = "Potência (W):";
        elementos.potencia.placeholder = "Ex: 1100";
    }
    
    // Esconder campo conforme tipo de cálculo
    if (tipoCalculo === "potencia") {
        elementos.grupoPotencia.style.display = "none";
    } else if (tipoCalculo === "tensao") {
        elementos.grupoTensao.style.display = "none";
    } else if (tipoCalculo === "corrente") {
        elementos.grupoCorrente.style.display = "none";
    }
    
    // Fator de potência só em AC
    if (tipoSistema === "dc") {
        elementos.grupoFP.style.display = "none";
    } else {
        elementos.grupoFP.style.display = "block";
    }
}

// ============================================
// VALIDAÇÃO
// ============================================
function validarEntradas(valores) {
    const { v, i, p, tipoCalculo } = valores;
    const elementos = obterElementos();
    
    if (tipoCalculo === "potencia" && (v <= 0 || i <= 0)) {
        elementos.resultado.innerText = "Digite a tensão e a corrente!";
        return false;
    }
    
    if (tipoCalculo === "tensao" && (p <= 0 || i <= 0)) {
        elementos.resultado.innerText = "Digite a potência e a corrente!";
        return false;
    }
    
    if (tipoCalculo === "corrente" && (p <= 0 || v <= 0)) {
        elementos.resultado.innerText = "Digite a potência e a tensão!";
        return false;
    }
    
    return true;
}

function validarFatorPotencia(fp) {
    const elementos = obterElementos();
    
    if (fp <= 0 || fp > 1) {
        elementos.resultado.innerText = "Fator de potência deve estar entre 0 e 1!";
        return false;
    }
    return true;
}

// ============================================
// CÁLCULO PRINCIPAL
// ============================================
function calcular() {
    const elementos = obterElementos();
    
    // ✅ Sempre converte para Watts internamente
    const potenciaWatts = obterPotenciaEmWatts();
    
    const valores = {
        v: Number(elementos.tensao.value) || 0,
        i: Number(elementos.corrente.value) || 0,
        p: potenciaWatts,  // Sempre em Watts
        fp: Number(elementos.fatorPotencia.value) || 1,
        tipoCalculo: elementos.tipoCalculo.value,
        tipoSistema: elementos.tipoSistema.value,
        unidadePotencia: elementos.unidadePotencia.value,
        potenciaOriginal: Number(elementos.potencia.value) || 0  // Valor que o usuário digitou
    };
    
    // Validar
    if (!validarEntradas(valores)) return;
    
    let resultado;
    
    // Calcular conforme tipo
    if (valores.tipoCalculo === "potencia") {
        resultado = calcularPotencia(valores);
    } else if (valores.tipoCalculo === "tensao") {
        resultado = calcularTensao(valores);
    } else if (valores.tipoCalculo === "corrente") {
        resultado = calcularCorrente(valores);
    }
    
    if (resultado === null) return;
    
    // Exibir resultado
    exibirResultado(valores, resultado);
    
    // Adicionar ao histórico
    adicionarHistorico(valores, resultado);
}

// ============================================
// CÁLCULO DE POTÊNCIA
// ============================================
function calcularPotencia(valores) {
    const { v, i, fp, tipoSistema } = valores;
    let resultadoWatts;
    
    if (tipoSistema === "dc") {
        resultadoWatts = v * i;
    } else {
        if (!validarFatorPotencia(fp)) return null;
        
        if (tipoSistema === "ac_monofasico") {
            resultadoWatts = v * i * fp;
        } else if (tipoSistema === "ac_trifasico") {
            resultadoWatts = RAIZ_3 * v * i * fp;
        }
    }
    
    return resultadoWatts;  // Retorna em Watts
}

// ============================================
// CÁLCULO DE TENSÃO
// ============================================
function calcularTensao(valores) {
    const { p, i, fp, tipoSistema } = valores;
    let resultado;
    
    // p já está em Watts (convertido antes)
    if (tipoSistema === "dc") {
        resultado = p / i;
    } else {
        if (!validarFatorPotencia(fp)) return null;
        
        if (tipoSistema === "ac_monofasico") {
            resultado = p / (i * fp);
        } else if (tipoSistema === "ac_trifasico") {
            resultado = p / (RAIZ_3 * i * fp);
        }
    }
    
    return resultado;  // Retorna em Volts
}

// ============================================
// CÁLCULO DE CORRENTE
// ============================================
function calcularCorrente(valores) {
    const { p, v, fp, tipoSistema } = valores;
    let resultado;
    
    // p já está em Watts (convertido antes)
    if (tipoSistema === "dc") {
        resultado = p / v;
    } else {
        if (!validarFatorPotencia(fp)) return null;
        
        if (tipoSistema === "ac_monofasico") {
            resultado = p / (v * fp);
        } else if (tipoSistema === "ac_trifasico") {
            resultado = p / (RAIZ_3 * v * fp);
        }
    }
    
    return resultado;  // Retorna em Amperes
}

// ============================================
// EXIBIR RESULTADO
// ============================================
function exibirResultado(valores, resultado) {
    const elementos = obterElementos();
    const { tipoCalculo } = valores;
    
    let mensagem;
    
    if (tipoCalculo === "potencia") {
        // ✅ Converter potência para a unidade escolhida
        const potenciaConvertida = converterPotenciaParaUnidade(resultado);
        mensagem = `Potência: ${potenciaConvertida.valor.toFixed(2).replace('.', ',')} ${potenciaConvertida.unidade}`;
        
    } else if (tipoCalculo === "tensao") {
        mensagem = `Tensão: ${resultado.toFixed(2).replace('.', ',')} V`;
        
    } else if (tipoCalculo === "corrente") {
        mensagem = `Corrente: ${resultado.toFixed(2).replace('.', ',')} A`;
    }
    
    elementos.resultado.innerText = mensagem;
}

// ============================================
// HISTÓRICO
// ============================================
function adicionarHistorico(valores, resultado) {
    const { tipoCalculo, tipoSistema, v, i, unidadePotencia, potenciaOriginal } = valores;
    let item;
    
    // ✅ Definir unidade para exibição
    const unidadeTexto = unidadePotencia === 'cv' ? 'CV' : 'W';
    
    if (tipoCalculo === "potencia") {
        // Converter resultado para unidade escolhida
        const potenciaConvertida = converterPotenciaParaUnidade(resultado);
        
        item = `Cálculo de Potência - Sistema: ${tipoSistema.toUpperCase()} | Tensão: ${v} V | Corrente: ${i} A | Resultado: ${potenciaConvertida.valor.toFixed(2).replace('.', ',')} ${potenciaConvertida.unidade}`;
        
    } else if (tipoCalculo === "tensao") {
        // Mostra a potência na unidade que o usuário digitou
        item = `Cálculo de Tensão - Sistema: ${tipoSistema.toUpperCase()} | Potência: ${potenciaOriginal} ${unidadeTexto} | Corrente: ${i} A | Resultado: ${resultado.toFixed(2).replace('.', ',')} V`;
        
    } else if (tipoCalculo === "corrente") {
        // Mostra a potência na unidade que o usuário digitou
        item = `Cálculo de Corrente - Sistema: ${tipoSistema.toUpperCase()} | Potência: ${potenciaOriginal} ${unidadeTexto} | Tensão: ${v} V | Resultado: ${resultado.toFixed(2).replace('.', ',')} A`;
    }
    
    historico.push(item);
    mostrarHistorico();
}

function mostrarHistorico() {
    const elementos = obterElementos();
    elementos.historicoDiv.innerHTML = "";
    
    historico.forEach(function(item) {
        const linha = document.createElement("div");
        linha.innerText = item;
        elementos.historicoDiv.appendChild(linha);
    });
}

function limparHistorico() {
    historico = [];
    mostrarHistorico();
}

// ============================================
// APAGAR CAMPOS
// ============================================
function apagar() {
    const elementos = obterElementos();
    elementos.tensao.value = "";
    elementos.corrente.value = "";
    elementos.potencia.value = "";
    elementos.fatorPotencia.value = "";
    elementos.resultado.innerText = "";
}

// ============================================
// INICIALIZAÇÃO
// ============================================
window.onload = ajustarCampos;