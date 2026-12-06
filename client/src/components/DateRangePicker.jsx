import gerarMatrizDias from '../utils/gerarMatrizDias';
import { format, addMonths, isSameDay, isBefore, isWithinInterval } from 'date-fns';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ptBR } from 'date-fns/locale';
import { useRef, useState } from 'react';

<<<<<<< HEAD
=======
/**
 * Hook que gerencia o estado de intervalo de datas (início e fim), a navegação
 * entre meses e a renderização de um seletor duplo de calendário (`ComponenteDate`).
 */
>>>>>>> development
export default function useDateRangePicker({ onClickX }) {
    const [dataAtual, setDataAtual] = useState(new Date())

    const [dataInicio, setDataInicio] = useState(null)
    const [dataFim, setDataFim] = useState(null)

<<<<<<< HEAD
    const mesAnterior = () => setDataAtual(prev => addMonths(prev, -1));
    const mesSeguinte = () => setDataAtual(prev => addMonths(prev, 1));

=======
    /** Avança ou retrocede o mês de referência exibido nos calendários. */
    const mesAnterior = () => setDataAtual(prev => addMonths(prev, -1));
    const mesSeguinte = () => setDataAtual(prev => addMonths(prev, 1));

    /**
     * Define ou ajusta `dataInicio` e `dataFim` ao clicar em um dia, tratando
     * primeira seleção, datas anteriores ao início, inversão de extremos e limpeza.
     */
>>>>>>> development
    const handleSelectDay = (date) => {
        if (!dataInicio) {
            setDataInicio(date);
            if (!dataFim) {
                setDataFim(date);
            }
        }
        else if ((dataInicio && !dataFim) || (dataInicio && dataFim)) {
            if (isBefore(date, dataInicio)) {
                setDataInicio(date)
            } else if (isSameDay(date, dataInicio) && !isSameDay(dataFim, dataInicio)) {
                setDataInicio(dataFim)
            } else if (isSameDay(date, dataFim) && !isSameDay(dataFim, dataInicio)) {
                setDataFim(dataInicio)
            } else if (isSameDay(dataInicio, dataFim) && isSameDay(date, dataInicio)) {
                setDataInicio(null)
                setDataFim(null)
            } else {
                setDataFim(date)
            }
        }
    }

<<<<<<< HEAD
    const isSelectedStart = (date) => dataInicio && isSameDay(date, dataInicio)
    const isSelectedEnd = (date) => dataFim && isSameDay(date, dataFim)

=======
    /** Verifica se `date` é o dia inicial ou final atualmente selecionado. */
    const isSelectedStart = (date) => dataInicio && isSameDay(date, dataInicio)
    const isSelectedEnd = (date) => dataFim && isSameDay(date, dataFim)

    /**
     * Indica se `date` está dentro do intervalo selecionado, excluindo os dias
     * inicial e final para destacar a faixa intermediária no calendário.
     */
>>>>>>> development
    const isInBetween = (date) => {
        if (!dataInicio || !dataFim) return false;

        return isWithinInterval(date, { start: dataInicio, end: dataFim }) && !isSelectedStart(date) && !isSelectedEnd(date)
    }

    const diasEsquerda = gerarMatrizDias(dataAtual);
    const diasDireita = gerarMatrizDias(addMonths(dataAtual, 1))


    return {
        dataInicio,
        setDataInicio,
        dataFim,
        setDataFim,
        ComponenteDate: (
            <div className="flex flex-col w-[720px] gap-[12px] p-[28px] font-poppins border border-[#e5e5e5] rounded-[16px] bg-white">
                <div className='w-full flex justify-end'> <button onClick={onClickX} aria-label='Fechar modal de seletor de data'> <X className='size-[18px] hover:cursor-pointer' /> </button> </div>
                <div className='flex'>

                    <div className="p-[28px] bg-white">
                        <div className="flex items-center justify-between mb-[12px]">
                            <button onClick={mesAnterior} className="flex items-center hover:cursor-pointer" aria-label="Ir para mês anterior"> <ChevronLeft size="18px" /> </button>
                            <span className="font-semibold"> {format(dataAtual, 'MMMM yyyy', { locale: ptBR })} </span>
                            <div />
                        </div>

                        <div className="weekdays grid grid-cols-7">
                            {['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'].map((day, index) => { return (<span key={index} className='flex justify-center items-center w-10 h-10'> {day} </span>) })}
                        </div>

                        <div className="grid grid-cols-7">
                            {diasEsquerda.map((date, index) => {
                                if (!date) return <div key={index} />
                                return (
                                    <div className={`${(isSameDay(date, dataFim)) ? 'bg-gray-200 rounded-r-[10px]' : (isSameDay(date, dataInicio)) ? 'bg-gray-200 rounded-l-[10px]' : ''}`}>
                                        <button 
                                            key={index} 
                                            onClick={() => handleSelectDay(date)} 
                                            className={`flex justify-center items-center w-10 h-10 ${(isSelectedStart(date) || isSelectedEnd(date)) ? 
                                            'bg-principal text-white rounded-[10px] z-1' : (isInBetween(date)) ? 'bg-[#e8e4eb] rounded-[0px]' : 
                                            'hover:bg-[#e8e4eb] hover:rounded-[10px]'} hover:cursor-pointer`}
                                        >
                                            {date.getDate()}
                                        </button>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    <div className="p-[28px]">
                        <div className="flex items-center justify-between mb-[12px]">
                            <div />
                            <span className="font-semibold"> {format(addMonths(dataAtual, 1), 'MMMM yyyy', { locale: ptBR })} </span>
                            <button onClick={mesSeguinte} className="flex items-center hover:cursor-pointer" aria-label="Ir para mês seguinte"> <ChevronRight size="18px" /> </button>
                        </div>

                        <div className="weekdays grid grid-cols-7">
                            {['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'].map((day, index) => { return (<span key={index} className='flex justify-center items-center w-10 h-10'> {day} </span>) })}
                        </div>

                        <div className="grid grid-cols-7">
                            {diasDireita.map((date, index) => {
                                if (!date) return <div key={index} />
                                return (
                                    <div className={`${(isSameDay(date, dataFim) && dataInicio && !isSameDay(dataInicio, dataFim)) ? 'bg-gray-200 rounded-r-[10px]' : (isSameDay(date, dataInicio) && dataFim && !isSameDay(dataInicio, dataFim)) ? 'bg-gray-200 rounded-l-[10px]' : ''}`}>
                                        <button key={index} onClick={() => handleSelectDay(date)} className={`flex justify-center items-center w-10 h-10 ${(isSelectedStart(date) || isSelectedEnd(date)) ? 'bg-principal text-white rounded-[10px] z-1' : (isInBetween(date)) ? 'bg-[#e8e4eb] rounded-[0px]' : 'hover:bg-[#e8e4eb] hover:rounded-[10px]'} hover:cursor-pointer`}>
                                            {date.getDate()}
                                        </button>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>

            </div>
        )
    }
}