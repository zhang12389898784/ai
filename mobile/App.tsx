import React from 'react';
import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Provider as PaperProvider, Button, DefaultTheme } from 'react-native-paper';
import ChatScreen from './src/screens/ChatScreen';
import DocumentScreen from './src/screens/DocumentScreen';
import { useTokenAutoRefresh } from './src/hooks/useTokenAutoRefresh';
import LoginScreen from './src/screens/LoginScreen';
import { useAuthStore } from './src/store/useAuthStore';

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#3b82f6',
    accent: '#3b82f6',
  },
};

export default function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  useTokenAutoRefresh();
  const [activeTab, setActiveTab] = useState<'chat' | 'docs'>('chat');

  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        {isAuthenticated ? (
          <SafeAreaView edges={['top']} style={styles.container}>
            <View style={styles.tabBar}>
              <Button 
                mode={activeTab === 'chat' ? 'contained' : 'text'} 
                onPress={() => setActiveTab('chat')}
                contentStyle={{ height: 36 }}
                style={{ borderRadius: 18 }}
                labelStyle={{ marginVertical: 0, marginTop: 8 }}
              >
                写作对话
              </Button>
              <Button 
                mode={activeTab === 'docs' ? 'contained' : 'text'} 
                onPress={() => setActiveTab('docs')}
                contentStyle={{ height: 36 }}
                style={{ borderRadius: 18 }}
                labelStyle={{ marginVertical: 0, marginTop: 8 }}
              >
                文稿管理
              </Button>
            </View>
            <View style={styles.content}>{activeTab === 'chat' ? <ChatScreen /> : <DocumentScreen />}</View>
          </SafeAreaView>
        ) : (
          <LoginScreen />
        )}
      </PaperProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    backgroundColor: '#fff',
  },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  content: { flex: 1 },
});
