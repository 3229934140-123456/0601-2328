import React, { useState, useEffect } from 'react';
import { View, Text, Input, Textarea } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppStore } from '@/store';
import type { Task, TaskNode } from '@/types';

interface ExecuteData {
  fuelConsumption: string;
  abnormalDescription: string;
  remark: string;
  photos: string[];
}

const steps = [
  { key: 'departure', label: '出发' },
  { key: 'arrival', label: '到达' },
  { key: 'completion', label: '完成' }
];

const TaskExecutePage: React.FC = () => {
  const router = useRouter();
  const taskId = router.params.id;
  const tasks = useAppStore(state => state.tasks);
  const getTaskById = useAppStore(state => state.getTaskById);
  const addTaskNode = useAppStore(state => state.addTaskNode);
  const updateTaskCompletion = useAppStore(state => state.updateTaskCompletion);
  const [task, setTask] = useState<Task | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [executeData, setExecuteData] = useState<ExecuteData>({
    fuelConsumption: '',
    abnormalDescription: '',
    remark: '',
    photos: []
  });

  useEffect(() => {
    if (taskId) {
      const found = getTaskById(taskId);
      if (found) {
        setTask(found);
        const doneCount = found.nodes.length;
        setCurrentStep(doneCount < 3 ? doneCount : 2);
      }
    }
  }, [taskId, tasks, getTaskById]);

  const handleNodeAction = (stepIndex: number) => {
    const step = steps[stepIndex];
    const stepLabels: Record<string, string> = {
      departure: '出发',
      arrival: '到达',
      completion: '完成'
    };
    Taro.showModal({
      title: `确认${step.label}`,
      content: `确定要上报${step.label}节点吗？`,
      success: (res) => {
        if (res.confirm && taskId) {
          const node: TaskNode = {
            id: `node_${Date.now()}`,
            type: step.key as 'departure' | 'arrival' | 'completion',
            time: new Date().toISOString(),
            operatorId: 'c1',
            operatorName: '张船长',
            remark: `${stepLabels[step.key]}节点已上报`
          };
          addTaskNode(taskId, node);
          Taro.showToast({
            title: `${step.label}成功`,
            icon: 'success'
          });
          console.log('[TaskExecute] 上报节点:', step.key);
          if (stepIndex < 2) {
            setCurrentStep(stepIndex + 1);
          }
        }
      }
    });
  };

  const handleVoiceNote = () => {
    Taro.showToast({
      title: '语音备注功能',
      icon: 'none'
    });
    console.log('[TaskExecute] 语音备注');
  };

  const handleAddPhoto = () => {
    Taro.chooseImage({
      count: 3,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        setExecuteData(prev => ({
          ...prev,
          photos: [...prev.photos, ...res.tempFilePaths].slice(0, 6)
        }));
      },
      fail: (err) => {
        console.error('[TaskExecute] 选择图片失败:', err);
      }
    });
  };

  const handleRemovePhoto = (index: number) => {
    setExecuteData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }));
  };

  const handleInputChange = (field: keyof ExecuteData, value: string) => {
    setExecuteData(prev => ({ ...prev, [field]: value }));
  };

  const handleComplete = () => {
    if (!executeData.fuelConsumption) {
      Taro.showToast({
        title: '请填写油耗',
        icon: 'none'
      });
      return;
    }

    Taro.showModal({
      title: '确认完成',
      content: '确定要完成该任务吗？完成后将提交所有数据。',
      success: (res) => {
        if (res.confirm && taskId) {
          updateTaskCompletion(taskId, {
            fuelConsumption: parseFloat(executeData.fuelConsumption),
            abnormalDescription: executeData.abnormalDescription || undefined,
            remark: executeData.remark || undefined
          });
          Taro.showToast({
            title: '任务已完成',
            icon: 'success',
            duration: 2000
          });
          console.log('[TaskExecute] 完成任务:', executeData);
          setTimeout(() => {
            Taro.navigateBack();
          }, 1500);
        }
      }
    });
  };

  const progressPercent = (currentStep / (steps.length - 1)) * 100;

  if (!task) {
    return (
      <View className={styles.taskExecutePage}>
        <Text style={{ padding: '100rpx', display: 'block', textAlign: 'center', color: '#86909c' }}>
          加载中...
        </Text>
      </View>
    );
  }

  return (
    <View className={styles.taskExecutePage}>
      <View className={styles.taskHeader}>
        <Text className={styles.taskNo}>{task.taskNo}</Text>
        <Text className={styles.taskType}>{task.typeName}</Text>
        <Text className={styles.shipName}>{task.ship.name} · {task.berth.name}</Text>
      </View>

      <View className={styles.nodeProgress}>
        <Text className={styles.sectionTitle}>任务进度</Text>
        <View className={styles.progressSteps}>
          <View className={styles.progressBar} style={{ width: `${progressPercent}%` }} />
          {steps.map((step, index) => (
            <View key={step.key} className={styles.stepItem}>
              <View
                className={classnames(
                  styles.stepDot,
                  index < currentStep && styles.done,
                  index === currentStep && styles.current
                )}
              >
                <Text className={styles.dotText}>
                  {index < currentStep ? '✓' : index + 1}
                </Text>
              </View>
              <Text className={styles.stepLabel}>{step.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.actionSection}>
        <Text className={styles.sectionTitle}>节点上报</Text>
        <View className={styles.actionList}>
          {steps.map((step, index) => {
            const isDone = index < currentStep;
            const isCurrent = index === currentStep;
            const canAction = isCurrent && !isDone;

            return (
              <View key={step.key} className={styles.actionItem}>
                <View className={styles.actionIcon}>
                  <Text className={styles.iconText}>
                    {step.key === 'departure' ? '出' : step.key === 'arrival' ? '到' : '完'}
                  </Text>
                </View>
                <View className={styles.actionInfo}>
                  <Text className={styles.actionName}>{step.label}节点</Text>
                  <Text className={styles.actionDesc}>
                    {isDone ? '已完成' : isCurrent ? '点击右侧按钮上报' : '待执行'}
                  </Text>
                </View>
                <View
                  className={classnames(
                    styles.actionBtn,
                    !canAction && styles.disabled
                  )}
                  onClick={() => canAction && handleNodeAction(index)}
                >
                  <Text className={styles.btnText}>
                    {isDone ? '已完成' : '上报'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      <View className={styles.actionSection}>
        <Text className={styles.sectionTitle}>补充信息</Text>
        <View className={styles.actionList}>
          <View className={styles.actionItem} onClick={handleVoiceNote}>
            <View className={styles.actionIcon}>
              <Text className={styles.iconText}>音</Text>
            </View>
            <View className={styles.actionInfo}>
              <Text className={styles.actionName}>语音备注</Text>
              <Text className={styles.actionDesc}>录制语音备注信息</Text>
            </View>
            <View className={styles.actionBtn}>
              <Text className={styles.btnText}>录制</Text>
            </View>
          </View>
        </View>
      </View>

      <View className={styles.photoSection}>
        <Text className={styles.sectionTitle}>现场照片</Text>
        <View className={styles.photoGrid}>
          {executeData.photos.map((photo, index) => (
            <View key={index} className={styles.photoItem}>
              <Text className={styles.photoImg}>{photo.substring(0, 10)}...</Text>
              <View className={styles.removeBtn} onClick={() => handleRemovePhoto(index)}>
                <Text>×</Text>
              </View>
            </View>
          ))}
          {executeData.photos.length < 6 && (
            <View className={`${styles.photoItem} ${styles.addBtn}`} onClick={handleAddPhoto}>
              <Text className={styles.addIcon}>+</Text>
            </View>
          )}
        </View>
      </View>

      <View className={styles.infoSection}>
        <Text className={styles.sectionTitle}>油耗与异常</Text>
        <View className={styles.inputGroup}>
          <Text className={styles.inputLabel}>油耗（吨）</Text>
          <Input
            className={styles.inputField}
            type="digit"
            placeholder="请输入油耗"
            value={executeData.fuelConsumption}
            onInput={(e) => handleInputChange('fuelConsumption', e.detail.value)}
          />
        </View>
        <View className={styles.inputGroup}>
          <Text className={styles.inputLabel}>异常说明</Text>
          <Textarea
            className={styles.textareaField}
            placeholder="请输入异常说明（无异常可不填）"
            value={executeData.abnormalDescription}
            onInput={(e) => handleInputChange('abnormalDescription', e.detail.value)}
            maxlength={500}
            autoHeight
          />
        </View>
        <View className={styles.inputGroup}>
          <Text className={styles.inputLabel}>其他备注</Text>
          <Textarea
            className={styles.textareaField}
            placeholder="请输入其他备注信息（选填）"
            value={executeData.remark}
            onInput={(e) => handleInputChange('remark', e.detail.value)}
            maxlength={300}
            autoHeight
          />
        </View>
      </View>

      <View className={styles.bottomBar}>
        <View className={`${styles.btn} ${styles.secondary}`} onClick={handleVoiceNote}>
          <Text className={styles.btnText}>语音备注</Text>
        </View>
        <View className={`${styles.btn} ${styles.success}`} onClick={handleComplete}>
          <Text className={styles.btnText}>完成任务</Text>
        </View>
      </View>
    </View>
  );
};

export default TaskExecutePage;
