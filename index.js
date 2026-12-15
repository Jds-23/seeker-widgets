// index.js
import './polyfill'
import 'expo-router/entry'

import { registerWidgetConfigurationScreen, registerWidgetTaskHandler } from 'react-native-android-widget'

import './src/features/alerts/data-access/alert-task'
import { priceAlertTaskHandler } from './src/features/alerts/widget/price-alert-task-handler'
import { PRICE_ALERT_WIDGET_NAME } from './src/features/alerts/widget/price-alert-widget'
import { LAUNCH_BOARD_WIDGET_NAME } from './src/features/memes/widget/launch-board-widget'
import { launchBoardTaskHandler } from './src/features/memes/widget/launch-board-task-handler'
import { followTaskHandler } from './src/features/follow/widget/follow-task-handler'
import { FOLLOW_WIDGET_NAME } from './src/features/follow/widget/follow-widget'
import { trendingTaskHandler } from './src/features/memes/widget/trending-task-handler'
import { TRENDING_WIDGET_NAME } from './src/features/memes/widget/trending-widget'
import { winnersTaskHandler } from './src/features/memes/widget/winners-task-handler'
import { WINNERS_WIDGET_NAME } from './src/features/memes/widget/winners-widget'
import { frontPageTaskHandler } from './src/features/news/widget/front-page-task-handler'
import { FRONT_PAGE_WIDGET_NAME } from './src/features/news/widget/front-page-widget'
import { PortfolioWidgetConfigScreen } from './src/features/portfolio/widget/portfolio-widget-config-screen'
import { widgetTaskHandler } from './src/features/portfolio/widget/widget-task-handler'
import { bigWalletsTaskHandler } from './src/features/whales/widget/big-wallets-task-handler'
import { BIG_WALLETS_WIDGET_NAME } from './src/features/whales/widget/big-wallets-widget'

registerWidgetTaskHandler((props) => {
  switch (props.widgetInfo.widgetName) {
    case BIG_WALLETS_WIDGET_NAME:
      return bigWalletsTaskHandler(props)
    case FOLLOW_WIDGET_NAME:
      return followTaskHandler(props)
    case FRONT_PAGE_WIDGET_NAME:
      return frontPageTaskHandler(props)
    case LAUNCH_BOARD_WIDGET_NAME:
      return launchBoardTaskHandler(props)
    case PRICE_ALERT_WIDGET_NAME:
      return priceAlertTaskHandler(props)
    case TRENDING_WIDGET_NAME:
      return trendingTaskHandler(props)
    case WINNERS_WIDGET_NAME:
      return winnersTaskHandler(props)
    default:
      return widgetTaskHandler(props)
  }
})
registerWidgetConfigurationScreen(PortfolioWidgetConfigScreen)
