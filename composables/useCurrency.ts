export const useCurrency = () => {
  const formatCurrency = (amount: number | string | null | undefined): string => {
    if (amount === null || amount === undefined || amount === '') return '0'
    const num = typeof amount === 'string' ? parseFloat(amount.replace(/,/g, '')) : amount
    if (isNaN(num)) return '0'
    return new Intl.NumberFormat('id-ID').format(num)
  }

  const parseCurrency = (value: string | number): number => {
    if (typeof value === 'number') return value
    if (!value) return 0
    // Remove all non-digit characters (periods are thousands separators in id-ID format, not decimals)
    const cleaned = value.toString().replace(/[^\d]/g, '')
    const parsed = parseFloat(cleaned)
    return isNaN(parsed) ? 0 : parsed
  }

  const formatInput = (value: string | number): string => {
    const num = parseCurrency(value)
    return formatCurrency(num)
  }

  return {
    formatCurrency,
    parseCurrency,
    formatInput
  }
}

