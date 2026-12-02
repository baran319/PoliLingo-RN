import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:easy_localization/easy_localization.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import '../../../app/theme/app_theme.dart';

class StudentSpotsSection extends StatelessWidget {
  const StudentSpotsSection({
    required this.city,
    required this.onOpenMap,
    super.key,
  });

  final String city;
  final ValueChanged<String> onOpenMap;

  Future<void> _suggestSpot(BuildContext context) async {
    final user = FirebaseAuth.instance.currentUser;
    if (user == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('student_spots.sign_in_required'.tr())),
      );
      return;
    }

    final suggestion = await showModalBottomSheet<_SpotSuggestion>(
      context: context,
      isScrollControlled: true,
      builder: (_) => const _SpotSuggestionSheet(),
    );
    if (suggestion == null) return;

    try {
      await FirebaseFirestore.instance.collection('student_spots').add({
        'city': city,
        'name': suggestion.name,
        'category': suggestion.category,
        'address': suggestion.address,
        'rating': suggestion.rating,
        'visitedAt': Timestamp.fromDate(suggestion.visitedAt),
        'createdAt': FieldValue.serverTimestamp(),
      });
      if (context.mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('student_spots.submitted'.tr())));
      }
    } on FirebaseException catch (error) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              'student_spots.submit_error'.tr(
                namedArgs: {'error': error.message ?? error.code},
              ),
            ),
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final spots = FirebaseFirestore.instance
        .collection('student_spots')
        .where('city', isEqualTo: city)
        .snapshots();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Expanded(
              child: Text(
                'student_spots.title'.tr(),
                style: const TextStyle(
                  color: AppColors.textPrimary,
                  fontSize: 17,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
            TextButton.icon(
              onPressed: () => _suggestSpot(context),
              icon: const Icon(Icons.add_location_alt_outlined, size: 18),
              label: Text('student_spots.suggest'.tr()),
            ),
          ],
        ),
        Text(
          'student_spots.disclaimer'.tr(),
          style: const TextStyle(
            color: AppColors.textSecondary,
            fontSize: 12,
            height: 1.4,
          ),
        ),
        const SizedBox(height: 10),
        StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
          stream: spots,
          builder: (context, snapshot) {
            if (snapshot.hasError) {
              return _NoticeCard(text: 'student_spots.load_error'.tr());
            }
            if (!snapshot.hasData) {
              return const Center(child: CircularProgressIndicator());
            }

            final documents = snapshot.data!.docs.toList()
              ..sort((a, b) {
                final aVisited = a.data()['visitedAt'];
                final bVisited = b.data()['visitedAt'];
                final aDate = aVisited is Timestamp
                    ? aVisited.toDate()
                    : DateTime.fromMillisecondsSinceEpoch(0);
                final bDate = bVisited is Timestamp
                    ? bVisited.toDate()
                    : DateTime.fromMillisecondsSinceEpoch(0);
                return bDate.compareTo(aDate);
              });

            if (documents.isEmpty) {
              return _NoticeCard(text: 'student_spots.empty'.tr());
            }

            return Column(
              children: documents.map((document) {
                final data = document.data();
                final visitedAt = data['visitedAt'];
                final rating = data['rating'];
                final address = data['address'] as String? ?? '';
                final visitDate = visitedAt is Timestamp
                    ? visitedAt.toDate()
                    : null;
                final ageDays = visitDate == null
                    ? null
                    : DateTime.now().difference(visitDate).inDays;
                return Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: _SpotCard(
                    name: data['name'] as String? ?? '',
                    category: data['category'] as String? ?? 'other',
                    address: address,
                    rating: rating is num ? rating.toDouble() : 0,
                    visitDate: visitDate,
                    isRecent: ageDays != null && ageDays <= 60,
                    onOpenMap: () => onOpenMap(
                      '${data['name'] ?? ''} $address $city Türkiye',
                    ),
                  ),
                );
              }).toList(),
            );
          },
        ),
      ],
    );
  }
}

class _SpotCard extends StatelessWidget {
  const _SpotCard({
    required this.name,
    required this.category,
    required this.address,
    required this.rating,
    required this.visitDate,
    required this.isRecent,
    required this.onOpenMap,
  });

  final String name;
  final String category;
  final String address;
  final double rating;
  final DateTime? visitDate;
  final bool isRecent;
  final VoidCallback onOpenMap;

  String _dateLabel(DateTime date) {
    final year = date.year.toString().padLeft(4, '0');
    final month = date.month.toString().padLeft(2, '0');
    final day = date.day.toString().padLeft(2, '0');
    return '$year-$month-$day';
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      elevation: 0,
      color: AppColors.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: const BorderSide(color: AppColors.border),
      ),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Icon(Icons.place_outlined, color: AppColors.primary),
                const SizedBox(width: 8),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        name,
                        style: const TextStyle(
                          color: AppColors.textPrimary,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'student_spots.categories.$category'.tr(),
                        style: const TextStyle(
                          color: AppColors.textSecondary,
                          fontSize: 12,
                        ),
                      ),
                    ],
                  ),
                ),
                const Icon(Icons.star_rounded, color: Color(0xFFF9A825)),
                Text(
                  rating.toStringAsFixed(1),
                  style: const TextStyle(
                    color: AppColors.textPrimary,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 4),
            Text(
              'student_spots.individual_rating'.tr(),
              style: const TextStyle(color: AppColors.textHint, fontSize: 11),
            ),
            if (address.isNotEmpty) ...[
              const SizedBox(height: 8),
              Text(
                address,
                style: const TextStyle(color: AppColors.textSecondary),
              ),
            ],
            if (visitDate != null) ...[
              const SizedBox(height: 8),
              Row(
                children: [
                  Icon(
                    Icons.update_rounded,
                    size: 16,
                    color: isRecent ? AppColors.success : AppColors.warning,
                  ),
                  const SizedBox(width: 5),
                  Text(
                    'student_spots.last_visited'.tr(
                      namedArgs: {'date': _dateLabel(visitDate!)},
                    ),
                    style: TextStyle(
                      color: isRecent ? AppColors.success : AppColors.warning,
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ),
            ],
            const SizedBox(height: 4),
            Align(
              alignment: Alignment.centerRight,
              child: TextButton.icon(
                onPressed: onOpenMap,
                icon: const Icon(Icons.map_outlined, size: 18),
                label: Text('city_guide.open_map'.tr()),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _NoticeCard extends StatelessWidget {
  const _NoticeCard({required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: Text(text, style: const TextStyle(color: AppColors.textSecondary)),
    );
  }
}

class _SpotSuggestion {
  const _SpotSuggestion({
    required this.name,
    required this.category,
    required this.address,
    required this.rating,
    required this.visitedAt,
  });

  final String name;
  final String category;
  final String address;
  final int rating;
  final DateTime visitedAt;
}

class _SpotSuggestionSheet extends StatefulWidget {
  const _SpotSuggestionSheet();

  @override
  State<_SpotSuggestionSheet> createState() => _SpotSuggestionSheetState();
}

class _SpotSuggestionSheetState extends State<_SpotSuggestionSheet> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _addressController = TextEditingController();
  String _category = 'food';
  int _rating = 0;
  DateTime _visitedAt = DateTime.now();

  @override
  void dispose() {
    _nameController.dispose();
    _addressController.dispose();
    super.dispose();
  }

  Future<void> _chooseVisitDate() async {
    final date = await showDatePicker(
      context: context,
      initialDate: _visitedAt,
      firstDate: DateTime(2000),
      lastDate: DateTime.now(),
    );
    if (date != null) setState(() => _visitedAt = date);
  }

  void _submit() {
    if (!_formKey.currentState!.validate() || _rating == 0) return;
    Navigator.of(context).pop(
      _SpotSuggestion(
        name: _nameController.text.trim(),
        category: _category,
        address: _addressController.text.trim(),
        rating: _rating,
        visitedAt: _visitedAt,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final bottomInset = MediaQuery.viewInsetsOf(context).bottom;
    return SafeArea(
      child: Padding(
        padding: EdgeInsets.fromLTRB(20, 20, 20, bottomInset + 16),
        child: Form(
          key: _formKey,
          child: SingleChildScrollView(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  'student_spots.suggest_title'.tr(),
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                const SizedBox(height: 14),
                TextFormField(
                  controller: _nameController,
                  maxLength: 80,
                  decoration: InputDecoration(
                    labelText: 'student_spots.place_name'.tr(),
                  ),
                  validator: (value) => (value?.trim().isEmpty ?? true)
                      ? 'student_spots.required'.tr()
                      : null,
                ),
                const SizedBox(height: 8),
                DropdownButtonFormField<String>(
                  initialValue: _category,
                  decoration: InputDecoration(
                    labelText: 'student_spots.category'.tr(),
                  ),
                  items: const ['food', 'cafe', 'housing', 'shop', 'other']
                      .map(
                        (category) => DropdownMenuItem(
                          value: category,
                          child: Text(
                            'student_spots.categories.$category'.tr(),
                          ),
                        ),
                      )
                      .toList(),
                  onChanged: (value) {
                    if (value != null) setState(() => _category = value);
                  },
                ),
                const SizedBox(height: 14),
                TextFormField(
                  controller: _addressController,
                  maxLength: 160,
                  decoration: InputDecoration(
                    labelText: 'student_spots.address'.tr(),
                  ),
                  validator: (value) => (value?.trim().isEmpty ?? true)
                      ? 'student_spots.required'.tr()
                      : null,
                ),
                const SizedBox(height: 8),
                Text(
                  'student_spots.your_rating'.tr(),
                  style: const TextStyle(
                    color: AppColors.textPrimary,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                Row(
                  children: List.generate(5, (index) {
                    final star = index + 1;
                    return IconButton(
                      onPressed: () => setState(() => _rating = star),
                      visualDensity: VisualDensity.compact,
                      icon: Icon(
                        star <= _rating
                            ? Icons.star_rounded
                            : Icons.star_outline_rounded,
                        color: const Color(0xFFF9A825),
                      ),
                    );
                  }),
                ),
                if (_rating == 0)
                  Padding(
                    padding: const EdgeInsets.only(left: 12),
                    child: Text(
                      'student_spots.rating_required'.tr(),
                      style: const TextStyle(
                        color: AppColors.textSecondary,
                        fontSize: 12,
                      ),
                    ),
                  ),
                TextButton.icon(
                  onPressed: _chooseVisitDate,
                  icon: const Icon(Icons.calendar_month_outlined),
                  label: Text(
                    'student_spots.visit_date'.tr(
                      namedArgs: {
                        'date':
                            '${_visitedAt.year.toString().padLeft(4, '0')}-'
                            '${_visitedAt.month.toString().padLeft(2, '0')}-'
                            '${_visitedAt.day.toString().padLeft(2, '0')}',
                      },
                    ),
                  ),
                ),
                const SizedBox(height: 10),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: _submit,
                    child: Text('student_spots.submit'.tr()),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
