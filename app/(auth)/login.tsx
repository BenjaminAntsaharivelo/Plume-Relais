import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, Alert, StatusBar
} from 'react-native';
import { Link } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { C, R, S } from '../../constants/theme';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async () => {
    setErrorMsg(null);

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Veuillez remplir tous les champs.');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (error) {
      if (error.message.includes('Invalid login credentials')) {
        setErrorMsg('Email ou mot de passe incorrect.');
      } else if (error.message.includes('Email not confirmed')) {
        setErrorMsg('Merci de confirmer votre email avant de vous connecter.');
      } else {
        setErrorMsg('Une erreur est survenue. Réessayez.');
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* Lignes de papier en filigrane */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {Array.from({ length: 18 }).map((_, i) => (
          <View key={i} style={[styles.ruleLine, { top: 80 + i * 44 }]} />
        ))}
      </View>

      <View style={styles.inner}>
        {/* Emblème */}
        <View style={styles.logoArea}>
          <View style={styles.emblem}>
            <Text style={styles.emblemGlyph}>𝓟</Text>
          </View>
          <Text style={styles.wordmark}>Plume Relais</Text>
          <Text style={styles.tagline}>L'écriture collective, réinventée</Text>
        </View>

        {/* Formulaire */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Connexion</Text>

          <View style={styles.field}>
            <Text style={styles.label}>E-mail</Text>
            <TextInput
              style={[styles.input, focused === 'email' && styles.inputFocused]}
              placeholder="vous@exemple.com"
              placeholderTextColor={C.t3}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              onFocus={() => setFocused('email')}
              onBlur={() => setFocused(null)}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Mot de passe</Text>
            <TextInput
              style={[styles.input, focused === 'pwd' && styles.inputFocused]}
              placeholder="••••••••"
              placeholderTextColor={C.t3}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              onFocus={() => setFocused('pwd')}
              onBlur={() => setFocused(null)}
            />
          </View>
          
          {errorMsg && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.btnText}>{loading ? 'Connexion…' : 'Se connecter'}</Text>
          </TouchableOpacity>
        </View>

        <Link href="/(auth)/register" asChild>
          <TouchableOpacity style={styles.footerRow}>
            <Text style={styles.footerText}>Pas encore de compte ? </Text>
            <Text style={styles.footerLink}>Rejoindre Plume</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  ruleLine: {
    position: 'absolute', left: 0, right: 0,
    height: 1, backgroundColor: C.violet, opacity: 0.04,
  },
  inner: {
    flex: 1, justifyContent: 'center',
    paddingHorizontal: 24, paddingBottom: 20,
  },
  logoArea: { alignItems: 'center', marginBottom: 36 },
  emblem: {
    width: 72, height: 72, borderRadius: R.lg,
    backgroundColor: C.violet, justifyContent: 'center',
    alignItems: 'center', marginBottom: 14,
    ...S.glow,
  },
  emblemGlyph: { fontSize: 34, color: C.white, fontWeight: '700' },
  wordmark: {
    fontSize: 28, fontWeight: '800', color: C.t1,
    letterSpacing: -0.3, marginBottom: 4,
  },
  tagline: { fontSize: 13, color: C.t2, letterSpacing: 0.2 },

  card: {
    backgroundColor: C.surface,
    borderRadius: R.xl,
    padding: 24,
    borderWidth: 1,
    borderColor: C.violetBorder,
    ...S.card,
  },
  cardHeading: {
    fontSize: 17, fontWeight: '700', color: C.t1,
    marginBottom: 20,
  },
  field: { marginBottom: 14 },
  label: {
    fontSize: 11, fontWeight: '600', color: C.t2,
    textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 6,
  },
  input: {
    backgroundColor: C.bg,
    borderWidth: 1, borderColor: C.sep,
    borderRadius: R.md,
    paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 15, color: C.t1,
  },
  inputFocused: {
    borderColor: C.violet,
    backgroundColor: C.violetDim,
  },
  btn: {
    backgroundColor: C.violet,
    borderRadius: R.md,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 6,
    ...S.glow,
  },
  btnDisabled: { opacity: 0.5 },
  btnText: {
    color: C.white, fontWeight: '700',
    fontSize: 15, letterSpacing: 0.3,
  },
  footerRow: {
    flexDirection: 'row', justifyContent: 'center',
    marginTop: 24,
  },
  errorBox: {
    backgroundColor: 'rgba(248,113,113,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.3)',
    borderRadius: R.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 14,
  },
  errorText: {
    color: C.danger,
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  footerText: { color: C.t2, fontSize: 14 },
  footerLink: { color: C.violetLight, fontWeight: '700', fontSize: 14 },
});
