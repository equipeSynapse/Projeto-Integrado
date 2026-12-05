import { Loader2 } from "lucide-react"

/**
 * Renderiza um botão reutilizável com variantes visuais (`cta`, `text` e `second`),
 * suporte a estado desabilitado e exibição de spinner com texto de carregamento
 * durante operações assíncronas.
 */
export default function Button({ variant, children, className, onClick, loading, loadingText, disabled, type, ...props }) {
    const variantStyles = {
        cta: 'px-[24px] py-[12px] bg-principal flex justify-center items-center text-[14px] gap-[12px] rounded-[50px] w-fit font-medium font-poppins text-white hover:bg-[#482064] hover:cursor-pointer',
        text: 'px-[24px] py-[12px] flex justify-center items-center gap-[12px] text-[14px] text-principal rounded-[50px] w-fit font-medium font-poppins hover:bg-[rgba(60,64,67,0.06)] hover:cursor-pointer',
        second: 'px-[24px] py-[12px] border-1 border-[#e5e5e5] flex justify-center items-center gap-[12px] text-[14px] w-fit rounded-[50px] font-medium font-poppins hover:bg-[rgba(60,64,67,0.06)] hover:cursor-pointer'
    }

    const loadingStyles = loading
        ? `!cursor-wait ${variant === 'cta' ? '!bg-[#C8B8D4] hover:!bg-[#C8B8D4]' : ''}`
        : ''

    return (
        <button
            {...props}
            type={type}
            onClick={onClick}
            disabled={disabled || loading}
            aria-busy={loading ? true : undefined}
            className={`
                ${variant ? variantStyles[variant] : variantStyles['text']} 
                ${disabled ? 'disabled:bg-disabled disabled:hover:bg-disabled disabled:hover:cursor-not-allowed' : ''} 
                ${loadingStyles}
                ${className || ''}`}
        >

            {loading ? (
                <>
                    <Loader2
                        className="animate-spin size-[18px]"
                        aria-hidden="true"
                    />
                    <span>{loadingText || 'Carregando...'}</span>
                </>
            ) : (
                children
            )}
        </button>
    )
}