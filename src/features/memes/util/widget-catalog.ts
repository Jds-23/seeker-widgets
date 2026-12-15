import type { ImageSourcePropType } from 'react-native'

import { ALERTS_URL } from '@/features/alerts/data-access/alerts-api'
import { PRICE_ALERT_WIDGET_NAME } from '@/features/alerts/widget/price-alert-widget'
import { LAUNCH_BOARD_WIDGET_NAME } from '@/features/memes/widget/launch-board-widget'
import { TRENDING_WIDGET_NAME } from '@/features/memes/widget/trending-widget'
import { WINNERS_WIDGET_NAME } from '@/features/memes/widget/winners-widget'
import { FRONT_PAGE_WIDGET_NAME } from '@/features/news/widget/front-page-widget'
import { BIG_WALLETS_WIDGET_NAME } from '@/features/whales/widget/big-wallets-widget'

interface WidgetCatalogEntry {
  aspectRatio: number
  description: string
  name: string
  preview: ImageSourcePropType
  previewLabel: string
  title: string
}

// Big Wallets is the hero, so it comes first in onboarding and the Widgets tab.
export const WIDGETS: WidgetCatalogEntry[] = [
  {
    aspectRatio: 600 / 572,
    description: 'Coins that big wallets bought in the last hour.',
    name: BIG_WALLETS_WIDGET_NAME,
    preview: require('@/assets/widget-preview/big-wallets.png'),
    previewLabel: 'Big Wallets widget with three coins sized by how much big wallets bought',
    title: 'Big Wallets',
  },
  {
    aspectRatio: 600 / 572,
    description: 'The four hottest Solana memes right now.',
    name: TRENDING_WIDGET_NAME,
    preview: require('@/assets/widget-preview/trending.png'),
    previewLabel: 'Trending widget with four coins and how far each moved in 24 hours',
    title: 'Trending',
  },
  {
    aspectRatio: 600 / 572,
    description: 'The day’s three biggest gains.',
    name: WINNERS_WIDGET_NAME,
    preview: require('@/assets/widget-preview/winners.png'),
    previewLabel: 'Winners widget with the day’s top three coins on a podium',
    title: 'Winners',
  },
  ...(ALERTS_URL
    ? [
        {
          aspectRatio: 600 / 373,
          description: 'Name a price, and watch your coin walk to it.',
          name: PRICE_ALERT_WIDGET_NAME,
          preview: require('@/assets/widget-preview/price-alert.png'),
          previewLabel: 'Price Alert widget with a coin on its way to the price you picked',
          title: 'Price Alert',
        },
      ]
    : []),
  {
    aspectRatio: 600 / 572,
    description: 'The top Solana story, and what SOL did after it.',
    name: FRONT_PAGE_WIDGET_NAME,
    preview: require('@/assets/widget-preview/front-page.png'),
    previewLabel: 'Front Page widget with a Solana headline and a SOL price chart',
    title: 'Front Page',
  },
  {
    aspectRatio: 600 / 572,
    description: 'Brand new coins, and how close each is to graduating.',
    name: LAUNCH_BOARD_WIDGET_NAME,
    preview: require('@/assets/widget-preview/launch-board.png'),
    previewLabel: 'Launch Board widget with a list of new coins and their progress',
    title: 'Launch Board',
  },
]
