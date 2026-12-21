import PayType from '../@types/payTypes'
import getStatusDefinition from '.'

describe('getStatusDefinition', () => {
  it('returns the retirement registration content', () => {
    const status = getStatusDefinition(PayType.RETIRED)

    expect(status.startDate.question({ prisonerName: 'Alex Smith' })).toBe(
      'When is the first day of Alex Smith’s retirement?',
    )
    expect(status.endDate.question({ prisonerName: 'Alex Smith' })).toBe(
      'Do you want to set how long Alex Smith will receive retirement pay for?',
    )
    expect(status.lastDay.question({ prisonerName: 'Alex Smith' })).toBe(
      'When is the last day Alex Smith will receive retirement pay?',
    )
    expect(status.check.confirmButtonText).toBe('Confirm and add to retired')
    expect(status.confirmation.titleText).toBe('Retirement confirmed')
    expect(
      status.confirmation.text({ prisonerName: 'Alex Smith', prisonerNumber: 'A1234BC', startDateText: 'today' }),
    ).toBe('Alex Smith (A1234BC) will receive retirement pay from today')
  })
})
