import { useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { AppIcon } from '../../components/AppIcons';
import {
  getHardwareThumbnail,
  HARDWARE_CATALOG,
  type HardwareItem,
} from '../../constants/hardwareCatalog';
import { SpaceforgeTheme } from '../../constants/theme';

type FilterType = 'All' | 'Rovers' | 'Landers' | 'Orbiters' | 'Telescopes';
const FILTERS: FilterType[] = ['All', 'Rovers', 'Landers', 'Orbiters', 'Telescopes'];

function matchesFilter(item: HardwareItem, filter: FilterType): boolean {
  if (filter === 'All') return true;
  const text = `${item.name} ${item.description}`.toLowerCase();
  if (filter === 'Rovers') return text.includes('rover');
  if (filter === 'Landers') return text.includes('lander');
  if (filter === 'Orbiters')
    return text.includes('orbiter') || item.category === 'Orbital' || item.category === 'Deep Space';
  if (filter === 'Telescopes') return text.includes('telescope') || text.includes('observatory');
  return true;
}

export default function ExploreHardwareScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterType>('All');
  const [search, setSearch] = useState('');

  const filtered = HARDWARE_CATALOG.filter((i) => {
    const matchCat = matchesFilter(i, filter);
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q || i.name.toLowerCase().includes(q) || i.mission.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <View style={styles.container}>
      <Text style={styles.intro}>
        Discover real space hardware and the engineering systems behind each mission.
      </Text>
      <View style={styles.searchWrap}>
        <View style={styles.searchBox}>
          <AppIcon name="search" size={18} color={SpaceforgeTheme.colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search spacecraft, rover or mission..."
            placeholderTextColor={SpaceforgeTheme.colors.textMuted}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <Pressable
              onPress={() => setSearch('')}
              style={styles.clearBtn}
              accessibilityLabel="Clear search"
              accessibilityRole="button"
            >
              <Text style={styles.clearBtnText}>Clear</Text>
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.filterWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((cat) => {
            const active = filter === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setFilter(cat)}
                style={[styles.pill, active && styles.pillActive]}
                accessibilityRole="button"
              >
                <Text style={[styles.pillText, active && styles.pillTextActive]}>{cat}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No matching hardware</Text>
            <Text style={styles.emptyBody}>Try clearing your search or selecting All.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            onPress={() => router.push(`/hardware/${item.id}`)}
            accessibilityRole="button"
          >
            <Image
              source={getHardwareThumbnail(item)}
              style={styles.thumb}
              resizeMode="cover"
            />
            <View style={styles.cardBody}>
              <View style={styles.cardTop}>
                <Text style={styles.meta}>
                  {item.category} · {item.year}
                </Text>
                {item.modelFile ? (
                  <View style={styles.modelBadge}>
                    <Text style={styles.modelBadgeText}>3D</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.title} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.mission} numberOfLines={1}>
                {item.mission}
              </Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.canvas,
  },
  intro: {
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
    paddingTop: SpaceforgeTheme.spacing.md,
    fontSize: 13,
    lineHeight: 18,
    color: SpaceforgeTheme.colors.textSecondary,
  },
  searchWrap: {
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
    paddingTop: SpaceforgeTheme.spacing.md,
    paddingBottom: SpaceforgeTheme.spacing.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.input,
    paddingHorizontal: 14,
    minHeight: 46,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: SpaceforgeTheme.colors.ink,
    fontSize: 14,
    paddingVertical: 8,
  },
  clearBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  clearBtnText: {
    color: SpaceforgeTheme.colors.steelBlue,
    fontSize: 13,
    fontWeight: '600',
  },
  filterWrap: {
    height: 48,
    justifyContent: 'center',
  },
  filterRow: {
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
    alignItems: 'center',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: SpaceforgeTheme.radii.pill,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    backgroundColor: SpaceforgeTheme.colors.surface,
    minHeight: 36,
    justifyContent: 'center',
  },
  pillActive: {
    backgroundColor: SpaceforgeTheme.colors.steelBlue,
    borderColor: SpaceforgeTheme.colors.steelBlue,
  },
  pillText: {
    color: SpaceforgeTheme.colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  pillTextActive: {
    color: SpaceforgeTheme.colors.white,
  },
  list: {
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
    paddingTop: 10,
    paddingBottom: 24,
    gap: 12,
  },
  gridRow: {
    gap: 12,
  },
  card: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.card,
    overflow: 'hidden',
  },
  thumb: {
    width: '100%',
    height: 92,
  },
  cardBody: {
    padding: 12,
    gap: 4,
  },
  pressed: {
    opacity: 0.88,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  meta: {
    fontSize: 11,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.steelBlue,
  },
  modelBadge: {
    backgroundColor: SpaceforgeTheme.colors.tealSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: SpaceforgeTheme.radii.pill,
  },
  modelBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.steelBlue,
    fontFamily: SpaceforgeTheme.fonts.mono,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.ink,
    lineHeight: 18,
  },
  mission: {
    fontSize: 11,
    color: SpaceforgeTheme.colors.textMuted,
  },
  emptyBox: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 20,
    alignItems: 'center',
    gap: 4,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.ink,
  },
  emptyBody: {
    fontSize: 13,
    color: SpaceforgeTheme.colors.textSecondary,
    textAlign: 'center',
  },
});
