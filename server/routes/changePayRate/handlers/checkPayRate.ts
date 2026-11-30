import { format, parse } from 'date-fns'
import { Request, Response } from 'express'
import createError from 'http-errors'
import PrisonerPayService from '../../../services/prisonerPayService'
import OrchestratorService from '../../../services/orchestratorService'
import { Action, Page, SubjectType } from '../../../services/auditService'
import { poundsToPence } from '../../../utils/currencyUtils'
import { auditPageAction } from '../../../utils/auditUtils'
import { getCurrentAndScheduledPayRates } from '../../../utils/payTypeUtils'

export default class CheckPayRateHandler {
  constructor(
    private readonly prisonerPayService: PrisonerPayService,
    private readonly orchestratorService: OrchestratorService,
  ) {}

  GET = async (req: Request, res: Response) => {
    const { payAmount, selectedDate } = req.session!
    return res.render('pages/changePayRate/check-pay-rate', {
      payAmount: poundsToPence(Number(payAmount)),
      selectedDate: parse(selectedDate, 'dd/MM/yyyy', new Date()),
    })
  }

  POST = async (req: Request, res: Response) => {
    const { selectedDate, payAmount } = req.session!
    const { payType, user } = res.locals
    const parsedDate = parse(selectedDate, 'dd/MM/yyyy', new Date())
    const payRates = await this.orchestratorService.getPayRates(user.activeCaseLoadId)
    const { currentRate, scheduledRate } = getCurrentAndScheduledPayRates(payRates, payType.type)
    const rateToUpdate = scheduledRate ?? currentRate
    if (!rateToUpdate) throw createError(404, 'Pay rate not found')

    await this.prisonerPayService.patchPayRate(rateToUpdate.id, {
      startDate: format(parsedDate, 'yyyy-MM-dd'),
      rate: poundsToPence(Number(payAmount)),
    })

    await auditPageAction(
      req,
      Page.CHECK_CONFIRM_PAY,
      Action.EDIT_PAY_RATE,
      {
        payType: payType.type,
        payAmount,
        effectiveDate: format(parsedDate, 'yyyy-MM-dd'),
      },
      SubjectType.NOT_APPLICABLE,
    )

    const successMessage = `You've updated the pay for ${payType.description}. The change will take effect from ${format(parsedDate, 'd MMMM yyyy')}.`
    return res.redirectWithSuccess('../../pay-rates', 'Pay rate updated', successMessage)
  }
}
