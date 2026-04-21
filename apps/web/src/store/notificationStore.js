import { create } from 'zustand'

export const useNotificationStore = create((set) => ({
  notifications: [],

  add: (occurrence) =>
    set((state) => ({
      notifications: [
        { ...occurrence, receivedAt: new Date().toISOString(), read: false },
        ...state.notifications,
      ].slice(0, 50), 
    })),

  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),

  unreadCount: () => {
    
  },
}))
