import { create } from 'zustand';
import type {
  Task,
  TaskNode,
  Message,
  HandoverRecord,
  TaskStatistics,
  TaskType,
  Ship,
  Berth
} from '@/types';
import { mockTasks } from '@/data/mockTasks';
import { mockMessages } from '@/data/mockMessages';
import { mockHandoverRecords, mockStatistics, mockChannelAlerts } from '@/data/mockRecords';
import type { ChannelAlert } from '@/types';

interface AppState {
  tasks: Task[];
  messages: Message[];
  handoverRecords: HandoverRecord[];
  statistics: TaskStatistics;
  channelAlerts: ChannelAlert[];

  getTaskById: (id: string) => Task | undefined;
  getTasksByStatus: (status: string) => Task[];
  getUnreadMessageCount: () => number;

  acceptTask: (taskId: string) => void;
  createTask: (data: {
    type: TaskType;
    typeName: string;
    ship: Ship;
    berth: Berth;
    tugboatCount: number;
    scheduledTime: string;
    remark?: string;
    dispatcherId: string;
    dispatcherName: string;
  }) => Task;

  addTaskNode: (taskId: string, node: TaskNode) => void;
  updateTaskCompletion: (
    taskId: string,
    data: {
      fuelConsumption: number;
      abnormalDescription?: string;
      remark?: string;
    }
  ) => void;

  markAllMessagesRead: () => void;
  markMessageRead: (messageId: string) => void;
  addMessage: (message: Omit<Message, 'id' | 'createTime'>) => void;

  addHandoverRecord: (record: Omit<HandoverRecord, 'id' | 'handoverTime' | 'status'>) => HandoverRecord;
}

let taskCounter = 100;
let messageCounter = 100;
let handoverCounter = 100;

export const useAppStore = create<AppState>((set, get) => ({
  tasks: [...mockTasks],
  messages: [...mockMessages],
  handoverRecords: [...mockHandoverRecords],
  statistics: { ...mockStatistics },
  channelAlerts: [...mockChannelAlerts],

  getTaskById: (id: string) => {
    return get().tasks.find(t => t.id === id);
  },

  getTasksByStatus: (status: string) => {
    const tasks = get().tasks;
    if (status === 'all') return tasks;
    return tasks.filter(t => t.status === status);
  },

  getUnreadMessageCount: () => {
    return get().messages.filter(m => !m.isRead).length;
  },

  acceptTask: (taskId: string) => {
    set(state => {
      const tasks = state.tasks.map(task => {
        if (task.id === taskId && task.status === 'pending') {
          return {
            ...task,
            status: 'accepted' as const,
            statusName: '已接单',
            updateTime: new Date().toISOString()
          };
        }
        return task;
      });

      const task = tasks.find(t => t.id === taskId);
      const newMessages = [...state.messages];
      if (task) {
        messageCounter++;
        newMessages.unshift({
          id: `m${messageCounter}`,
          type: 'notification',
          title: '任务已接单',
          content: `任务【${task.taskNo}】已被船长接单，请知悉。`,
          taskId: task.id,
          isRead: false,
          createTime: new Date().toISOString()
        });
      }

      return { tasks, messages: newMessages };
    });
  },

  createTask: (data) => {
    taskCounter++;
    const now = Date.now();
    const newTask: Task = {
      id: `task${taskCounter}`,
      taskNo: `TD${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}${String(taskCounter).padStart(3, '0')}`,
      type: data.type,
      typeName: data.typeName,
      status: 'pending',
      statusName: '待接单',
      ship: data.ship,
      berth: data.berth,
      tugboatCount: data.tugboatCount,
      tugboats: [],
      scheduledTime: data.scheduledTime,
      dispatcherId: data.dispatcherId,
      dispatcherName: data.dispatcherName,
      createTime: new Date(now).toISOString(),
      updateTime: new Date(now).toISOString(),
      nodes: [],
      position: data.berth.position
    };

    set(state => {
      messageCounter++;
      const newMessage: Message = {
        id: `m${messageCounter}`,
        type: 'task',
        title: '新任务待接单',
        content: `您有一个新的${data.typeName}【${newTask.taskNo}】待接单，请及时处理。`,
        taskId: newTask.id,
        isRead: false,
        createTime: new Date().toISOString()
      };

      return {
        tasks: [newTask, ...state.tasks],
        messages: [newMessage, ...state.messages],
        statistics: {
          ...state.statistics,
          totalTasks: state.statistics.totalTasks + 1,
          pendingTasks: state.statistics.pendingTasks + 1
        }
      };
    });

    return newTask;
  },

  addTaskNode: (taskId: string, node: TaskNode) => {
    set(state => {
      const tasks = state.tasks.map(task => {
        if (task.id === taskId) {
          const newNodes = [...task.nodes, node];
          let newStatus = task.status;
          let newStatusName = task.statusName;

          if (node.type === 'departure') {
            newStatus = 'in_progress';
            newStatusName = '进行中';
          }

          return {
            ...task,
            nodes: newNodes,
            status: newStatus,
            statusName: newStatusName,
            updateTime: new Date().toISOString()
          };
        }
        return task;
      });

      return { tasks };
    });
  },

  updateTaskCompletion: (taskId: string, data) => {
    set(state => {
      let computedDuration: number | undefined;
      const tasks = state.tasks.map(task => {
        if (task.id === taskId) {
          const firstNodeTime = task.nodes[0]?.time;
          const lastNodeTime = task.nodes[task.nodes.length - 1]?.time;
          let actualDuration: number | undefined;
          if (firstNodeTime && lastNodeTime) {
            actualDuration = Math.round(
              (new Date(lastNodeTime).getTime() - new Date(firstNodeTime).getTime()) / 60000
            );
            computedDuration = actualDuration;
          }

          return {
            ...task,
            status: 'completed' as const,
            statusName: '已完成',
            fuelConsumption: data.fuelConsumption,
            abnormalDescription: data.abnormalDescription,
            actualDuration,
            updateTime: new Date().toISOString()
          };
        }
        return task;
      });

      const task = tasks.find(t => t.id === taskId);
      const newMessages = [...state.messages];
      if (task) {
        messageCounter++;
        newMessages.unshift({
          id: `m${messageCounter}`,
          type: 'task',
          title: '任务已完成',
          content: `任务【${task.taskNo}】${task.typeName}已完成，油耗${data.fuelConsumption}吨${computedDuration ? `，耗时${computedDuration}分钟` : ''}。`,
          taskId: task.id,
          isRead: false,
          createTime: new Date().toISOString()
        });
      }

      return {
        tasks,
        messages: newMessages,
        statistics: {
          ...state.statistics,
          completedTasks: state.statistics.completedTasks + 1,
          inProgressTasks: Math.max(0, state.statistics.inProgressTasks - 1),
          totalFuelConsumption: state.statistics.totalFuelConsumption + data.fuelConsumption
        }
      };
    });
  },

  markAllMessagesRead: () => {
    set(state => ({
      messages: state.messages.map(m => ({ ...m, isRead: true }))
    }));
  },

  markMessageRead: (messageId: string) => {
    set(state => ({
      messages: state.messages.map(m =>
        m.id === messageId ? { ...m, isRead: true } : m
      )
    }));
  },

  addMessage: (message) => {
    messageCounter++;
    set(state => ({
      messages: [
        {
          ...message,
          id: `m${messageCounter}`,
          createTime: new Date().toISOString()
        },
        ...state.messages
      ]
    }));
  },

  addHandoverRecord: (record) => {
    handoverCounter++;
    const newRecord: HandoverRecord = {
      ...record,
      id: `h${handoverCounter}`,
      handoverTime: new Date().toISOString(),
      status: 'completed'
    };

    set(state => ({
      handoverRecords: [newRecord, ...state.handoverRecords]
    }));

    return newRecord;
  }
}));
