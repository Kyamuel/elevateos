import React from 'react';
import { View, Text, StyleSheet, Button, Image } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import * as ImagePicker from 'expo-image-picker';
import { setPhotoUri, setLoading, setCartoonUrl } from '../store/slices/avatarSlice';
import { generateAvatarFromPhoto } from '../services/avatar';

export default function Profile() {
  const dispatch = useDispatch();
  const { photoUri, cartoonUrl, loading } = useSelector((s: RootState) => s.avatar);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images });
    if (!result.canceled) {
      const uri = result.assets[0].uri;
      dispatch(setPhotoUri(uri));
      dispatch(setLoading(true));
      const url = await generateAvatarFromPhoto(uri);
      dispatch(setCartoonUrl(url));
      dispatch(setLoading(false));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      {photoUri && <Image source={{ uri: photoUri }} style={styles.image} />}
      {cartoonUrl && <Image source={{ uri: cartoonUrl }} style={styles.image} />}
      <Button title={loading ? 'Generating...' : 'Pick Photo'} onPress={pickImage} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '600', marginBottom: 12 },
  image: { width: 120, height: 120, borderRadius: 60, marginVertical: 8 },
});