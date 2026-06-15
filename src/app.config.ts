export default defineAppConfig({
  pages: [
    'pages/tasks/index',
    'pages/map/index',
    'pages/records/index',
    'pages/handover/index',
    'pages/messages/index',
    'pages/task-detail/index',
    'pages/create-task/index',
    'pages/task-execute/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#165dff',
    navigationBarTitleText: '拖轮调派',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#86909c',
    selectedColor: '#165dff',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/tasks/index',
        text: '任务大厅'
      },
      {
        pagePath: 'pages/map/index',
        text: '航道地图'
      },
      {
        pagePath: 'pages/records/index',
        text: '执行记录'
      },
      {
        pagePath: 'pages/handover/index',
        text: '交接班'
      },
      {
        pagePath: 'pages/messages/index',
        text: '消息通知'
      }
    ]
  }
})
