import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:easy_localization/easy_localization.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../app/theme/app_theme.dart';
import '../../../app/widgets/home_action_button.dart';
import 'student_spots_section.dart';

class _CityInfo {
  const _CityInfo({
    required this.name,
    required this.translationKey,
    required this.transportName,
    required this.transportUrl,
  });

  final String name;
  final String translationKey;
  final String transportName;
  final String transportUrl;
}

const _cities = [
  _CityInfo(
    name: 'Istanbul',
    translationKey: 'istanbul',
    transportName: 'Istanbulkart',
    transportUrl: 'https://www.istanbulkart.istanbul/',
  ),
  _CityInfo(
    name: 'Ankara',
    translationKey: 'ankara',
    transportName: 'EGO',
    transportUrl: 'https://www.ego.gov.tr/',
  ),
  _CityInfo(
    name: 'Izmir',
    translationKey: 'izmir',
    transportName: 'ESHOT',
    transportUrl: 'https://www.eshot.gov.tr/',
  ),
  _CityInfo(
    name: 'Eskisehir',
    translationKey: 'eskisehir',
    transportName: 'Estram',
    transportUrl: 'https://www.estram.com.tr/',
  ),
  _CityInfo(
    name: 'Antalya',
    translationKey: 'antalya',
    transportName: 'Antalya Metropolitan Municipality',
    transportUrl: 'https://www.antalya.bel.tr/',
  ),
];

const _turkishCities = [
  'Adana',
  'Adıyaman',
  'Afyonkarahisar',
  'Ağrı',
  'Aksaray',
  'Amasya',
  'Ankara',
  'Antalya',
  'Ardahan',
  'Artvin',
  'Aydın',
  'Balıkesir',
  'Bartın',
  'Batman',
  'Bayburt',
  'Bilecik',
  'Bingöl',
  'Bitlis',
  'Bolu',
  'Burdur',
  'Bursa',
  'Çanakkale',
  'Çankırı',
  'Çorum',
  'Denizli',
  'Diyarbakır',
  'Düzce',
  'Edirne',
  'Elazığ',
  'Erzincan',
  'Erzurum',
  'Eskişehir',
  'Gaziantep',
  'Giresun',
  'Gümüşhane',
  'Hakkari',
  'Hatay',
  'Iğdır',
  'Isparta',
  'İstanbul',
  'İzmir',
  'Kahramanmaraş',
  'Karabük',
  'Karaman',
  'Kars',
  'Kastamonu',
  'Kayseri',
  'Kırıkkale',
  'Kırklareli',
  'Kırşehir',
  'Kilis',
  'Kocaeli',
  'Konya',
  'Kütahya',
  'Malatya',
  'Manisa',
  'Mardin',
  'Mersin',
  'Muğla',
  'Muş',
  'Nevşehir',
  'Niğde',
  'Ordu',
  'Osmaniye',
  'Rize',
  'Sakarya',
  'Samsun',
  'Şanlıurfa',
  'Siirt',
  'Sinop',
  'Şırnak',
  'Sivas',
  'Tekirdağ',
  'Tokat',
  'Trabzon',
  'Tunceli',
  'Uşak',
  'Van',
  'Yalova',
  'Yozgat',
  'Zonguldak',
];

class CityGuideScreen extends StatefulWidget {
  const CityGuideScreen({super.key});

  @override
  State<CityGuideScreen> createState() => _CityGuideScreenState();
}

class _CityGuideScreenState extends State<CityGuideScreen> {
  String? _selectedCity;

  String _normalizeCity(String city) => city
      .toLowerCase()
      .replaceAll('\u0307', '')
      .replaceAll('ı', 'i')
      .replaceAll('ğ', 'g')
      .replaceAll('ü', 'u')
      .replaceAll('ş', 's')
      .replaceAll('ö', 'o')
      .replaceAll('ç', 'c');

  Future<void> _selectCity(String currentCity) async {
    final searchController = TextEditingController();
    final selectedCity = await showModalBottomSheet<String>(
      context: context,
      isScrollControlled: true,
      builder: (sheetContext) {
        var query = '';
        return StatefulBuilder(
          builder: (context, setSheetState) {
            final filteredCities = _turkishCities
                .where(
                  (city) => _normalizeCity(
                    city,
                  ).contains(_normalizeCity(query.trim())),
                )
                .toList();
            return SafeArea(
              child: SizedBox(
                height: MediaQuery.sizeOf(context).height * 0.75,
                child: Padding(
                  padding: EdgeInsets.fromLTRB(
                    20,
                    20,
                    20,
                    MediaQuery.viewInsetsOf(context).bottom + 12,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'city_guide.choose_city'.tr(),
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                      const SizedBox(height: 16),
                      TextField(
                        controller: searchController,
                        autofocus: true,
                        decoration: InputDecoration(
                          hintText: 'city_guide.search_city'.tr(),
                          prefixIcon: const Icon(Icons.search_rounded),
                        ),
                        onChanged: (value) =>
                            setSheetState(() => query = value),
                      ),
                      const SizedBox(height: 8),
                      Expanded(
                        child: filteredCities.isEmpty
                            ? Center(
                                child: Text('city_guide.no_city_found'.tr()),
                              )
                            : ListView.builder(
                                itemCount: filteredCities.length,
                                itemBuilder: (context, index) {
                                  final city = filteredCities[index];
                                  return ListTile(
                                    title: Text(city),
                                    trailing:
                                        _normalizeCity(currentCity) ==
                                            _normalizeCity(city)
                                        ? const Icon(
                                            Icons.check_rounded,
                                            color: AppColors.primary,
                                          )
                                        : null,
                                    onTap: () =>
                                        Navigator.of(sheetContext).pop(city),
                                  );
                                },
                              ),
                      ),
                    ],
                  ),
                ),
              ),
            );
          },
        );
      },
    );
    searchController.dispose();
    if (!mounted || selectedCity == null) return;
    setState(() => _selectedCity = selectedCity);
  }

  Future<void> _openLink(String url) async {
    final opened = await launchUrl(
      Uri.parse(url),
      mode: LaunchMode.externalApplication,
    );
    if (!opened && mounted) {
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('city_guide.link_error'.tr())));
    }
  }

  Future<void> _openMapSearch({
    required String city,
    required String place,
    String? university,
  }) {
    final query = [
      if (university?.trim().isNotEmpty == true) university!.trim(),
      place,
      city,
      'Türkiye',
    ].join(' ');
    return _openMapQuery(query);
  }

  Future<void> _openMapQuery(String query) {
    final uri = Uri.https('www.google.com', '/maps/search/', {
      'api': '1',
      'query': query,
    });
    return _openLink(uri.toString());
  }

  @override
  Widget build(BuildContext context) {
    final user = FirebaseAuth.instance.currentUser;
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: Text('city_guide.title'.tr()),
        actions: const [HomeActionButton()],
      ),
      body: StreamBuilder<DocumentSnapshot<Map<String, dynamic>>>(
        stream: user == null
            ? null
            : FirebaseFirestore.instance
                  .collection('users')
                  .doc(user.uid)
                  .snapshots(),
        builder: (context, snapshot) {
          final profile = snapshot.data?.data() ?? const {};
          final profileCity = profile['city'] as String?;
          final university = profile['university'] as String?;
          final currentCity =
              _selectedCity ??
              (profileCity?.trim().isNotEmpty == true
                  ? profileCity!.trim()
                  : 'İstanbul');
          final cityInfo = _cities.cast<_CityInfo?>().firstWhere(
            (city) => _normalizeCity(city!.name) == _normalizeCity(currentCity),
            orElse: () => null,
          );

          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: AppColors.primaryLight.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(22),
                  border: Border.all(
                    color: AppColors.primaryLight.withValues(alpha: 0.25),
                  ),
                ),
                child: Row(
                  children: [
                    const Text('📍', style: TextStyle(fontSize: 34)),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'city_guide.your_city'.tr(),
                            style: const TextStyle(
                              color: AppColors.textSecondary,
                              fontSize: 13,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            currentCity,
                            style: const TextStyle(
                              color: AppColors.textPrimary,
                              fontSize: 22,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 22),
              InkWell(
                onTap: () => _selectCity(currentCity),
                borderRadius: BorderRadius.circular(14),
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 14,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.surface,
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: AppColors.border),
                  ),
                  child: Row(
                    children: [
                      const Icon(
                        Icons.search_rounded,
                        color: AppColors.primary,
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          currentCity,
                          style: const TextStyle(
                            color: AppColors.textPrimary,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                      Text(
                        'city_guide.change_city'.tr(),
                        style: const TextStyle(
                          color: AppColors.primary,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 22),
              _SectionHeader(
                icon: Icons.directions_transit_rounded,
                title: 'city_guide.transport'.tr(),
              ),
              const SizedBox(height: 10),
              _ResourceCard(
                icon: Icons.train_rounded,
                title:
                    cityInfo?.transportName ??
                    'city_guide.local_transport'.tr(),
                description: cityInfo == null
                    ? 'city_guide.local_transport_desc'.tr(
                        namedArgs: {'city': currentCity},
                      )
                    : 'city_guide.transport_desc'.tr(
                        namedArgs: {
                          'city': 'city_guide.cities.${cityInfo.translationKey}'
                              .tr(),
                          'provider': cityInfo.transportName,
                        },
                      ),
                onTap: cityInfo == null
                    ? null
                    : () => _openLink(cityInfo.transportUrl),
              ),
              const SizedBox(height: 22),
              _SectionHeader(
                icon: Icons.account_balance_outlined,
                title: 'city_guide.official_services'.tr(),
              ),
              const SizedBox(height: 10),
              _ResourceCard(
                icon: Icons.language_rounded,
                title: 'city_guide.egov_title'.tr(),
                description: 'city_guide.egov_desc'.tr(),
                onTap: () => _openLink('https://www.turkiye.gov.tr/'),
              ),
              const SizedBox(height: 10),
              _ResourceCard(
                icon: Icons.assignment_outlined,
                title: 'city_guide.residence_title'.tr(),
                description: 'city_guide.residence_desc'.tr(),
                onTap: () => _openLink('https://e-ikamet.goc.gov.tr/'),
              ),
              const SizedBox(height: 22),
              _SectionHeader(
                icon: Icons.school_outlined,
                title: 'city_guide.student_life'.tr(),
              ),
              const SizedBox(height: 10),
              _ResourceCard(
                icon: Icons.support_agent_rounded,
                title: 'city_guide.international_office'.tr(),
                description: 'city_guide.international_office_desc'.tr(),
                actionLabel: 'city_guide.open_map'.tr(),
                onTap: () => _openMapSearch(
                  city: currentCity,
                  place: 'international student office',
                  university: university,
                ),
              ),
              const SizedBox(height: 10),
              _ResourceCard(
                icon: Icons.school_rounded,
                title: 'city_guide.student_affairs'.tr(),
                description: 'city_guide.student_affairs_desc'.tr(),
                actionLabel: 'city_guide.open_map'.tr(),
                onTap: () => _openMapSearch(
                  city: currentCity,
                  place: 'university student affairs',
                  university: university,
                ),
              ),
              const SizedBox(height: 10),
              _ResourceCard(
                icon: Icons.restaurant_rounded,
                title: 'city_guide.student_dining'.tr(),
                description: 'city_guide.student_dining_desc'.tr(),
                actionLabel: 'city_guide.open_map'.tr(),
                onTap: () => _openMapSearch(
                  city: currentCity,
                  place: 'university student cafeteria',
                  university: university,
                ),
              ),
              const SizedBox(height: 10),
              _ResourceCard(
                icon: Icons.bed_outlined,
                title: 'city_guide.student_housing'.tr(),
                description: 'city_guide.student_housing_desc'.tr(),
                actionLabel: 'city_guide.open_map'.tr(),
                onTap: () => _openMapSearch(
                  city: currentCity,
                  place: 'student dormitory',
                  university: university,
                ),
              ),
              const SizedBox(height: 22),
              StudentSpotsSection(city: currentCity, onOpenMap: _openMapQuery),
              const SizedBox(height: 22),
              _SectionHeader(
                icon: Icons.emergency_outlined,
                title: 'city_guide.emergency'.tr(),
              ),
              const SizedBox(height: 10),
              _ResourceCard(
                icon: Icons.phone_in_talk_rounded,
                title: 'city_guide.emergency_number'.tr(),
                description: 'city_guide.emergency_desc'.tr(),
                onTap: () => _openLink('tel:112'),
              ),
              const SizedBox(height: 16),
              Text(
                'city_guide.disclaimer'.tr(),
                style: const TextStyle(
                  color: AppColors.textSecondary,
                  fontSize: 12,
                  height: 1.5,
                ),
              ),
              const SizedBox(height: 20),
            ],
          );
        },
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  const _SectionHeader({required this.icon, required this.title});

  final IconData icon;
  final String title;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Icon(icon, color: AppColors.primaryDark, size: 21),
        const SizedBox(width: 8),
        Text(
          title,
          style: const TextStyle(
            color: AppColors.textPrimary,
            fontSize: 17,
            fontWeight: FontWeight.w700,
          ),
        ),
      ],
    );
  }
}

class _ResourceCard extends StatelessWidget {
  const _ResourceCard({
    required this.icon,
    required this.title,
    required this.description,
    required this.onTap,
    this.actionLabel,
  });

  final IconData icon;
  final String title;
  final String description;
  final VoidCallback? onTap;
  final String? actionLabel;

  @override
  Widget build(BuildContext context) {
    return Card(
      elevation: 0,
      color: AppColors.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: const BorderSide(color: AppColors.border),
      ),
      child: ListTile(
        onTap: onTap,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
        leading: CircleAvatar(
          backgroundColor: AppColors.surfaceVariant,
          child: Icon(icon, color: AppColors.primaryDark),
        ),
        title: Text(
          title,
          style: const TextStyle(
            color: AppColors.textPrimary,
            fontWeight: FontWeight.w700,
          ),
        ),
        subtitle: Padding(
          padding: const EdgeInsets.only(top: 5),
          child: Text(
            description,
            style: const TextStyle(color: AppColors.textSecondary, height: 1.4),
          ),
        ),
        trailing: onTap == null
            ? null
            : actionLabel == null
            ? const Icon(
                Icons.open_in_new_rounded,
                color: AppColors.textSecondary,
                size: 18,
              )
            : Text(
                actionLabel!,
                style: const TextStyle(
                  color: AppColors.primary,
                  fontWeight: FontWeight.w600,
                ),
              ),
      ),
    );
  }
}
