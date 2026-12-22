import { reactive } from 'vue'
import type { Rule } from '~/utils/validators'

type Rules<T> = { [K in keyof T]?: Rule<T[K]>[] }
type Errors<T> = { [K in keyof T]?: string }

// İstemci taraflı form doğrulama: kurallar utils/validators.ts içindedir
export function useFormValidation<T extends Record<string, unknown>>(initial: T, rules: Rules<T>) {
  const values = reactive({ ...initial }) as T
  const errors = reactive<Errors<T>>({}) as Errors<T>

  function validateField<K extends keyof T>(field: K): boolean {
    for (const rule of rules[field] ?? []) {
      const result = rule(values[field])
      if (result !== true) { errors[field] = result; return false }
    }
    delete errors[field]
    return true
  }

  function validate(): boolean {
    let valid = true
    for (const field of Object.keys(rules) as (keyof T)[]) {
      if (!validateField(field)) valid = false
    }
    return valid
  }

  function reset() {
    Object.assign(values, initial)
    for (const k of Object.keys(errors)) delete errors[k as keyof T]
  }

  return { values, errors, validateField, validate, reset }
}
