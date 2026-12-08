import { setupServer } from 'msw/node'

/** MSW: mockuje backend na úrovni sítě, takže API klient a hooky v testech běží doopravdy. */
export const server = setupServer()
export const API = 'http://localhost:8080'
