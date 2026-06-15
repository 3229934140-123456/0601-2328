import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import type { TaskStatus } from '@/types';

interface StatusTagProps {
  status: TaskStatus;
  size?: 'small' | 'medium' | 'large';
}

const statusMap: Record<TaskStatus, { text: string; className: string }> = {
  pending: { text: '待接单', className: 'pending' },
  accepted: { text: '已接单', className: 'accepted' },
  in_progress: { text: '进行中', className: 'inProgress' },
  completed: { text: '已完成', className: 'completed' },
  cancelled: { text: '已取消', className: 'cancelled' }
};

const StatusTag: React.FC<StatusTagProps> = ({ status, size = 'medium' }) => {
  const info = statusMap[status];

  return (
    <View className={classnames(styles.statusTag, styles[info.className], styles[size])}>
      <View className={styles.dot} />
      <Text className={styles.text}>{info.text}</Text>
    </View>
  );
};

export default StatusTag;
