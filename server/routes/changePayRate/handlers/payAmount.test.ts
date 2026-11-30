import { Request, Response } from 'express'
import PayAmountHandler from './payAmount'
import TestData from '../../../testutils/testData'
import OrchestratorService from '../../../services/orchestratorService'

jest.mock('../../../services/orchestratorService')

const orchestratorService = new OrchestratorService(null)
const currentRate = TestData.PayRates()[0]

describe('PayAmountHandler', () => {
  let handler: PayAmountHandler
  let req: Partial<Request>
  let res: Partial<Response>

  beforeEach(() => {
    handler = new PayAmountHandler(orchestratorService)
    req = {
      body: {
        payAmount: '1.00',
      },
      session: {},
    } as Partial<Request>
    res = {
      locals: {
        payType: {
          type: 'LONG_TERM_SICK',
          dailyPayAmount: 65,
          description: 'Long-term sick',
        },
        user: TestData.PrisonUser(),
      },
      render: jest.fn(),
      redirect: jest.fn(),
    }
    jest.mocked(orchestratorService.getPayRates).mockResolvedValue([currentRate])
  })

  describe('GET', () => {
    it('should render the correct view', async () => {
      await handler.GET(req as Request, res as Response)

      expect(res.render).toHaveBeenCalledWith('pages/changePayRate/pay-amount', {})
    })
  })

  describe('POST', () => {
    it('validates the amount for the selected pay type', async () => {
      res.locals.payType = { type: 'SHORT_TERM_SICK', description: 'Short-term sick', dailyPayAmount: 65 }
      req.body.payAmount = '3.25'
      jest
        .mocked(orchestratorService.getPayRates)
        .mockResolvedValueOnce([currentRate, { ...currentRate, type: 'SHORT_TERM_SICK', rate: 100 }])

      await handler.POST(req as Request, res as Response)

      expect(orchestratorService.getPayRates).toHaveBeenCalledWith('MDI')
      expect(res.redirect).toHaveBeenCalledWith('./set-change-date')
    })

    it('should redirect when validation passes', async () => {
      await handler.POST(req as Request, res as Response)

      expect(res.redirect).toHaveBeenCalledWith('./set-change-date')
      expect(res.render).not.toHaveBeenCalled()
    })

    it('should set session data when validation passes', async () => {
      await handler.POST(req as Request, res as Response)

      expect(req.session!.payAmount).toBe('1.00')
    })

    it.each([
      ['3.250', 'The new amount must be different to the current pay rate'],
      ['0.50', 'Long-term sick pay cannot be less than £0.65 per day'],
    ])('re-renders the form with the submitted amount and error for £%s', async (payAmount, text) => {
      req.body.payAmount = payAmount

      await handler.POST(req as Request, res as Response)

      expect(res.render).toHaveBeenCalledWith('pages/changePayRate/pay-amount', {
        errors: [{ href: '#payAmount', text }],
        payAmount,
      })
      expect(res.redirect).not.toHaveBeenCalled()
      expect(req.session!.payAmount).toBeUndefined()
    })

    it('allows the pending amount when it differs from the current rate', async () => {
      jest
        .mocked(orchestratorService.getPayRates)
        .mockResolvedValueOnce([{ ...currentRate, rate: 100, startDate: '2999-01-01' }, currentRate])

      await handler.POST(req as Request, res as Response)

      expect(res.redirect).toHaveBeenCalledWith('./set-change-date')
    })
  })
})
