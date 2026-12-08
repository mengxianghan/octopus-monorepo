import type { FieldRule, FormInstance } from 'vant'
import type { Ref } from 'vue'
import { showToast } from 'vant'
import { ref } from 'vue'
import { useResettableRef } from '../common/use-resettable-ref'

interface UseFormOptions<D, R> {
  formData: D
  formRecord?: R
  formRules?: Record<string, FieldRule[]>
}

interface FormErrorInfo {
  errors: Array<{ message: string }>
}

interface UseFormReturn<D, R> {
  formRecord: Ref<R | null>
  formData: Ref<D>
  formRules: Ref<Record<string, FieldRule[]> | null>
  formLoading: Ref<boolean>
  formRef: Ref<FormInstance | undefined>
  showFormLoading: () => void
  hideFormLoading: () => void
  resetForm: () => void
  onFailed: (errorInfo: FormErrorInfo | undefined) => void
}

export function useForm<
  D extends Record<string, any>,
  R extends Record<string, any> = Record<string, any>,
>(options: UseFormOptions<D, R>): UseFormReturn<D, R> {
  const [formData, resetFormData] = useResettableRef<D>(options.formData)
  const [formRecord, resetFormRecord] = useResettableRef<R | null>(options?.formRecord || null)
  const formRules = ref<Record<string, FieldRule[]> | null>(options?.formRules || null)
  const formLoading = ref(false)
  const formRef = ref<FormInstance>()

  function showFormLoading() {
    formLoading.value = true
  }

  function hideFormLoading() {
    formLoading.value = false
  }

  function resetForm() {
    resetFormData()
    resetFormRecord()
    formRef.value?.resetValidation()
  }

  function onFailed(errorInfo: FormErrorInfo | undefined) {
    const errors = errorInfo?.errors
    if (errors && errors.length > 0) {
      showToast(errors[0].message)
    }
  }

  return {
    formRecord,
    formData,
    formRules,
    formLoading,
    formRef,
    showFormLoading,
    hideFormLoading,
    resetForm,
    onFailed,
  }
}
