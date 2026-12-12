import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useCurrentArea } from '../hooks/useCurrentArea';
import { usePlaceSuggestions } from '../hooks/usePlaceSuggestions';
import type { Destination } from '../lib/geocoding';
import type { PlaceSuggestion } from '../lib/placeSearch';
import { colors } from '../theme';

type Props = {
  initialQuery?: string;
  onSelect: (destination: Destination) => void;
  onCancel?: () => void;
};

export function AddressScreen({ initialQuery = '', onSelect, onCancel }: Props) {
  const [query, setQuery] = useState(initialQuery);

  const area = useCurrentArea();
  const { suggestions, loading: suggesting, error: suggestionsFailed } = usePlaceSuggestions(query, {
    countryCode: area.countryCode,
    near: area.position,
  });

  function renderSuggestion({ item }: { item: PlaceSuggestion }) {
    return (
      <Pressable
        style={({ pressed }) => [styles.suggestion, pressed && styles.suggestionPressed]}
        onPress={() => onSelect(item)}
        accessibilityRole="button"
        accessibilityLabel={item.label}
      >
        <Text style={styles.suggestionTitle} numberOfLines={1}>
          {item.title}
        </Text>
        {item.subtitle ? (
          <Text style={styles.suggestionSubtitle} numberOfLines={1}>
            {item.subtitle}
          </Text>
        ) : null}
      </Pressable>
    );
  }

  const showNoResults = query.trim().length > 2 && !suggesting && !suggestionsFailed && suggestions.length === 0;

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.content}>
        <Text style={styles.title}>Where to?</Text>
        <Text style={styles.subtitle}>You know where you want to go. Find your own way there.</Text>

        <View>
          <TextInput
            style={styles.input}
            value={query}
            onChangeText={setQuery}
            placeholder="Address, place or landmark"
            placeholderTextColor={colors.textMuted}
            autoFocus
            autoCorrect={false}
            returnKeyType="done"
          />
          {suggesting && <ActivityIndicator style={styles.inputSpinner} color={colors.textMuted} />}
        </View>

        <Text style={styles.hint}>
          {area.countryName ? `Showing places in ${area.countryName}` : 'Locating you to filter by country…'}
        </Text>

        {suggestionsFailed && (
          <View style={styles.serviceError} accessibilityRole="alert">
            <Text style={styles.serviceErrorTitle}>Address search is under maintenance</Text>
            <Text style={styles.serviceErrorText}>
              We couldn't load suggestions right now. Check your connection or try again in a few minutes.
            </Text>
          </View>
        )}

        <FlatList
          style={styles.list}
          data={suggestions}
          keyExtractor={(item) => item.id}
          renderItem={renderSuggestion}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            showNoResults ? (
              <Text style={styles.listMessage}>No matches yet. Keep typing or add the city.</Text>
            ) : undefined
          }
        />

        {onCancel && (
          <Pressable onPress={onCancel} style={styles.cancel} accessibilityRole="button" hitSlop={12}>
            <Text style={styles.cancelText}>CANCEL</Text>
          </Pressable>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 48, paddingBottom: 16 },
  title: { color: colors.text, fontSize: 34, fontWeight: '800' },
  subtitle: { color: colors.textMuted, fontSize: 15, marginTop: 8, marginBottom: 28 },
  input: {
    color: colors.text,
    fontSize: 17,
    paddingHorizontal: 16,
    paddingRight: 44,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
  },
  inputSpinner: { position: 'absolute', right: 14, top: 0, bottom: 0 },
  hint: { color: colors.textMuted, fontSize: 12, marginTop: 8 },
  list: { flex: 1, marginTop: 8 },
  suggestion: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.surfaceBorder,
  },
  suggestionPressed: { opacity: 0.5 },
  suggestionTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
  suggestionSubtitle: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  serviceError: {
    marginTop: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: 'rgba(229, 72, 59, 0.12)',
  },
  serviceErrorTitle: { color: colors.accent, fontSize: 15, fontWeight: '700' },
  serviceErrorText: { color: colors.text, fontSize: 13, marginTop: 4 },
  listMessage: { color: colors.textMuted, fontSize: 13, marginTop: 12 },
  cancel: { alignSelf: 'center', marginTop: 16, paddingVertical: 8 },
  cancelText: { color: colors.textMuted, fontSize: 12, fontWeight: '600', letterSpacing: 1.4 },
});
