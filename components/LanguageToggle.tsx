import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, Modal, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Globe, Check, ChevronDown } from 'lucide-react-native';
import Animated, { FadeIn, FadeOut, SlideInUp } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';

interface LanguageToggleProps {
  variant?: 'compact' | 'large';
}

export default function LanguageToggle({ variant = 'compact' }: LanguageToggleProps) {
  const { i18n, t } = useTranslation();
  const [modalVisible, setModalVisible] = useState(false);

  const currentLanguage = i18n.language || 'en';

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
  ];

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    setModalVisible(false);
  };

  const activeLang = languages.find((l) => l.code === currentLanguage) || languages[0];

  if (variant === 'large') {
    return (
      <View style={styles.container}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setModalVisible(true)}
          style={styles.largeButton}
        >
          <View style={styles.largeButtonContent}>
            <View style={styles.globeContainer}>
              <Globe size={20} color="#E50914" />
            </View>
            <View style={styles.textContainer}>
              <Text style={styles.label}>{t('landing.selectLanguage')}</Text>
              <Text style={styles.langName}>{activeLang.name}</Text>
            </View>
            <ChevronDown size={20} color="rgba(255,255,255,0.4)" />
          </View>
        </TouchableOpacity>

        {renderModal()}
      </View>
    );
  }

  return (
    <View style={styles.compactContainer}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => setModalVisible(true)}
        style={styles.compactButton}
      >
        <Globe size={18} color="#fff" />
        <Text style={styles.compactText}>{currentLanguage.toUpperCase()}</Text>
      </TouchableOpacity>

      {renderModal()}
    </View>
  );

  function renderModal() {
    return (
      <Modal
        animationType="none"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable 
          style={styles.modalOverlay} 
          onPress={() => setModalVisible(false)}
        >
          <Animated.View 
            entering={FadeIn} 
            exiting={FadeOut}
            style={StyleSheet.absoluteFill}
          >
            <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
          </Animated.View>

          <Animated.View 
            entering={SlideInUp.springify().damping(15)} 
            style={styles.modalContent}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('landing.selectLanguage')}</Text>
              <View style={styles.modalHeaderLine} />
            </View>

            {languages.map((lang) => (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.langOption,
                  currentLanguage === lang.code && styles.activeOption,
                ]}
                onPress={() => changeLanguage(lang.code)}
              >
                <View style={styles.langLeft}>
                  <Text style={styles.flag}>{lang.flag}</Text>
                  <Text style={[
                    styles.langText,
                    currentLanguage === lang.code && styles.activeLangText
                  ]}>
                    {lang.name}
                  </Text>
                </View>
                {currentLanguage === lang.code && (
                  <Check size={20} color="#E50914" />
                )}
              </TouchableOpacity>
            ))}
          </Animated.View>
        </Pressable>
      </Modal>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 20,
    marginVertical: 10,
  },
  largeButton: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  largeButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  globeContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(229, 9, 20, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
  },
  label: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 2,
  },
  langName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  compactContainer: {
    marginRight: 10,
  },
  compactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    gap: 6,
  },
  compactText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#1A1A1A',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    marginBottom: 20,
    alignItems: 'center',
  },
  modalTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  modalHeaderLine: {
    width: 40,
    height: 4,
    backgroundColor: '#E50914',
    borderRadius: 2,
  },
  langOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  activeOption: {
    backgroundColor: 'rgba(229, 9, 20, 0.08)',
    borderColor: 'rgba(229, 9, 20, 0.2)',
    borderWidth: 1,
  },
  langLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  flag: {
    fontSize: 20,
  },
  langText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    fontWeight: '600',
  },
  activeLangText: {
    color: '#fff',
  },
});
