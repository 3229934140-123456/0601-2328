import type { TaskStatistics, HandoverRecord, ChannelAlert } from '@/types';
import { mockTasks } from './mockTasks';

export const mockStatistics: TaskStatistics = {
  totalTasks: 156,
  completedTasks: 142,
  inProgressTasks: 3,
  pendingTasks: 8,
  totalFuelConsumption: 186.5,
  avgDuration: 48,
  monthlyData: [
    { month: '1月', count: 22 },
    { month: '2月', count: 18 },
    { month: '3月', count: 25 },
    { month: '4月', count: 30 },
    { month: '5月', count: 28 },
    { month: '6月', count: 33 }
  ]
};

const now = Date.now();
const day = 24 * 3600 * 1000;

export const mockHandoverRecords: HandoverRecord[] = [
  {
    id: 'h001',
    shiftType: 'day',
    handoverTime: new Date(now - 8 * 3600 * 1000).toISOString(),
    handoverPersonId: 'd1',
    handoverPersonName: '调度员-王工',
    takeoverPersonId: 'd2',
    takeoverPersonName: '调度员-李工',
    pendingTasks: ['task001', 'task002'],
    remarks: '今日任务较多，注意1号泊位的靠泊时间可能有变动',
    status: 'completed'
  },
  {
    id: 'h002',
    shiftType: 'night',
    handoverTime: new Date(now - 20 * 3600 * 1000).toISOString(),
    handoverPersonId: 'd3',
    handoverPersonName: '调度员-张工',
    takeoverPersonId: 'd1',
    takeoverPersonName: '调度员-王工',
    pendingTasks: ['task003'],
    remarks: '夜间任务注意安全，有问题及时联系',
    status: 'completed'
  },
  {
    id: 'h003',
    shiftType: 'day',
    handoverTime: new Date(now - day).toISOString(),
    handoverPersonId: 'd2',
    handoverPersonName: '调度员-李工',
    takeoverPersonId: 'd3',
    takeoverPersonName: '调度员-张工',
    pendingTasks: ['task004', 'task005'],
    remarks: '护航任务比较重要，请重点关注',
    status: 'completed'
  },
  {
    id: 'h004',
    shiftType: 'day',
    handoverTime: new Date(now + 4 * 3600 * 1000).toISOString(),
    handoverPersonId: 'd1',
    handoverPersonName: '调度员-王工',
    takeoverPersonId: '',
    takeoverPersonName: '',
    pendingTasks: ['task001', 'task007'],
    remarks: '待接班人确认',
    status: 'pending'
  }
];

export const mockChannelAlerts: ChannelAlert[] = [
  {
    id: 'c001',
    type: 'construction',
    title: '航道施工',
    description: '2号航道K2+500处正在进行航道疏浚施工，请减速避让',
    position: { lat: 31.2310, lng: 121.4745 },
    radius: 500
  },
  {
    id: 'c002',
    type: 'speed_limit',
    title: '限速区域',
    description: '进入港区限速8节，请控制航速',
    position: { lat: 31.2300, lng: 121.4720 },
    radius: 1000
  },
  {
    id: 'c003',
    type: 'shoal',
    title: '浅滩提醒',
    description: '前方左侧有浅滩，请靠右航行',
    position: { lat: 31.2320, lng: 121.4760 },
    radius: 300
  }
];

export const getCompletedTasks = () => {
  return mockTasks.filter(t => t.status === 'completed');
};
