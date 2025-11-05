import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import pb from '@/lib/pocketbase';
import { useAuth } from '@/contexts/AuthContext';

interface UserSettings {
  id?: string;
  userId: string;
  firstName?: string;
  lastName?: string;
  company?: string;
  emailNotifications: boolean;
  slackNotifications: boolean;
  webhookNotifications: boolean;
  darkMode: boolean;
  timezone?: string;
  language?: string;
}

export function useUserSettings() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: settings, isLoading, error } = useQuery({
    queryKey: ['userSettings', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      try {
        const records = await pb.collection('user_settings').getList(1, 1, {
          filter: `userId = "${user.id}"`,
        });
        
        if (records.items.length > 0) {
          return records.items[0] as unknown as UserSettings;
        }
        
        // Create default settings if none exist
        const defaultSettings = {
          userId: user.id,
          emailNotifications: true,
          slackNotifications: false,
          webhookNotifications: false,
          darkMode: false,
          timezone: 'UTC',
          language: 'English',
        };
        
        const created = await pb.collection('user_settings').create(defaultSettings);
        return created as unknown as UserSettings;
      } catch (error) {
        console.error('Error fetching settings:', error);
        throw error;
      }
    },
    enabled: !!user?.id,
  });

  const updateSettings = useMutation({
    mutationFn: async (data: Partial<UserSettings>) => {
      if (!settings?.id) throw new Error('Settings not found');
      return await pb.collection('user_settings').update(settings.id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSettings', user?.id] });
    },
  });

  return {
    settings,
    isLoading,
    error,
    updateSettings,
  };
}
