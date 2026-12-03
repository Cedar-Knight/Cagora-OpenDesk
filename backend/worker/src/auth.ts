import { betterAuth } from 'better-auth'

export interface Bindings {
  DB: D1Database
  BETTER_AUTH_SECRET: string
  BETTER_AUTH_URL?: string
  DEMO_MODE?: string
}

export function createAuth(env: Bindings, url: string) {
  return betterAuth({
    appName: 'OpenDesk',
    baseURL: env.BETTER_AUTH_URL || new URL(url).origin,
    database: env.DB,
    secret: env.BETTER_AUTH_SECRET,
    emailAndPassword: { enabled: true, disableSignUp: env.DEMO_MODE === 'true' },
    advanced: { ipAddress: { ipAddressHeaders: ['cf-connecting-ip'] } },
    rateLimit: {
      enabled: true,
      storage: 'database',
      customRules: { '/sign-in/email': { window: 10, max: 8 } },
    },
  })
}
