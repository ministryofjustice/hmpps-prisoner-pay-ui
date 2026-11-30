import { RequestHandler, Router } from 'express'
import type { Services } from '../../services'
import PayAmountHandler from './handlers/payAmount'
import CancelRateChangeHandler from './handlers/cancelRateChange'
import CheckPayRateHandler from './handlers/checkPayRate'
import SetChangeDateHandler from './handlers/setChangeDate'
import setPayType from '../../middleware/setPayType'

export default function Index(services: Services): Router {
  const router = Router({ mergeParams: true })
  const get = (path: string, handler: RequestHandler) => router.get(path, handler)
  const post = (path: string, handler: RequestHandler) => router.post(path, handler)

  router.use(setPayType)

  const payAmountHandler = new PayAmountHandler(services.orchestratorService)
  get('/pay-amount', payAmountHandler.GET)
  post('/pay-amount', payAmountHandler.POST)

  const setChangeDateHandler = new SetChangeDateHandler()
  get('/set-change-date', setChangeDateHandler.GET)
  post('/set-change-date', setChangeDateHandler.POST)

  const checkPayRateHandler = new CheckPayRateHandler(services.prisonerPayService, services.orchestratorService)
  get('/check-pay-rate', checkPayRateHandler.GET)
  post('/check-pay-rate', checkPayRateHandler.POST)

  const cancelRateChangeHandler = new CancelRateChangeHandler(services.orchestratorService, services.prisonerPayService)
  get('/:rateId/cancel-rate-change', cancelRateChangeHandler.GET)
  post('/:rateId/cancel-rate-change', cancelRateChangeHandler.POST)

  return router
}
