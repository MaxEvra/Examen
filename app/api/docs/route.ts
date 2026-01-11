import { ApiReference } from '@scalar/nextjs-api-reference'

const config = {
  spec: {
    url: '/api/spec',
  },
  theme: 'default',
}

export const GET = ApiReference(config)
