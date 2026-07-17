import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, KeyboardAvoidingView, Platform
} from 'react-native';

type Props = {
  onSubmit: (content: string) => Promise<void>;
  loading: boolean;
};

const MIN_CHARS = 80;
const MAX_CHARS = 600;

export default function WriteProposal({ onSubmit, loading }: Props) {
  const [text, setText] = useState('');
  const remaining = MAX_CHARS - text.length;
  const isValid = text.trim().length >= MIN_CHARS;

  const handleSubmit = async () => {
    if (!isValid) {
      Alert.alert('Trop court', `Minimum ${MIN_CHARS} caractères.`);
      return;
    }
    await onSubmit(text.trim());
    setText('');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <Text style={styles.label}>✍️ Propose la suite</Text>
        <TextInput
          style={styles.input}
          placeholder={`Continue l'histoire... (min. ${MIN_CHARS} caractères)`}
          value={text}
          onChangeText={setText}
          multiline
          numberOfLines={5}
          textAlignVertical="top"
          maxLength={MAX_CHARS}
        />
        <View style={styles.row}>
          <Text style={[
            styles.counter,
            remaining < 50 && styles.counterWarn
          ]}>
            {remaining} caractères restants
          </Text>
          <TouchableOpacity
            style={[styles.button, (!isValid || loading) && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={!isValid || loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Envoi...' : 'Proposer →'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff', padding: 16,
    borderTopWidth: 1, borderTopColor: '#f0f0f0',
  },
  label: { fontWeight: '700', color: '#1a1a2e', marginBottom: 10, fontSize: 15 },
  input: {
    backgroundColor: '#f8f7ff', borderRadius: 12,
    borderWidth: 1, borderColor: '#e8e4ff',
    padding: 12, fontSize: 15, minHeight: 110,
    marginBottom: 10,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  counter: { fontSize: 12, color: '#aaa' },
  counterWarn: { color: '#f59e0b' },
  button: {
    backgroundColor: '#6C47FF', paddingHorizontal: 20,
    paddingVertical: 10, borderRadius: 20,
  },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});