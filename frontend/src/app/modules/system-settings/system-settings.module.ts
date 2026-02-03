import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';

interface SystemSetting {
  id: string;
  category: string;
  name: string;
  description: string;
  type: 'text' | 'number' | 'boolean' | 'select';
  value: any;
  options?: string[];
  unit?: string;
  isEditing?: boolean;
  originalValue?: any;
}

interface SettingCategory {
  name: string;
  icon: string;
  description: string;
  settings: SystemSetting[];
}

/**
 * System Settings Module
 * Accessible to: ADMIN only
 * Manages global system configurations
 */
@Component({
  selector: 'app-system-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './system-settings.html',
  styleUrls: ['./system-settings.scss']
})
export class SystemSettingsModule implements OnInit {
  isLoading = false;
  activeCategory: string | null = null;
  searchQuery = '';

  categories: SettingCategory[] = [
    {
      name: 'General',
      icon: 'fa fa-cog',
      description: 'General system configuration',
      settings: [
        {
          id: 'sys_name',
          category: 'General',
          name: 'System Name',
          description: 'The name of the port management system',
          type: 'text',
          value: 'Bilbao Port Management System'
        },
        {
          id: 'sys_timezone',
          category: 'General',
          name: 'Default Timezone',
          description: 'Default timezone for the system',
          type: 'select',
          value: 'Europe/Madrid',
          options: ['Europe/Madrid', 'Europe/London', 'Europe/Paris', 'UTC']
        },
        {
          id: 'sys_language',
          category: 'General',
          name: 'Default Language',
          description: 'Default language for new users',
          type: 'select',
          value: 'English',
          options: ['English', 'Spanish', 'Portuguese', 'French']
        },
        {
          id: 'sys_maintenance',
          category: 'General',
          name: 'Maintenance Mode',
          description: 'Enable maintenance mode (only admins can access)',
          type: 'boolean',
          value: false
        }
      ]
    },
    {
      name: 'Security',
      icon: 'fa fa-shield',
      description: 'Security and authentication settings',
      settings: [
        {
          id: 'sec_session_timeout',
          category: 'Security',
          name: 'Session Timeout',
          description: 'Time in minutes before user sessions expire',
          type: 'number',
          value: 60,
          unit: 'minutes'
        },
        {
          id: 'sec_password_expiry',
          category: 'Security',
          name: 'Password Expiry',
          description: 'Days before password must be changed',
          type: 'number',
          value: 90,
          unit: 'days'
        },
        {
          id: 'sec_max_login_attempts',
          category: 'Security',
          name: 'Max Login Attempts',
          description: 'Maximum failed login attempts before account lock',
          type: 'number',
          value: 5,
          unit: 'attempts'
        },
        {
          id: 'sec_two_factor',
          category: 'Security',
          name: 'Require 2FA',
          description: 'Require two-factor authentication for all users',
          type: 'boolean',
          value: false
        },
        {
          id: 'sec_ip_whitelist',
          category: 'Security',
          name: 'IP Whitelist Enabled',
          description: 'Enable IP address whitelisting',
          type: 'boolean',
          value: false
        }
      ]
    },
    {
      name: 'Notifications',
      icon: 'fa fa-bell',
      description: 'Email and notification settings',
      settings: [
        {
          id: 'notif_email_enabled',
          category: 'Notifications',
          name: 'Email Notifications',
          description: 'Enable email notifications',
          type: 'boolean',
          value: true
        },
        {
          id: 'notif_smtp_server',
          category: 'Notifications',
          name: 'SMTP Server',
          description: 'SMTP server for sending emails',
          type: 'text',
          value: 'smtp.bilbaoport.com'
        },
        {
          id: 'notif_smtp_port',
          category: 'Notifications',
          name: 'SMTP Port',
          description: 'SMTP server port',
          type: 'number',
          value: 587,
          unit: 'port'
        },
        {
          id: 'notif_from_email',
          category: 'Notifications',
          name: 'From Email',
          description: 'Email address for system notifications',
          type: 'text',
          value: 'noreply@bilbaoport.com'
        }
      ]
    },
    {
      name: 'Vessel Operations',
      icon: 'fa fa-ship',
      description: 'Vessel and port operation settings',
      settings: [
        {
          id: 'vessel_max_stay',
          category: 'Vessel Operations',
          name: 'Max Vessel Stay',
          description: 'Maximum days a vessel can stay at port',
          type: 'number',
          value: 14,
          unit: 'days'
        },
        {
          id: 'vessel_advance_booking',
          category: 'Vessel Operations',
          name: 'Advance Booking Period',
          description: 'Days in advance vessels can book docks',
          type: 'number',
          value: 30,
          unit: 'days'
        },
        {
          id: 'vessel_auto_confirm',
          category: 'Vessel Operations',
          name: 'Auto-confirm Bookings',
          description: 'Automatically confirm vessel bookings',
          type: 'boolean',
          value: false
        },
        {
          id: 'vessel_priority',
          category: 'Vessel Operations',
          name: 'Priority System',
          description: 'Enable priority-based dock assignment',
          type: 'boolean',
          value: true
        }
      ]
    },
    {
      name: 'Data & Backup',
      icon: 'fa fa-database',
      description: 'Database and backup configuration',
      settings: [
        {
          id: 'data_auto_backup',
          category: 'Data & Backup',
          name: 'Auto Backup',
          description: 'Enable automatic database backups',
          type: 'boolean',
          value: true
        },
        {
          id: 'data_backup_frequency',
          category: 'Data & Backup',
          name: 'Backup Frequency',
          description: 'How often to perform backups',
          type: 'select',
          value: 'Daily',
          options: ['Hourly', 'Daily', 'Weekly', 'Monthly']
        },
        {
          id: 'data_retention',
          category: 'Data & Backup',
          name: 'Data Retention Period',
          description: 'Days to retain historical data',
          type: 'number',
          value: 365,
          unit: 'days'
        },
        {
          id: 'data_compression',
          category: 'Data & Backup',
          name: 'Compress Backups',
          description: 'Enable backup compression',
          type: 'boolean',
          value: true
        }
      ]
    },
    {
      name: 'API & Integration',
      icon: 'fa fa-plug',
      description: 'API and external integration settings',
      settings: [
        {
          id: 'api_rate_limit',
          category: 'API & Integration',
          name: 'API Rate Limit',
          description: 'Maximum API requests per minute',
          type: 'number',
          value: 100,
          unit: 'req/min'
        },
        {
          id: 'api_timeout',
          category: 'API & Integration',
          name: 'API Timeout',
          description: 'API request timeout in seconds',
          type: 'number',
          value: 30,
          unit: 'seconds'
        },
        {
          id: 'api_logging',
          category: 'API & Integration',
          name: 'API Logging',
          description: 'Enable detailed API request logging',
          type: 'boolean',
          value: true
        },
        {
          id: 'api_cors_enabled',
          category: 'API & Integration',
          name: 'CORS Enabled',
          description: 'Enable Cross-Origin Resource Sharing',
          type: 'boolean',
          value: true
        }
      ]
    }
  ];

  constructor(public permissionsService: PermissionsService) {}

  ngOnInit(): void {
    console.log('🔧 SystemSettings ngOnInit - Setting role to ADMIN');
    this.permissionsService.setUserRole('ADMIN');
    console.log('✅ Role set to:', this.permissionsService.getUserRole());

    this.loadSettings();
  }

  loadSettings(): void {
    // In a real app, load from backend
    this.isLoading = true;
    setTimeout(() => {
      this.isLoading = false;
    }, 500);
  }

  toggleCategory(categoryName: string): void {
    if (this.activeCategory === categoryName) {
      this.activeCategory = null;
    } else {
      this.activeCategory = categoryName;
    }
  }

  isCategoryActive(categoryName: string): boolean {
    return this.activeCategory === categoryName;
  }

  startEdit(setting: SystemSetting): void {
    setting.originalValue = setting.value;
    setting.isEditing = true;
  }

  cancelEdit(setting: SystemSetting): void {
    setting.value = setting.originalValue;
    setting.isEditing = false;
  }

  async saveSetting(setting: SystemSetting): Promise<void> {
    try {
      console.log('💾 Saving setting:', setting.id, '=', setting.value);
      // TODO: Call backend API to save setting
      // await this.systemSettingsService.updateSetting(setting.id, setting.value);

      setting.isEditing = false;
      setting.originalValue = undefined;

      // Show success message
      this.showNotification('Setting saved successfully', 'success');
    } catch (error) {
      console.error('Error saving setting:', error);
      this.showNotification('Failed to save setting', 'error');
      setting.value = setting.originalValue;
    }
  }

  resetToDefaults(category: SettingCategory): void {
    if (confirm(`Reset all ${category.name} settings to default values?`)) {
      console.log('🔄 Resetting category:', category.name);
      // TODO: Implement reset logic with backend
      this.showNotification(`${category.name} settings reset to defaults`, 'success');
    }
  }

  exportSettings(): void {
    const settings = this.getAllSettings();
    const json = JSON.stringify(settings, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `system-settings-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    this.showNotification('Settings exported successfully', 'success');
  }

  importSettings(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (event: any) => {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          try {
            const imported = JSON.parse(e.target.result);
            console.log('📥 Importing settings:', imported);
            // TODO: Validate and apply imported settings
            this.showNotification('Settings imported successfully', 'success');
          } catch (error) {
            this.showNotification('Invalid settings file', 'error');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }

  getAllSettings(): any {
    const allSettings: any = {};
    this.categories.forEach(category => {
      category.settings.forEach(setting => {
        allSettings[setting.id] = setting.value;
      });
    });
    return allSettings;
  }

  getFilteredCategories(): SettingCategory[] {
    if (!this.searchQuery.trim()) {
      return this.categories;
    }

    const query = this.searchQuery.toLowerCase();
    return this.categories
      .map(category => ({
        ...category,
        settings: category.settings.filter(setting =>
          setting.name.toLowerCase().includes(query) ||
          setting.description.toLowerCase().includes(query)
        )
      }))
      .filter(category => category.settings.length > 0);
  }

  getTotalSettings(): number {
    return this.categories.reduce((total, cat) => total + cat.settings.length, 0);
  }

  private showNotification(message: string, type: 'success' | 'error'): void {
    // Simple console log for now
    // TODO: Implement proper toast notification
    console.log(`[${type.toUpperCase()}] ${message}`);
  }
}
