import 'package:flutter/material.dart';
import 'package:easy_localization/easy_localization.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:go_router/go_router.dart';
import '../../../app/theme/app_theme.dart';
import '../../guides/presentation/guides_screen.dart' show mockGuides;

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final _scaffoldKey = GlobalKey<ScaffoldState>();

  String get _greeting {
    final hour = DateTime.now().hour;
    if (hour < 12) return 'home.greeting_morning'.tr();
    if (hour < 17) return 'home.greeting_afternoon'.tr();
    return 'home.greeting_evening'.tr();
  }

  final List<Map<String, dynamic>> _quickAccess = [
    {
      'label': 'city_guide.title',
      'icon': Icons.location_city_rounded,
      'color': const Color.fromARGB(255, 109, 144, 184),
      'bg': AppColors.primaryLight,
      'route': '/city-guide',
    },
    {
      'label': 'nav.ai',
      'icon': Icons.smart_toy_rounded,
      'color': AppColors.aiColor,
      'bg': AppColors.aiColorLight,
      'route': '/ai',
    },
    {
      'label': 'buddy.find',
      'icon': Icons.people_rounded,
      'color': AppColors.buddyColor,
      'bg': AppColors.buddyColorLight,
      'route': '/buddy',
    },
    {
      'label': 'nav.guides',
      'icon': Icons.menu_book_rounded,
      'color': AppColors.guidesColor,
      'bg': AppColors.guidesColorLight,
      'route': '/guides',
    },
    {
      'label': 'nav.sos',
      'icon': Icons.emergency_rounded,
      'color': AppColors.sosColor,
      'bg': AppColors.sosColorLight,
      'route': '/sos',
    },
  ];

  final List<Map<String, dynamic>> _announcements = [
    {
      'title': 'home.announcement_sgk_title',
      'desc': 'home.announcement_sgk_desc',
      'time': '2h ago',
      'icon': '🏥',
    },
    {
      'title': 'home.announcement_buddy_title',
      'desc': 'home.announcement_buddy_desc',
      'time': '5h ago',
      'icon': '🤝',
    },
    {
      'title': 'home.announcement_event_title',
      'desc': 'home.announcement_event_desc',
      'time': '1d ago',
      'icon': '🎉',
    },
  ];

  final List<Map<String, dynamic>> _tips = [
    {'key': 'home.daily_tip_1', 'icon': '💡'},
    {'key': 'home.daily_tip_2', 'icon': '📱'},
    {'key': 'home.daily_tip_3', 'icon': '🚇'},
  ];

  int _tipIndex = 0;

  List<_ProgressTrack> get _progressTracks => mockGuides
      .map(
        (guide) => _ProgressTrack(
          id: guide.progressKey,
          title: guide.localizedTitle,
          icon: switch (guide.category) {
            'residence' => Icons.home_work_outlined,
            'banking' => Icons.account_balance_outlined,
            'education' => Icons.school_outlined,
            'health' => Icons.health_and_safety_outlined,
            'transport' => Icons.directions_transit_outlined,
            _ => Icons.checklist_rounded,
          },
          color: guide.color,
          guideId: guide.id,
          steps: List.generate(guide.steps.length, guide.localizedStepTitle),
        ),
      )
      .toList();

  @override
  Widget build(BuildContext context) {
    final user = FirebaseAuth.instance.currentUser;
    final savedName = user?.displayName?.trim();
    final displayName = savedName != null && savedName.isNotEmpty
        ? savedName
        : user?.email?.split('@').first ?? 'Student';
    final initials = displayName
        .trim()
        .split(RegExp(r'\s+'))
        .where((part) => part.isNotEmpty)
        .take(2)
        .map((part) => part[0].toUpperCase())
        .join();

    return Scaffold(
      key: _scaffoldKey,
      backgroundColor: AppColors.background,
      endDrawer: _buildProfileDrawer(
        user: user,
        displayName: displayName,
        initials: initials,
      ),
      body: CustomScrollView(
        slivers: [
          // App Bar
          SliverAppBar(
            expandedHeight: 160,
            floating: false,
            pinned: true,
            automaticallyImplyLeading: false,
            backgroundColor: AppColors.primary,
            elevation: 0,
            flexibleSpace: FlexibleSpaceBar(
              background: Container(
                decoration: const BoxDecoration(
                  gradient: AppColors.primaryGradient,
                ),
                child: SafeArea(
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(20, 16, 20, 0),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                '$_greeting 👋',
                                style: const TextStyle(
                                  color: Colors.white70,
                                  fontSize: 14,
                                  fontWeight: FontWeight.w500,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                displayName,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  color: Colors.white,
                                  fontSize: 24,
                                  fontWeight: FontWeight.w800,
                                  letterSpacing: -0.5,
                                ),
                              ),
                              const SizedBox(height: 6),
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 10,
                                  vertical: 4,
                                ),
                                decoration: BoxDecoration(
                                  color: Colors.white.withValues(alpha: 0.2),
                                  borderRadius: BorderRadius.circular(20),
                                ),
                                child: Text(
                                  user?.email ?? 'home.member'.tr(),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 12,
                                    fontWeight: FontWeight.w500,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                        // Avatar
                        Tooltip(
                          message: 'home.open_profile'.tr(),
                          child: Material(
                            color: Colors.transparent,
                            borderRadius: BorderRadius.circular(16),
                            child: InkWell(
                              onTap: () =>
                                  _scaffoldKey.currentState?.openEndDrawer(),
                              borderRadius: BorderRadius.circular(16),
                              child: Container(
                                width: 52,
                                height: 52,
                                clipBehavior: Clip.antiAlias,
                                decoration: BoxDecoration(
                                  color: Colors.white.withValues(alpha: 0.25),
                                  borderRadius: BorderRadius.circular(16),
                                  border: Border.all(
                                    color: Colors.white.withValues(alpha: 0.4),
                                    width: 2,
                                  ),
                                ),
                                child: user?.photoURL?.isNotEmpty == true
                                    ? Image.network(
                                        user!.photoURL!,
                                        fit: BoxFit.cover,
                                        errorBuilder:
                                            (context, error, stackTrace) =>
                                                _buildAvatarInitials(initials),
                                      )
                                    : _buildAvatarInitials(initials),
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),

          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Daily Tip Card
                  GestureDetector(
                    onTap: () => setState(
                      () => _tipIndex = (_tipIndex + 1) % _tips.length,
                    ),
                    child: Container(
                      padding: const EdgeInsets.all(18),
                      decoration: BoxDecoration(
                        gradient: const LinearGradient(
                          colors: [Color(0xFF6C3FFB), Color(0xFF00ACC1)],
                          begin: Alignment.topLeft,
                          end: Alignment.bottomRight,
                        ),
                        borderRadius: BorderRadius.circular(20),
                        boxShadow: [
                          BoxShadow(
                            color: AppColors.aiColor.withValues(alpha: 0.3),
                            blurRadius: 16,
                            offset: const Offset(0, 6),
                          ),
                        ],
                      ),
                      child: Row(
                        children: [
                          Text(
                            _tips[_tipIndex]['icon']!,
                            style: const TextStyle(fontSize: 32),
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'home.daily_tip'.tr(),
                                  style: TextStyle(
                                    color: Colors.white70,
                                    fontSize: 11,
                                    fontWeight: FontWeight.w600,
                                    letterSpacing: 0.5,
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  (_tips[_tipIndex]['key'] as String).tr(),
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 13,
                                    height: 1.5,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),

                  const SizedBox(height: 28),

                  // Quick Access
                  Text(
                    'home.quick_access'.tr(),
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w700,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 14),
                  GridView.count(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    crossAxisCount: 2,
                    mainAxisSpacing: 12,
                    crossAxisSpacing: 12,
                    childAspectRatio: 1.55,
                    children: _quickAccess.map((item) {
                      return GestureDetector(
                        onTap: () => context.go(item['route'] as String),
                        child: Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: item['bg'] as Color,
                            borderRadius: BorderRadius.circular(18),
                            border: Border.all(
                              color: (item['color'] as Color).withValues(
                                alpha: 0.2,
                              ),
                            ),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Container(
                                width: 40,
                                height: 40,
                                decoration: BoxDecoration(
                                  color: (item['color'] as Color).withValues(
                                    alpha: 0.15,
                                  ),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Icon(
                                  item['icon'] as IconData,
                                  color: item['color'] as Color,
                                  size: 22,
                                ),
                              ),
                              Row(
                                mainAxisAlignment:
                                    MainAxisAlignment.spaceBetween,
                                children: [
                                  Text(
                                    (item['label'] as String).tr(),
                                    style: TextStyle(
                                      fontSize: 14,
                                      fontWeight: FontWeight.w700,
                                      color: item['color'] as Color,
                                    ),
                                  ),
                                  Icon(
                                    Icons.arrow_forward_ios_rounded,
                                    size: 14,
                                    color: (item['color'] as Color).withValues(
                                      alpha: 0.6,
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      );
                    }).toList(),
                  ),

                  const SizedBox(height: 28),

                  _ProgressOverview(userId: user?.uid, tracks: _progressTracks),

                  const SizedBox(height: 28),

                  // Announcements
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Announcements',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textPrimary,
                        ),
                      ),
                      TextButton(
                        onPressed: () {},
                        child: Text('home.announcement_all'.tr()),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  ..._announcements.map((a) => _AnnouncementCard(data: a)),

                  const SizedBox(height: 20),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildProfileDrawer({
    required User? user,
    required String displayName,
    required String initials,
  }) {
    return Drawer(
      width: MediaQuery.sizeOf(context).width * 0.86,
      backgroundColor: AppColors.background,
      child: SafeArea(
        child: StreamBuilder<DocumentSnapshot<Map<String, dynamic>>>(
          stream: user == null
              ? null
              : FirebaseFirestore.instance
                    .collection('users')
                    .doc(user.uid)
                    .snapshots(),
          builder: (context, snapshot) {
            final profile = snapshot.data?.data() ?? const {};
            final universityName = profile['university'] as String?;
            final universityCity = profile['city'] as String?;
            final universityDetails = [
              universityName,
              universityCity,
            ].where((value) => value?.isNotEmpty == true).join(' · ');
            final progress = profile['progress'] is Map
                ? profile['progress'] as Map
                : const {};
            var completedSteps = 0;
            var totalSteps = 0;
            for (final track in _progressTracks) {
              final trackProgress = progress[track.id];
              final savedSteps =
                  trackProgress is Map &&
                      trackProgress['completedSteps'] is List
                  ? trackProgress['completedSteps'] as List
                  : const [];
              totalSteps += track.steps.length;
              completedSteps += savedSteps
                  .take(track.steps.length)
                  .where((done) => done == true)
                  .length;
            }
            final progressValue = totalSteps == 0
                ? 0.0
                : completedSteps / totalSteps;

            return Column(
              children: [
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.fromLTRB(20, 12, 16, 22),
                  decoration: const BoxDecoration(
                    gradient: AppColors.primaryGradient,
                    borderRadius: BorderRadius.vertical(
                      bottom: Radius.circular(24),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Align(
                        alignment: Alignment.centerRight,
                        child: IconButton(
                          tooltip: 'home.close_profile'.tr(),
                          onPressed: () =>
                              _scaffoldKey.currentState?.closeEndDrawer(),
                          icon: const Icon(
                            Icons.close_rounded,
                            color: Colors.white,
                          ),
                        ),
                      ),
                      Row(
                        children: [
                          CircleAvatar(
                            radius: 32,
                            backgroundColor: Colors.white.withValues(
                              alpha: 0.2,
                            ),
                            child: user?.photoURL?.isNotEmpty == true
                                ? ClipOval(
                                    child: Image.network(
                                      user!.photoURL!,
                                      width: 64,
                                      height: 64,
                                      fit: BoxFit.cover,
                                      errorBuilder:
                                          (context, error, stackTrace) =>
                                              _drawerAvatarInitials(initials),
                                    ),
                                  )
                                : Text(
                                    initials,
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 20,
                                      fontWeight: FontWeight.w700,
                                    ),
                                  ),
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  displayName,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 18,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  user?.email ?? 'home.member'.tr(),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    color: Colors.white.withValues(alpha: 0.8),
                                    fontSize: 12,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 18),
                      Row(
                        children: [
                          const Icon(
                            Icons.auto_awesome_rounded,
                            color: Colors.white,
                            size: 18,
                          ),
                          const SizedBox(width: 8),
                          Text(
                            'home.steps_completed'.tr(
                              namedArgs: {
                                'completed': '$completedSteps',
                                'total': '$totalSteps',
                              },
                            ),
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 13,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                          const Spacer(),
                          Text(
                            '${(progressValue * 100).round()}%',
                            style: const TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      ClipRRect(
                        borderRadius: BorderRadius.circular(5),
                        child: LinearProgressIndicator(
                          value: progressValue,
                          minHeight: 6,
                          backgroundColor: Colors.white.withValues(alpha: 0.25),
                          valueColor: const AlwaysStoppedAnimation(
                            Colors.white,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                Expanded(
                  child: ListView(
                    padding: const EdgeInsets.fromLTRB(12, 18, 12, 12),
                    children: [
                      Padding(
                        padding: EdgeInsets.fromLTRB(12, 0, 12, 8),
                        child: Text(
                          'home.profile'.tr().toUpperCase(),
                          style: TextStyle(
                            color: AppColors.textHint,
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 0.8,
                          ),
                        ),
                      ),
                      _ProfileInfoTile(
                        icon: Icons.school_outlined,
                        label: 'home.university'.tr(),
                        value: universityDetails.isEmpty
                            ? 'home.not_set'.tr()
                            : universityDetails,
                      ),
                      _ProfileInfoTile(
                        icon: Icons.public_rounded,
                        label: 'home.country'.tr(),
                        value:
                            profile['country'] as String? ??
                            'home.not_set'.tr(),
                      ),
                      Padding(
                        padding: EdgeInsets.fromLTRB(12, 20, 12, 8),
                        child: Text(
                          'home.profile_shortcuts'.tr().toUpperCase(),
                          style: TextStyle(
                            color: AppColors.textHint,
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 0.8,
                          ),
                        ),
                      ),
                      _ProfileActionTile(
                        icon: Icons.smart_toy_outlined,
                        color: AppColors.aiColor,
                        title: 'nav.ai'.tr(),
                        onTap: () => _navigateFromDrawer('/ai'),
                      ),
                      _ProfileActionTile(
                        icon: Icons.menu_book_outlined,
                        color: AppColors.guidesColor,
                        title: 'nav.guides'.tr(),
                        onTap: () => _navigateFromDrawer('/guides'),
                      ),
                      _ProfileActionTile(
                        icon: Icons.people_outline_rounded,
                        color: AppColors.buddyColor,
                        title: 'buddy.find'.tr(),
                        onTap: () => _navigateFromDrawer('/buddy'),
                      ),
                      _ProfileActionTile(
                        icon: Icons.emergency_outlined,
                        color: AppColors.sosColor,
                        title: 'nav.sos'.tr(),
                        onTap: () => _navigateFromDrawer('/sos'),
                      ),
                    ],
                  ),
                ),
                const Divider(height: 1),
                Padding(
                  padding: const EdgeInsets.all(12),
                  child: _ProfileActionTile(
                    icon: Icons.logout_rounded,
                    color: AppColors.error,
                    title: 'home.sign_out'.tr(),
                    onTap: _signOut,
                  ),
                ),
              ],
            );
          },
        ),
      ),
    );
  }

  void _navigateFromDrawer(String route) {
    _scaffoldKey.currentState?.closeEndDrawer();
    context.go(route);
  }

  Widget _drawerAvatarInitials(String initials) {
    return Center(
      child: Text(
        initials,
        style: const TextStyle(
          color: Colors.white,
          fontSize: 20,
          fontWeight: FontWeight.w700,
        ),
      ),
    );
  }

  Future<void> _signOut() async {
    try {
      await FirebaseAuth.instance.signOut();
      if (mounted) context.go('/login');
    } on FirebaseAuthException {
      if (mounted) {
        _scaffoldKey.currentState?.closeEndDrawer();
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('auth.err_generic'.tr())));
      }
    }
  }

  Widget _buildAvatarInitials(String initials) {
    return Center(
      child: Text(
        initials,
        style: const TextStyle(
          color: Colors.white,
          fontWeight: FontWeight.w700,
          fontSize: 18,
        ),
      ),
    );
  }
}

class _ProfileInfoTile extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;

  const _ProfileInfoTile({
    required this.icon,
    required this.label,
    required this.value,
  });

  @override
  Widget build(BuildContext context) {
    return ListTile(
      leading: Icon(icon, color: AppColors.primary),
      title: Text(label, style: const TextStyle(fontSize: 12)),
      subtitle: Text(
        value,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        style: const TextStyle(
          fontSize: 14,
          fontWeight: FontWeight.w600,
          color: AppColors.textPrimary,
        ),
      ),
    );
  }
}

class _ProfileActionTile extends StatelessWidget {
  final IconData icon;
  final Color color;
  final String title;
  final VoidCallback onTap;

  const _ProfileActionTile({
    required this.icon,
    required this.color,
    required this.title,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return ListTile(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      leading: Container(
        width: 38,
        height: 38,
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.1),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Icon(icon, color: color, size: 20),
      ),
      title: Text(
        title,
        style: const TextStyle(
          fontSize: 14,
          fontWeight: FontWeight.w600,
          color: AppColors.textPrimary,
        ),
      ),
      trailing: const Icon(Icons.chevron_right_rounded, size: 20),
      onTap: onTap,
    );
  }
}

class _ProgressTrack {
  final String id;
  final String title;
  final IconData icon;
  final Color color;
  final String guideId;
  final List<String> steps;

  const _ProgressTrack({
    required this.id,
    required this.title,
    required this.icon,
    required this.color,
    required this.guideId,
    required this.steps,
  });
}

class _ProgressOverview extends StatefulWidget {
  final String? userId;
  final List<_ProgressTrack> tracks;

  const _ProgressOverview({required this.userId, required this.tracks});

  @override
  State<_ProgressOverview> createState() => _ProgressOverviewState();
}

class _ProgressOverviewState extends State<_ProgressOverview> {
  final Set<String> _savingTracks = {};

  Future<void> _setStep({
    required String userId,
    required _ProgressTrack track,
    required List<bool> completedSteps,
    required int stepIndex,
    required bool isDone,
  }) async {
    setState(() => _savingTracks.add(track.id));
    completedSteps[stepIndex] = isDone;

    try {
      await FirebaseFirestore.instance.collection('users').doc(userId).set({
        'progress': {
          track.id: {
            'completedSteps': completedSteps,
            'updatedAt': FieldValue.serverTimestamp(),
          },
        },
      }, SetOptions(merge: true));
    } on FirebaseException catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              'home.save_progress_error'.tr(
                namedArgs: {'error': error.message ?? error.code},
              ),
            ),
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _savingTracks.remove(track.id));
    }
  }

  @override
  Widget build(BuildContext context) {
    final userId = widget.userId;
    if (userId == null) {
      return _ProgressSectionMessage(message: 'home.sign_in_progress'.tr());
    }

    return StreamBuilder<DocumentSnapshot<Map<String, dynamic>>>(
      stream: FirebaseFirestore.instance
          .collection('users')
          .doc(userId)
          .snapshots(),
      builder: (context, snapshot) {
        if (snapshot.hasError) {
          return _ProgressSectionMessage(
            message: 'home.load_progress_error'.tr(
              namedArgs: {'error': '${snapshot.error}'},
            ),
          );
        }
        if (!snapshot.hasData) {
          return const Center(
            child: Padding(
              padding: EdgeInsets.all(24),
              child: CircularProgressIndicator(),
            ),
          );
        }

        final profile = snapshot.data!.data() ?? {};
        final savedProgress = profile['progress'] is Map
            ? profile['progress'] as Map
            : const {};
        var completedTotal = 0;
        var stepTotal = 0;

        for (final track in widget.tracks) {
          final trackData = savedProgress[track.id];
          final savedSteps =
              trackData is Map && trackData['completedSteps'] is List
              ? trackData['completedSteps'] as List
              : const [];
          stepTotal += track.steps.length;
          completedTotal += List.generate(
            track.steps.length,
            (index) => index < savedSteps.length && savedSteps[index] == true,
          ).where((done) => done).length;
        }

        final overallProgress = stepTotal == 0
            ? 0.0
            : completedTotal / stepTotal;

        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'home.progress'.tr(),
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w700,
                color: AppColors.textPrimary,
              ),
            ),
            const SizedBox(height: 14),
            Container(
              decoration: BoxDecoration(
                color: AppColors.surface,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: AppColors.border),
              ),
              child: Column(
                children: [
                  Padding(
                    padding: const EdgeInsets.fromLTRB(18, 18, 18, 10),
                    child: Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'home.overall_progress'.tr(),
                                style: TextStyle(
                                  fontSize: 14,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.textPrimary,
                                ),
                              ),
                              const SizedBox(height: 8),
                              ClipRRect(
                                borderRadius: BorderRadius.circular(5),
                                child: LinearProgressIndicator(
                                  value: overallProgress,
                                  minHeight: 8,
                                  backgroundColor: AppColors.primary.withValues(
                                    alpha: 0.12,
                                  ),
                                  valueColor: const AlwaysStoppedAnimation(
                                    AppColors.primary,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 14),
                        Text(
                          '${(overallProgress * 100).round()}%',
                          style: const TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.w800,
                            color: AppColors.primary,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.fromLTRB(18, 0, 18, 8),
                    child: Align(
                      alignment: Alignment.centerLeft,
                      child: Text(
                        'home.steps_completed'.tr(
                          namedArgs: {
                            'completed': '$completedTotal',
                            'total': '$stepTotal',
                          },
                        ),
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ),
                  ),
                  const Divider(height: 1),
                  ...widget.tracks.map((track) {
                    final trackData = savedProgress[track.id];
                    final rawSteps =
                        trackData is Map && trackData['completedSteps'] is List
                        ? trackData['completedSteps'] as List
                        : const [];
                    final completedSteps = List<bool>.generate(
                      track.steps.length,
                      (index) =>
                          index < rawSteps.length && rawSteps[index] == true,
                    );
                    final completedCount = completedSteps
                        .where((done) => done)
                        .length;
                    final trackProgress = track.steps.isEmpty
                        ? 0.0
                        : completedCount / track.steps.length;

                    return ExpansionTile(
                      leading: Icon(track.icon, color: track.color),
                      title: Text(
                        track.title,
                        style: const TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w600,
                          color: AppColors.textPrimary,
                        ),
                      ),
                      subtitle: Padding(
                        padding: const EdgeInsets.only(top: 7),
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(4),
                          child: LinearProgressIndicator(
                            value: trackProgress,
                            minHeight: 5,
                            backgroundColor: track.color.withValues(
                              alpha: 0.12,
                            ),
                            valueColor: AlwaysStoppedAnimation(track.color),
                          ),
                        ),
                      ),
                      trailing: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(
                            '$completedCount/${track.steps.length}',
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                              color: AppColors.textSecondary,
                            ),
                          ),
                          const SizedBox(width: 4),
                          const Icon(Icons.expand_more_rounded),
                        ],
                      ),
                      children: [
                        ...track.steps.asMap().entries.map((entry) {
                          final stepIndex = entry.key;
                          return CheckboxListTile(
                            dense: true,
                            controlAffinity: ListTileControlAffinity.leading,
                            activeColor: track.color,
                            title: Text(
                              entry.value,
                              style: const TextStyle(fontSize: 13),
                            ),
                            value: completedSteps[stepIndex],
                            onChanged: _savingTracks.contains(track.id)
                                ? null
                                : (value) => _setStep(
                                    userId: userId,
                                    track: track,
                                    completedSteps: completedSteps,
                                    stepIndex: stepIndex,
                                    isDone: value ?? false,
                                  ),
                          );
                        }),
                        Align(
                          alignment: Alignment.centerRight,
                          child: TextButton.icon(
                            onPressed: () =>
                                context.push('/guide/${track.guideId}'),
                            icon: const Icon(Icons.menu_book_outlined),
                            label: Text('guides.open'.tr()),
                          ),
                        ),
                      ],
                    );
                  }),
                ],
              ),
            ),
          ],
        );
      },
    );
  }
}

class _ProgressSectionMessage extends StatelessWidget {
  final String message;

  const _ProgressSectionMessage({required this.message});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'home.progress'.tr(),
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
            color: AppColors.textPrimary,
          ),
        ),
        const SizedBox(height: 14),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: AppColors.border),
          ),
          child: Text(
            message,
            style: const TextStyle(color: AppColors.textSecondary),
          ),
        ),
      ],
    );
  }
}

class _AnnouncementCard extends StatelessWidget {
  final Map<String, dynamic> data;

  const _AnnouncementCard({required this.data});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border),
      ),
      child: Row(
        children: [
          Container(
            width: 44,
            height: 44,
            decoration: BoxDecoration(
              color: AppColors.surfaceVariant,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Center(
              child: Text(
                data['icon'] as String,
                style: const TextStyle(fontSize: 22),
              ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  data['title'] as String,
                  style: const TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(height: 3),
                Text(
                  data['desc'] as String,
                  style: const TextStyle(
                    fontSize: 12,
                    color: AppColors.textSecondary,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          Text(
            data['time'] as String,
            style: const TextStyle(fontSize: 11, color: AppColors.textHint),
          ),
        ],
      ),
    );
  }
}
