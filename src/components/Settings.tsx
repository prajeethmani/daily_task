'use client';

import { exportToJSON, getRecords, getTasks } from '@/utils/storage';
import { motion } from 'framer-motion';
import {
    Bell,
    Database,
    Download,
    Info,
    Moon,
    RefreshCw,
    Shield,
    Trash2
} from 'lucide-react';
import React from 'react';

const Settings: React.FC = () => {
  const handleClearAllData = () => {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      localStorage.removeItem('dailytask_tasks');
      localStorage.removeItem('dailytask_records');
      window.location.reload();
    }
  };

  const handleExportAllData = () => {
    const data = {
      tasks: getTasks(),
      records: getRecords(),
      exportedAt: new Date().toISOString()
    };
    exportToJSON(data, `dailytask-backup-${new Date().toISOString().split('T')[0]}.json`);
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.tasks) {
          localStorage.setItem('dailytask_tasks', JSON.stringify(data.tasks));
        }
        if (data.records) {
          localStorage.setItem('dailytask_records', JSON.stringify(data.records));
        }
        alert('Data imported successfully!');
        window.location.reload();
      } catch {
        alert('Invalid file format. Please upload a valid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  const settingsSections = [
    {
      title: 'Appearance',
      icon: Moon,
      settings: [
        {
          name: 'Dark Mode',
          description: 'Use dark theme (currently active)',
          type: 'toggle' as const,
          value: true,
          disabled: true
        }
      ]
    },
    {
      title: 'Notifications',
      icon: Bell,
      settings: [
        {
          name: 'Daily Reminders',
          description: 'Get reminded to complete your tasks',
          type: 'toggle' as const,
          value: false,
          disabled: false
        },
        {
          name: 'Completion Celebrations',
          description: 'Show animations when completing tasks',
          type: 'toggle' as const,
          value: true,
          disabled: false
        }
      ]
    },
    {
      title: 'Data Management',
      icon: Database,
      settings: [] as { name: string; description: string; type: 'toggle'; value: boolean; disabled: boolean }[]
    }
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-2xl p-6"
      >
        <div className="flex items-start gap-4">
          <div className="p-3 bg-purple-500/20 rounded-xl">
            <Info className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <h3 className="text-lg font-medium text-white mb-1">About DailyTask</h3>
            <p className="text-gray-400 text-sm mb-3">
              A beautiful and efficient daily task management app to help you stay productive and motivated.
            </p>
            <p className="text-gray-500 text-xs">Version 1.0.0</p>
          </div>
        </div>
      </motion.div>

      {settingsSections.map((section, sectionIndex) => (
        <motion.div
          key={section.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: sectionIndex * 0.1 }}
          className="bg-gray-800/30 border border-gray-700/50 rounded-2xl overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-700/50 flex items-center gap-3">
            <section.icon className="w-5 h-5 text-purple-400" />
            <h3 className="font-medium text-white">{section.title}</h3>
          </div>
          
          <div className="p-4 space-y-1">
            {section.settings.map((setting, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-800/50 transition-colors"
              >
                <div>
                  <p className="text-white font-medium">{setting.name}</p>
                  <p className="text-sm text-gray-500">{setting.description}</p>
                </div>
                {setting.type === 'toggle' && (
                  <button
                    disabled={setting.disabled}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      setting.value ? 'bg-purple-500' : 'bg-gray-600'
                    } ${setting.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <motion.div
                      animate={{ x: setting.value ? 24 : 2 }}
                      className="absolute top-1 w-4 h-4 bg-white rounded-full"
                    />
                  </button>
                )}
              </div>
            ))}

            {section.title === 'Data Management' && (
              <div className="space-y-3 pt-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleExportAllData}
                  className="w-full flex items-center justify-between p-4 bg-gray-800/50 rounded-xl text-left hover:bg-gray-800 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Download className="w-5 h-5 text-blue-400" />
                    <div>
                      <p className="text-white font-medium">Export Data</p>
                      <p className="text-sm text-gray-500">Download all your tasks and records</p>
                    </div>
                  </div>
                </motion.button>

                <label className="w-full flex items-center justify-between p-4 bg-gray-800/50 rounded-xl cursor-pointer hover:bg-gray-800 transition-colors">
                  <div className="flex items-center gap-3">
                    <RefreshCw className="w-5 h-5 text-green-400" />
                    <div>
                      <p className="text-white font-medium">Import Data</p>
                      <p className="text-sm text-gray-500">Restore from a backup file</p>
                    </div>
                  </div>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportData}
                    className="hidden"
                  />
                </label>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleClearAllData}
                  className="w-full flex items-center justify-between p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-left hover:bg-red-500/20 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Trash2 className="w-5 h-5 text-red-400" />
                    <div>
                      <p className="text-red-400 font-medium">Clear All Data</p>
                      <p className="text-sm text-gray-500">Delete all tasks and records permanently</p>
                    </div>
                  </div>
                </motion.button>
              </div>
            )}
          </div>
        </motion.div>
      ))}

      {/* Privacy Notice */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gray-800/30 border border-gray-700/50 rounded-2xl p-6"
      >
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-white font-medium mb-1">Your Data is Safe</h4>
            <p className="text-sm text-gray-400">
              All your data is stored locally in your browser. We don&apos;t collect or send any 
              information to external servers. Your tasks and records stay private on your device.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Settings;
