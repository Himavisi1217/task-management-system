import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  useWindowDimensions,
  TouchableOpacity,
  Text,
  Modal,
} from 'react-native';
import Sidebar from './Sidebar';

interface DashboardLayoutProps {
  children: React.ReactNode;
  showHeader?: boolean;
  headerTitle?: string;
}

export default function DashboardLayout({
  children,
  showHeader = true,
  headerTitle = 'Dashboard',
}: DashboardLayoutProps) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const [sidebarVisible, setSidebarVisible] = useState(false);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: '#ffffff',
        },
      ]}>
      {/* Desktop Navigation: Sidebar */}
      <View style={styles.desktopNavigation}>
        {!isMobile && <Sidebar />}
      </View>

      {/* Mobile Sidebar Modal */}
      {isMobile && (
        <Modal
          visible={sidebarVisible}
          animationType="slide"
          transparent={false}
          onRequestClose={() => setSidebarVisible(false)}>
          <Sidebar isVisible={sidebarVisible} onClose={() => setSidebarVisible(false)} />
        </Modal>
      )}

      {/* Main Content */}
      <View style={[styles.mainContent]}>
        {/* Mobile Header with Menu Button */}
        {isMobile && showHeader && (
          <View
            style={[
              styles.mobileHeader,
              {
                backgroundColor: '#ffffff',
                borderBottomColor: '#e8e8e8',
              },
            ]}>
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => setSidebarVisible(true)}>
              <Text style={styles.menuIcon}>☰</Text>
            </TouchableOpacity>
            <Text
              style={[
                styles.headerTitle,
                {
                  color: '#1a1a1a',
                },
              ]}>
              {headerTitle}
            </Text>
            <View style={styles.menuButton} />
          </View>
        )}

        {/* Desktop Header */}
        {!isMobile && showHeader && (
          <View
            style={[
              styles.desktopHeader,
              {
                backgroundColor: '#ffffff',
                borderBottomColor: '#e8e8e8',
              },
            ]}>
            <Text
              style={[
                styles.headerTitle,
                {
                  color: '#1a1a1a',
                },
              ]}>
              {headerTitle}
            </Text>
          </View>
        )}

        {/* Content Area */}
        <View style={styles.contentWrapper}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  desktopNavigation: {
    flexDirection: 'row',
    height: '100%',
  },
  mainContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  mobileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  desktopHeader: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  menuButton: {
    padding: 8,
    width: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuIcon: {
    fontSize: 24,
  },
  contentWrapper: {
    flex: 1,
    padding: 20,
  },
});
