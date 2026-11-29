import gerarMatrizDias from '../utils/gerarMatrizDias';
import { format, addMonths, isSameDay, isBefore, isWithinInterval } from 'date-fns';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ptBR } from 'date-fns/locale';
import { useState } from 'react';
import closeModal from '../utils/closeModal';
import Button from './Button';
import { SHEET_HANDLE } from '../utils/overlayClasses';

const RANGE_BG = 'bg-[#e8e4eb]';

export default function useDateRangePicker({ onClickX, onAplicar, onLimpar }) {
    closeModal(onClickX)

    const [dataAtual, setDataAtual] = useState(new Date())

    const [dataInicio, setDataInicio] = useState(null)
    const [dataFim, setDataFim] = useState(null)

    const mesAnterior = () => setDataAtual(prev => addMonths(prev, -1));
    const mesSeguinte = () => setDataAtual(prev => addMonths(prev, 1));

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

    const rangeOrdered = () => {
        if (!dataInicio || !dataFim) return null;
        if (isBefore(dataFim, dataInicio)) return { start: dataFim, end: dataInicio };
        return { start: dataInicio, end: dataFim };
    }

    const hasRange = () => {
        const range = rangeOrdered();
        return range && !isSameDay(range.start, range.end);
    }

    const isSelectedStart = (date) => dataInicio && isSameDay(date, dataInicio)
    const isSelectedEnd = (date) => dataFim && isSameDay(date, dataFim)

    const isInBetween = (date) => {
        const range = rangeOrdered();
        if (!range || isSameDay(range.start, range.end)) return false;
        return isWithinInterval(date, { start: range.start, end: range.end })
            && !isSameDay(date, range.start)
            && !isSameDay(date, range.end);
    }

    const diasEsquerda = gerarMatrizDias(dataAtual);
    const diasDireita = gerarMatrizDias(addMonths(dataAtual, 1))

    function handleLimpar() {
        setDataInicio(null)
        setDataFim(null)
        onLimpar?.()
    }

    function handleAplicar() {
        onAplicar?.(dataInicio, dataFim)
    }

    const cellClass = (date) => {
        const start = isSelectedStart(date);
        const end = isSelectedEnd(date);
        const mid = isInBetween(date);
        const range = hasRange();

        if (mid) return RANGE_BG;
        if (start && range) return `${RANGE_BG} rounded-l-[10px]`;
        if (end && range) return `${RANGE_BG} rounded-r-[10px]`;
        return '';
    }

    const dayButtonClass = (date) => {
        const start = isSelectedStart(date);
        const end = isSelectedEnd(date);
        const mid = isInBetween(date);

        if (start || end) {
            return 'bg-principal text-white rounded-[10px] relative z-[1]';
        }
        if (mid) {
            return 'text-[#3c4043]';
        }
        return 'hover:bg-[#e8e4eb] hover:rounded-[10px]';
    }

    const renderMes = (baseDate, dias, { showPrev, showNext }) => (
        <div className="p-2 lg:p-[28px] bg-white">
            <div className="flex items-center justify-between mb-[12px]">
                {showPrev
                    ? <button type="button" onClick={mesAnterior} className="flex items-center hover:cursor-pointer" aria-label="Ir para mês anterior"> <ChevronLeft size="18px" /> </button>
                    : <div />}
                <span className="font-semibold capitalize"> {format(baseDate, 'MMMM yyyy', { locale: ptBR })} </span>
                {showNext
                    ? <button type="button" onClick={mesSeguinte} className="flex items-center hover:cursor-pointer" aria-label="Ir para mês seguinte"> <ChevronRight size="18px" /> </button>
                    : <div />}
            </div>

            <div className="weekdays grid grid-cols-7">
                {['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'].map((day, index) => (
                    <span key={index} className="flex justify-center items-center size-9 lg:size-10 text-[11px] lg:text-[14px]"> {day} </span>
                ))}
            </div>

            <div className="grid grid-cols-7">
                {dias.map((date, index) => {
                    if (!date) return <div key={index} />
                    return (
                        <div
                            key={index}
                            className={`flex w-full items-center justify-center ${cellClass(date)}`}
                        >
                            <button
                                type="button"
                                onClick={() => handleSelectDay(date)}
                                className={`flex justify-center items-center size-9 lg:size-10 hover:cursor-pointer ${dayButtonClass(date)}`}
                            >
                                {date.getDate()}
                            </button>
                        </div>
                    )
                })}
            </div>
        </div>
    )

    return {
        dataInicio,
        setDataInicio,
        dataFim,
        setDataFim,
        ComponenteDate: (
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Selecionar período"
                className="flex w-full max-h-[90vh] flex-col gap-3 overflow-y-auto rounded-t-2xl border border-[#e5e5e5] bg-white p-4 font-poppins shadow-lg lg:max-h-none lg:w-[720px] lg:rounded-[16px] lg:p-[28px] lg:gap-[12px]"
            >
                <div className={SHEET_HANDLE} aria-hidden="true" />
                <div className="flex w-full items-center justify-between">
                    <span className="text-[18px] font-semibold font-bricolage text-[#3c4043] lg:sr-only"> Período </span>
                    <button type="button" onClick={onClickX} aria-label="Fechar modal de seletor de data" className="ml-auto">
                        <X className="size-[18px] hover:cursor-pointer" />
                    </button>
                </div>

                <div className="flex flex-col lg:flex-row">
                    {renderMes(dataAtual, diasEsquerda, { showPrev: true, showNext: true })}
                    <div className="hidden lg:block">
                        {renderMes(addMonths(dataAtual, 1), diasDireita, { showPrev: false, showNext: true })}
                    </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-[#e5e5e5] pt-4">
                    <Button type="button" variant="second" className="shrink-0 !border-0 text-principal" onClick={handleLimpar}>
                        Limpar
                    </Button>
                    <Button type="button" variant="cta" className="shrink-0" onClick={handleAplicar}>
                        Aplicar filtro
                    </Button>
                </div>
            </div>
        )
    }
}
