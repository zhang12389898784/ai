import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Title, Text, Surface } from 'react-native-paper';
import { authService } from '../services/auth';
import { useAuthStore } from '../store/useAuthStore';

const LoginScreen = () => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((state) => state.setAuth);
  const isRegister = mode === 'register';
  const isForgot = mode === 'forgot';

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (isRegister) {
        await authService.register({ username, email, password });
        const response = await authService.login({ username, password });
        setAuth(response.access_token, response.user);
      } else if (isForgot) {
        await authService.forgotPassword({ username, email, new_password: password });
        setMode('login');
      } else {
        const response = await authService.login({ username, password });
        setAuth(response.access_token, response.user);
      }
    } catch (error) {
      console.error('认证失败:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <Surface style={styles.surface}>
        <Title style={styles.title}>AI 写作助手</Title>
        <Text style={styles.subtitle}>
          {isRegister
            ? '创建新账户开始写作之旅'
            : isForgot
              ? '验证用户名与邮箱后重置密码'
              : '欢迎回来，请登录您的账户'}
        </Text>

        <TextInput
          label="用户名"
          value={username}
          onChangeText={setUsername}
          mode="flat"
          underlineColor="transparent"
          activeUnderlineColor="transparent"
          style={styles.input}
          autoCapitalize="none"
        />
        
        {(isRegister || isForgot) && (
          <TextInput
            label="邮箱"
            value={email}
            onChangeText={setEmail}
            mode="flat"
            underlineColor="transparent"
            activeUnderlineColor="transparent"
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        )}
        
        <TextInput
          label="密码"
          value={password}
          onChangeText={setPassword}
          mode="flat"
          underlineColor="transparent"
          activeUnderlineColor="transparent"
          style={styles.input}
          secureTextEntry
        />
        
        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={loading}
          style={styles.button}
        >
          {isRegister ? '注册' : isForgot ? '重置密码' : '登录'}
        </Button>
        
        <Button
          mode="text"
          onPress={() => setMode((prev) => (prev === 'register' ? 'login' : 'register'))}
        >
          {isRegister ? '已有账号？去登录' : '没有账号？立即注册'}
        </Button>
        <Button
          mode="text"
          onPress={() => setMode((prev) => (prev === 'forgot' ? 'login' : 'forgot'))}
        >
          {isForgot ? '返回登录' : '忘记密码'}
        </Button>
      </Surface>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#F5F7FA',
  },
  surface: {
    padding: 32,
    borderRadius: 24,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 4,
  },
  title: {
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 32,
    color: '#6b7280',
  },
  input: {
    marginBottom: 16,
    backgroundColor: '#F5F7FA',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    overflow: 'hidden',
  },
  button: {
    marginTop: 16,
    borderRadius: 16,
  },
});

export default LoginScreen;
