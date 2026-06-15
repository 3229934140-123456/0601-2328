import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { useAppStore } from '@/store';
import dayjs from 'dayjs';

const HandoverPage: React.FC = () => {
  const tasks = useAppStore(state => state.tasks);
  const handoverRecords = useAppStore(state => state.handoverRecords);
  const addHandoverRecord = useAppStore(state => state.addHandoverRecord);
  const [isHandoverSubmitted, setIsHandoverSubmitted] = useState(false);

  const pendingTasks = useMemo(() => {
    return tasks.filter(
      t => t.status === 'pending' || t.status === 'accepted'
    );
  }, [tasks]);

  const handleCreateHandover = () => {
    Taro.showModal({
      title: '创建交班',
      content: '确定要创建交接班记录吗？',
      success: (res) => {
        if (res.confirm) {
          const pendingTaskIds = pendingTasks.slice(0, 5).map(t => t.id);
          addHandoverRecord({
            shiftType: new Date().getHours() >= 8 && new Date().getHours() < 20 ? 'day' : 'night',
            handoverPersonId: 'd1',
            handoverPersonName: '调度员-王工',
            takeoverPersonId: 'd2',
            takeoverPersonName: '调度员-李工',
            pendingTasks: pendingTaskIds,
            remarks: `共交接${pendingTaskIds.length}项待办任务`
          });
          setIsHandoverSubmitted(true);
          Taro.showToast({
            title: '交班申请已提交',
            icon: 'success'
          });
          console.log('[Handover] 创建交班记录');
        }
      }
    });
  };

  const handleViewHistory = () => {
    console.log('[Handover] 查看历史记录');
  };

  const formatTime = (time: string) => {
    return dayjs(time).format('MM-DD HH:mm');
  };

  return (
    <ScrollView scrollY className={styles.handoverPage}>
      <View className={styles.currentShift}>
        <Text className={styles.shiftTitle}>当前班次</Text>
        <View className={styles.shiftInfo}>
          <View className={styles.personInfo}>
            <Text className={styles.personName}>调度员-王工</Text>
            <Text className={styles.personRole}>白班 · 08:00-20:00</Text>
          </View>
          <View className={styles.shiftTime}>
            <Text className={styles.timeLabel}>距交班还有</Text>
            <Text className={styles.timeValue}>4小时32分</Text>
          </View>
        </View>
      </View>

      <View className={styles.pendingSection}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>待办任务</Text>
          <View className={styles.taskCount}>
            <Text>{pendingTasks.length}项</Text>
          </View>
        </View>
        <View className={styles.pendingList}>
          {pendingTasks.slice(0, 3).map(task => (
            <View
              key={task.id}
              className={styles.pendingItem}
              onClick={() => {
                Taro.navigateTo({
                  url: `/pages/task-detail/index?id=${task.id}`
                });
              }}
            >
              <View className={styles.taskIcon}>
                <Text className={styles.iconText}>
                  {task.type === 'docking' ? '靠' : task.type === 'undocking' ? '离' : '护'}
                </Text>
              </View>
              <View className={styles.taskInfo}>
                <Text className={styles.taskNo}>{task.taskNo}</Text>
                <Text className={styles.taskDesc}>
                  {task.typeName} · {task.ship.name}
                </Text>
              </View>
              <Text className={styles.arrow}>›</Text>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.actionSection}>
        <View className={`${styles.actionBtn} ${styles.secondary}`} onClick={handleViewHistory}>
          <Text className={styles.btnText}>历史记录</Text>
        </View>
        <View className={`${styles.actionBtn} ${styles.primary}`} onClick={handleCreateHandover}>
          <Text className={styles.btnText}>提交交班</Text>
        </View>
      </View>

      <View className={styles.historySection}>
        <Text className={styles.sectionTitle}>最近交接班</Text>
        <View className={styles.historyList}>
          {handoverRecords.map(record => (
            <View key={record.id} className={styles.historyCard}>
              <View className={styles.cardHeader}>
                <View className={styles.shiftType}>
                  <View className={`${styles.typeBadge} ${record.shiftType === 'night' ? styles.night : ''}`} />
                  <Text className={styles.typeText}>
                    {record.shiftType === 'day' ? '白班' : '夜班'}交接
                  </Text>
                </View>
                <Text className={`${styles.statusText} ${record.status === 'pending' ? styles.pending : ''}`}>
                  {record.status === 'completed' ? '已完成' : '待接班'}
                </Text>
              </View>
              <View className={styles.cardBody}>
                <View className={styles.infoRow}>
                  <Text className={styles.infoLabel}>交班人</Text>
                  <Text className={styles.infoValue}>{record.handoverPersonName}</Text>
                </View>
                <View className={styles.infoRow}>
                  <Text className={styles.infoLabel}>接班人</Text>
                  <Text className={styles.infoValue}>
                    {record.takeoverPersonName || '待确认'}
                  </Text>
                </View>
                <View className={styles.infoRow}>
                  <Text className={styles.infoLabel}>交接时间</Text>
                  <Text className={styles.infoValue}>{formatTime(record.handoverTime)}</Text>
                </View>
                <View className={styles.infoRow}>
                  <Text className={styles.infoLabel}>待办任务</Text>
                  <Text className={styles.infoValue}>{record.pendingTasks.length}项</Text>
                </View>
                {record.remarks && (
                  <View className={styles.infoRow}>
                    <Text className={styles.infoLabel}>备注</Text>
                    <Text className={styles.infoValue}>{record.remarks}</Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default HandoverPage;
