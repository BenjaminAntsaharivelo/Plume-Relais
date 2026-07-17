import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, StatusBar, ScrollView
} from 'react-native';
import { Link } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { C, R, S } from '../../constants/theme';

export default function RegisterScreen() {
  const [pseudo, setPseudo] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRegister = async () => {
    setErrorMsg(null);

    if (!pseudo.trim() || !email.trim() || !password.trim()) {
      setErrorMsg('Tous les champs sont requis.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { pseudo: pseudo.trim() } },
    });
    setLoading(false);

    if (error) {
      if (error.message.includes('already registered') || error.message.includes('already been registered')) {
        setErrorMsg('Un compte existe déjà avec cet email.');
      } else if (error.message.includes('Password should be')) {
        setErrorMsg('Le mot de passe est trop faible.');
      } else if (error.message.includes('Unable to validate email')) {
        setErrorMsg("Format d'email invalide.");
      } else {
        setErrorMsg('Une erreur est survenue. Réessayez.');
      }
      return;
    }
  };

  const fields = [
    { key: 'pseudo', label: 'Pseudo', placeholder: 'VotreNom', value: pseudo, set: setPseudo, cap: 'none' as const, kb: 'default' as const },
    { key: 'email', label: 'E-mail', placeholder: 'vous@exemple.com', value: email, set: setEmail, cap: 'none' as const, kb: 'email-address' as const },
    { key: 'pwd', label: 'Mot de passe', placeholder: '••••••••', value: password, set: setPassword, cap: 'none' as const, kb: 'default' as const, secure: true },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {Array.from({ length: 18 }).map((_, i) => (
          <View key={i} style={[styles.ruleLine, { top: 80 + i * 44 }]} />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
        <View style={styles.logoArea}>
          <View style={styles.emblem}>
            <Text style={styles.emblemGlyph}>𝓟</Text>
          </View>
          <Text style={styles.wordmark}>Plume Relais</Text>
          <Text style={styles.tagline}>Rejoignez la communauté d'auteurs</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardHeading}>Créer un compte</Text>

          {fields.map(f => (
            <View key={f.key} style={styles.field}>
              <Text style={styles.label}>{f.label}</Text>
              <TextInput
                style={[styles.input, focused === f.key && styles.inputFocused]}
                placeholder={f.placeholder}
                placeholderTextColor={C.t3}
                value={f.value}
                onChangeText={f.set}
                autoCapitalize={f.cap}
                keyboardType={f.kb}
                secureTextEntry={!!f.secure}
                onFocus={() => setFocused(f.key)}
                onBlur={() => setFocused(null)}
              />
            </View>
          ))}

          {errorMsg && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.btnText}>{loading ? 'Création…' : "S'inscrire"}</Text>
          </TouchableOpacity>
        </View>

        <Link href="/(auth)/login" asChild>
          <TouchableOpacity style={styles.footerRow}>
            <Text style={styles.footerText}>Déjà un compte ? </Text>
            <Text style={styles.footerLink}>Se connecter</Text>
          </TouchableOpacity>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  ruleLine: {
    position: 'absolute', left: 0, right: 0,
    height: 1, backgroundColor: C.violet, opacity: 0.04,
  },
  inner: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40 },
  logoArea: { alignItems: 'center', marginBottom: 32 },
  emblem: {
    width: 64, height: 64, borderRadius: R.lg,
    backgroundColor: C.violet, justifyContent: 'center',
    alignItems: 'center', marginBottom: 12, ...S.glow,
  },
  emblemGlyph: { fontSize: 30, color: C.white, fontWeight: '700' },
  wordmark: { fontSize: 26, fontWeight: '800', color: C.t1, letterSpacing: -0.3, marginBottom: 4 },
  tagline: { fontSize: 13, color: C.t2 },
  card: {
    backgroundColor: C.surface, borderRadius: R.xl,
    padding: 24, borderWidth: 1, borderColor: C.violetBorder, ...S.card,
  },
  cardHeading: { fontSize: 17, fontWeight: '700', color: C.t1, marginBottom: 20 },
  field: { marginBottom: 14 },
  label: {
    fontSize: 11, fontWeight: '600', color: C.t2,
    textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 6,
  },
  input: {
    backgroundColor: C.bg, borderWidth: 1, borderColor: C.sep,
    borderRadius: R.md, paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 15, color: C.t1,
  },
  inputFocused: { borderColor: C.violet, backgroundColor: C.violetDim },
  btn: {
    backgroundColor: C.violet, borderRadius: R.md,
    paddingVertical: 15, alignItems: 'center',
    marginTop: 6, ...S.glow,
  },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: C.white, fontWeight: '700', fontSize: 15, letterSpacing: 0.3 },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { color: C.t2, fontSize: 14 },
  footerLink: { color: C.violetLight, fontWeight: '700', fontSize: 14 },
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
});
