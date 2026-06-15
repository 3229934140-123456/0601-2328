import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import TaskCard from '@/components/TaskCard';
import EmptyState from '@/components/EmptyState';
import { mockTasks, getTasksByStatus } from '@/data/mockTasks';
import type { Task, UserRole, TaskStatus } from '@/types';

const tabs = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待接单' },
  { key: 'in_progress', label: '进行中' },
  { key: 'completed', label: '已完成' }
];

const TasksPage: React.FC = () => {
  const [currentRole, setCurrentRole] = useState<UserRole>('captain');
  const [activeTab, setActiveTab] = useState<string>('all');

  const filteredTasks = useMemo(() => {
    return getTasksByStatus(activeTab);
  }, [activeTab]);

  const stats = useMemo(() => {
    return {
      total: mockTasks.length,
      pending: mockTasks.filter(t => t.status === 'pending').length,
      inProgress: mockTasks.filter(t => t.status === 'in_progress' || t.status === 'accepted').length,
      completed: mockTasks.filter(t => t.status === 'completed').length
    };
  }, []);

  const handleRoleChange = (role: UserRole) => {
    setCurrentRole(role);
  };

  const handleTabChange = (key: string) => {
    setActiveTab(key);
  };

  const handleAcceptTask = (taskId: string) => {
    Taro.showToast({
      title: '接单成功',
      icon: 'success',
      duration: 2000
    });
    console.log('[Tasks] 接单成功，任务ID:', taskId);
  };

  const handleCreateTask = () => {
    Taro.navigateTo({
      url: '/pages/create-task/index'
    });
  };

  const handleRefresh = () => {
    setTimeout(() => {
      if (typeof Taro.stopPullDownRefresh === 'function') {
        Taro.stopPullDownRefresh();
      }
      Taro.showToast({
        title: '刷新成功',
        icon: 'success'
      });
    }, 1000);
  };

  React.useEffect(() => {
    if (typeof Taro.onPullDownRefresh === 'function') {
      Taro.onPullDownRefresh(handleRefresh);
    }
    return () => {
      if (typeof Taro.offPullDownRefresh === 'function') {
        Taro.offPullDownRefresh(handleRefresh);
      }
    };
  }, []);

  return (
    <View className={styles.tasksPage}>
      <View className={styles.header}>
        <View className={styles.roleSelector}>
          <View
            className={classnames(styles.roleBtn, currentRole === 'captain' && styles.active)}
            onClick={() => handleRoleChange('captain')}
          >
            <Text className={styles.roleText}>船长端</Text>
          </View>
          <View
            className={classnames(styles.roleBtn, currentRole === 'dispatcher' && styles.active)}
            onClick={() => handleRoleChange('dispatcher')}
          >
            <Text className={styles.roleText}>调度端</Text>
          </View>
        </View>

        <View className={styles.statsRow}>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{stats.total}</Text>
            <Text className={styles.statLabel}>全部任务</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{stats.pending}</Text>
            <Text className={styles.statLabel}>待接单</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{stats.inProgress}</Text>
            <Text className={styles.statLabel}>进行中</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{stats.completed}</Text>
            <Text className={styles.statLabel}>已完成</Text>
          </View>
        </View>
      </View>

      <View className={styles.filterTabs}>
        {tabs.map(tab => (
          <View
            key={tab.key}
            className={classnames(styles.tabItem, activeTab === tab.key && styles.active)}
            onClick={() => handleTabChange(tab.key)}
          >
            <Text className={styles.tabText}>{tab.label}</Text>
            {tab.key === 'pending' && stats.pending > 0 && (
              <View className={styles.badge}>{stats.pending}</View>
            )}
          </View>
        ))}
      </View>

      <ScrollView scrollY className={styles.taskList}>
        {filteredTasks.length > 0 ? (
          filteredTasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              userRole={currentRole}
              onAccept={handleAcceptTask}
            />
          ))
        ) : (
          <EmptyState
            title="暂无任务"
            description="当前筛选条件下没有任务"
          />
        )}
      </ScrollView>

      {currentRole === 'dispatcher' && (
        <View className={styles.createBtn} onClick={handleCreateTask}>
          <Text className={styles.createIcon}>+</Text>
        </View>
      )}
    </View>
  );
};

export default TasksPage;
