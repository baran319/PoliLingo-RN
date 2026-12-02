import 'package:easy_localization/easy_localization.dart';
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../app/theme/app_theme.dart';
import '../../city_guide/presentation/turkish_phrase_cards.dart';

class SosScreen extends StatelessWidget {
  const SosScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 32,
              height: 32,
              decoration: BoxDecoration(
                color: AppColors.sosColor,
                borderRadius: BorderRadius.circular(10),
              ),
              child: const Icon(
                Icons.emergency_rounded,
                color: Colors.white,
                size: 18,
              ),
            ),
            const SizedBox(width: 8),
            Text('sos.title'.tr()),
          ],
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Big SOS button
            GestureDetector(
              onTap: () => _callNumber('112'),
              child: Container(
                width: double.infinity,
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFFB71C1C), Color(0xFFD32F2F)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(24),
                  boxShadow: [
                    BoxShadow(
                      color: AppColors.sosColor.withValues(alpha: 0.4),
                      blurRadius: 20,
                      offset: const Offset(0, 8),
                    ),
                  ],
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      Icons.phone_in_talk_rounded,
                      color: Colors.white,
                      size: 32,
                    ),
                    SizedBox(width: 14),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'sos.call_112'.tr(),
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 28,
                            fontWeight: FontWeight.w900,
                            letterSpacing: 1,
                          ),
                        ),
                        Text(
                          'sos.general_emergency_free'.tr(),
                          style: TextStyle(color: Colors.white70, fontSize: 13),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),

            const SizedBox(height: 24),

            // Emergency Numbers
            _SectionTitle(title: '🚨 ${'sos.emergency_numbers'.tr()}'),
            const SizedBox(height: 10),
            GridView.count(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              crossAxisCount: 2,
              mainAxisSpacing: 10,
              crossAxisSpacing: 10,
              childAspectRatio: 1.8,
              children: [
                _EmergencyCard(
                  number: '112',
                  label: 'sos.general_emergency'.tr(),
                  icon: '🆘',
                  color: Color(0xFFD32F2F),
                ),
                _EmergencyCard(
                  number: '155',
                  label: 'sos.police'.tr(),
                  icon: '👮',
                  color: Color(0xFF1565C0),
                ),
                _EmergencyCard(
                  number: '110',
                  label: 'sos.fire'.tr(),
                  icon: '🚒',
                  color: Color(0xFFE65100),
                ),
                _EmergencyCard(
                  number: '112',
                  label: 'sos.ambulance'.tr(),
                  icon: '🚑',
                  color: Color(0xFF2E7D32),
                ),
                _EmergencyCard(
                  number: '156',
                  label: 'sos.gendarmerie'.tr(),
                  icon: '🛡️',
                  color: Color(0xFF6A1B9A),
                ),
                _EmergencyCard(
                  number: '182',
                  label: 'sos.poison_help'.tr(),
                  icon: '☠️',
                  color: Color(0xFF4E342E),
                ),
              ],
            ),

            const SizedBox(height: 24),

            const TurkishPhraseCards(),

            const SizedBox(height: 24),

            // Nearby Hospitals
            _SectionTitle(title: '🏥 ${'sos.hospitals_major_cities'.tr()}'),
            const SizedBox(height: 10),
            ..._hospitals.map((h) => _HospitalCard(hospital: h)),

            const SizedBox(height: 24),

            // Important tips
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: AppColors.warningLight,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(
                  color: AppColors.warning.withValues(alpha: 0.4),
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Text('⚠️', style: TextStyle(fontSize: 20)),
                      SizedBox(width: 8),
                      Text(
                        'sos.important_tips'.tr(),
                        style: TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textPrimary,
                        ),
                      ),
                    ],
                  ),
                  SizedBox(height: 12),
                  _TipItem(text: 'sos.tip_passport'.tr()),
                  _TipItem(text: 'sos.tip_emergency_numbers'.tr()),
                  _TipItem(text: 'sos.tip_address'.tr()),
                  _TipItem(text: 'sos.tip_insurance'.tr()),
                  _TipItem(text: 'sos.tip_public_hospital'.tr()),
                ],
              ),
            ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  void _callNumber(String number) async {
    final uri = Uri.parse('tel:$number');
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri);
    }
  }
}

final List<Map<String, String>> _hospitals = [
  {
    'name': 'Istanbul Univ. Hospital',
    'city': 'Istanbul',
    'type': 'Public',
    'phone': '+90 212 414 20 00',
  },
  {
    'name': 'American Hospital',
    'city': 'Istanbul',
    'type': 'Private',
    'phone': '+90 212 311 20 00',
  },
  {
    'name': 'Hacettepe University Hospital',
    'city': 'Ankara',
    'type': 'Public',
    'phone': '+90 312 305 50 00',
  },
  {
    'name': 'Ege University Hospital',
    'city': 'Izmir',
    'type': 'Public',
    'phone': '+90 232 390 40 00',
  },
];

class _SectionTitle extends StatelessWidget {
  final String title;
  const _SectionTitle({required this.title});

  @override
  Widget build(BuildContext context) => Text(
    title,
    style: const TextStyle(
      fontSize: 17,
      fontWeight: FontWeight.w700,
      color: AppColors.textPrimary,
    ),
  );
}

class _EmergencyCard extends StatelessWidget {
  final String number;
  final String label;
  final String icon;
  final Color color;

  const _EmergencyCard({
    required this.number,
    required this.label,
    required this.icon,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: () async {
        final uri = Uri.parse('tel:$number');
        if (await canLaunchUrl(uri)) await launchUrl(uri);
      },
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.08),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: color.withValues(alpha: 0.25)),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(icon, style: const TextStyle(fontSize: 22)),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 3,
                  ),
                  decoration: BoxDecoration(
                    color: color,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    number,
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.w900,
                      fontSize: 14,
                    ),
                  ),
                ),
              ],
            ),
            Text(
              label,
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: color,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _HospitalCard extends StatelessWidget {
  final Map<String, String> hospital;
  const _HospitalCard({required this.hospital});

  @override
  Widget build(BuildContext context) {
    final isPrivate = hospital['type'] == 'Private';
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: Row(
        children: [
          Container(
            width: 44,
            height: 44,
            decoration: BoxDecoration(
              color: AppColors.sosColorLight,
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Center(
              child: Text('🏥', style: TextStyle(fontSize: 22)),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        hospital['name']!,
                        style: const TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textPrimary,
                        ),
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 7,
                        vertical: 3,
                      ),
                      decoration: BoxDecoration(
                        color: isPrivate
                            ? AppColors.warningLight
                            : AppColors.guidesColorLight,
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        'sos.${isPrivate ? 'private' : 'public'}'.tr(),
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.w700,
                          color: isPrivate
                              ? AppColors.warning
                              : AppColors.guidesColor,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 3),
                Row(
                  children: [
                    const Icon(
                      Icons.location_on_outlined,
                      size: 12,
                      color: AppColors.textHint,
                    ),
                    const SizedBox(width: 3),
                    Text(
                      hospital['city']!,
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textHint,
                      ),
                    ),
                    const Spacer(),
                    GestureDetector(
                      onTap: () async {
                        final uri = Uri.parse('tel:${hospital['phone']}');
                        if (await canLaunchUrl(uri)) await launchUrl(uri);
                      },
                      child: Row(
                        children: [
                          const Icon(
                            Icons.phone_outlined,
                            size: 13,
                            color: AppColors.primary,
                          ),
                          const SizedBox(width: 3),
                          Text(
                            hospital['phone']!,
                            style: const TextStyle(
                              fontSize: 11,
                              color: AppColors.primary,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _TipItem extends StatelessWidget {
  final String text;
  const _TipItem({required this.text});

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 7),
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Icon(
          Icons.info_outline_rounded,
          size: 15,
          color: AppColors.warning,
        ),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            text,
            style: const TextStyle(
              fontSize: 13,
              color: AppColors.textPrimary,
              height: 1.4,
            ),
          ),
        ),
      ],
    ),
  );
}
