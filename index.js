// index.js
import './polyfill'
import 'expo-router/entry'

import { registerWidgetConfigurationScreen, registerWidgetTaskHandler } from 'react-native-android-widget'

import { LAUNCH_BOARD_WIDGET_NAME } from './src/features/memes/widget/launch-board-widget'
import { launchBoardTaskHandler } from './src/features/memes/widget/launch-board-task-handler'
import { trendingTaskHandler } from './src/features/memes/widget/trending-task-handler'
import { TRENDING_WIDGET_NAME } from './src/features/memes/widget/trending-widget'
import { winnersTaskHandler } from './src/features/memes/widget/winners-task-handler'
import { WINNERS_WIDGET_NAME } from './src/features/memes/widget/winners-widget'
import { frontPageTaskHandler } from './src/features/news/widget/front-page-task-handler'
import { FRONT_PAGE_WIDGET_NAME } from './src/features/news/widget/front-page-widget'
import { PortfolioWidgetConfigScreen } from './src/features/portfolio/widget/portfolio-widget-config-screen'
import { widgetTaskHandler } from './src/features/portfolio/widget/widget-task-handler'

registerWidgetTaskHandler((props) => {
  switch (props.widgetInfo.widgetName) {
    case FRONT_PAGE_WIDGET_NAME:
      return frontPageTaskHandler(props)
    case LAUNCH_BOARD_WIDGET_NAME:
      return launchBoardTaskHandler(props)
    case TRENDING_WIDGET_NAME:
      return trendingTaskHandler(props)
    case WINNERS_WIDGET_NAME:
      return winnersTaskHandler(props)
    default:
      return widgetTaskHandler(props)
  }
})
registerWidgetConfigurationScreen(PortfolioWidgetConfigScreen)
