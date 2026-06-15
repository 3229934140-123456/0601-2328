import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppStore } from '@/store';
import type { Message, MessageType } from '@/types';
import dayjs from 'dayjs';

const tabs = [
  { key: 'all', label: '全部' },
  { key: 'task', label: '任务' },
  { key: 'system', label: '系统' },
  { key: 'warning', label: '提醒' }
];

const typeIconMap: Record<MessageType, string> = {
  task: '任',
  system: '系',
  notification: '通',
  warning: '警'
};

const MessagesPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('all');
  const messages = useAppStore(state => state.messages);
  const markAllMessagesRead = useAppStore(state => state.markAllMessagesRead);
  const markMessageRead = useAppStore(state => state.markMessageRead);
  const getUnreadMessageCount = useAppStore(state => state.getUnreadMessageCount);

  const unreadCount = useMemo(() => {
    return getUnreadMessageCount();
  }, [messages, getUnreadMessageCount]);

  const filteredMessages = useMemo(() => {
    if (activeTab === 'all') return messages;
    if (activeTab === 'warning') {
      return messages.filter(m => m.type === 'warning' || m.type === 'notification');
    }
    return messages.filter(m => m.type === activeTab);
  }, [activeTab, messages]);

  const handleTabChange = (key: string) => {
    setActiveTab(key);
  };

  const handleMessageClick = (message: Message) => {
    console.log('[Messages] 点击消息:', message.id);
    if (!message.isRead) {
      markMessageRead(message.id);
    }
    if (message.taskId) {
      Taro.navigateTo({
        url: `/pages/task-detail/index?id=${message.taskId}`
      });
    }
  };

  const handleMarkAll = () => {
    Taro.showModal({
      title: '全部已读',
      content: '确定将所有消息标记为已读吗？',
      success: (res) => {
        if (res.confirm) {
          markAllMessagesRead();
          Taro.showToast({
            title: '已全部标为已读',
            icon: 'success'
          });
        }
      }
    });
  };

  const formatTime = (time: string) => {
    const now = dayjs();
    const msgTime = dayjs(time);
    const diffHours = now.diff(msgTime, 'hour');

    if (diffHours < 1) {
      return `${now.diff(msgTime, 'minute')}分钟前`;
    } else if (diffHours < 24) {
      return `${diffHours}小时前`;
    } else {
      return msgTime.format('MM-DD HH:mm');
    }
  };

  return (
    <View className={styles.messagesPage}>
      <View className={styles.header}>
        <View className={styles.unreadCount}>
          <Text>未读消息：</Text>
          <Text className={styles.count}>{unreadCount}条</Text>
        </View>
        <Text className={styles.markAll} onClick={handleMarkAll}>
          全部已读
        </Text>
      </View>

      <View className={styles.categoryTabs}>
        {tabs.map(tab => (
          <View
            key={tab.key}
            className={classnames(styles.tabItem, activeTab === tab.key && styles.active)}
            onClick={() => handleTabChange(tab.key)}
          >
            <Text className={styles.tabText}>{tab.label}</Text>
            {tab.key === 'all' && unreadCount > 0 && (
              <View className={styles.badge}>{unreadCount}</View>
            )}
          </View>
        ))}
      </View>

      <ScrollView scrollY className={styles.messageList}>
        {filteredMessages.length > 0 ? (
          filteredMessages.map(message => (
            <View
              key={message.id}
              className={styles.messageItem}
              onClick={() => handleMessageClick(message)}
            >
              {!message.isRead && <View className={styles.unreadDot} />}
              <View className={styles.itemHeader}>
                <View className={`${styles.typeIcon} ${styles[message.type]}`}>
                  <Text className={styles.iconText}>{typeIconMap[message.type]}</Text>
                </View>
                <Text className={styles.title}>{message.title}</Text>
              </View>
              <Text className={styles.content}>{message.content}</Text>
              <Text className={styles.time}>{formatTime(message.createTime)}</Text>
            </View>
          ))
        ) : (
          <View style={{ padding: '100rpx 0', textAlign: 'center' }}>
            <Text style={{ fontSize: '28rpx', color: '#86909c' }}>暂无消息</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default MessagesPage;
