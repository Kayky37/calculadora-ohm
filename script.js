function calcular(){

let v = Number(document.getElementById('tensao').value);
let i = Number(document.getElementById('corrente').value);
let p = Number(document.getElementById('potencia').value);
let fp = Number(document.getElementById('fator_potencia').value);
let tipo_calculo = document.getElementById('tipo_calculo').value;
let tipo_sistema = document.getElementById('tipo_Sistema').value;
let resultado;


// Validação simples

if (tipo_calculo === "potencia" && (v <= 0 || i <= 0)){
    document.getElementById('resultado').innerText = "Digite a tensão e a corrente!";
    return;
}

if (tipo_calculo === "tensao" && (p <= 0 || i <= 0)){
    document.getElementById('resultado').innerText = "Digite a potência e a corrente!";
    return;
}

if (tipo_calculo === "corrente" && (p <= 0 || v <= 0)){
    document.getElementById('resultado').innerText = "Digite a potência e a tensão!";
    return;
}

// lógica de cálculo


// Potência

if (tipo_calculo === "potencia"){
    if (tipo_sistema === "dc"){
        resultado = v * i;
        fp = 1;
    }
    
    else if (tipo_sistema === "ac_monofasico"){
       if (fp <= 0 || fp > 1){
        document.getElementById('resultado').innerText = "Fator de potência deve estar entre 0 e 1!";
        return;
        }
        resultado = v * i * fp;
    }
    
    else if (tipo_sistema === "ac_trifasico"){
        if (fp <= 0 || fp > 1){
        document.getElementById('resultado').innerText = "Fator de potência deve estar entre 0 e 1!";
        return;
        }
        resultado = Math.sqrt(3) * v * i * fp;
    }
    document.getElementById('resultado').innerText = "Potência: " + resultado.toFixed(2).replace('.' , ',') + " W";
}

//Tensão

if (tipo_calculo === "tensao"){
    if (tipo_sistema === "dc"){
    resultado = p / i;
    fp = 1;
    }

    else if (tipo_sistema === "ac_monofasico"){
       if (fp <= 0 || fp > 1){
        document.getElementById('resultado').innerText = "Fator de potência deve estar entre 0 e 1!";
        return;
        }
        resultado = p / (i * fp);
    }

    else if (tipo_sistema === "ac_trifasico"){
       if (fp <= 0 || fp > 1){
        document.getElementById('resultado').innerText = "Fator de potência deve estar entre 0 e 1!";
        return;
        }
        resultado = p / (Math.sqrt(3) * i * fp);
    }
    document.getElementById('resultado').innerText = "Tensão: " + resultado.toFixed(2).replace('.' , ',') + "V";
}

// Corrente

if (tipo_calculo === "corrente"){
    if (tipo_sistema === "dc"){
        resultado = p / v;
        fp = 1;
    }
    
    else if (tipo_sistema === "ac_monofasico"){
        if (fp <= 0 || fp > 1){
        document.getElementById('resultado').innerText = "Fator de potência deve estar entre 0 e 1!";
        return;
        }
        resultado = p / (v * fp);
    }
    else if (tipo_sistema === "ac_trifasico"){
       if (fp <= 0 || fp > 1){
        document.getElementById('resultado').innerText = "Fator de potência deve estar entre 0 e 1!";
        return;
        }
        resultado = p / (Math.sqrt(3) * v * fp);
    }
    document.getElementById('resultado').innerText = "Corrente: " + resultado.toFixed(2).replace('.' , ',') + "A";
    
}

}

function ajustarCampos(){

    let tipo_sistema = document.getElementById('tipo_Sistema').value;
    let tipo_calculo = document.getElementById('tipo_calculo').value;
    let grupoFP = document.getElementById('grupo_fp');
    let grupoV = document.getElementById('grupo_tensao');
    let grupoI = document.getElementById('grupo_corrente');
    let grupoP = document.getElementById('grupo_potencia');


    // LIMPA OS CAMPOS
    document.getElementById('tensao').value = "";
    document.getElementById('corrente').value = "";
    document.getElementById('potencia').value = "";
    document.getElementById('fator_potencia').value = "";
 
    // RESET (IMPORTANTE)
    grupoV.style.display = "block";
    grupoI.style.display = "block";
    grupoP.style.display = "block";

    // Esconde conforme cálculo
    if (tipo_calculo === "potencia"){
        grupoP.style.display = "none";
    }

    else if (tipo_calculo === "tensao"){
        grupoV.style.display = "none";
    }

    else if (tipo_calculo === "corrente"){
        grupoI.style.display = "none";
    }

    // FP só aparece em AC
    if (tipo_sistema === "dc"){
        grupoFP.style.display = "none";
    } else {
        grupoFP.style.display = "";
    }
}

function apagar(){

    let v = Number(document.getElementById('tensao').value);
    let i = Number(document.getElementById('corrente').value);
    let p = Number(document.getElementById('potencia').value);
    let fp = Number(document.getElementById('fator_potencia').value);
    document.getElementById('tensao').value = "";
    document.getElementById('corrente').value = "";
    document.getElementById('potencia').value = "";
    document.getElementById('fator_potencia').value = "";
}

window.onload = ajustarCampos;