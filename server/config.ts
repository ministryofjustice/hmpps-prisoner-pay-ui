import { AgentConfig } from '@ministryofjustice/hmpps-rest-client'

const production = process.env.NODE_ENV === 'production'

// Should the egress filter policy be adopted hmpps-wide
// this code might be able to be merged into the hmpps-rest-client instead
const buildProxyEnv = () => ({
  HTTP_PROXY: process.env.HTTP_PROXY,
  HTTPS_PROXY: process.env.HTTPS_PROXY,
  NO_PROXY: process.env.NO_PROXY,
  http_proxy: process.env.http_proxy,
  https_proxy: process.env.https_proxy,
  no_proxy: process.env.no_proxy,
})

class ProxyAwareAgentConfig extends AgentConfig {
  proxyEnv = buildProxyEnv()
}

const buildAgentConfig = (timeout: number) => new ProxyAwareAgentConfig(timeout)

function get<T>(name: string, fallback: T, options = { requireInProduction: false }): T | string {
  if (process.env[name]) {
    return process.env[name]
  }
  if (fallback !== undefined && (!production || !options.requireInProduction)) {
    return fallback
  }
  throw new Error(`Missing env var ${name}`)
}

const requiredInProduction = { requireInProduction: true }

const auditConfig = () => {
  const auditEnabled = get('AUDIT_ENABLED', 'false') === 'true'
  return {
    enabled: auditEnabled,
    queueUrl: get(
      'AUDIT_SQS_QUEUE_URL',
      'http://localhost:4566/000000000000/mainQueue',
      auditEnabled && requiredInProduction,
    ),
    serviceName: get('AUDIT_SERVICE_NAME', 'UNASSIGNED', auditEnabled && requiredInProduction),
    region: get('AUDIT_SQS_REGION', 'eu-west-2'),
  }
}

export default {
  buildNumber: get('BUILD_NUMBER', '1_0_0', requiredInProduction),
  productId: get('PRODUCT_ID', 'UNASSIGNED', requiredInProduction),
  gitRef: get('GIT_REF', 'xxxxxxxxxxxxxxxxxxx', requiredInProduction),
  branchName: get('GIT_BRANCH', 'xxxxxxxxxxxxxxxxxxx', requiredInProduction),
  production,
  https: process.env.NO_HTTPS === 'true' ? false : production,
  staticResourceCacheDuration: '1h',
  redis: {
    enabled: get('REDIS_ENABLED', 'false', requiredInProduction) === 'true',
    host: get('REDIS_HOST', 'localhost', requiredInProduction),
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_AUTH_TOKEN,
    tls_enabled: get('REDIS_TLS_ENABLED', 'false'),
  },
  session: {
    secret: get('SESSION_SECRET', 'app-insecure-default-session', requiredInProduction),
    expiryMinutes: Number(get('WEB_SESSION_TIMEOUT_IN_MINUTES', 120)),
  },
  apis: {
    hmppsAuth: {
      url: get('HMPPS_AUTH_URL', 'http://localhost:9090/auth', requiredInProduction),
      healthPath: '/health/ping',
      externalUrl: get('HMPPS_AUTH_EXTERNAL_URL', get('HMPPS_AUTH_URL', 'http://localhost:9090/auth')),
      timeout: {
        response: Number(get('HMPPS_AUTH_TIMEOUT_RESPONSE', 10000)),
        deadline: Number(get('HMPPS_AUTH_TIMEOUT_DEADLINE', 10000)),
      },
      agent: buildAgentConfig(Number(get('HMPPS_AUTH_TIMEOUT_RESPONSE', 10000))),
      agentConfig: buildAgentConfig(Number(get('HMPPS_AUTH_TIMEOUT_RESPONSE', 10000))),
      authClientId: get('AUTH_CODE_CLIENT_ID', 'clientid', requiredInProduction),
      authClientSecret: get('AUTH_CODE_CLIENT_SECRET', 'clientsecret', requiredInProduction),
      systemClientId: get('CLIENT_CREDS_CLIENT_ID', 'clientid', requiredInProduction),
      systemClientSecret: get('CLIENT_CREDS_CLIENT_SECRET', 'clientsecret', requiredInProduction),
    },
    tokenVerification: {
      url: get('TOKEN_VERIFICATION_API_URL', 'http://localhost:8100', requiredInProduction),
      healthPath: '/health/ping',
      timeout: {
        response: Number(get('TOKEN_VERIFICATION_API_TIMEOUT_RESPONSE', 5000)),
        deadline: Number(get('TOKEN_VERIFICATION_API_TIMEOUT_DEADLINE', 5000)),
      },
      agent: buildAgentConfig(Number(get('TOKEN_VERIFICATION_API_TIMEOUT_RESPONSE', 5000))),
      agentConfig: buildAgentConfig(Number(get('TOKEN_VERIFICATION_API_TIMEOUT_RESPONSE', 5000))),
      enabled: get('TOKEN_VERIFICATION_ENABLED', 'false') === 'true',
    },
    payOrchestratorApi: {
      url: get('PAY_ORCHESTRATOR_API_URL', 'http://localhost:8081', requiredInProduction),
      healthPath: '/health',
      timeout: {
        response: Number(get('PAY_ORCHESTRATOR_API_TIMEOUT_RESPONSE', 30000)),
        deadline: Number(get('PAY_ORCHESTRATOR_API_TIMEOUT_DEADLINE', 30000)),
      },
      agent: buildAgentConfig(Number(get('PAY_ORCHESTRATOR_API_TIMEOUT_RESPONSE', 30000))),
      agentConfig: buildAgentConfig(Number(get('PAY_ORCHESTRATOR_API_TIMEOUT_RESPONSE', 30000))),
    },
    prisonerPayApi: {
      url: get('PRISONER_PAY_API_URL', 'http://localhost:8081', requiredInProduction),
      healthPath: '/health',
      timeout: {
        response: Number(get('PRISONER_PAY_API_TIMEOUT_RESPONSE', 30000)),
        deadline: Number(get('PRISONER_PAY_API_TIMEOUT_DEADLINE', 30000)),
      },
      agent: buildAgentConfig(Number(get('PRISONER_PAY_API_TIMEOUT_RESPONSE', 30000))),
      agentConfig: buildAgentConfig(Number(get('PRISONER_PAY_API_TIMEOUT_RESPONSE', 30000))),
    },
    componentApi: {
      url: get('COMPONENT_API_URL', 'http://localhost:8099', requiredInProduction),
      healthPath: '/health',
      timeout: {
        response: Number(get('COMPONENT_TIMEOUT_RESPONSE', 10000)),
        deadline: Number(get('COMPONENT_TIMEOUT_DEADLINE', 10000)),
      },
      agent: buildAgentConfig(Number(get('COMPONENT_TIMEOUT_DEADLINE', 10000))),
      agentConfig: buildAgentConfig(Number(get('COMPONENT_TIMEOUT_DEADLINE', 10000))),
    },
    manageUsersApi: {
      url: get('MANAGE_USERS_API_URL', 'http://localhost:8088', requiredInProduction),
      healthPath: '/health/ping',
      timeout: {
        // Manage users API often has an internal 5s timeout with retry so we should give the retry a chance to work
        response: Number(get('MANAGE_USERS_API_TIMEOUT_RESPONSE', 12000)),
        deadline: Number(get('MANAGE_USERS_API_TIMEOUT_DEADLINE', 12000)),
      },
      agent: buildAgentConfig(Number(get('MANAGE_USERS_API_TIMEOUT_RESPONSE', 12000))),
      agentConfig: buildAgentConfig(Number(get('MANAGE_USERS_API_TIMEOUT_RESPONSE', 12000))),
    },
    prisonApi: {
      url: get('PRISON_API_URL', 'http://localhost:8080', requiredInProduction),
      healthPath: '/health/ping',
      timeout: {
        response: Number(get('PRISON_API_TIMEOUT_RESPONSE', 30000)),
        deadline: Number(get('PRISON_API_TIMEOUT_DEADLINE', 30000)),
      },
      agent: buildAgentConfig(Number(get('PRISON_API_TIMEOUT_RESPONSE', 30000))),
      agentConfig: buildAgentConfig(Number(get('PRISON_API_TIMEOUT_RESPONSE', 30000))),
    },
  },
  sqs: {
    audit: auditConfig(),
  },
  activitiesUiUrl: get(
    'ACTIVITIES_UI_URL',
    'https://activities-dev.prison.service.justice.gov.uk/activities',
    requiredInProduction,
  ),
  digitalPrisonServiceUrl: get('DIGITAL_PRISON_SERVICE_URL', 'http://localhost:3002', requiredInProduction),
  ingressUrl: get('INGRESS_URL', 'http://localhost:3000', requiredInProduction),
  environmentName: get('ENVIRONMENT_NAME', ''),
}
