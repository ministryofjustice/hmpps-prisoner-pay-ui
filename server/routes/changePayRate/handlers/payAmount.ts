import { Request, Response } from 'express'
import OrchestratorService from '../../../services/orchestratorService'
import { getCurrentAndScheduledPayRates } from '../../../utils/payTypeUtils'
import validateForm from './payAmountValidation'

export default class PayAmountHandler {
  constructor(private readonly orchestratorService: OrchestratorService) {}

  GET = async (req: Request, res: Response) => {
    return res.render('pages/changePayRate/pay-amount', {})
  }

  POST = async (req: Request, res: Response) => {
    const { payAmount } = req.body
    const { payType, user } = res.locals
    const payRates = await this.orchestratorService.getPayRates(user.activeCaseLoadId)
    const { currentRate } = getCurrentAndScheduledPayRates(payRates, payType.type)

    const errors = validateForm({ payAmount }, payType.dailyPayAmount, payType.description, currentRate?.rate)

    if (errors) {
      return res.render('pages/changePayRate/pay-amount', { errors: [errors], payAmount })
    }

    req.session!.payAmount = payAmount

    return res.redirect('./set-change-date')
  }
}
