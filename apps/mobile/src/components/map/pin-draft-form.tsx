import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';

import { BottomTabInset, Spacing } from '@/constants/theme';

type PinDraftFormProps = {
  title?: string;
  initialName?: string;
  initialDescription?: string;
  initialPhotoUri?: string | null;
  onSave: (pin: {
    name: string;
    description: string;
    photoUri: string | null;
  }) => Promise<void>;
  onCancel: () => void;
};

export function PinDraftForm({
  title = 'Save pin',
  initialName = '',
  initialDescription = '',
  initialPhotoUri = null,
  onSave,
  onCancel,
}: PinDraftFormProps) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [photoUri, setPhotoUri] = useState<string | null>(initialPhotoUri);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function pickPhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      setError('Photo access is needed to attach a picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
      setError(null);
    }
  }

  async function save() {
    const trimmedName = name.trim();

    if (!trimmedName) {
      setError('Add a name for this pin.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await onSave({
        name: trimmedName,
        description,
        photoUri,
      });
    } catch {
      setError('Could not save this pin.');
      setSaving(false);
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>

      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Name"
        placeholderTextColor="#8A8F86"
        style={styles.input}
      />

      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Description"
        placeholderTextColor="#8A8F86"
        multiline
        style={[styles.input, styles.description]}
      />

      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.photo} contentFit="cover" />
      ) : null}

      <Pressable style={styles.secondaryButton} onPress={() => void pickPhoto()}>
        <Text style={styles.secondaryText}>
          {photoUri ? 'Change photo' : 'Add photo'}
        </Text>
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.actions}>
        <Pressable style={styles.cancelButton} onPress={onCancel} disabled={saving}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
        <Pressable style={styles.saveButton} onPress={() => void save()} disabled={saving}>
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveText}>Save</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: BottomTabInset + Spacing.three,
    zIndex: 20,
    elevation: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#26352A',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E1E6',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#26352A',
  },
  description: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  photo: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    backgroundColor: '#E8E4DC',
  },
  secondaryButton: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
  },
  secondaryText: {
    color: '#537A5A',
    fontWeight: '600',
    fontSize: 15,
  },
  error: {
    color: '#8C3A3A',
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#F0F0F3',
  },
  cancelText: {
    color: '#26352A',
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#537A5A',
  },
  saveText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
