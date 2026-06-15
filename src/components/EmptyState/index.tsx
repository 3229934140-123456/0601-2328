import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';

interface EmptyStateProps {
  title?: string;
  description?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title = '暂无数据',
  description = '暂无相关数据，请稍后再试'
}) => {
  return (
    <View className={styles.emptyState}>
      <View className={styles.icon}>
        <View className={styles.iconCircle}>
          <Text className={styles.iconText}>空</Text>
        </View>
      </View>
      <Text className={styles.title}>{title}</Text>
      <Text className={styles.description}>{description}</Text>
    </View>
  );
};

export default EmptyState;
