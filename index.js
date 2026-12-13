// index.js
import './polyfill'
import 'expo-router/entry'

import { registerWidgetConfigurationScreen, registerWidgetTaskHandler } from 'react-native-android-widget'

import { LAUNCH_BOARD_WIDGET_NAME } from './src/features/memes/widget/launch-board-widget'
import { launchBoardTaskHandler } from './src/features/memes/widget/launch-board-task-handler'
import { MEME_WIDGET_NAME } from './src/features/memes/widget/meme-widget'
import { memeWidgetTaskHandler } from './src/features/memes/widget/meme-widget-task-handler'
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
    case MEME_WIDGET_NAME:
      return memeWidgetTaskHandler(props)
    default:
      return widgetTaskHandler(props)
  }
})
registerWidgetConfigurationScreen(PortfolioWidgetConfigScreen)
