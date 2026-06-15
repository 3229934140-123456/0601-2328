import type { Message } from '@/types';

const now = Date.now();
const hour = 3600 * 1000;
const day = 24 * hour;

export const mockMessages: Message[] = [
  {
    id: 'm001',
    type: 'task',
    title: '新任务待接单',
    content: '您有一个新的靠泊任务【TD20240615001】待接单，请及时处理。',
    taskId: 'task001',
    isRead: false,
    createTime: new Date(now - 30 * 60 * 1000).toISOString()
  },
  {
    id: 'm002',
    type: 'system',
    title: '系统维护通知',
    content: '系统将于今日22:00-23:00进行例行维护，届时可能影响部分功能使用，请提前做好相关安排。',
    isRead: false,
    createTime: new Date(now - 2 * hour).toISOString()
  },
  {
    id: 'm003',
    type: 'notification',
    title: '任务已接单',
    content: '任务【TD20240615002】已被港拖1号张船长接单，请知悉。',
    taskId: 'task002',
    isRead: true,
    createTime: new Date(now - 3 * hour).toISOString()
  },
  {
    id: 'm004',
    type: 'warning',
    title: '航道提醒',
    content: '2号航道前方500米处有施工区域，请减速慢行，注意避让。',
    isRead: true,
    createTime: new Date(now - 5 * hour).toISOString()
  },
  {
    id: 'm005',
    type: 'task',
    title: '任务已完成',
    content: '任务【TD20240614004】护航作业已完成，油耗2.5吨，耗时85分钟。',
    taskId: 'task004',
    isRead: true,
    createTime: new Date(now - 22 * hour).toISOString()
  },
  {
    id: 'm006',
    type: 'notification',
    title: '交接班提醒',
    content: '距离交接班还有1小时，请做好交班准备工作。',
    isRead: true,
    createTime: new Date(now - 23 * hour).toISOString()
  },
  {
    id: 'm007',
    type: 'system',
    title: '版本更新通知',
    content: '系统已更新至v2.1.0版本，新增航道地图功能，优化了任务派发流程。',
    isRead: true,
    createTime: new Date(now - 2 * day).toISOString()
  },
  {
    id: 'm008',
    type: 'task',
    title: '任务已取消',
    content: '任务【TD20240613006】因故已取消，请知悉。',
    taskId: 'task006',
    isRead: true,
    createTime: new Date(now - 2 * day).toISOString()
  }
];

export const getUnreadCount = (): number => {
  return mockMessages.filter(m => !m.isRead).length;
};

export const getMessageById = (id: string): Message | undefined => {
  return mockMessages.find(m => m.id === id);
};
