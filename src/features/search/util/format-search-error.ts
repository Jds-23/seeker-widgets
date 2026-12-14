export function formatSearchError({ message }: Error) {
  if (message.startsWith('Rate limit')) {
    return 'Too many searches right now. Wait a minute, then try again.'
  }
  if (message.startsWith('The network is too slow')) {
    return 'The network is too slow right now.'
  }
  if (message.startsWith('CoinGecko')) {
    return 'Coin data isn’t available right now. Try again in a minute.'
  }
  return 'Check your internet connection, then try again.'
}
