import { stubFor } from './wiremock'

export default {
  stubUserCaseloads: () =>
    stubFor({
      request: {
        method: 'GET',
        urlPattern: '/users/me/caseloads',
      },
      response: {
        status: 200,
        headers: {
          'Content-Type': 'application/json;charset=UTF-8',
        },
        jsonBody: {
          username: 'john smith',
          active: true,
          accountType: 'GENERAL',
          activeCaseload: {
            id: 'MDI',
            name: 'Moorland (HMP)',
            function: '',
          },
          caseloads: [
            {
              id: 'MDI',
              name: 'Moorland (HMP)',
              function: '',
            },
          ],
        },
      },
    }),

  stubManageUsersHealthPing: (httpStatus = 200) =>
    stubFor({
      request: {
        method: 'GET',
        urlPattern: '/health/ping',
      },
      response: {
        status: httpStatus,
        headers: { 'Content-Type': 'application/json;charset=UTF-8' },
        jsonBody: { status: httpStatus === 200 ? 'UP' : 'DOWN' },
      },
    }),
}
