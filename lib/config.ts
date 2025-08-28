export const config = {
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
    endpoints: {
      health: '/api/health',
      invoice: {
        validate: '/api/invoice/validate',
        sample: '/api/invoice/sample'
      }
    }
  },
  app: {
    name: 'Pharmacy Data Solutions',
    version: '1.0.0'
  }
} as const
