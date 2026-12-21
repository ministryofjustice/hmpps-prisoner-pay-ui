import { format } from 'date-fns'
import PayType from '../@types/payTypes'
import type { PayRate } from '../@types/payOrchestratorAPI/types'

const payTypes = [
  {
    type: PayType.LONG_TERM_SICK,
    description: 'Long-term sick',
    slug: 'long-term-sick',
    dailyPayAmount: 65,
  },
  {
    type: PayType.SHORT_TERM_SICK,
    description: 'Short-term sick',
    slug: 'short-term-sick',
    dailyPayAmount: 65,
  },
  {
    type: PayType.RETIRED,
    description: 'Retired',
    slug: 'retired',
    dailyPayAmount: 65,
  },
]

// TODO: Change from hardcoded list to handle types from the api.
export const getPayTypeBySlug = (slug: string) => {
  return payTypes.find(payType => payType.slug === slug)
}

export const getAllPayTypes = () => {
  return payTypes
}

export const getCurrentAndScheduledPayRates = (payRates: PayRate[], type: PayType) => {
  const today = format(new Date(), 'yyyy-MM-dd')
  const rates = payRates.filter(rate => rate.type === type)
  const currentRate = rates
    .filter(rate => rate.startDate <= today)
    .sort((first, second) => second.startDate.localeCompare(first.startDate))[0]
  const scheduledRate = rates
    .filter(rate => rate.startDate > today)
    .sort((first, second) => first.startDate.localeCompare(second.startDate))[0]

  return { currentRate, scheduledRate }
}
