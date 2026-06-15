import React, { useState } from 'react';
import { View, Text, Input, Textarea } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { mockShipList, mockBerthList } from '@/data/mockTasks';
import { useAppStore } from '@/store';
import type { TaskType } from '@/types';

interface FormData {
  type: TaskType;
  shipId: string;
  shipName: string;
  berthId: string;
  berthName: string;
  tugboatCount: number;
  scheduledTime: string;
  remark: string;
}

const taskTypes: { key: TaskType; name: string; icon: string }[] = [
  { key: 'docking', name: '靠泊作业', icon: '靠' },
  { key: 'undocking', name: '离泊作业', icon: '离' },
  { key: 'escorting', name: '护航作业', icon: '护' },
  { key: 'other', name: '其他', icon: '其' }
];

const CreateTaskPage: React.FC = () => {
  const createTask = useAppStore(state => state.createTask);
  const [formData, setFormData] = useState<FormData>({
    type: 'docking',
    shipId: '',
    shipName: '',
    berthId: '',
    berthName: '',
    tugboatCount: 2,
    scheduledTime: '',
    remark: ''
  });

  const handleTypeChange = (type: TaskType) => {
    setFormData(prev => ({ ...prev, type }));
  };

  const handleShipSelect = () => {
    Taro.showActionSheet({
      itemList: mockShipList.map(s => s.name),
      success: (res) => {
        const ship = mockShipList[res.tapIndex];
        setFormData(prev => ({
          ...prev,
          shipId: ship.id,
          shipName: ship.name
        }));
      }
    });
  };

  const handleBerthSelect = () => {
    Taro.showActionSheet({
      itemList: mockBerthList.map(b => b.name),
      success: (res) => {
        const berth = mockBerthList[res.tapIndex];
        setFormData(prev => ({
          ...prev,
          berthId: berth.id,
          berthName: berth.name
        }));
      }
    });
  };

  const handleTugboatCountChange = (delta: number) => {
    setFormData(prev => {
      const newCount = prev.tugboatCount + delta;
      if (newCount >= 1 && newCount <= 6) {
        return { ...prev, tugboatCount: newCount };
      }
      return prev;
    });
  };

  const handleTimeSelect = () => {
    console.log('[CreateTask] 选择时间');
    Taro.showToast({
      title: '时间选择功能',
      icon: 'none'
    });
  };

  const handleRemarkChange = (e: any) => {
    setFormData(prev => ({ ...prev, remark: e.detail.value }));
  };

  const handleSubmit = () => {
    if (!formData.shipId) {
      Taro.showToast({
        title: '请选择船舶',
        icon: 'none'
      });
      return;
    }
    if (!formData.berthId) {
      Taro.showToast({
        title: '请选择泊位',
        icon: 'none'
      });
      return;
    }

    Taro.showModal({
      title: '确认创建',
      content: '确定要创建该拖带任务吗？',
      success: (res) => {
        if (res.confirm) {
          const ship = mockShipList.find(s => s.id === formData.shipId)!;
          const berth = mockBerthList.find(b => b.id === formData.berthId)!;
          const typeName = taskTypes.find(t => t.key === formData.type)!.name;

          const newTask = createTask({
            type: formData.type,
            typeName,
            ship,
            berth,
            tugboatCount: formData.tugboatCount,
            scheduledTime: formData.scheduledTime || new Date(Date.now() + 3600 * 1000).toISOString(),
            remark: formData.remark,
            dispatcherId: 'd1',
            dispatcherName: '调度员-王工'
          });

          Taro.showToast({
            title: '创建成功',
            icon: 'success',
            duration: 2000
          });
          console.log('[CreateTask] 创建任务:', newTask);
          setTimeout(() => {
            Taro.navigateBack();
          }, 1500);
        }
      }
    });
  };

  const handleReset = () => {
    setFormData({
      type: 'docking',
      shipId: '',
      shipName: '',
      berthId: '',
      berthName: '',
      tugboatCount: 2,
      scheduledTime: '',
      remark: ''
    });
  };

  return (
    <View className={styles.createTaskPage}>
      <View className={styles.formSection}>
        <Text className={styles.sectionTitle}>任务类型</Text>
        <View className={styles.typeSelector}>
          {taskTypes.map(type => (
            <View
              key={type.key}
              className={classnames(styles.typeOption, formData.type === type.key && styles.active)}
              onClick={() => handleTypeChange(type.key)}
            >
              <View className={styles.typeIcon}>
                <Text>{type.icon}</Text>
              </View>
              <Text className={styles.typeName}>{type.name}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.formSection}>
        <Text className={styles.sectionTitle}>船舶信息</Text>
        <View className={styles.formItem} onClick={handleShipSelect}>
          <Text className={styles.formLabel}>选择船舶</Text>
          <Text
            className={classnames(
              styles.formValue,
              !formData.shipName && styles.placeholder
            )}
          >
            {formData.shipName || '请选择船舶'}
          </Text>
          <Text className={styles.formArrow}>›</Text>
        </View>
      </View>

      <View className={styles.formSection}>
        <Text className={styles.sectionTitle}>作业信息</Text>
        <View className={styles.formItem} onClick={handleBerthSelect}>
          <Text className={styles.formLabel}>作业泊位</Text>
          <Text
            className={classnames(
              styles.formValue,
              !formData.berthName && styles.placeholder
            )}
          >
            {formData.berthName || '请选择泊位'}
          </Text>
          <Text className={styles.formArrow}>›</Text>
        </View>
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>拖轮数量</Text>
          <View className={styles.stepper}>
            <View
              className={classnames(
                styles.stepBtn,
                formData.tugboatCount <= 1 && styles.disabled
              )}
              onClick={() => handleTugboatCountChange(-1)}
            >
              <Text>-</Text>
            </View>
            <Text className={styles.stepValue}>{formData.tugboatCount}</Text>
            <View
              className={classnames(
                styles.stepBtn,
                formData.tugboatCount >= 6 && styles.disabled
              )}
              onClick={() => handleTugboatCountChange(1)}
            >
              <Text>+</Text>
            </View>
          </View>
        </View>
        <View className={styles.formItem} onClick={handleTimeSelect}>
          <Text className={styles.formLabel}>计划时间</Text>
          <Text
            className={classnames(
              styles.formValue,
              !formData.scheduledTime && styles.placeholder
            )}
          >
            {formData.scheduledTime || '请选择时间'}
          </Text>
          <Text className={styles.formArrow}>›</Text>
        </View>
      </View>

      <View className={styles.formSection}>
        <Text className={styles.sectionTitle}>备注信息</Text>
        <View style={{ padding: '24rpx' }}>
          <Textarea
            className={styles.remarkInput}
            placeholder="请输入备注信息（选填）"
            value={formData.remark}
            onInput={handleRemarkChange}
            maxlength={500}
            autoHeight
          />
        </View>
      </View>

      <View className={styles.bottomBar}>
        <View className={`${styles.btn} ${styles.secondary}`} onClick={handleReset}>
          <Text className={styles.btnText}>重置</Text>
        </View>
        <View className={`${styles.btn} ${styles.primary}`} onClick={handleSubmit}>
          <Text className={styles.btnText}>创建任务</Text>
        </View>
      </View>
    </View>
  );
};

export default CreateTaskPage;
