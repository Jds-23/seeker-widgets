const AUTHORIZATION_FAILED_CODE = '-1'
const NOT_SIGNED_CODE = '-3'

function getErrorCode(error: unknown) {
  if (error !== null && typeof error === 'object' && 'code' in error) {
    return String(error.code)
  }

  return ''
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message
  }

  if (error !== null && typeof error === 'object' && 'message' in error) {
    return String(error.message)
  }

  return typeof error === 'string' ? error : ''
}

export function isWalletConnectionCanceled(error: unknown) {
  const code = getErrorCode(error)
  const message = getErrorMessage(error)

  return (
    code === 'ERROR_ASSOCIATION_CANCELLED' ||
    code === 'Session not established: Local association cancelled by user' ||
    message.includes('CancellationException') ||
    message.includes('Local association cancelled by user')
  )
}

export function isWalletNotFound(error: unknown) {
  return getErrorCode(error) === 'ERROR_WALLET_NOT_FOUND'
}

export function isWalletRequestDeclined(error: unknown) {
  return [AUTHORIZATION_FAILED_CODE, NOT_SIGNED_CODE].includes(getErrorCode(error))
}
