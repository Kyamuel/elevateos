import React, { useState } from 'react';
import { View, TextInput, Button, StyleSheet, Text, Alert } from 'react-native';
import { useDispatch } from 'react-redux';
import { setUser } from '../../store/slices/authSlice';
import { signIn } from '../../services/auth';

export default function Login() {
  const dispatch = useDispatch();
  const [email, setEmail] = useState('demo@elevate.os');
  const [password, setPassword] = useState('password');

  const onLogin = async () => {
    try {
      const profile = await signIn(email.trim(), password);
      dispatch(setUser({ id: profile.id, email: profile.email, name: profile.name || 'User', rank: 'F', photoUrl: profile.photoUrl }));
    } catch (e: any) {
      Alert.alert('Login failed', e?.message || 'Please check your credentials');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>
      <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} />
      <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <Button title="Login" onPress={onLogin} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '600', marginBottom: 12, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 8, marginVertical: 6 },
});