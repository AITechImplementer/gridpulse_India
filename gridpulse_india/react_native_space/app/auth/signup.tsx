import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/src/context/AuthContext';
import { GradientButton } from '@/src/components/GradientButton';
import { colors } from '@/src/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { getErrorMessage } from '@/src/api/customFetch';

export default function SignupScreen() {
  const router = useRouter();
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const strengthLevel = (password?.length ?? 0) < 8 ? 'weak' : (password?.length ?? 0) < 12 ? 'medium' : 'strong';
  const strengthColor = strengthLevel === 'weak' ? colors.danger : strengthLevel === 'medium' ? colors.warning : colors.primary;

  const handleSignup = async () => {
    if (!name?.trim() || !email?.trim() || !password?.trim()) { setError('Please fill all fields'); return; }
    if ((password?.length ?? 0) < 8) { setError('Password must be at least 8 characters'); return; }
    setLoading(true);
    setError('');
    try {
      await signup(name.trim(), email.trim(), password);
    } catch (e) {
      setError(getErrorMessage(e, 'Signup failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logoContainer}>
          <Ionicons name="flash" size={48} color={colors.primary} />
          <Text style={styles.appName}>GridPulse India</Text>
          <Text style={styles.tagline}>Charge Green. Drive Clean.</Text>
        </View>

        {error ? <View style={styles.errorBanner}><Text style={styles.errorText}>{error}</Text></View> : null}

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Name</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholderTextColor={colors.textMuted} placeholder="Your name" accessibilityLabel="Name input" />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Email</Text>
          <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor={colors.textMuted} placeholder="your@email.com" accessibilityLabel="Email input" />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordRow}>
            <TextInput style={[styles.input, styles.flex]} value={password} onChangeText={setPassword} secureTextEntry={!showPassword} placeholderTextColor={colors.textMuted} placeholder="Min 8 characters" accessibilityLabel="Password input" />
            <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
              <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color={colors.textSecondary} />
            </Pressable>
          </View>
          {password ? (
            <View style={styles.strengthRow}>
              <View style={[styles.strengthBar, { backgroundColor: strengthColor, width: strengthLevel === 'weak' ? '33%' : strengthLevel === 'medium' ? '66%' : '100%' }]} />
              <Text style={[styles.strengthText, { color: strengthColor }]}>{strengthLevel}</Text>
            </View>
          ) : null}
        </View>

        <GradientButton title="Create Account" onPress={handleSignup} loading={loading} style={styles.signupBtn} />

        <Pressable style={styles.loginLink} onPress={() => router.back()}>
          <Text style={styles.loginText}>Already have an account? <Text style={styles.loginHighlight}>Log In</Text></Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logoContainer: { alignItems: 'center', marginBottom: 40 },
  appName: { color: colors.white, fontSize: 28, fontWeight: '800', marginTop: 8 },
  tagline: { color: colors.textSecondary, fontSize: 14, marginTop: 4 },
  errorBanner: { backgroundColor: 'rgba(239,68,68,0.15)', padding: 12, borderRadius: 8, marginBottom: 16 },
  errorText: { color: colors.danger, fontSize: 14, textAlign: 'center' },
  inputContainer: { marginBottom: 16 },
  label: { color: colors.textSecondary, fontSize: 13, marginBottom: 6, fontWeight: '600' },
  input: {
    backgroundColor: colors.card, borderRadius: 10, padding: 14,
    color: colors.textPrimary, fontSize: 16, borderWidth: 1, borderColor: colors.border,
  },
  passwordRow: { flexDirection: 'row', alignItems: 'center' },
  eyeBtn: { position: 'absolute', right: 14 },
  strengthRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  strengthBar: { height: 4, borderRadius: 2 },
  strengthText: { fontSize: 12, marginLeft: 8, fontWeight: '600' },
  signupBtn: { marginTop: 8 },
  loginLink: { alignItems: 'center', paddingVertical: 16 },
  loginText: { color: colors.textSecondary, fontSize: 14 },
  loginHighlight: { color: colors.primary, fontWeight: '700' },
});
