import { Alert, Linking, Share } from 'react-native';

export async function shareAsText(title: string, content: string) {
  try {
    await Share.share({
      title: `${title}.txt`,
      message: `${title}\n\n${content}`,
    });
  } catch (error) {
    console.error('文本分享失败:', error);
    Alert.alert('提示', '文本分享失败');
  }
}

export async function shareToWechatOrSystem(title: string, content: string) {
  try {
    await Share.share({
      title,
      message: `${title}\n\n${content}`,
    });
  } catch (error) {
    console.error('系统分享失败:', error);
    Alert.alert('提示', '系统分享失败');
  }
}

export async function shareByEmail(title: string, content: string) {
  const mailtoUrl = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(content)}`;
  try {
    const canOpen = await Linking.canOpenURL(mailtoUrl);
    if (!canOpen) {
      Alert.alert('提示', '当前设备未配置邮箱客户端');
      return;
    }
    await Linking.openURL(mailtoUrl);
  } catch (error) {
    console.error('邮箱分享失败:', error);
    Alert.alert('提示', '邮箱分享失败');
  }
}

export function exportDocxOrPdfFallback(type: 'docx' | 'pdf') {
  Alert.alert('提示', `${type.toUpperCase()} 导出入口已预留，当前版本先使用 txt/邮箱/系统分享。`);
}

