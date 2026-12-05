import { useState } from 'react'
import eyeClosedIcon from '../assets/icons/eye-closed.svg'
import eyeIcon from '../assets/icons/eye.svg'
import infoIcon from '../assets/icons/info.svg'

export function InputField({ onBlur, label, inputId, inputType, inputValue, inputOnChange, inputPlaceholder, errorVar, children }) {

  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const actualInputType = inputType === "password" ? isPasswordVisible ? "text" : "password" : inputType

  return (
    <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full">
      <label htmlFor={inputId} className="font-poppins font-medium leading-none relative shrink-0 text-[14px] text-black w-full">
        {label}
      </label>
      <div className='w-full flex items-center'>
        <input
          aria-invalid={!!errorVar}
          aria-describedby={errorVar ? `${inputId}-erro` : undefined}
          onBlur={onBlur}
          id={inputId}
          type={actualInputType}
          value={inputValue}
          onChange={inputOnChange}
          placeholder={inputPlaceholder}
          className={`bg-white border ${errorVar ? 'border-[#d93025]' : 'border-[#e5e5e5] focus:border-[#8d8d8d]'} border-solid font-poppins font-normal h-[48px] leading-none outline-none px-[16px] py-[10px] relative rounded-[8px] shrink-0 text-[#1f1f1f] text-[14px] w-full placeholder:text-[#909090]`}
        />
        {children}
        {inputType === "password" ? <button type="button" aria-label="Mostrar senha" aria-pressed={isPasswordVisible} onClick={() => setIsPasswordVisible(!isPasswordVisible)} className='absolute right-[24px] size-[24px] md:size-[28px] flex items-center justify-center cursor-pointer'> <img alt="" className="size-[16px] md:size-[20px]" src={isPasswordVisible ? eyeIcon : eyeClosedIcon} /> </button> : ""}
      </div>
      {errorVar && (
        <div className='flex flex-row gap-[8px] items-center'>
          <img src={infoIcon} alt="" className='size-[14px]'/>
          <p id={`${inputId}-erro`} role="alert" className="font-poppins font-normal text-[12px] text-[#d93025]">{errorVar}</p>
        </div>
      )}
    </div>
  )
}