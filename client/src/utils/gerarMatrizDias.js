import { getDay, getDaysInMonth, startOfMonth } from "date-fns";

/**
 * Gera a matriz de dias de um mês com base em `dataBase`, preenchendo os
 * espaços iniciais anteriores ao primeiro dia da semana com `null` e incluindo
 * uma instância `Date` para cada dia do mês.
 */
export default function gerarMatrizDias(dataBase) {
    const totalDias = getDaysInMonth(dataBase)
    const diaSemanaInicio = getDay(startOfMonth(dataBase))

    const matrizDias = []

    for (let i = 0; i < diaSemanaInicio; i++) {
        matrizDias.push(null);
    }

    for (let dia = 1; dia <= totalDias; dia++) {
        matrizDias.push(new Date(dataBase.getFullYear(), dataBase.getMonth(), dia));
    }

    return matrizDias;
}