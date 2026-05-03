import React from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, Switch, Platform } from 'react-native';
import { BorderRadius, Spacing } from '@/constants/theme';
import { GlassView } from '@/components/GlassView';
import { User, Bell, Shield, CircleHelp, LogOut, ChevronRight, Moon, Sun } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';

export default function ProfileScreen() {
  const { colors, isDark, toggleTheme } = useTheme();

  const SettingItem = ({ icon: Icon, title, value, type = 'chevron', onPress }: any) => (
    <Pressable style={[styles.item, { borderBottomColor: colors.glassBorder }]} onPress={onPress}>
      <View style={styles.itemLeft}>
        <View style={[styles.iconContainer, { backgroundColor: colors.glass }]}>
          <Icon size={20} color={colors.textSecondary} />
        </View>
        <Text style={[styles.itemTitle, { color: colors.text }]}>{title}</Text>
      </View>
      {type === 'chevron' ? (
        <ChevronRight size={20} color={colors.textSecondary} />
      ) : type === 'switch' ? (
        <Switch
          value={value}
          onValueChange={toggleTheme}
          trackColor={{ false: '#333', true: colors.primary }}
          thumbColor={Platform.OS === 'ios' ? '#fff' : value ? '#fff' : '#f4f3f4'}
        />
      ) : null}
    </Pressable>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Account</Text>
        
        <GlassView style={styles.profileCard}>
          <View style={[styles.avatar, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
            <User size={32} color={colors.text} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.text }]}>Guest User</Text>
            <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>Premium Member</Text>
          </View>
          <Pressable style={[styles.editBtn, { backgroundColor: colors.glass }]}>
            <Text style={[styles.editBtnText, { color: colors.text }]}>Edit</Text>
          </Pressable>
        </GlassView>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Display</Text>
        <GlassView style={styles.sectionContent}>
          <SettingItem 
            icon={isDark ? Moon : Sun} 
            title={isDark ? "Dark Mode" : "Light Mode"} 
            type="switch" 
            value={isDark} 
          />
        </GlassView>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Preferences</Text>
        <GlassView style={styles.sectionContent}>
          <SettingItem icon={Bell} title="Notifications" />
          <SettingItem icon={Shield} title="Privacy & Security" />
        </GlassView>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Support</Text>
        <GlassView style={styles.sectionContent}>
          <SettingItem icon={CircleHelp} title="Help Center" />
          <SettingItem icon={Shield} title="Terms of Service" />
        </GlassView>
      </View>

      <Pressable style={styles.logoutBtn}>
        <LogOut size={20} color="#FF4B4B" />
        <Text style={styles.logoutText}>Sign Out</Text>
      </Pressable>
      
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 80,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: Spacing.xl,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  profileEmail: {
    fontSize: 14,
  },
  editBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BorderRadius.sm,
  },
  editBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.xl,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.sm,
    marginLeft: 4,
  },
  sectionContent: {
    overflow: 'hidden',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: Spacing.md,
    paddingVertical: 12,
  },
  logoutText: {
    color: '#FF4B4B',
    fontSize: 16,
    fontWeight: '600',
  },
});
