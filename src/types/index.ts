// 任务状态
export type TaskStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';

// 任务类型
export type TaskType = 'docking' | 'undocking' | 'escorting' | 'other';

// 用户角色
export type UserRole = 'dispatcher' | 'captain';

// 船舶信息
export interface Ship {
  id: string;
  name: string;
  type: string;
  length: number;
  width: number;
  draft: number;
  nationality?: string;
  imo?: string;
}

// 泊位信息
export interface Berth {
  id: string;
  name: string;
  code: string;
  length: number;
  depth: number;
  position: {
    lat: number;
    lng: number;
  };
}

// 拖轮信息
export interface Tugboat {
  id: string;
  name: string;
  power: number;
  status: 'available' | 'working' | 'maintenance';
  captainId?: string;
  captainName?: string;
  position: {
    lat: number;
    lng: number;
  };
}

// 任务节点
export interface TaskNode {
  id: string;
  type: 'departure' | 'arrival' | 'completion';
  time?: string;
  operatorId?: string;
  operatorName?: string;
  remark?: string;
  photos?: string[];
  voiceNote?: string;
}

// 任务信息
export interface Task {
  id: string;
  taskNo: string;
  type: TaskType;
  typeName: string;
  status: TaskStatus;
  statusName: string;
  ship: Ship;
  berth: Berth;
  tugboatCount: number;
  tugboats: Tugboat[];
  scheduledTime: string;
  estimatedDuration?: number;
  actualDuration?: number;
  fuelConsumption?: number;
  abnormalDescription?: string;
  dispatcherId: string;
  dispatcherName: string;
  createTime: string;
  updateTime: string;
  nodes: TaskNode[];
  position: {
    lat: number;
    lng: number;
  };
}

// 消息类型
export type MessageType = 'system' | 'task' | 'notification' | 'warning';

// 消息信息
export interface Message {
  id: string;
  type: MessageType;
  title: string;
  content: string;
  taskId?: string;
  isRead: boolean;
  createTime: string;
}

// 交接班记录
export interface HandoverRecord {
  id: string;
  shiftType: 'day' | 'night';
  handoverTime: string;
  handoverPersonId: string;
  handoverPersonName: string;
  takeoverPersonId: string;
  takeoverPersonName: string;
  pendingTasks: string[];
  remarks: string;
  status: 'pending' | 'completed';
}

// 任务统计
export interface TaskStatistics {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  pendingTasks: number;
  totalFuelConsumption: number;
  avgDuration: number;
  monthlyData: {
    month: string;
    count: number;
  }[];
}

// 航道提醒
export interface ChannelAlert {
  id: string;
  type: 'speed_limit' | 'shoal' | 'restricted' | 'construction';
  title: string;
  description: string;
  position: {
    lat: number;
    lng: number;
  };
  radius: number;
}
