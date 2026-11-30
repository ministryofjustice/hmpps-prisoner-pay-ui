import { Request, Response } from 'express'
import { getAllPayTypes, getCurrentAndScheduledPayRates } from '../../../utils/payTypeUtils'
import OrchestratorService from '../../../services/orchestratorService'
import { auditPageView } from '../../../utils/auditUtils'
import { Page } from '../../../services/auditService'

export default class PayRatesHandler {
  constructor(private readonly orchestratorService: OrchestratorService) {}

  GET = async (req: Request, res: Response) => {
    const { activeCaseLoadId } = res.locals.user
    const payTypes = getAllPayTypes()
    const paySummary = await this.orchestratorService.getUnendedPayStatusPeriods(activeCaseLoadId)
    const payRates = await this.orchestratorService.getPayRates(activeCaseLoadId)
    const payTypeData = payTypes.map(payType => {
      const records = paySummary.filter(period => period.type === payType.type)
      const { currentRate, scheduledRate } = getCurrentAndScheduledPayRates(payRates, payType.type)
      return {
        ...payType,
        numberOfPrisoners: records.length,
        currentRate: currentRate?.rate,
        scheduledRate: scheduledRate && {
          id: scheduledRate.id,
          rate: scheduledRate.rate,
          startDate: scheduledRate.startDate,
        },
      }
    })

    await auditPageView(req, Page.PAY_RATES, { payTypeData })

    return res.render('pages/dashboard/pay-rates', {
      payTypes: payTypeData,
    })
  }
}
