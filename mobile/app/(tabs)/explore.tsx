import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { HARDWARE_CATALOG, type HardwareItem } from '../../constants/hardwareCatalog';
import { SpaceforgeTheme } from '../../constants/theme';

const CATEGORIES: ('All' | HardwareItem['category'])[] = ['All', 'Mars', 'Moon', 'Orbital', 'Deep Space'];

export default function ExploreHardwareScreen() {
  const router = useRouter();
  const [category, setCategory] = useState<'All' | HardwareItem['category']>('All');
  const [search, setSearch] = useState('');

  const filtered = HARDWARE_CATALOG.filter((i) => {
    const matchCat = category === 'All' || i.category === category;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q || i.name.toLowerCase().includes(q) || i.mission.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search hardware or mission..."
          placeholderTextColor={SpaceforgeTheme.colors.textMuted}
        />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        style={styles.filterWrap}
      >
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat}
            onPress={() => setCategory(cat)}
            style={[styles.pill, category === cat && styles.pillActive]}
          >
            <Text style={[styles.pillText, category === cat && styles.pillTextActive]}>{cat}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push(`/hardware/${item.id}`)}
            accessibilityRole="button"
          >
            <Text style={styles.meta}>
              {item.category.toUpperCase()} · {item.year}
            </Text>
            <Text style={styles.title}>{item.name}</Text>
            <Text style={styles.desc} numberOfLines={2}>
              {item.description}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: SpaceforgeTheme.colors.background },
  searchWrap: { paddingHorizontal: 16, paddingTop: 12 },
  searchInput: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radius,
    color: SpaceforgeTheme.colors.textPrimary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  filterWrap: { maxHeight: 56, borderBottomWidth: 1, borderBottomColor: SpaceforgeTheme.colors.border },
  filterRow: { paddingHorizontal: 16, paddingVertical: 10, gap: 8, alignItems: 'center' },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: SpaceforgeTheme.radius,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    backgroundColor: SpaceforgeTheme.colors.surface,
  },
  pillActive: { borderColor: SpaceforgeTheme.colors.accent, backgroundColor: SpaceforgeTheme.colors.surfaceElevated },
  pillText: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 12, fontWeight: '600' },
  pillTextActive: { color: SpaceforgeTheme.colors.accent },
  list: { padding: 16, gap: 12 },
  card: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radius,
    padding: 16,
    gap: 6,
  },
  meta: { color: SpaceforgeTheme.colors.accent, fontSize: 11, fontWeight: '600', letterSpacing: 1 },
  title: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 16, fontWeight: '600' },
  desc: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 13, lineHeight: 19 },
});
