/**
 * 渲染公式（依赖页面 MathJax 约定）
 */
export function renderFormula(): void {
  (window as any).MathJax?.typeset?.()
}
