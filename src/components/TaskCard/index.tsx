import React from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import dayjs from 'dayjs';
import styles from './index.module.scss';
import StatusTag from '@/components/StatusTag';
import type { Task } from '@/types';

interface TaskCardProps {
  task: Task;
  showActions?: boolean;
  userRole?: 'dispatcher' | 'captain';
  onAccept?: (taskId: string) => void;
  onViewDetail?: (taskId: string) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  showActions = true,
  userRole = 'captain',
  onAccept,
  onViewDetail
}) => {
  const handleCardClick = () => {
    if (onViewDetail) {
      onViewDetail(task.id);
    } else {
      Taro.navigateTo({
        url: `/pages/task-detail/index?id=${task.id}`
      });
    }
  };

  const handleAcceptClick = (e: any) => {
    e.stopPropagation();
    if (onAccept) {
      onAccept(task.id);
    }
  };

  const formatTime = (time: string) => {
    return dayjs(time).format('MM-DD HH:mm');
  };

  return (
    <View className={styles.taskCard} onClick={handleCardClick}>
      <View className={styles.cardHeader}>
        <View className={styles.taskNo}>
          <Text className={styles.taskNoLabel}>任务编号</Text>
          <Text className={styles.taskNoValue}>{task.taskNo}</Text>
        </View>
        <StatusTag status={task.status} size="small" />
      </View>

      <View className={styles.cardBody}>
        <View className={styles.taskType}>
          <View className={styles.typeIcon}>
            <Text className={styles.typeIconText}>
              {task.type === 'docking' ? '靠' : task.type === 'undocking' ? '离' : task.type === 'escorting' ? '护' : '其'}
            </Text>
          </View>
          <View className={styles.typeInfo}>
            <Text className={styles.typeName}>{task.typeName}</Text>
            <Text className={styles.shipName}>{task.ship.name}</Text>
          </View>
        </View>

        <View className={styles.taskInfo}>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>泊位</Text>
            <Text className={styles.infoValue}>{task.berth.name}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>拖轮</Text>
            <Text className={styles.infoValue}>{task.tugboatCount}艘</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>时间</Text>
            <Text className={styles.infoValue}>{formatTime(task.scheduledTime)}</Text>
          </View>
        </View>
      </View>

      {showActions && task.status === 'pending' && userRole === 'captain' && (
        <View className={styles.cardFooter}>
          <View className={styles.acceptBtn} onClick={handleAcceptClick}>
            <Text className={styles.acceptBtnText}>一键接单</Text>
          </View>
        </View>
      )}

      {showActions && task.status === 'in_progress' && userRole === 'captain' && (
        <View className={styles.cardFooter}>
          <View className={styles.executeBtn} onClick={(e) => {
            e.stopPropagation();
            Taro.navigateTo({
              url: `/pages/task-execute/index?id=${task.id}`
            });
          }}>
            <Text className={styles.executeBtnText}>执行任务</Text>
          </View>
        </View>
      )}

      {showActions && task.status === 'pending' && userRole === 'dispatcher' && (
        <View className={styles.cardFooter}>
          <Text className={styles.dispatchTip}>等待船长接单...</Text>
        </View>
      )}
    </View>
  );
};

export default TaskCard;
