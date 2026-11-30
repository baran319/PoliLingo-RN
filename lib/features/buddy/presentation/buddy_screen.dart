import 'package:easy_localization/easy_localization.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../app/theme/app_theme.dart';

class BuddyModel {
  final String id;
  final String name;
  final String initials;
  final String university;
  final String country;
  final String countryFlag;
  final List<String> languages;
  final List<String> interests;
  final bool isVerified;
  final double rating;
  final int helped;
  final String bio;
  final Color avatarColor;

  const BuddyModel({
    required this.id,
    required this.name,
    required this.initials,
    required this.university,
    required this.country,
    required this.countryFlag,
    required this.languages,
    required this.interests,
    required this.isVerified,
    required this.rating,
    required this.helped,
    required this.bio,
    required this.avatarColor,
  });
}

final List<BuddyModel> mockBuddies = [
  BuddyModel(
    id: '1',
    name: 'Mert Yıldız',
    initials: 'MY',
    university: 'Istanbul University',
    country: 'Turkey',
    countryFlag: '🇹🇷',
    languages: ['Turkish', 'English', 'Arabic'],
    interests: ['Photography', 'Football', 'Travel'],
    isVerified: true,
    rating: 4.9,
    helped: 34,
    bio:
        'Hi! I am a 4th year engineering student. I love helping international students settle in Istanbul. Ask me anything about residence permits, student life or Istanbul hidden gems!',
    avatarColor: AppColors.primary,
  ),
  BuddyModel(
    id: '2',
    name: 'Zeynep Ak',
    initials: 'ZA',
    university: 'Bogazici University',
    country: 'Turkey',
    countryFlag: '🇹🇷',
    languages: ['Turkish', 'English', 'French', 'German'],
    interests: ['Languages', 'Music', 'Cooking'],
    isVerified: true,
    rating: 4.8,
    helped: 52,
    bio:
        'Language enthusiast and 3rd year linguistics student. I can help you with Turkish bureaucracy, university registration, and making local friends!',
    avatarColor: AppColors.secondary,
  ),
  BuddyModel(
    id: '3',
    name: 'Emre Demir',
    initials: 'ED',
    university: 'METU',
    country: 'Turkey',
    countryFlag: '🇹🇷',
    languages: ['Turkish', 'English', 'Russian'],
    interests: ['Technology', 'Gaming', 'Coffee'],
    isVerified: true,
    rating: 4.7,
    helped: 28,
    bio:
        'Software engineering student and tech enthusiast. I can help with university enrollment, finding apartments, and navigating Ankara city life.',
    avatarColor: Color(0xFF6C3FFB),
  ),
  BuddyModel(
    id: '4',
    name: 'Ayşe Kaya',
    initials: 'AK',
    university: 'Hacettepe University',
    country: 'Turkey',
    countryFlag: '🇹🇷',
    languages: ['Turkish', 'English', 'Spanish'],
    interests: ['Art', 'Hiking', 'Yoga'],
    isVerified: false,
    rating: 4.6,
    helped: 15,
    bio:
        'Medical student passionate about helping others. I can guide you through health insurance registration and finding English-speaking doctors.',
    avatarColor: Color(0xFFFF6F00),
  ),
];

class BuddyScreen extends StatefulWidget {
  const BuddyScreen({super.key});

  @override
  State<BuddyScreen> createState() => _BuddyScreenState();
}

class _BuddyScreenState extends State<BuddyScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  String _searchQuery = '';
  String _selectedLang = 'All';

  final List<String> _langFilters = [
    'All',
    'English',
    'Arabic',
    'Russian',
    'French',
  ];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  List<BuddyModel> get _filtered {
    return mockBuddies.where((b) {
      final matchSearch =
          _searchQuery.isEmpty ||
          b.name.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          b.university.toLowerCase().contains(_searchQuery.toLowerCase());
      final matchLang =
          _selectedLang == 'All' || b.languages.contains(_selectedLang);
      return matchSearch && matchLang;
    }).toList();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: Text('buddy.title'.tr()),
        bottom: TabBar(
          controller: _tabController,
          labelColor: AppColors.buddyColor,
          unselectedLabelColor: AppColors.textHint,
          indicatorColor: AppColors.buddyColor,
          tabs: [
            Tab(text: 'buddy.browse'.tr()),
            Tab(text: 'buddy.connections'.tr()),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          // Browse tab
          Column(
            children: [
              // Search + Filter
              Container(
                color: AppColors.surface,
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
                child: Column(
                  children: [
                    TextField(
                      onChanged: (v) => setState(() => _searchQuery = v),
                      decoration: InputDecoration(
                        hintText: 'buddy.search_hint'.tr(),
                        prefixIcon: Icon(
                          Icons.search_rounded,
                          color: AppColors.textHint,
                        ),
                      ),
                    ),
                    const SizedBox(height: 10),
                    SizedBox(
                      height: 36,
                      child: ListView.separated(
                        scrollDirection: Axis.horizontal,
                        itemCount: _langFilters.length,
                        separatorBuilder: (_, _) => const SizedBox(width: 8),
                        itemBuilder: (context, index) {
                          final lang = _langFilters[index];
                          final isActive = _selectedLang == lang;
                          return GestureDetector(
                            onTap: () => setState(() => _selectedLang = lang),
                            child: AnimatedContainer(
                              duration: const Duration(milliseconds: 200),
                              padding: const EdgeInsets.symmetric(
                                horizontal: 14,
                                vertical: 6,
                              ),
                              decoration: BoxDecoration(
                                color: isActive
                                    ? AppColors.buddyColor
                                    : AppColors.surfaceVariant,
                                borderRadius: BorderRadius.circular(20),
                              ),
                              child: Text(
                                lang == 'All' ? 'guides.all'.tr() : lang,
                                style: TextStyle(
                                  fontSize: 13,
                                  fontWeight: FontWeight.w600,
                                  color: isActive
                                      ? Colors.white
                                      : AppColors.textSecondary,
                                ),
                              ),
                            ),
                          );
                        },
                      ),
                    ),
                    const SizedBox(height: 12),
                  ],
                ),
              ),
              // Buddy list
              Expanded(
                child: _filtered.isEmpty
                    ? Center(
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text('🔍', style: TextStyle(fontSize: 48)),
                            SizedBox(height: 12),
                            Text(
                              'buddy.no_buddies'.tr(),
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                                color: AppColors.textSecondary,
                              ),
                            ),
                          ],
                        ),
                      )
                    : ListView.builder(
                        padding: const EdgeInsets.all(16),
                        itemCount: _filtered.length,
                        itemBuilder: (context, index) =>
                            _BuddyCard(buddy: _filtered[index]),
                      ),
              ),
            ],
          ),
          // My Connections tab
          Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  width: 80,
                  height: 80,
                  decoration: BoxDecoration(
                    color: AppColors.buddyColorLight,
                    borderRadius: BorderRadius.circular(24),
                  ),
                  child: const Icon(
                    Icons.people_outline_rounded,
                    size: 40,
                    color: AppColors.buddyColor,
                  ),
                ),
                const SizedBox(height: 16),
                Text(
                  'buddy.no_connections'.tr(),
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  'buddy.connect_prompt'.tr(),
                  style: TextStyle(color: AppColors.textSecondary),
                ),
                const SizedBox(height: 20),
                ElevatedButton.icon(
                  onPressed: () => _tabController.animateTo(0),
                  icon: const Icon(Icons.search_rounded),
                  label: Text('buddy.browse'.tr()),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.buddyColor,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _BuddyCard extends StatelessWidget {
  final BuddyModel buddy;

  const _BuddyCard({required this.buddy});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: () => context.push('/buddy/${buddy.id}'),
      child: Container(
        margin: const EdgeInsets.only(bottom: 14),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: AppColors.border),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.04),
              blurRadius: 10,
              offset: const Offset(0, 3),
            ),
          ],
        ),
        child: Column(
          children: [
            Row(
              children: [
                // Avatar
                Container(
                  width: 56,
                  height: 56,
                  decoration: BoxDecoration(
                    color: buddy.avatarColor,
                    borderRadius: BorderRadius.circular(18),
                  ),
                  child: Center(
                    child: Text(
                      buddy.initials,
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w700,
                        fontSize: 18,
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Text(
                            buddy.name,
                            style: const TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                              color: AppColors.textPrimary,
                            ),
                          ),
                          if (buddy.isVerified) ...[
                            const SizedBox(width: 6),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 6,
                                vertical: 2,
                              ),
                              decoration: BoxDecoration(
                                color: AppColors.buddyColorLight,
                                borderRadius: BorderRadius.circular(6),
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Icon(
                                    Icons.verified_rounded,
                                    color: AppColors.buddyColor,
                                    size: 12,
                                  ),
                                  SizedBox(width: 3),
                                  Text(
                                    'buddy.verified'.tr(),
                                    style: TextStyle(
                                      fontSize: 10,
                                      fontWeight: FontWeight.w700,
                                      color: AppColors.buddyColor,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ],
                      ),
                      const SizedBox(height: 3),
                      Text(
                        buddy.university,
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textSecondary,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Row(
                        children: [
                          const Icon(
                            Icons.star_rounded,
                            color: Color(0xFFFFC107),
                            size: 14,
                          ),
                          const SizedBox(width: 3),
                          Text(
                            '${buddy.rating}',
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: AppColors.textPrimary,
                            ),
                          ),
                          const SizedBox(width: 8),
                          Text(
                            'buddy.helped_count'.tr(
                              namedArgs: {'count': '${buddy.helped}'},
                            ),
                            style: const TextStyle(
                              fontSize: 12,
                              color: AppColors.textHint,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                Text(buddy.countryFlag, style: const TextStyle(fontSize: 24)),
              ],
            ),
            const SizedBox(height: 12),
            // Languages
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: buddy.languages
                  .map(
                    (lang) => Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: AppColors.surfaceVariant,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Text(
                        lang,
                        style: const TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ),
                  )
                  .toList(),
            ),
            const SizedBox(height: 12),
            // Buttons
            Row(
              children: [
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () {},
                    icon: const Icon(Icons.message_outlined, size: 16),
                    label: Text('buddy.message'.tr()),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: AppColors.buddyColor,
                      side: const BorderSide(color: AppColors.buddyColor),
                      padding: const EdgeInsets.symmetric(vertical: 10),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: ElevatedButton.icon(
                    onPressed: () {},
                    icon: const Icon(Icons.person_add_outlined, size: 16),
                    label: Text('buddy.connect'.tr()),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.buddyColor,
                      padding: const EdgeInsets.symmetric(vertical: 10),
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
