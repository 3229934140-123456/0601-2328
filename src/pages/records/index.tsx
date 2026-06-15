import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppStore } from '@/store';
import dayjs from 'dayjs';

const timeFilters = [
  { key: 'week', label: '本周' },
  { key: 'month', label: '本月' },
  { key: 'quarter', label: '本季度' },
  { key: 'year', label: '本年' }
];

const RecordsPage: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<string>('month');
  const tasks = useAppStore(state => state.tasks);
  const statistics = useAppStore(state => state.statistics);
  const getTasksByStatus = useAppStore(state => state.getTasksByStatus);

  const completedTasks = useMemo(() => {
    const records = getTasksByStatus('completed');
    return [...records].reverse();
  }, [tasks, getTasksByStatus]);

  const maxCount = Math.max(...statistics.monthlyData.map(d => d.count));

  const handleFilterChange = (key: string) => {
    setActiveFilter(key);
  };

  const handleViewDetail = (taskId: string) => {
    Taro.navigateTo({
      url: `/pages/task-detail/index?id=${taskId}`
    });
  };

  const formatTime = (time: string) => {
    return dayjs(time).format('YYYY-MM-DD HH:mm');
  };

  return (
    <ScrollView scrollY className={styles.recordsPage}>
      <View className={styles.statsSection}>
        <Text className={styles.statsTitle}>任务统计</Text>
        <View className={styles.statsGrid}>
          <View className={styles.statCard}>
            <Text className={styles.statNumber}>{statistics.totalTasks}</Text>
            <Text className={styles.statLabel}>总任务数</Text>
          </View>
          <View className={styles.statCard}>
            <Text className={styles.statNumber}>{statistics.completedTasks}</Text>
            <Text className={styles.statLabel}>已完成</Text>
          </View>
          <View className={styles.statCard}>
            <Text className={styles.statNumber}>{statistics.totalFuelConsumption}</Text>
            <Text className={styles.statLabel}>总油耗(吨)</Text>
          </View>
          <View className={styles.statCard}>
            <Text className={styles.statNumber}>{statistics.avgDuration}</Text>
            <Text className={styles.statLabel}>平均时长(分钟)</Text>
          </View>
        </View>
      </View>

      <View className={styles.chartSection}>
        <Text className={styles.sectionTitle}>月度任务趋势</Text>
        <View className={styles.chartContainer}>
          <View className={`${styles.gridLine} ${styles.top}`} />
          <View className={`${styles.gridLine} ${styles.middle}`} />
          {statistics.monthlyData.map((item, index) => (
            <View key={index} className={styles.barGroup}>
              <View
                className={styles.bar}
                style={{ height: `${(item.count / maxCount) * 100}%` }}
              />
              <Text className={styles.barLabel}>{item.month}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.filterSection}>
        {timeFilters.map(filter => (
          <View
            key={filter.key}
            className={classnames(styles.filterBtn, activeFilter === filter.key && styles.active)}
            onClick={() => handleFilterChange(filter.key)}
          >
            <Text className={styles.filterText}>{filter.label}</Text>
          </View>
        ))}
      </View>

      <View className={styles.recordsList}>
        {completedTasks.map(task => (
          <View key={task.id} className={styles.recordCard}>
            <View className={styles.cardHeader}>
              <Text className={styles.taskNo}>{task.taskNo}</Text>
              <View className={styles.statusTag}>
                <Text>已完成</Text>
              </View>
            </View>
            <View className={styles.cardBody}>
              <View className={styles.recordRow}>
                <Text className={styles.recordLabel}>任务类型</Text>
                <Text className={styles.recordValue}>{task.typeName}</Text>
              </View>
              <View className={styles.recordRow}>
                <Text className={styles.recordLabel}>船舶名称</Text>
                <Text className={styles.recordValue}>{task.ship.name}</Text>
              </View>
              <View className={styles.recordRow}>
                <Text className={styles.recordLabel}>作业泊位</Text>
                <Text className={styles.recordValue}>{task.berth.name}</Text>
              </View>
              <View className={styles.recordRow}>
                <Text className={styles.recordLabel}>拖轮数量</Text>
                <Text className={styles.recordValue}>{task.tugboatCount}艘</Text>
              </View>
              <View className={styles.recordRow}>
                <Text className={styles.recordLabel}>实际耗时</Text>
                <Text className={styles.recordValue}>{task.actualDuration}分钟</Text>
              </View>
              <View className={styles.recordRow}>
                <Text className={styles.recordLabel}>油耗</Text>
                <Text className={styles.recordValue}>{task.fuelConsumption}吨</Text>
              </View>
            </View>
            <View className={styles.cardFooter}>
              <Text className={styles.timeInfo}>完成时间：{formatTime(task.updateTime)}</Text>
              <Text
                className={styles.detailBtn}
                onClick={() => handleViewDetail(task.id)}
              >
                查看详情
              </Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

export default RecordsPage;
