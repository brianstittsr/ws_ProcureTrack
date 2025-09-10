import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { NotificationSchedule, NotificationHistory, AutomationSettings } from '../types/automation';

export class AutomationService {
  private static instance: AutomationService;
  
  public static getInstance(): AutomationService {
    if (!AutomationService.instance) {
      AutomationService.instance = new AutomationService();
    }
    return AutomationService.instance;
  }

  // Notification Schedules
  async createSchedule(schedule: Omit<NotificationSchedule, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const scheduleData = {
        ...schedule,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, 'notificationSchedules'), scheduleData);
      return docRef.id;
    } catch (error) {
      console.error('Error creating schedule:', error);
      throw new Error('Failed to create notification schedule');
    }
  }

  async updateSchedule(id: string, updates: Partial<NotificationSchedule>): Promise<void> {
    try {
      const scheduleRef = doc(db, 'notificationSchedules', id);
      await updateDoc(scheduleRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error updating schedule:', error);
      throw new Error('Failed to update notification schedule');
    }
  }

  async deleteSchedule(id: string): Promise<void> {
    try {
      const scheduleRef = doc(db, 'notificationSchedules', id);
      await deleteDoc(scheduleRef);
    } catch (error) {
      console.error('Error deleting schedule:', error);
      throw new Error('Failed to delete notification schedule');
    }
  }

  async getUserSchedules(userId: string): Promise<NotificationSchedule[]> {
    try {
      const q = query(
        collection(db, 'notificationSchedules'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as NotificationSchedule));
    } catch (error) {
      console.error('Error fetching schedules:', error);
      throw new Error('Failed to fetch notification schedules');
    }
  }

  async toggleSchedule(id: string, enabled: boolean): Promise<void> {
    try {
      await this.updateSchedule(id, { enabled });
    } catch (error) {
      console.error('Error toggling schedule:', error);
      throw new Error('Failed to toggle notification schedule');
    }
  }

  // Notification History
  async createHistoryEntry(history: Omit<NotificationHistory, 'id'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'notificationHistory'), history);
      return docRef.id;
    } catch (error) {
      console.error('Error creating history entry:', error);
      throw new Error('Failed to create history entry');
    }
  }

  async getScheduleHistory(scheduleId: string, limit: number = 50): Promise<NotificationHistory[]> {
    try {
      const q = query(
        collection(db, 'notificationHistory'),
        where('scheduleId', '==', scheduleId),
        orderBy('executedAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.slice(0, limit).map(doc => ({
        id: doc.id,
        ...doc.data()
      } as NotificationHistory));
    } catch (error) {
      console.error('Error fetching history:', error);
      throw new Error('Failed to fetch notification history');
    }
  }

  async getUserHistory(userId: string, limit: number = 100): Promise<NotificationHistory[]> {
    try {
      // First get user's schedules to filter history
      const userSchedules = await this.getUserSchedules(userId);
      const scheduleIds = userSchedules.map(s => s.id);

      if (scheduleIds.length === 0) return [];

      const q = query(
        collection(db, 'notificationHistory'),
        where('scheduleId', 'in', scheduleIds),
        orderBy('executedAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.slice(0, limit).map(doc => ({
        id: doc.id,
        ...doc.data()
      } as NotificationHistory));
    } catch (error) {
      console.error('Error fetching user history:', error);
      throw new Error('Failed to fetch notification history');
    }
  }

  // Automation Settings
  async getAutomationSettings(userId: string): Promise<AutomationSettings | null> {
    try {
      const q = query(
        collection(db, 'automationSettings'),
        where('userId', '==', userId)
      );
      
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) return null;

      const doc = querySnapshot.docs[0];
      return {
        ...doc.data()
      } as AutomationSettings;
    } catch (error) {
      console.error('Error fetching automation settings:', error);
      throw new Error('Failed to fetch automation settings');
    }
  }

  async updateAutomationSettings(userId: string, settings: Partial<AutomationSettings>): Promise<void> {
    try {
      const q = query(
        collection(db, 'automationSettings'),
        where('userId', '==', userId)
      );
      
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        // Create new settings
        await addDoc(collection(db, 'automationSettings'), {
          ...settings,
          userId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      } else {
        // Update existing settings
        const docRef = doc(db, 'automationSettings', querySnapshot.docs[0].id);
        await updateDoc(docRef, {
          ...settings,
          updatedAt: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error('Error updating automation settings:', error);
      throw new Error('Failed to update automation settings');
    }
  }

  // Utility methods
  calculateNextRun(schedule: NotificationSchedule): Date {
    const now = new Date();
    const [hours, minutes] = schedule.time.split(':').map(Number);
    
    let nextRun = new Date();
    nextRun.setHours(hours, minutes, 0, 0);

    switch (schedule.frequency) {
      case 'daily':
        if (nextRun <= now) {
          nextRun.setDate(nextRun.getDate() + 1);
        }
        break;
        
      case 'weekly':
        const targetDay = schedule.dayOfWeek || 1;
        const currentDay = nextRun.getDay();
        let daysUntilTarget = targetDay - currentDay;
        
        if (daysUntilTarget <= 0 || (daysUntilTarget === 0 && nextRun <= now)) {
          daysUntilTarget += 7;
        }
        
        nextRun.setDate(nextRun.getDate() + daysUntilTarget);
        break;
        
      case 'monthly':
        const targetDate = schedule.dayOfMonth || 1;
        nextRun.setDate(targetDate);
        
        if (nextRun <= now) {
          nextRun.setMonth(nextRun.getMonth() + 1);
          nextRun.setDate(targetDate);
        }
        break;
    }

    return nextRun;
  }

  async updateNextRunTime(scheduleId: string): Promise<void> {
    try {
      const schedules = await this.getUserSchedules(''); // This would need the actual user ID
      const schedule = schedules.find(s => s.id === scheduleId);
      
      if (schedule) {
        const nextRun = this.calculateNextRun(schedule);
        await this.updateSchedule(scheduleId, { 
          nextRun: nextRun.toISOString() 
        });
      }
    } catch (error) {
      console.error('Error updating next run time:', error);
    }
  }
}
