import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/Colors';

const SuperAdminDashboardScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Super Admin Dashboard</Text>
      <Text style={styles.subtext}>Coming soon...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  text: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: '600',
  },
  subtext: {
    color: Colors.textSecondary,
    fontSize: 16,
    marginTop: 8,
  },
});

export default SuperAdminDashboardScreen;
