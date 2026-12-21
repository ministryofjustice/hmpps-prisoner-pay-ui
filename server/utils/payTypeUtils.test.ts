import PayType from '../@types/payTypes'
import { getAllPayTypes, getPayTypeBySlug } from './payTypeUtils'

describe('pay type utilities', () => {
  it('includes retired in the available pay types', () => {
    expect(getPayTypeBySlug('retired')).toEqual({
      type: PayType.RETIRED,
      description: 'Retired',
      slug: 'retired',
      dailyPayAmount: 65,
    })
    expect(getAllPayTypes()).toContainEqual(getPayTypeBySlug('retired'))
  })
})
