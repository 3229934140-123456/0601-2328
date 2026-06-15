import React from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { useAppStore } from '@/store';
import { mockTugboatList } from '@/data/mockTasks';

const MapPage: React.FC = () => {
  const tasks = useAppStore(state => state.tasks);
  const channelAlerts = useAppStore(state => state.channelAlerts);

  const activeTasks = tasks.filter(
    t => t.status === 'pending' || t.status === 'accepted' || t.status === 'in_progress'
  );

  const workingTugboats = mockTugboatList.filter(t => t.status === 'working');

  const handleMarkerClick = (type: string, id: string) => {
    if (type === 'task') {
      Taro.navigateTo({
        url: `/pages/task-detail/index?id=${id}`
      });
    }
    console.log('[Map] 点击标记:', type, id);
  };

  return (
    <View className={styles.mapPage}>
      <View className={styles.mapContainer}>
        <View className={styles.dockArea}>
          <Text className={styles.dockLabel}>港区码头</Text>
          <View className={styles.berthList}>
            {['1号', '2号', '3号', '4号', '5号'].map((berth, index) => (
              <View key={index} style={{ position: 'relative' }}>
                <View
                  style={{
                    width: '60rpx',
                    height: '80rpx',
                    backgroundColor: '#7a8c6e',
                    borderRadius: '8rpx 8rpx 0 0',
                    marginTop: '30rpx'
                  }}
                />
                <Text
                  style={{
                    position: 'absolute',
                    bottom: '-28rpx',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    fontSize: '20rpx',
                    color: '#5a6b4e'
                  }}
                >
                  {berth}泊
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.channel} />

        <View className={styles.waterPattern}>
          {[15, 35, 55, 75].map((top, index) => (
            <View
              key={index}
              className={styles.wave}
              style={{ top: `${top}%` }}
            />
          ))}
        </View>
      </View>

      <View className={styles.mapMarkers}>
        {activeTasks.map((task, index) => (
          <View
            key={task.id}
            className={`${styles.marker} ${styles.task}`}
            style={{ left: `${20 + index * 15}%`, top: `${35 + (index % 3) * 15}%` }}
            onClick={() => handleMarkerClick('task', task.id)}
          >
            <View className={styles.markerIcon}>
              <Text className={styles.markerText}>任</Text>
            </View>
          </View>
        ))}

        {workingTugboats.map((boat, index) => (
          <View
            key={boat.id}
            className={`${styles.marker} ${styles.tugboat}`}
            style={{ left: `${25 + index * 20}%`, top: `${45 + (index % 2) * 10}%` }}
            onClick={() => handleMarkerClick('tugboat', boat.id)}
          >
            <View className={styles.markerIcon}>
              <Text className={styles.markerText}>拖</Text>
            </View>
          </View>
        ))}

        {channelAlerts.map((alert, index) => (
          <View
            key={alert.id}
            className={`${styles.marker} ${styles.alert}`}
            style={{ left: `${30 + index * 20}%`, top: `${50 + index * 10}%` }}
            onClick={() => handleMarkerClick('alert', alert.id)}
          >
            <View className={styles.markerIcon}>
              <Text className={styles.markerText}>!</Text>
            </View>
          </View>
        ))}
      </View>

      <View className={styles.infoPanel}>
        <Text className={styles.panelTitle}>航道概况</Text>
        <View className={styles.panelStats}>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{activeTasks.length}</Text>
            <Text className={styles.statLabel}>待执行任务</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{workingTugboats.length}</Text>
            <Text className={styles.statLabel}>作业拖轮</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNumber}>{channelAlerts.length}</Text>
            <Text className={styles.statLabel}>航道提醒</Text>
          </View>
        </View>
      </View>

      <View className={styles.legendPanel}>
        <View className={styles.legendItem}>
          <View className={`${styles.legendDot} ${styles.task}`} />
          <Text className={styles.legendText}>任务点</Text>
        </View>
        <View className={styles.legendItem}>
          <View className={`${styles.legendDot} ${styles.tugboat}`} />
          <Text className={styles.legendText}>拖轮</Text>
        </View>
        <View className={styles.legendItem}>
          <View className={`${styles.legendDot} ${styles.alert}`} />
          <Text className={styles.legendText}>提醒</Text>
        </View>
      </View>

      <View className={styles.alertPanel}>
        <Text className={styles.alertTitle}>航道提醒</Text>
        <View className={styles.alertList}>
          {channelAlerts.map(alert => (
            <Text key={alert.id} className={styles.alertItem}>
              {alert.title}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
};

export default MapPage;
