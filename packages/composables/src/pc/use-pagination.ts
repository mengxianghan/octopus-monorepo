import type { SizeType } from 'antdv-next'
import type { Ref } from 'vue'
import { ref } from 'vue'
import { useResettableReactive } from '../common/use-resettable-reactive'

export interface Pagination {
  current: number
  pageSize: number
  total: number
  size: Exclude<SizeType, undefined>
  showTotal: ((total: number) => string)
  showSizeChanger: boolean
  pageSizeOptions: string[]
  hideOnSinglePage: boolean
}

interface UsePaginationOptions<
  D,
  S extends Record<string, any>,
> {
  listData?: D[]
  searchFormData?: S
  pagination?: Partial<Pagination>
}

/** PC 表格分页（配合 antdv-next Table 的 pagination 语义） */
export function usePagination<
  D extends Record<string, any>,
  S extends Record<string, any> = Record<string, any>,
>(options?: UsePaginationOptions<D, S>) {
  const loading = ref(false)
  const finish = ref(false)
  const error = ref(false)
  const [pagination, resetPaginationState] = useResettableReactive<Pagination>({
    current: 1,
    pageSize: 20,
    total: 0,
    size: 'middle',
    showTotal: total => `共 ${total} 条数据`,
    showSizeChanger: true,
    pageSizeOptions: ['10', '20', '50', '100'],
    hideOnSinglePage: true,
    ...(options?.pagination || {}),
  })
  // 显式标注 Ref 类型，避免 d.ts 生成器对泛型回退表达式推断出非法类型
  const searchFormData: Ref<S> = ref(options?.searchFormData || {} as S)
  const listData: Ref<D[]> = ref(options?.listData || [])

  function loadStart() {
    error.value = false
    finish.value = false
    loading.value = true
  }

  function loadEnd() {
    loading.value = false
  }

  function loadFinish() {
    loading.value = false
    error.value = false
    finish.value = true
  }

  function loadError() {
    loading.value = false
    finish.value = false
    error.value = true
  }

  function resetPagination() {
    resetPaginationState()
    listData.value = []
  }

  function refreshPagination(count: number = 1) {
    const { total, current, pageSize } = pagination
    const totalPage = Math.ceil((total - count) / pageSize)
    pagination.current = current > totalPage
      ? totalPage
      : current
  }

  return {
    loading,
    finish,
    error,
    loadStart,
    loadEnd,
    loadFinish,
    loadError,
    pagination,
    searchFormData,
    resetPagination,
    refreshPagination,
    listData,
  }
}
