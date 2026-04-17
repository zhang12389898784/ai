import React from 'react';
import { Dropdown, Button } from 'antd';
import { SunOutlined, MoonOutlined, DesktopOutlined } from '@ant-design/icons';
import { useTheme } from '../../contexts/ThemeContext';

const ThemeToggle: React.FC = () => {
  const { theme, setTheme, resolvedTheme } = useTheme();

  const getIcon = () => {
    if (resolvedTheme === 'dark') {
      return <MoonOutlined />;
    }
    return <SunOutlined />;
  };

  const items = [
    {
      key: 'light',
      label: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <SunOutlined />
          <span>浅色</span>
        </div>
      ),
      onClick: () => setTheme('light'),
    },
    {
      key: 'dark',
      label: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MoonOutlined />
          <span>深色</span>
        </div>
      ),
      onClick: () => setTheme('dark'),
    },
    {
      key: 'system',
      label: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <DesktopOutlined />
          <span>跟随系统</span>
        </div>
      ),
      onClick: () => setTheme('system'),
    },
  ];

  return (
    <Dropdown menu={{ items }} trigger={['click']} placement="bottomRight">
      <Button
        type="text"
        icon={getIcon()}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 40,
          height: 40,
          borderRadius: 'var(--radius-md)',
          color: 'var(--text-secondary)',
          transition: 'all var(--transition-fast)',
        }}
        className="theme-toggle-button"
      />
    </Dropdown>
  );
};

export default ThemeToggle;
