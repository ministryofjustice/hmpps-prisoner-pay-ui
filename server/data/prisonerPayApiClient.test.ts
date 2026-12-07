import nock from 'nock'
import type { AuthenticationClient } from '@ministryofjustice/hmpps-auth-clients'
import PrisonerPayApiClient from './prisonerPayApiClient'
import config from '../config'
import TestData from '../testutils/testData'
import { CreatePayStatusPeriodRequest } from '../@types/prisonerPayAPI/types'

describe('PrisonerPayApiClient', () => {
  let prisonerPayApiClient: PrisonerPayApiClient
  let mockAuthenticationClient: jest.Mocked<AuthenticationClient>

  beforeEach(() => {
    mockAuthenticationClient = {
      getToken: jest.fn().mockResolvedValue('test-system-token'),
    } as unknown as jest.Mocked<AuthenticationClient>

    prisonerPayApiClient = new PrisonerPayApiClient(mockAuthenticationClient)
  })

  afterEach(() => {
    if (!nock.isDone()) {
      nock.cleanAll()
      throw new Error('Not all nock interceptors were used!')
    }

    nock.abortPendingRequests()
    nock.cleanAll()
  })

  afterAll(() => {
    nock.restore()
  })

  describe('deleteFuturePayRate', () => {
    it('should delete the scheduled future pay rate using system authentication', async () => {
      const scope = nock(config.apis.prisonerPayApi.url).delete('/pay-rates/rate-123').reply(204)

      await prisonerPayApiClient.deleteFuturePayRate('rate-123')

      expect(scope.isDone()).toBe(true)
      expect(mockAuthenticationClient.getToken).toHaveBeenCalled()
    })
  })

  describe('patchPayStatusPeriod', () => {
    it('should make a PATCH request with the correct payload and return a pay status period', async () => {
      const payStatusId = '123'
      const updateRequest = {
        removeEndDate: false,
      }
      const mockPayStatusPeriod = TestData.PayStatusPeriod()

      nock(config.apis.prisonerPayApi.url)
        .patch(`/pay-status-periods/${payStatusId}`, updateRequest)
        .reply(200, mockPayStatusPeriod)

      const response = await prisonerPayApiClient.patchPayStatusPeriod(payStatusId, updateRequest)

      expect(response).toEqual(mockPayStatusPeriod)
      expect(mockAuthenticationClient.getToken).toHaveBeenCalled()
    })
  })

  describe('postPayStatusPeriod', () => {
    it('should make a POST request with the correct payload and return a pay status period', async () => {
      const createRequest = {
        prisonCode: 'PVI',
        prisonerNumber: 'A1234AA',
        type: 'LONG_TERM_SICK',
        startDate: '2025-08-12',
      } as CreatePayStatusPeriodRequest
      const mockPayStatusPeriod = TestData.PayStatusPeriod()

      nock(config.apis.prisonerPayApi.url).post('/pay-status-periods', createRequest).reply(201, mockPayStatusPeriod)

      const response = await prisonerPayApiClient.postPayStatusPeriod(createRequest)

      expect(response).toEqual(mockPayStatusPeriod)
      expect(mockAuthenticationClient.getToken).toHaveBeenCalled()
    })

    it('should handle validation errors', async () => {
      const createRequest = {
        prisonCode: '',
        prisonerNumber: '',
        type: 'LONG_TERM_SICK',
        startDate: '',
      } as CreatePayStatusPeriodRequest

      nock(config.apis.prisonerPayApi.url)
        .post('/pay-status-periods', createRequest)
        .reply(422, { message: 'Validation error' })

      await expect(prisonerPayApiClient.postPayStatusPeriod(createRequest)).rejects.toThrow()
    })
  })
})
