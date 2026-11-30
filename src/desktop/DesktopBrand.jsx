import { Image, StyleSheet } from 'react-native-web';
import logo from '../assets/bito-logo.png';
import './workspaceContrast.css';

export function DesktopBrand() {
  return (
    <Image
      testID="desktop-brand-logo"
      source={logo}
      accessibilityLabel="BiTo"
      resizeMode="contain"
      style={styles.logo}
    />
  );
}

const styles = StyleSheet.create({
  logo: { width: 64, height: 56, flexShrink: 0 },
});
