import PayType from '../@types/payTypes'
import { getAllPayTypes, getPayTypeBySlug } from './payTypeUtils'

describe('pay type utilities', () => {
  it('includes long-term sick in the available pay types', () => {
    expect(getPayTypeBySlug('long-term-sick')).toEqual({
      type: PayType.LONG_TERM_SICK,
      description: 'Long-term sick',
      slug: 'long-term-sick',
      dailyPayAmount: 65,
      summary: 'People who have been signed off sick for more than 4 weeks.',
    })
    expect(getAllPayTypes()).toContainEqual(getPayTypeBySlug('long-term-sick'))
  })

  it('includes short-term sick in the available pay types', () => {
    expect(getPayTypeBySlug('short-term-sick')).toEqual({
      type: PayType.SHORT_TERM_SICK,
      description: 'Short-term sick',
      slug: 'short-term-sick',
      dailyPayAmount: 65,
      summary: 'People who have been signed off sick for less than 4 weeks.',
    })
    expect(getAllPayTypes()).toContainEqual(getPayTypeBySlug('short-term-sick'))
  })

  it('includes retired in the available pay types', () => {
    expect(getPayTypeBySlug('retired')).toEqual({
      type: PayType.RETIRED,
      description: 'Retired',
      slug: 'retired',
      dailyPayAmount: 65,
      summary: 'People who are retired from activities due to age or medical retirement.',
    })
    expect(getAllPayTypes()).toContainEqual(getPayTypeBySlug('retired'))
  })
})
