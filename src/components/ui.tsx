import { useId } from 'react'
import type { ReactNode } from 'react'
import { Check, ChevronDown } from 'lucide-react'

const BASE =
    'w-full rounded-lg border px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400'

const estado = (lleno: boolean) =>
    lleno ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-white'

function Etiqueta({
    htmlFor,
    lleno,
    children,
}: {
    htmlFor?: string
    lleno: boolean
    children: ReactNode
}) {
    return (
        <label
            htmlFor={htmlFor}
            className="mb-1 flex items-center justify-between text-xs font-medium text-slate-600"
        >
            {children}
            {lleno && <Check className="animate-pop size-3.5 text-emerald-500" />}
        </label>
    )
}

export function TextField({
    label,
    value,
    onChange,
    placeholder,
}: {
    label: string
    value: string
    onChange: (v: string) => void
    placeholder?: string
}) {
    const id = useId()
    const lleno = value.trim() !== ''
    return (
        <div>
            <Etiqueta htmlFor={id} lleno={lleno}>
                {label}
            </Etiqueta>
            <input
                id={id}
                type="text"
                value={value}
                placeholder={placeholder}
                autoComplete="off"
                spellCheck={false}
                onChange={(e) => onChange(e.target.value)}
                className={`${BASE} ${estado(lleno)}`}
            />
        </div>
    )
}

export function SelectField({
    label,
    value,
    onChange,
    placeholder = 'Seleccionar…',
    disabled,
    children,
}: {
    label: string
    value: string
    onChange: (v: string) => void
    placeholder?: string
    disabled?: boolean
    children: ReactNode
}) {
    const id = useId()
    const lleno = value !== ''
    return (
        <div>
            <Etiqueta htmlFor={id} lleno={lleno}>
                {label}
            </Etiqueta>
            <div className="relative">
                <select
                    id={id}
                    value={value}
                    disabled={disabled}
                    onChange={(e) => onChange(e.target.value)}
                    className={`${BASE} ${estado(lleno)} appearance-none pr-9`}
                >
                    <option value="">{placeholder}</option>
                    {children}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            </div>
        </div>
    )
}

export function ChoiceGroup<T extends string>({
    label,
    options,
    value,
    onChange,
    optionStyles = {},
}: {
    label: string
    options: readonly T[]
    value: T | ''
    onChange: (v: T | '') => void
    optionStyles?: Record<string, string>
}) {
    return (
        <div role="radiogroup" aria-label={label}>
            <Etiqueta lleno={value !== ''}>{label}</Etiqueta>
            <div className="flex flex-wrap gap-2">
                {options.map((op) => {
                    const activo = value === op
                    return (
                        <button
                            key={op}
                            type="button"
                            role="radio"
                            aria-checked={activo}
                            onClick={() => onChange(activo ? '' : op)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition active:scale-[0.98] ${activo
                                    ? (optionStyles[op] || 'border-blue-600 bg-blue-600 text-white shadow-sm')
                                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                                }`}
                        >
                            {activo && <Check className="animate-pop size-3.5" />}
                            {op}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

export function Panel({
    titulo,
    icono,
    children,
}: {
    titulo: string
    icono: ReactNode
    children: ReactNode
}) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
                <span className="text-blue-600">{icono}</span>
                {titulo}
            </h3>
            {children}
        </section>
    )
}