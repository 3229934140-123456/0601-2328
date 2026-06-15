import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppStore } from '@/store';
import type { Task, TaskNode } from '@/types';
import dayjs from 'dayjs';

const nodeNames: Record<string, string> = {
  departure: '出发',
  arrival: '到达',
  completion: '完成'
};

const TaskDetailPage: React.FC = () => {
  const router = useRouter();
  const taskId = router.params.id;
  const tasks = useAppStore(state => state.tasks);
  const getTaskById = useAppStore(state => state.getTaskById);
  const acceptTask = useAppStore(state => state.acceptTask);
  const [task, setTask] = useState<Task | null>(null);

  useEffect(() => {
    if (taskId) {
      const found = getTaskById(taskId);
      if (found) {
        setTask(found);
      } else {
        Taro.showToast({
          title: '任务不存在',
          icon: 'none'
        });
      }
    }
  }, [taskId, tasks, getTaskById]);

  const formatTime = (time: string) => {
    return dayjs(time).format('YYYY-MM-DD HH:mm');
  };

  const handleAccept = () => {
    if (taskId) {
      acceptTask(taskId);
      Taro.showToast({
        title: '接单成功',
        icon: 'success'
      });
      console.log('[TaskDetail] 接单:', taskId);
    }
  };

  const handleExecute = () => {
    Taro.navigateTo({
      url: `/pages/task-execute/index?id=${taskId}`
    });
  };

  if (!task) {
    return (
      <View className={styles.taskDetailPage}>
        <Text style={{ padding: '100rpx', display: 'block', textAlign: 'center', color: '#86909c' }}>
          加载中...
        </Text>
      </View>
    );
  }

  const allNodes: { type: string; done: boolean; current: boolean; node?: TaskNode }[] = [
    { type: 'departure', done: false, current: false },
    { type: 'arrival', done: false, current: false },
    { type: 'completion', done: false, current: false }
  ];

  task.nodes.forEach(node => {
    const idx = allNodes.findIndex(n => n.type === node.type);
    if (idx !== -1) {
      allNodes[idx].done = true;
      allNodes[idx].node = node;
    }
  });

  let foundCurrent = false;
  for (let i = allNodes.length - 1; i >= 0; i--) {
    if (allNodes[i].done) {
      if (i < allNodes.length - 1 && task.status !== 'completed') {
        allNodes[i + 1].current = true;
      }
      foundCurrent = true;
      break;
    }
  }
  if (!foundCurrent && task.status !== 'completed' && task.status !== 'cancelled') {
    allNodes[0].current = true;
  }

  return (
    <ScrollView scrollY className={styles.taskDetailPage}>
      <View className={styles.statusBar}>
        <View className={styles.statusRow}>
          <Text className={styles.taskNo}>{task.taskNo}</Text>
          <View className={styles.statusTag}>
            <Text>{task.statusName}</Text>
          </View>
        </View>
        <Text className={styles.taskType}>{task.typeName}</Text>
        <Text className={styles.shipName}>{task.ship.name}</Text>
      </View>

      <View className={styles.infoCard}>
        <Text className={styles.cardTitle}>船舶信息</Text>
        <View className={styles.infoList}>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>船舶名称</Text>
            <Text className={styles.infoValue}>{task.ship.name}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>船舶类型</Text>
            <Text className={styles.infoValue}>{task.ship.type}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>船长/型宽</Text>
            <Text className={styles.infoValue}>
              {task.ship.length}m / {task.ship.width}m
            </Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>吃水</Text>
            <Text className={styles.infoValue}>{task.ship.draft}m</Text>
          </View>
          {task.ship.nationality && (
            <View className={styles.infoItem}>
              <Text className={styles.infoLabel}>船籍</Text>
              <Text className={styles.infoValue}>{task.ship.nationality}</Text>
            </View>
          )}
        </View>
      </View>

      <View className={styles.infoCard}>
        <Text className={styles.cardTitle}>作业信息</Text>
        <View className={styles.infoList}>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>作业泊位</Text>
            <Text className={styles.infoValue}>{task.berth.name}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>拖轮数量</Text>
            <Text className={styles.infoValue}>{task.tugboatCount}艘</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>计划时间</Text>
            <Text className={styles.infoValue}>{formatTime(task.scheduledTime)}</Text>
          </View>
          {task.estimatedDuration && (
            <View className={styles.infoItem}>
              <Text className={styles.infoLabel}>预计时长</Text>
              <Text className={styles.infoValue}>{task.estimatedDuration}分钟</Text>
            </View>
          )}
          {task.actualDuration && (
            <View className={styles.infoItem}>
              <Text className={styles.infoLabel}>实际时长</Text>
              <Text className={styles.infoValue}>{task.actualDuration}分钟</Text>
            </View>
          )}
          {task.fuelConsumption !== undefined && (
            <View className={styles.infoItem}>
              <Text className={styles.infoLabel}>油耗</Text>
              <Text className={styles.infoValue}>{task.fuelConsumption}吨</Text>
            </View>
          )}
        </View>
      </View>

      {task.tugboats.length > 0 && (
        <View className={styles.infoCard}>
          <Text className={styles.cardTitle}>拖轮信息</Text>
          <View className={styles.infoList}>
            {task.tugboats.map((boat, index) => (
              <View key={boat.id} className={styles.infoItem}>
                <Text className={styles.infoLabel}>拖轮{index + 1}</Text>
                <Text className={styles.infoValue}>
                  {boat.name} · {boat.power}马力 · {boat.captainName}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View className={styles.timelineSection}>
        <Text className={styles.sectionTitle}>任务节点</Text>
        <View className={styles.timeline}>
          {allNodes.map((item, index) => (
            <View key={index} className={styles.timelineItem}>
              <View
                className={classnames(
                  styles.dot,
                  item.done && styles.completed,
                  item.current && styles.current
                )}
              />
              <View className={styles.nodeContent}>
                <Text className={styles.nodeTitle}>{nodeNames[item.type]}</Text>
                {item.node?.time && (
                  <Text className={styles.nodeTime}>{formatTime(item.node.time)}</Text>
                )}
                {item.node?.operatorName && (
                  <Text className={styles.nodeTime}>操作人：{item.node.operatorName}</Text>
                )}
                {item.node?.remark && (
                  <Text className={styles.nodeRemark}>{item.node.remark}</Text>
                )}
                {!item.done && !item.current && (
                  <Text className={styles.nodeTime}>未开始</Text>
                )}
                {item.current && !item.done && (
                  <Text className={styles.nodeTime}>待执行</Text>
                )}
              </View>
            </View>
          ))}
        </View>
      </View>

      {task.abnormalDescription && (
        <View className={styles.infoCard}>
          <Text className={styles.cardTitle}>异常说明</Text>
          <Text style={{ fontSize: '28rpx', color: '#4e5969', lineHeight: 1.6 }}>
            {task.abnormalDescription}
          </Text>
        </View>
      )}

      {task.status === 'pending' && (
        <View className={styles.bottomBar}>
          <View className={`${styles.btn} ${styles.primary}`} onClick={handleAccept}>
            <Text className={styles.btnText}>一键接单</Text>
          </View>
        </View>
      )}

      {(task.status === 'in_progress' || task.status === 'accepted') && (
        <View className={styles.bottomBar}>
          <View className={`${styles.btn} ${styles.primary}`} onClick={handleExecute}>
            <Text className={styles.btnText}>执行任务</Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

export default TaskDetailPage;
