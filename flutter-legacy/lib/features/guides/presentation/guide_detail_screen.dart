import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:easy_localization/easy_localization.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../app/theme/app_theme.dart';
import '../../../app/widgets/home_action_button.dart';
import 'guides_screen.dart';

class GuideDetailScreen extends StatefulWidget {
  final String guideId;

  const GuideDetailScreen({super.key, required this.guideId});

  @override
  State<GuideDetailScreen> createState() => _GuideDetailScreenState();
}

class _GuideDetailScreenState extends State<GuideDetailScreen> {
  bool _saving = false;
  bool _savingBookmark = false;

  GuideModel get _guide => mockGuides.firstWhere(
    (guide) => guide.id == widget.guideId,
    orElse: () => mockGuides.first,
  );

  List<bool> _readChecks(Object? data, int length) {
    final values = data is List ? data : const [];
    return List<bool>.generate(
      length,
      (index) => index < values.length && values[index] == true,
    );
  }

  Future<void> _saveProgress({
    required String userId,
    required List<bool> completedSteps,
    required List<bool> checkedDocuments,
  }) async {
    setState(() => _saving = true);
    try {
      await FirebaseFirestore.instance.collection('users').doc(userId).set({
        'progress': {
          _guide.progressKey: {
            'completedSteps': completedSteps,
            'checkedDocuments': checkedDocuments,
            'updatedAt': FieldValue.serverTimestamp(),
          },
        },
      }, SetOptions(merge: true));
    } on FirebaseException catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              'guides.save_progress_error'.tr(
                namedArgs: {'error': error.message ?? error.code},
              ),
            ),
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  Future<void> _toggleSaved({
    required String userId,
    required bool isSaved,
  }) async {
    setState(() => _savingBookmark = true);
    try {
      await FirebaseFirestore.instance.collection('users').doc(userId).set({
        'savedGuides': isSaved
            ? FieldValue.arrayRemove([_guide.id])
            : FieldValue.arrayUnion([_guide.id]),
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
    } finally {
      if (mounted) setState(() => _savingBookmark = false);
    }
  }

  Future<void> _openResource(GuideResource resource) async {
    final uri = Uri.tryParse(resource.url);
    if (uri == null ||
        !await launchUrl(uri, mode: LaunchMode.externalApplication)) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              'guides.open_error'.tr(namedArgs: {'title': resource.title}),
            ),
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final user = FirebaseAuth.instance.currentUser;
    if (user == null) {
      return Scaffold(
        appBar: AppBar(
          title: Text('guides.title'.tr()),
          actions: const [HomeActionButton()],
        ),
        body: Center(child: Text('guides.sign_in_required'.tr())),
      );
    }

    return StreamBuilder<DocumentSnapshot<Map<String, dynamic>>>(
      stream: FirebaseFirestore.instance
          .collection('users')
          .doc(user.uid)
          .snapshots(),
      builder: (context, snapshot) {
        if (snapshot.hasError) {
          return Scaffold(
            appBar: AppBar(
              title: Text(_guide.localizedTitle),
              actions: const [HomeActionButton()],
            ),
            body: Center(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Text(
                  'guides.load_detail_error'.tr(
                    namedArgs: {'error': '${snapshot.error}'},
                  ),
                ),
              ),
            ),
          );
        }
        if (!snapshot.hasData) {
          return Scaffold(
            appBar: AppBar(
              title: Text(_guide.localizedTitle),
              actions: const [HomeActionButton()],
            ),
            body: const Center(child: CircularProgressIndicator()),
          );
        }

        final profile = snapshot.data!.data() ?? const {};
        final progress = profile['progress'] is Map
            ? profile['progress'] as Map
            : const {};
        final guideProgress = progress[_guide.progressKey];
        final data = guideProgress is Map ? guideProgress : const {};
        final completedSteps = _readChecks(
          data['completedSteps'],
          _guide.steps.length,
        );
        final checkedDocuments = _readChecks(
          data['checkedDocuments'],
          _guide.documents.length,
        );
        final savedGuides = profile['savedGuides'] is List
            ? profile['savedGuides'] as List
            : const [];
        final isSaved = savedGuides.contains(_guide.id);
        final completedCount = completedSteps.where((done) => done).length;
        final progressValue = _guide.steps.isEmpty
            ? 0.0
            : completedCount / _guide.steps.length;

        return Scaffold(
          backgroundColor: AppColors.background,
          body: CustomScrollView(
            slivers: [
              SliverAppBar(
                expandedHeight: 200,
                pinned: true,
                backgroundColor: _guide.color,
                actions: [
                  const HomeActionButton(color: Colors.white),
                  IconButton(
                    tooltip: isSaved
                        ? 'guides.remove_saved'.tr()
                        : 'guides.save_guide'.tr(),
                    onPressed: _savingBookmark
                        ? null
                        : () =>
                              _toggleSaved(userId: user.uid, isSaved: isSaved),
                    icon: Icon(
                      isSaved ? Icons.bookmark_rounded : Icons.bookmark_border,
                      color: Colors.white,
                    ),
                  ),
                ],
                flexibleSpace: FlexibleSpaceBar(
                  background: Container(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        colors: [
                          _guide.color,
                          _guide.color.withValues(alpha: 0.75),
                        ],
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                      ),
                    ),
                    child: SafeArea(
                      child: Padding(
                        padding: const EdgeInsets.fromLTRB(20, 48, 20, 20),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisAlignment: MainAxisAlignment.end,
                          children: [
                            Row(
                              children: [
                                Text(
                                  _guide.emoji,
                                  style: const TextStyle(fontSize: 40),
                                ),
                                const SizedBox(width: 14),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        _guide.localizedTitle,
                                        maxLines: 2,
                                        overflow: TextOverflow.ellipsis,
                                        style: const TextStyle(
                                          color: Colors.white,
                                          fontSize: 22,
                                          fontWeight: FontWeight.w800,
                                          letterSpacing: -0.5,
                                        ),
                                      ),
                                      const SizedBox(height: 4),
                                      Row(
                                        children: [
                                          const Icon(
                                            Icons.schedule_rounded,
                                            color: Colors.white70,
                                            size: 13,
                                          ),
                                          const SizedBox(width: 4),
                                          Text(
                                            _guide.duration,
                                            style: const TextStyle(
                                              color: Colors.white70,
                                              fontSize: 12,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 16),
                            Row(
                              children: [
                                Expanded(
                                  child: ClipRRect(
                                    borderRadius: BorderRadius.circular(4),
                                    child: LinearProgressIndicator(
                                      value: progressValue,
                                      backgroundColor: Colors.white.withValues(
                                        alpha: 0.3,
                                      ),
                                      valueColor: const AlwaysStoppedAnimation(
                                        Colors.white,
                                      ),
                                      minHeight: 7,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 10),
                                Text(
                                  '$completedCount/${_guide.steps.length}',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 13,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              if (_saving)
                const SliverToBoxAdapter(
                  child: LinearProgressIndicator(minHeight: 2),
                ),
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        _guide.localizedDescription,
                        style: const TextStyle(
                          fontSize: 15,
                          color: AppColors.textSecondary,
                          height: 1.5,
                        ),
                      ),
                      const SizedBox(height: 14),
                      Container(
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: AppColors.warningLight,
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: AppColors.warning.withValues(alpha: 0.3),
                          ),
                        ),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Icon(
                              Icons.info_outline_rounded,
                              color: AppColors.warning,
                            ),
                            SizedBox(width: 10),
                            Expanded(
                              child: Text(
                                'guides.verify_notice'.tr(),
                                style: TextStyle(
                                  fontSize: 12,
                                  height: 1.4,
                                  color: AppColors.textPrimary,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 24),
                      _SectionHeader(
                        icon: Icons.description_outlined,
                        title: 'guides.documents'.tr(),
                        color: _guide.color,
                      ),
                      const SizedBox(height: 12),
                      Container(
                        padding: const EdgeInsets.symmetric(vertical: 8),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Column(
                          children: _guide.documents.asMap().entries.map((
                            entry,
                          ) {
                            return CheckboxListTile(
                              value: checkedDocuments[entry.key],
                              onChanged: _saving
                                  ? null
                                  : (value) {
                                      final updated = [...checkedDocuments];
                                      updated[entry.key] = value ?? false;
                                      _saveProgress(
                                        userId: user.uid,
                                        completedSteps: completedSteps,
                                        checkedDocuments: updated,
                                      );
                                    },
                              activeColor: _guide.color,
                              controlAffinity: ListTileControlAffinity.leading,
                              dense: true,
                              title: Text(
                                entry.value,
                                style: const TextStyle(
                                  fontSize: 13,
                                  color: AppColors.textPrimary,
                                ),
                              ),
                            );
                          }).toList(),
                        ),
                      ),
                      const SizedBox(height: 24),
                      _SectionHeader(
                        icon: Icons.checklist_rounded,
                        title: 'guides.process'.tr(),
                        color: _guide.color,
                      ),
                      const SizedBox(height: 12),
                      ..._guide.steps.asMap().entries.map((entry) {
                        return _StepCard(
                          stepNumber: entry.key + 1,
                          title: _guide.localizedStepTitle(entry.key),
                          description: entry.value.description,
                          isCompleted: completedSteps[entry.key],
                          color: _guide.color,
                          enabled: !_saving,
                          onToggle: (value) {
                            final updated = [...completedSteps];
                            updated[entry.key] = value;
                            _saveProgress(
                              userId: user.uid,
                              completedSteps: updated,
                              checkedDocuments: checkedDocuments,
                            );
                          },
                        );
                      }),
                      if (completedCount == _guide.steps.length)
                        Container(
                          margin: const EdgeInsets.only(top: 8),
                          padding: const EdgeInsets.all(20),
                          decoration: BoxDecoration(
                            gradient: LinearGradient(
                              colors: [
                                AppColors.guidesColor,
                                AppColors.guidesColor.withValues(alpha: 0.7),
                              ],
                              begin: Alignment.topLeft,
                              end: Alignment.bottomRight,
                            ),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: Row(
                            children: [
                              Text('🎉', style: TextStyle(fontSize: 36)),
                              SizedBox(width: 14),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'guides.completed'.tr(),
                                      style: TextStyle(
                                        color: Colors.white,
                                        fontSize: 18,
                                        fontWeight: FontWeight.w700,
                                      ),
                                    ),
                                    SizedBox(height: 4),
                                    Text(
                                      'guides.completed_saved'.tr(),
                                      style: TextStyle(
                                        color: Colors.white70,
                                        fontSize: 13,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      const SizedBox(height: 24),
                      _SectionHeader(
                        icon: Icons.verified_outlined,
                        title: 'guides.sources'.tr(),
                        color: _guide.color,
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'guides.updated_notice'.tr(
                          namedArgs: {'date': '22 Oct 2026'},
                        ),
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textSecondary,
                          height: 1.4,
                        ),
                      ),
                      const SizedBox(height: 8),
                      ..._guide.sources.map(
                        (resource) => Card(
                          child: ListTile(
                            leading: Icon(
                              Icons.open_in_new_rounded,
                              color: _guide.color,
                            ),
                            title: Text(
                              resource.title,
                              style: const TextStyle(fontSize: 14),
                            ),
                            trailing: const Icon(Icons.chevron_right_rounded),
                            onTap: () => _openResource(resource),
                          ),
                        ),
                      ),
                      const SizedBox(height: 28),
                    ],
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _SectionHeader extends StatelessWidget {
  final IconData icon;
  final String title;
  final Color color;

  const _SectionHeader({
    required this.icon,
    required this.title,
    required this.color,
  });

  @override
  Widget build(BuildContext context) => Row(
    children: [
      Icon(icon, color: color, size: 20),
      const SizedBox(width: 8),
      Text(
        title,
        style: const TextStyle(
          fontSize: 17,
          fontWeight: FontWeight.w700,
          color: AppColors.textPrimary,
        ),
      ),
    ],
  );
}

class _StepCard extends StatelessWidget {
  final int stepNumber;
  final String title;
  final String description;
  final bool isCompleted;
  final bool enabled;
  final Color color;
  final ValueChanged<bool> onToggle;

  const _StepCard({
    required this.stepNumber,
    required this.title,
    required this.description,
    required this.isCompleted,
    required this.enabled,
    required this.color,
    required this.onToggle,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: isCompleted ? color.withValues(alpha: 0.06) : AppColors.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: isCompleted ? color.withValues(alpha: 0.4) : AppColors.border,
        ),
      ),
      child: ListTile(
        contentPadding: const EdgeInsets.fromLTRB(16, 10, 12, 10),
        leading: Container(
          width: 36,
          height: 36,
          decoration: BoxDecoration(
            color: isCompleted ? color : AppColors.surfaceVariant,
            borderRadius: BorderRadius.circular(10),
          ),
          child: Center(
            child: isCompleted
                ? const Icon(Icons.check_rounded, color: Colors.white, size: 18)
                : Text(
                    '$stepNumber',
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w700,
                      color: color,
                    ),
                  ),
          ),
        ),
        title: Text(
          title,
          style: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w700,
            color: isCompleted
                ? AppColors.textSecondary
                : AppColors.textPrimary,
            decoration: isCompleted ? TextDecoration.lineThrough : null,
          ),
        ),
        subtitle: Padding(
          padding: const EdgeInsets.only(top: 4),
          child: Text(
            description,
            style: const TextStyle(
              fontSize: 12,
              color: AppColors.textSecondary,
              height: 1.4,
            ),
          ),
        ),
        trailing: Checkbox(
          value: isCompleted,
          activeColor: color,
          onChanged: enabled ? (value) => onToggle(value ?? false) : null,
        ),
      ),
    );
  }
}
