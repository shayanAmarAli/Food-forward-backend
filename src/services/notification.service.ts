import Pusher from 'pusher';
import { User } from '../models/user.model';
import { config } from '../config';

class NotificationService {
  private static instance: NotificationService;
  private pusher: Pusher | null = null;
  private enabled = true;

  private constructor() {
    // If Pusher credentials are not provided, disable notifications
    if (!config.pusher.appId || !config.pusher.key || !config.pusher.secret) {
      this.enabled = false;
      console.warn('Pusher not configured - notifications are disabled.');
      return;
    }

    try {
      this.pusher = new Pusher({
        appId: config.pusher.appId,
        key: config.pusher.key,
        secret: config.pusher.secret,
        cluster: config.pusher.cluster,
        useTLS: config.pusher.useTLS,
      });
      console.log('[NOTIFICATION] Pusher initialized successfully');
    } catch (err) {
      this.enabled = false;
      console.warn('Failed to initialize Pusher. Notifications disabled.', err);
    }
  }

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  /**
   * Send notification to a specific user via Pusher
   * @param userId - The user ID to send notification to
   * @param title - Notification title
   * @param body - Notification body/message
   * @param data - Additional data to include
   */
  public async sendNotificationToUser(
    userId: string,
    title: string,
    body: string,
    data: { [key: string]: string } = {}
  ): Promise<void> {
    if (!this.enabled || !this.pusher) {
      console.log('[NOTIFICATION] Service is disabled - Pusher not configured');
      return;
    }

    try {
      const user = await User.findById(userId);
      if (!user) {
        console.log(`[NOTIFICATION] User ${userId} not found`);
        return;
      }

      // Channel name format: user-{userId}
      const channel = `user-${userId}`;
      
      await this.pusher.trigger(channel, 'notification', {
        title,
        body,
        ...data,
        timestamp: new Date().toISOString(),
      });

      console.log(`[NOTIFICATION] Successfully sent to user ${userId} (${user.email})`);
    } catch (error) {
      console.error(`[NOTIFICATION] Error sending notification to user ${userId}:`, error);
    }
  }

  /**
   * Send notification to nearby NGO and Personal users via Pusher
   * @param location - [longitude, latitude] coordinates
   * @param radius - Radius in kilometers
   * @param title - Notification title
   * @param body - Notification body/message
   * @param data - Additional data to include
   */
  public async sendNotificationToNearbyNGOs(
    location: number[],
    radius: number,
    title: string,
    body: string,
    data: { [key: string]: string } = {}
  ): Promise<void> {
    if (!this.enabled || !this.pusher) {
      console.log('[NOTIFICATION] Service is disabled - Pusher not configured');
      return;
    }
    
    console.log(`[NOTIFICATION] Finding nearby NGO/Personal users within ${radius}km of [${location[0]}, ${location[1]}]`);
    
    try {
      // Find nearby users with role 'ngo' or 'personal'
      const nearbyUsers = await User.find({
        role: { $in: ['ngo', 'personal'] },
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: location,
            },
            $maxDistance: radius * 1000, // Convert km to meters
          },
        },
      });

      console.log(`[NOTIFICATION] Found ${nearbyUsers.length} nearby NGO/Personal user(s)`);
      
      if (nearbyUsers.length === 0) {
        console.log('[NOTIFICATION] No users found within range');
        return;
      }

      // Send notification to each user via their personal channel
      const notifications = nearbyUsers.map(async (user) => {
        try {
          const channel = `user-${user._id.toString()}`;
          
          await this.pusher!.trigger(channel, 'notification', {
            title,
            body,
            ...data,
            timestamp: new Date().toISOString(),
          });

          console.log(`[NOTIFICATION] Successfully sent to ${user.role}: ${user.name} (${user.email})`);
        } catch (error) {
          console.error(`[NOTIFICATION] Failed to send to ${user.email}:`, error);
        }
      });

      await Promise.all(notifications);
      console.log(`[NOTIFICATION] Completed sending notifications to ${nearbyUsers.length} user(s)`);
    } catch (error) {
      console.error('[NOTIFICATION] Error sending notifications to nearby users:', error);
    }
  }
}

export const notificationService = NotificationService.getInstance();