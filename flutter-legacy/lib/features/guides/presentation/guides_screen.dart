import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:easy_localization/easy_localization.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../app/theme/app_theme.dart';

class GuideModel {
  final String id;
  final String title;
  final String description;
  final String emoji;
  final String category;
  final Color color;
  final Color bgColor;
  final String duration;
  final List<String> documents;
  final List<GuideStep> steps;
  final List<GuideResource> sources;

  String get progressKey => switch (id) {
    '1' => 'residencePermit',
    '2' => 'bankAccount',
    '3' => 'universityRegistration',
    _ => 'guide_$id',
  };

  String get contentKey => switch (id) {
    '1' => 'residence',
    '2' => 'bank',
    '3' => 'university',
    '4' => 'health',
    '5' => 'transport',
    _ => id,
  };

  String get localizedTitle => 'guide_content.$contentKey.title'.tr();
  String get localizedDescription =>
      'guide_content.$contentKey.description'.tr();
  String localizedStepTitle(int index) =>
      'guide_content.$contentKey.step_${index + 1}'.tr();

  const GuideModel({
    required this.id,
    required this.title,
    required this.description,
    required this.emoji,
    required this.category,
    required this.color,
    required this.bgColor,
    required this.duration,
    required this.documents,
    required this.steps,
    required this.sources,
  });
}

class GuideStep {
  final String title;
  final String description;

  const GuideStep({required this.title, required this.description});
}

class GuideResource {
  final String title;
  final String url;

  const GuideResource({required this.title, required this.url});
}

final List<GuideModel> mockGuides = [
  GuideModel(
    id: '1',
    title: 'Residence Permit',
    description: 'Get your ikamet izni to legally live in Turkey',
    emoji: '🏠',
    category: 'residence',
    color: AppColors.primary,
    bgColor: AppColors.surfaceVariant,
    duration: '2–4 weeks',
    documents: [
      'Valid passport + copies of all pages',
      '4 biometric photos (white background)',
      'Proof of address (Adrese Dayalı Nüfus)',
      'Health insurance certificate',
      'Bank statement (last 3 months)',
      'Filled application form',
    ],
    sources: [
      GuideResource(
        title: 'e-İkamet residence permit application',
        url: 'https://e-ikamet.goc.gov.tr/',
      ),
      GuideResource(
        title: 'Directorate of Migration Management',
        url: 'https://www.goc.gov.tr/',
      ),
    ],
    steps: [
      GuideStep(
        title: 'Get a tax number',
        description:
            'Visit any Vergi Dairesi with your passport. It\'s free and takes 5 minutes.',
      ),
      GuideStep(
        title: 'Get health insurance',
        description:
            'Purchase private health insurance valid in Turkey (e.g., Güneş Sigorta, Allianz).',
      ),
      GuideStep(
        title: 'Register your address',
        description:
            'Go to the local Muhtarlık with your passport and rental contract to register your address.',
      ),
      GuideStep(
        title: 'Schedule appointment online',
        description:
            'Visit e-ikamet.goc.gov.tr and book your appointment at the nearest immigration office.',
      ),
      GuideStep(
        title: 'Prepare your documents',
        description:
            'Gather all required documents. Make copies of your passport pages.',
      ),
      GuideStep(
        title: 'Attend appointment',
        description:
            'Attend the appointment with your documents. Check the current fee and appointment instructions on the official website.',
      ),
    ],
  ),
  GuideModel(
    id: '2',
    title: 'Bank Account Opening',
    description: 'Open a Turkish bank account for daily transactions',
    emoji: '🏦',
    category: 'banking',
    color: AppColors.secondary,
    bgColor: AppColors.buddyColorLight,
    duration: '1 day',
    documents: [
      'Valid passport',
      'Turkish tax number (Vergi No)',
      'Turkish phone number',
      'Residence permit or valid visa',
    ],
    sources: [
      GuideResource(
        title: 'Banks Association of Türkiye',
        url: 'https://www.tbb.org.tr/',
      ),
      GuideResource(
        title: 'Banking Regulation and Supervision Agency',
        url: 'https://www.bddk.org.tr/',
      ),
    ],
    steps: [
      GuideStep(
        title: 'Get a tax number',
        description:
            'Visit any Vergi Dairesi. It\'s free and takes 5 minutes with your passport.',
      ),
      GuideStep(
        title: 'Get a Turkish SIM card',
        description:
            'Buy a SIM from Turkcell, Vodafone, or Türk Telekom with your passport.',
      ),
      GuideStep(
        title: 'Visit a bank branch',
        description:
            'Ask your chosen bank which documents it currently accepts for international students.',
      ),
      GuideStep(
        title: 'Set up internet banking',
        description: 'Activate your mobile app with your Turkish phone number.',
      ),
    ],
  ),
  GuideModel(
    id: '3',
    title: 'University Registration',
    description: 'Complete your enrollment and get your student documents',
    emoji: '🎓',
    category: 'education',
    color: AppColors.guidesColor,
    bgColor: AppColors.guidesColorLight,
    duration: '1–2 days',
    documents: [
      'Admission or acceptance letter',
      'Passport and copies',
      'Education documents requested by your university',
      'Residence/visa documents if requested',
    ],
    sources: [
      GuideResource(
        title: 'Council of Higher Education (YÖK)',
        url: 'https://www.yok.gov.tr/',
      ),
    ],
    steps: [
      GuideStep(
        title: 'Check the university’s enrollment instructions',
        description:
            'Follow the dates and document list published by your own university.',
      ),
      GuideStep(
        title: 'Prepare and submit the requested documents',
        description:
            'Submit documents through the stated online system or Student Affairs Office.',
      ),
      GuideStep(
        title: 'Confirm enrollment and get your student number',
        description:
            'Ask the university how to access the student portal and enrollment certificate.',
      ),
      GuideStep(
        title: 'Ask about student card collection',
        description:
            'Check your university’s instructions for student ID application and collection.',
      ),
    ],
  ),
  GuideModel(
    id: '4',
    title: 'SGK Health Registration',
    description: 'Register for Turkish social security & health insurance',
    emoji: '🏥',
    category: 'health',
    color: AppColors.sosColor,
    bgColor: AppColors.sosColorLight,
    duration: '1 week',
    documents: [
      'Passport',
      'Residence permit',
      'University enrollment document',
      'Tax number',
    ],
    sources: [
      GuideResource(
        title: 'Social Security Institution (SGK)',
        url: 'https://www.sgk.gov.tr/',
      ),
      GuideResource(
        title: 'Directorate of Migration Management',
        url: 'https://www.goc.gov.tr/',
      ),
    ],
    steps: [
      GuideStep(
        title: 'Check eligibility',
        description:
            'Eligibility and application deadlines can vary. Confirm your situation with SGK or your university.',
      ),
      GuideStep(
        title: 'Visit your university health center',
        description:
            'Ask about SGK student registration at the health center or student affairs.',
      ),
      GuideStep(
        title: 'Submit application',
        description:
            'Fill the SGK registration form with your university\'s support.',
      ),
      GuideStep(
        title: 'Get your SGK number',
        description:
            'Ask how to verify your registration and which health services are covered.',
      ),
    ],
  ),
  GuideModel(
    id: '5',
    title: 'Istanbul Kart (Transport Card)',
    description: 'Set up your public transport card',
    emoji: '🚇',
    category: 'transport',
    color: AppColors.accent,
    bgColor: AppColors.communityColorLight,
    duration: '30 minutes',
    documents: [
      'Student ID (for blue student card)',
      'Passport',
      'Payment method accepted by the card issuer',
    ],
    sources: [
      GuideResource(
        title: 'Istanbulkart official website',
        url: 'https://www.istanbulkart.istanbul/',
      ),
      GuideResource(
        title: 'Istanbul Metropolitan Municipality',
        url: 'https://www.ibb.istanbul/',
      ),
    ],
    steps: [
      GuideStep(
        title: 'Buy Istanbul Kart',
        description:
            'Check current card types and prices through Istanbulkart’s official channels.',
      ),
      GuideStep(
        title: 'Apply for student discount',
        description:
            'Check current eligibility and application requirements on the official Istanbulkart website.',
      ),
      GuideStep(
        title: 'Top up & start using',
        description:
            'Use official top-up channels and check current fares before travelling.',
      ),
    ],
  ),
];

class GuidesScreen extends StatefulWidget {
  const GuidesScreen({super.key});

  @override
  State<GuidesScreen> createState() => _GuidesScreenState();
}

class _GuidesScreenState extends State<GuidesScreen> {
  final _searchController = TextEditingController();
  String _selectedCategory = 'all';
  bool _savedOnly = false;
  bool _alphabetical = false;

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  final List<Map<String, String>> _categories = [
    {'id': 'all', 'label': 'guides.all', 'emoji': '📚'},
    {'id': 'residence', 'label': 'guides.residence', 'emoji': '🏠'},
    {'id': 'banking', 'label': 'guides.banking', 'emoji': '🏦'},
    {'id': 'health', 'label': 'guides.health', 'emoji': '🏥'},
    {'id': 'transport', 'label': 'guides.transport', 'emoji': '🚇'},
    {'id': 'education', 'label': 'guides.education', 'emoji': '🎓'},
  ];

  List<GuideModel> _filtered(
    Map<String, dynamic> profile,
    Set<String> savedGuides,
  ) {
    final query = _searchController.text.trim().toLowerCase();
    final progress = profile['progress'] is Map
        ? profile['progress'] as Map
        : const {};
    final guides = mockGuides.where((guide) {
      if (_selectedCategory != 'all' && guide.category != _selectedCategory) {
        return false;
      }
      if (_savedOnly && !savedGuides.contains(guide.id)) return false;
      if (query.isNotEmpty &&
          !'${guide.localizedTitle} ${guide.localizedDescription} ${guide.category} '
                  '${guide.steps.map((step) => step.title).join(' ')} '
                  '${guide.documents.join(' ')}'
              .toLowerCase()
              .contains(query)) {
        return false;
      }
      return true;
    }).toList();

    if (_alphabetical) {
      guides.sort((a, b) => a.localizedTitle.compareTo(b.localizedTitle));
    } else {
      guides.sort((a, b) {
        final aCount = _progressData(progress, a).completedSteps;
        final bCount = _progressData(progress, b).completedSteps;
        final aStarted = aCount > 0 && aCount < a.steps.length;
        final bStarted = bCount > 0 && bCount < b.steps.length;
        if (aStarted != bStarted) return aStarted ? -1 : 1;
        return a.localizedTitle.compareTo(b.localizedTitle);
      });
    }
    return guides;
  }

  @override
  Widget build(BuildContext context) {
    final user = FirebaseAuth.instance.currentUser;
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(title: Text('guides.title'.tr())),
      body: user == null
          ? _buildContent(context, null, const {}, null)
          : StreamBuilder<DocumentSnapshot<Map<String, dynamic>>>(
              stream: FirebaseFirestore.instance
                  .collection('users')
                  .doc(user.uid)
                  .snapshots(),
              builder: (context, snapshot) => _buildContent(
                context,
                user.uid,
                snapshot.data?.data() ?? const {},
                snapshot.error,
                isLoading: !snapshot.hasData && !snapshot.hasError,
              ),
            ),
    );
  }

  Widget _buildContent(
    BuildContext context,
    String? userId,
    Map<String, dynamic> profile,
    Object? error, {
    bool isLoading = false,
  }) {
    final savedGuides = profile['savedGuides'] is List
        ? (profile['savedGuides'] as List).whereType<String>().toSet()
        : <String>{};
    final progress = profile['progress'] is Map
        ? profile['progress'] as Map
        : const {};
    final inProgressCount = mockGuides.where((guide) {
      final count = _progressData(progress, guide).completedSteps;
      return count > 0 && count < guide.steps.length;
    }).length;
    final completedCount = mockGuides.where((guide) {
      return _progressData(progress, guide).completedSteps ==
          guide.steps.length;
    }).length;
    final guides = _filtered(profile, savedGuides);

    return Column(
      children: [
        if (error != null)
          Container(
            width: double.infinity,
            color: AppColors.errorLight,
            padding: const EdgeInsets.all(12),
            child: Text(
              'guides.load_error'.tr(namedArgs: {'error': '$error'}),
              style: const TextStyle(color: AppColors.error),
            ),
          ),
        Container(
          color: AppColors.surface,
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 12),
          child: Row(
            children: [
              _StatBadge(
                label: 'guides.total_guides'.tr(),
                value: '${mockGuides.length}',
                color: AppColors.primary,
              ),
              const SizedBox(width: 12),
              _StatBadge(
                label: 'guides.in_progress'.tr(),
                value: '$inProgressCount',
                color: AppColors.warning,
              ),
              const SizedBox(width: 12),
              _StatBadge(
                label: 'guides.completed'.tr(),
                value: '$completedCount',
                color: AppColors.guidesColor,
              ),
            ],
          ),
        ),
        Container(
          color: AppColors.surface,
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 8),
          child: TextField(
            controller: _searchController,
            onChanged: (_) => setState(() {}),
            decoration: InputDecoration(
              hintText: 'guides.search_hint'.tr(),
              prefixIcon: const Icon(Icons.search_rounded),
              suffixIcon: _searchController.text.isEmpty
                  ? null
                  : IconButton(
                      tooltip: 'common.clear'.tr(),
                      onPressed: () {
                        _searchController.clear();
                        setState(() {});
                      },
                      icon: const Icon(Icons.close_rounded),
                    ),
              isDense: true,
            ),
          ),
        ),
        Container(
          color: AppColors.surface,
          child: Column(
            children: [
              const Divider(height: 1),
              SizedBox(
                height: 52,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 8,
                  ),
                  itemCount: _categories.length,
                  separatorBuilder: (_, _) => const SizedBox(width: 8),
                  itemBuilder: (context, i) {
                    final cat = _categories[i];
                    final isActive = _selectedCategory == cat['id'];
                    return GestureDetector(
                      onTap: () =>
                          setState(() => _selectedCategory = cat['id']!),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 200),
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 6,
                        ),
                        decoration: BoxDecoration(
                          color: isActive
                              ? AppColors.guidesColor
                              : AppColors.surfaceVariant,
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(
                              cat['emoji']!,
                              style: const TextStyle(fontSize: 14),
                            ),
                            const SizedBox(width: 5),
                            Text(
                              cat['label']!.tr(),
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w600,
                                color: isActive
                                    ? Colors.white
                                    : AppColors.textSecondary,
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),
            ],
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 0),
          child: Row(
            children: [
              FilterChip(
                avatar: Icon(
                  _savedOnly ? Icons.bookmark : Icons.bookmark_border,
                  size: 18,
                  color: _savedOnly ? Colors.white : AppColors.guidesColor,
                ),
                label: Text('guides.saved'.tr()),
                selected: _savedOnly,
                onSelected: (value) => setState(() => _savedOnly = value),
                selectedColor: AppColors.guidesColor,
                labelStyle: TextStyle(
                  color: _savedOnly ? Colors.white : AppColors.textPrimary,
                ),
                showCheckmark: false,
              ),
              const Spacer(),
              PopupMenuButton<bool>(
                tooltip: 'guides.sort_guides'.tr(),
                initialValue: _alphabetical,
                onSelected: (value) => setState(() => _alphabetical = value),
                itemBuilder: (context) => [
                  PopupMenuItem(
                    value: false,
                    child: Text('guides.sort_in_progress'.tr()),
                  ),
                  PopupMenuItem(
                    value: true,
                    child: Text('guides.sort_alphabetical'.tr()),
                  ),
                ],
                child: Row(
                  children: [
                    const Icon(
                      Icons.sort_rounded,
                      color: AppColors.textSecondary,
                    ),
                    const SizedBox(width: 4),
                    Text(
                      _alphabetical
                          ? 'guides.sort_alphabetical'.tr()
                          : 'guides.continue_first'.tr(),
                      style: const TextStyle(
                        color: AppColors.textSecondary,
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        if (isLoading)
          const LinearProgressIndicator(minHeight: 2)
        else
          const SizedBox(height: 2),
        Expanded(
          child: guides.isEmpty
              ? Center(
                  child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(
                          Icons.menu_book_outlined,
                          size: 44,
                          color: AppColors.textHint,
                        ),
                        const SizedBox(height: 12),
                        Text(
                          _savedOnly
                              ? 'guides.no_saved'.tr()
                              : 'guides.no_results'.tr(),
                          textAlign: TextAlign.center,
                          style: const TextStyle(
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ),
                )
              : ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: guides.length,
                  itemBuilder: (context, index) => _GuideCard(
                    guide: guides[index],
                    progress: _progressData(progress, guides[index]),
                    isSaved: savedGuides.contains(guides[index].id),
                    onSave: userId == null
                        ? null
                        : () =>
                              _toggleSaved(userId, guides[index], savedGuides),
                  ),
                ),
        ),
      ],
    );
  }

  Future<void> _toggleSaved(
    String userId,
    GuideModel guide,
    Set<String> savedGuides,
  ) async {
    final shouldSave = !savedGuides.contains(guide.id);
    try {
      await FirebaseFirestore.instance.collection('users').doc(userId).set({
        'savedGuides': shouldSave
            ? FieldValue.arrayUnion([guide.id])
            : FieldValue.arrayRemove([guide.id]),
      }, SetOptions(merge: true));
    } on FirebaseException catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              'guides.save_error'.tr(
                namedArgs: {'error': error.message ?? error.code},
              ),
            ),
          ),
        );
      }
    }
  }
}

_GuideProgress _progressData(
  Map<dynamic, dynamic> allProgress,
  GuideModel guide,
) {
  final progress = allProgress[guide.progressKey];
  final rawSteps = progress is Map && progress['completedSteps'] is List
      ? progress['completedSteps'] as List
      : const [];
  final steps = List<bool>.generate(
    guide.steps.length,
    (index) => index < rawSteps.length && rawSteps[index] == true,
  );
  return _GuideProgress(
    completedSteps: steps.where((completed) => completed).length,
    steps: steps,
  );
}

class _GuideProgress {
  final int completedSteps;
  final List<bool> steps;

  const _GuideProgress({required this.completedSteps, required this.steps});
}

class _StatBadge extends StatelessWidget {
  final String label;
  final String value;
  final Color color;

  const _StatBadge({
    required this.label,
    required this.value,
    required this.color,
  });

  @override
  Widget build(BuildContext context) => Expanded(
    child: Container(
      padding: const EdgeInsets.symmetric(vertical: 10),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.08),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        children: [
          Text(
            value,
            style: TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.w800,
              color: color,
            ),
          ),
          Text(
            label,
            style: const TextStyle(
              fontSize: 10,
              color: AppColors.textHint,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    ),
  );
}

class _GuideCard extends StatelessWidget {
  final GuideModel guide;
  final _GuideProgress progress;
  final bool isSaved;
  final VoidCallback? onSave;

  const _GuideCard({
    required this.guide,
    required this.progress,
    required this.isSaved,
    required this.onSave,
  });

  @override
  Widget build(BuildContext context) {
    final isCompleted = progress.completedSteps == guide.steps.length;
    final progressValue = guide.steps.isEmpty
        ? 0.0
        : progress.completedSteps / guide.steps.length;

    return GestureDetector(
      onTap: () => context.push('/guide/${guide.id}'),
      child: Container(
        margin: const EdgeInsets.only(bottom: 14),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: isCompleted
                ? AppColors.guidesColor.withValues(alpha: 0.4)
                : AppColors.border,
          ),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.04),
              blurRadius: 10,
              offset: const Offset(0, 3),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  width: 52,
                  height: 52,
                  decoration: BoxDecoration(
                    color: guide.bgColor,
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: Center(
                    child: Text(
                      guide.emoji,
                      style: const TextStyle(fontSize: 26),
                    ),
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        guide.localizedTitle,
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textPrimary,
                        ),
                      ),
                      const SizedBox(height: 3),
                      Text(
                        guide.localizedDescription,
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textSecondary,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 5),
                      Row(
                        children: [
                          Icon(
                            Icons.schedule_rounded,
                            size: 12,
                            color: AppColors.textHint,
                          ),
                          const SizedBox(width: 4),
                          Text(
                            guide.duration,
                            style: const TextStyle(
                              fontSize: 11,
                              color: AppColors.textHint,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                IconButton(
                  tooltip: isSaved
                      ? 'guides.remove_saved'.tr()
                      : 'guides.save_guide'.tr(),
                  onPressed: onSave,
                  icon: Icon(
                    isSaved ? Icons.bookmark_rounded : Icons.bookmark_border,
                    color: isSaved ? AppColors.guidesColor : AppColors.textHint,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),
            // Progress bar
            Row(
              children: [
                Expanded(
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(4),
                    child: LinearProgressIndicator(
                      value: progressValue,
                      backgroundColor: guide.color.withValues(alpha: 0.12),
                      valueColor: AlwaysStoppedAnimation(guide.color),
                      minHeight: 6,
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                Text(
                  isCompleted
                      ? '${'guides.done'.tr()} ✓'
                      : '${progress.completedSteps}/${guide.steps.length}',
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                    color: isCompleted
                        ? AppColors.guidesColor
                        : AppColors.textSecondary,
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
