import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  useWindowDimensions,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';

interface SidebarItem {
  id: string;
  label: string;
  icon: string;
  route?: string;
}

interface SidebarProps {
  onClose?: () => void;
  isVisible?: boolean;
}

export default function Sidebar({ onClose, isVisible = true }: SidebarProps) {
  const { width } = useWindowDimensions();
  const router = useRouter();
  const isMobile = width < 768;
  const [isDarkMode, setIsDarkMode] = React.useState(false);

  const sidebarItems: SidebarItem[] = [
    { id: '1', label: 'Home', icon: '🏠', route: '/home' },
    { id: '2', label: 'My Tasks', icon: '📋', route: '/(tabs)' },
    { id: '3', label: 'Calendar', icon: '📅', route: '/(tabs)/calendar' },
    { id: '4', label: 'Completed', icon: '✓', route: '/(tabs)' },
  ];

  const handleItemPress = (item: SidebarItem) => {
    if (item.route) {
      router.push(item.route as any);
    }
    if (isMobile && onClose) {
      onClose();
    }
  };

  if (isMobile && !isVisible) {
    return null;
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: '#ffffff',
          borderRightColor: '#e8e8e8',
        },
      ]}>
      {/* Logo/Header */}
      <View
        style={[
          styles.header,
          {
            borderBottomColor: '#e8e8e8',
          },
        ]}>
        <Text
          style={[
            styles.logo,
            {
              color: '#1a1a1a',
            },
          ]}>
          📝
        </Text>
        <Text
          style={[
            styles.logoText,
            {
              color: '#1a1a1a',
            },
          ]}>
          TaskFlow
        </Text>
      </View>

      {/* Navigation Items */}
      <FlatList
        data={sidebarItems}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.navItem,
              {
                backgroundColor: 'transparent',
              },
            ]}
            onPress={() => handleItemPress(item)}>
            <Text style={styles.navIcon}>{item.icon}</Text>
            <Text
              style={[
                styles.navLabel,
                {
                  color: '#1a1a1a',
                },
              ]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Footer Section */}
      <View
        style={[
          styles.footer,
          {
            borderTopColor: '#e8e8e8',
          },
        ]}>
        {/* Theme Toggle */}
        <View style={styles.themeToggleContainer}>
          <Text style={styles.themeIcon}>{isDarkMode ? '🌙' : '☀️'}</Text>
          <Text style={[styles.themeLabel, { color: '#1a1a1a' }]}>
            {isDarkMode ? 'Dark' : 'Light'}
          </Text>
          <Switch
            value={isDarkMode}
            onValueChange={setIsDarkMode}
            trackColor={{ false: '#ccc', true: '#81c784' }}
            thumbColor={isDarkMode ? '#4CAF50' : '#f4f4f4'}
            style={styles.switch}
          />
        </View>

        {/* Profile Button */}
        <TouchableOpacity
          style={[
            styles.navItem,
            {
              backgroundColor: 'transparent',
            },
          ]}
          onPress={() => {
            router.push('/profile' as any);
            if (isMobile && onClose) {
              onClose();
            }
          }}>
          <Text style={styles.navIcon}>👤</Text>
          <Text
            style={[
              styles.navLabel,
              {
                color: '#1a1a1a',
              },
            ]}>
            Profile
          </Text>
        </TouchableOpacity>

        {/* Admin Dashboard Button */}
        <TouchableOpacity
          style={[
            styles.navItem,
            {
              backgroundColor: 'transparent',
            },
          ]}
          onPress={() => {
            router.push('/admin-dashboard' as any);
            if (isMobile && onClose) {
              onClose();
            }
          }}>
          <Text style={styles.navIcon}>🔐</Text>
          <Text
            style={[
              styles.navLabel,
              {
                color: '#1a1a1a',
              },
            ]}>
            Admin
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 250,
    height: '100%',
    borderRightWidth: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    fontSize: 24,
    marginRight: 8,
  },
  logoText: {
    fontSize: 18,
    fontWeight: '600',
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  navIcon: {
    fontSize: 18,
    marginRight: 12,
    width: 24,
  },
  navLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  footer: {
    borderTopWidth: 1,
    padding: 12,
  },
  themeToggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  themeIcon: {
    fontSize: 18,
    marginRight: 8,
    width: 24,
  },
  themeLabel: {
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  switch: {
    marginLeft: 8,
  },
});
