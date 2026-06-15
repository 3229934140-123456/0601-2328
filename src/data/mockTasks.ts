import type { Task, Ship, Berth, Tugboat } from '@/types';

const mockShips: Ship[] = [
  { id: 's1', name: '远洋号', type: '集装箱船', length: 250, width: 32, draft: 10.5, nationality: '中国', imo: '9700001' },
  { id: 's2', name: '海星号', type: '散货船', length: 200, width: 28, draft: 9.8, nationality: '巴拿马', imo: '9700002' },
  { id: 's3', name: '东方之星', type: '油轮', length: 280, width: 40, draft: 12.5, nationality: '中国', imo: '9700003' },
  { id: 's4', name: '蓝鲸号', type: '集装箱船', length: 300, width: 42, draft: 13.2, nationality: '新加坡', imo: '9700004' },
  { id: 's5', name: '胜利号', type: '散货船', length: 180, width: 26, draft: 8.5, nationality: '中国', imo: '9700005' }
];

const mockBerths: Berth[] = [
  { id: 'b1', name: '1号泊位', code: 'B001', length: 300, depth: 12, position: { lat: 31.2304, lng: 121.4737 } },
  { id: 'b2', name: '2号泊位', code: 'B002', length: 350, depth: 14, position: { lat: 31.2310, lng: 121.4745 } },
  { id: 'b3', name: '3号泊位', code: 'B003', length: 280, depth: 10, position: { lat: 31.2315, lng: 121.4752 } },
  { id: 'b4', name: '4号泊位', code: 'B004', length: 400, depth: 15, position: { lat: 31.2320, lng: 121.4760 } },
  { id: 'b5', name: '5号泊位', code: 'B005', length: 250, depth: 9, position: { lat: 31.2325, lng: 121.4768 } }
];

const mockTugboats: Tugboat[] = [
  { id: 't1', name: '港拖1号', power: 3200, status: 'available', captainName: '张船长', position: { lat: 31.2300, lng: 121.4720 } },
  { id: 't2', name: '港拖2号', power: 4000, status: 'working', captainName: '李船长', position: { lat: 31.2305, lng: 121.4725 } },
  { id: 't3', name: '港拖3号', power: 3600, status: 'available', captainName: '王船长', position: { lat: 31.2310, lng: 121.4730 } },
  { id: 't4', name: '港拖4号', power: 3200, status: 'maintenance', captainName: '赵船长', position: { lat: 31.2315, lng: 121.4735 } },
  { id: 't5', name: '港拖5号', power: 4000, status: 'available', captainName: '刘船长', position: { lat: 31.2320, lng: 121.4740 } }
];

const now = Date.now();
const hour = 3600 * 1000;

export const mockTasks: Task[] = [
  {
    id: 'task001',
    taskNo: 'TD20240615001',
    type: 'docking',
    typeName: '靠泊作业',
    status: 'pending',
    statusName: '待接单',
    ship: mockShips[0],
    berth: mockBerths[0],
    tugboatCount: 2,
    tugboats: [],
    scheduledTime: new Date(now + 2 * hour).toISOString(),
    estimatedDuration: 45,
    dispatcherId: 'd1',
    dispatcherName: '调度员-王工',
    createTime: new Date(now - 30 * 60 * 1000).toISOString(),
    updateTime: new Date(now - 30 * 60 * 1000).toISOString(),
    nodes: [],
    position: { lat: 31.2304, lng: 121.4737 }
  },
  {
    id: 'task002',
    taskNo: 'TD20240615002',
    type: 'undocking',
    typeName: '离泊作业',
    status: 'accepted',
    statusName: '已接单',
    ship: mockShips[1],
    berth: mockBerths[1],
    tugboatCount: 3,
    tugboats: [mockTugboats[0], mockTugboats[2]],
    scheduledTime: new Date(now + 4 * hour).toISOString(),
    estimatedDuration: 50,
    dispatcherId: 'd1',
    dispatcherName: '调度员-王工',
    createTime: new Date(now - 2 * hour).toISOString(),
    updateTime: new Date(now - 1 * hour).toISOString(),
    nodes: [],
    position: { lat: 31.2310, lng: 121.4745 }
  },
  {
    id: 'task003',
    taskNo: 'TD20240615003',
    type: 'docking',
    typeName: '靠泊作业',
    status: 'in_progress',
    statusName: '进行中',
    ship: mockShips[2],
    berth: mockBerths[2],
    tugboatCount: 2,
    tugboats: [mockTugboats[1]],
    scheduledTime: new Date(now - 1 * hour).toISOString(),
    estimatedDuration: 60,
    dispatcherId: 'd2',
    dispatcherName: '调度员-李工',
    createTime: new Date(now - 4 * hour).toISOString(),
    updateTime: new Date(now - 30 * 60 * 1000).toISOString(),
    nodes: [
      {
        id: 'n1',
        type: 'departure',
        time: new Date(now - 1 * hour).toISOString(),
        operatorId: 'c2',
        operatorName: '李船长',
        remark: '拖轮已出发前往作业点'
      }
    ],
    position: { lat: 31.2315, lng: 121.4752 }
  },
  {
    id: 'task004',
    taskNo: 'TD20240614004',
    type: 'escorting',
    typeName: '护航作业',
    status: 'completed',
    statusName: '已完成',
    ship: mockShips[3],
    berth: mockBerths[3],
    tugboatCount: 4,
    tugboats: [mockTugboats[0], mockTugboats[1], mockTugboats[2], mockTugboats[4]],
    scheduledTime: new Date(now - 24 * hour).toISOString(),
    estimatedDuration: 90,
    actualDuration: 85,
    fuelConsumption: 2.5,
    dispatcherId: 'd1',
    dispatcherName: '调度员-王工',
    createTime: new Date(now - 28 * hour).toISOString(),
    updateTime: new Date(now - 22 * hour).toISOString(),
    nodes: [
      {
        id: 'n1',
        type: 'departure',
        time: new Date(now - 24 * hour).toISOString(),
        operatorId: 'c1',
        operatorName: '张船长',
        remark: '准时出发'
      },
      {
        id: 'n2',
        type: 'arrival',
        time: new Date(now - 22.5 * hour).toISOString(),
        operatorId: 'c1',
        operatorName: '张船长',
        remark: '到达指定位置'
      },
      {
        id: 'n3',
        type: 'completion',
        time: new Date(now - 22 * hour).toISOString(),
        operatorId: 'c1',
        operatorName: '张船长',
        remark: '护航任务完成，一切正常'
      }
    ],
    position: { lat: 31.2320, lng: 121.4760 }
  },
  {
    id: 'task005',
    taskNo: 'TD20240614005',
    type: 'docking',
    typeName: '靠泊作业',
    status: 'completed',
    statusName: '已完成',
    ship: mockShips[4],
    berth: mockBerths[4],
    tugboatCount: 2,
    tugboats: [mockTugboats[0], mockTugboats[2]],
    scheduledTime: new Date(now - 20 * hour).toISOString(),
    estimatedDuration: 40,
    actualDuration: 42,
    fuelConsumption: 1.2,
    dispatcherId: 'd2',
    dispatcherName: '调度员-李工',
    createTime: new Date(now - 24 * hour).toISOString(),
    updateTime: new Date(now - 19 * hour).toISOString(),
    nodes: [
      {
        id: 'n1',
        type: 'departure',
        time: new Date(now - 20 * hour).toISOString(),
        operatorId: 'c3',
        operatorName: '王船长'
      },
      {
        id: 'n2',
        type: 'arrival',
        time: new Date(now - 19.5 * hour).toISOString(),
        operatorId: 'c3',
        operatorName: '王船长'
      },
      {
        id: 'n3',
        type: 'completion',
        time: new Date(now - 19 * hour).toISOString(),
        operatorId: 'c3',
        operatorName: '王船长',
        remark: '靠泊完成'
      }
    ],
    position: { lat: 31.2325, lng: 121.4768 }
  },
  {
    id: 'task006',
    taskNo: 'TD20240613006',
    type: 'undocking',
    typeName: '离泊作业',
    status: 'cancelled',
    statusName: '已取消',
    ship: mockShips[0],
    berth: mockBerths[0],
    tugboatCount: 2,
    tugboats: [],
    scheduledTime: new Date(now - 48 * hour).toISOString(),
    dispatcherId: 'd1',
    dispatcherName: '调度员-王工',
    createTime: new Date(now - 50 * hour).toISOString(),
    updateTime: new Date(now - 49 * hour).toISOString(),
    nodes: [],
    position: { lat: 31.2304, lng: 121.4737 }
  },
  {
    id: 'task007',
    taskNo: 'TD20240615007',
    type: 'docking',
    typeName: '靠泊作业',
    status: 'pending',
    statusName: '待接单',
    ship: mockShips[1],
    berth: mockBerths[3],
    tugboatCount: 3,
    tugboats: [],
    scheduledTime: new Date(now + 8 * hour).toISOString(),
    estimatedDuration: 55,
    dispatcherId: 'd2',
    dispatcherName: '调度员-李工',
    createTime: new Date(now - 10 * 60 * 1000).toISOString(),
    updateTime: new Date(now - 10 * 60 * 1000).toISOString(),
    nodes: [],
    position: { lat: 31.2320, lng: 121.4760 }
  }
];

export const mockShipList = mockShips;
export const mockBerthList = mockBerths;
export const mockTugboatList = mockTugboats;

export const getTaskById = (id: string): Task | undefined => {
  return mockTasks.find(task => task.id === id);
};

export const getTasksByStatus = (status: string): Task[] => {
  if (status === 'all') return mockTasks;
  return mockTasks.filter(task => task.status === status);
};
