import { Request, Response } from 'express'
import { format, parse } from 'date-fns'
import CheckPayRateHandler from './checkPayRate'
import TestData from '../../../testutils/testData'
import OrchestratorService from '../../../services/orchestratorService'
import PrisonerPayService from '../../../services/prisonerPayService'
import * as auditUtils from '../../../utils/auditUtils'

jest.mock('../../../services/prisonerPayService')
jest.mock('../../../services/orchestratorService')
jest.mock('../../../utils/auditUtils')

const prisonerPayService = new PrisonerPayService(null)
const orchestratorService = new OrchestratorService(null)
const currentRate = TestData.PayRates()[0]

describe('CheckPayRateHandler', () => {
  let handler: CheckPayRateHandler
  let req: Partial<Request>
  let res: Partial<Response>

  beforeEach(() => {
    handler = new CheckPayRateHandler(prisonerPayService, orchestratorService)
    req = {
      session: {
        payAmount: '1.00',
        selectedDate: '15/08/2024',
      },
    } as Partial<Request>
    res = {
      locals: {
        payType: {
          type: 'LONG_TERM_SICK',
          dailyPayAmount: 0.65,
          description: 'Long-term sick',
        },
        user: TestData.PrisonUser(),
      },
      render: jest.fn(),
      redirectWithSuccess: jest.fn(),
    }

    jest.mocked(prisonerPayService.patchPayRate).mockClear()
    jest.mocked(orchestratorService.getPayRates).mockResolvedValue([currentRate])

    jest.mocked(auditUtils.auditPageView).mockResolvedValue(undefined)
    jest.mocked(auditUtils.auditPageAction).mockResolvedValue(undefined)
  })

  describe('GET', () => {
    it('should render the correct view with parsed date', async () => {
      await handler.GET(req as Request, res as Response)

      const expectedDate = parse('15/08/2024', 'dd/MM/yyyy', new Date())

      expect(res.render).toHaveBeenCalledWith('pages/changePayRate/check-pay-rate', {
        payAmount: 100,
        selectedDate: expectedDate,
      })
    })
  })

  describe('POST', () => {
    it.each([
      ['0.65', 65],
      ['1.13', 113],
      ['2.00', 200],
    ])('sends %s pounds to the API as %i pence', async (payAmount, rate) => {
      req.session!.payAmount = payAmount
      await handler.POST(req as Request, res as Response)
      expect(prisonerPayService.patchPayRate).toHaveBeenCalledWith(currentRate.id, expect.objectContaining({ rate }))
    })

    it('should call patchPayRate with correct parameters', async () => {
      await handler.POST(req as Request, res as Response)

      expect(prisonerPayService.patchPayRate).toHaveBeenCalledWith(currentRate.id, {
        startDate: '2024-08-15',
        rate: 100,
      })
    })

    it('replaces the scheduled rate for the selected pay type rather than creating another change', async () => {
      const scheduledRate = { ...currentRate, id: 'scheduled-rate-id', startDate: '2999-01-02' }
      req.session!.selectedDate = '01/01/2999'
      jest
        .mocked(orchestratorService.getPayRates)
        .mockResolvedValueOnce([
          { ...scheduledRate, id: 'other-pay-type-id', type: 'SHORT_TERM_SICK', startDate: '2999-01-01' },
          currentRate,
          scheduledRate,
        ])

      await handler.POST(req as Request, res as Response)

      expect(orchestratorService.getPayRates).toHaveBeenCalledWith('MDI')
      expect(prisonerPayService.patchPayRate).toHaveBeenCalledTimes(1)
      expect(prisonerPayService.patchPayRate).toHaveBeenCalledWith(scheduledRate.id, {
        startDate: '2999-01-01',
        rate: 100,
      })
    })

    it('should redirect with success message after processing', async () => {
      await handler.POST(req as Request, res as Response)

      const expectedDate = parse('15/08/2024', 'dd/MM/yyyy', new Date())
      const successMessage = `You've updated the pay for Long-term sick. The change will take effect from ${format(expectedDate, 'd MMMM yyyy')}.`

      expect(res.redirectWithSuccess).toHaveBeenCalledWith('../../pay-rates', 'Pay rate updated', successMessage)
    })
  })
})
