import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:easy_localization/easy_localization.dart';
import '../../../app/theme/app_theme.dart';

class _Phrase {
  const _Phrase({
    required this.category,
    required this.turkish,
    required this.pronunciation,
    required this.translations,
  });

  final String category;
  final String turkish;
  final String pronunciation;
  final Map<String, String> translations;
}

const _phrases = [
  _Phrase(
    category: 'transport',
    turkish: 'Bu otobüs ... gider mi?',
    pronunciation: 'Bu otobüs ... gider mi?',
    translations: {
      'en': 'Does this bus go to ...?',
      'tr': 'Bu otobüs ... gider mi?',
      'ar': 'هل تذهب هذه الحافلة إلى ...؟',
      'ru': 'Этот автобус едет до ...?',
      'fr': 'Est-ce que ce bus va à ... ?',
      'es': '¿Este autobús va a ...?',
    },
  ),
  _Phrase(
    category: 'transport',
    turkish: 'Buraya nasıl gidebilirim?',
    pronunciation: 'Bu-ra-ya na-sıl gi-de-bi-li-rim?',
    translations: {
      'en': 'How can I get there?',
      'tr': 'Buraya nasıl gidebilirim?',
      'ar': 'كيف يمكنني الوصول إلى هناك؟',
      'ru': 'Как мне туда добраться?',
      'fr': 'Comment puis-je y aller ?',
      'es': '¿Cómo puedo llegar allí?',
    },
  ),
  _Phrase(
    category: 'food',
    turkish: 'Hesabı alabilir miyim?',
    pronunciation: 'He-sa-bı a-la-bi-lir mi-yim?',
    translations: {
      'en': 'Could I have the bill, please?',
      'tr': 'Hesabı alabilir miyim?',
      'ar': 'هل يمكنني الحصول على الفاتورة؟',
      'ru': 'Можно мне счёт, пожалуйста?',
      'fr': "Puis-je avoir l'addition, s'il vous plaît ?",
      'es': '¿Me trae la cuenta, por favor?',
    },
  ),
  _Phrase(
    category: 'food',
    turkish: 'Et yemiyorum.',
    pronunciation: 'Et ye-mi-yo-rum.',
    translations: {
      'en': "I don't eat meat.",
      'tr': 'Et yemiyorum.',
      'ar': 'أنا لا آكل اللحوم.',
      'ru': 'Я не ем мясо.',
      'fr': 'Je ne mange pas de viande.',
      'es': 'No como carne.',
    },
  ),
  _Phrase(
    category: 'health',
    turkish: 'En yakın eczane nerede?',
    pronunciation: 'En ya-kın ec-za-ne ne-re-de?',
    translations: {
      'en': 'Where is the nearest pharmacy?',
      'tr': 'En yakın eczane nerede?',
      'ar': 'أين أقرب صيدلية؟',
      'ru': 'Где ближайшая аптека?',
      'fr': 'Où se trouve la pharmacie la plus proche ?',
      'es': '¿Dónde está la farmacia más cercana?',
    },
  ),
  _Phrase(
    category: 'health',
    turkish: 'Doktora ihtiyacım var.',
    pronunciation: 'Dok-to-ra ih-ti-ya-cım var.',
    translations: {
      'en': 'I need a doctor.',
      'tr': 'Doktora ihtiyacım var.',
      'ar': 'أحتاج إلى طبيب.',
      'ru': 'Мне нужен врач.',
      'fr': "J'ai besoin d'un médecin.",
      'es': 'Necesito un médico.',
    },
  ),
  _Phrase(
    category: 'official',
    turkish: 'Yardımınıza ihtiyacım var.',
    pronunciation: 'Yar-dı-mı-nı-za ih-ti-ya-cım var.',
    translations: {
      'en': 'I need your help.',
      'tr': 'Yardımınıza ihtiyacım var.',
      'ar': 'أحتاج إلى مساعدتك.',
      'ru': 'Мне нужна ваша помощь.',
      'fr': "J'ai besoin de votre aide.",
      'es': 'Necesito su ayuda.',
    },
  ),
  _Phrase(
    category: 'official',
    turkish: 'Bu formu doldurmama yardım eder misiniz?',
    pronunciation: 'Bu for-mu dol-dur-ma-ma yar-dım e-der mi-si-niz?',
    translations: {
      'en': 'Could you help me fill out this form?',
      'tr': 'Bu formu doldurmama yardım eder misiniz?',
      'ar': 'هل يمكنك مساعدتي في تعبئة هذا النموذج؟',
      'ru': 'Помогите мне заполнить эту форму, пожалуйста.',
      'fr': 'Pouvez-vous m’aider à remplir ce formulaire ?',
      'es': '¿Puede ayudarme a rellenar este formulario?',
    },
  ),
];

class TurkishPhraseCards extends StatefulWidget {
  const TurkishPhraseCards({super.key});

  @override
  State<TurkishPhraseCards> createState() => _TurkishPhraseCardsState();
}

class _TurkishPhraseCardsState extends State<TurkishPhraseCards> {
  String _selectedCategory = 'all';

  @override
  Widget build(BuildContext context) {
    final locale = context.locale.languageCode;
    final phrases = _phrases.where(
      (phrase) =>
          _selectedCategory == 'all' || phrase.category == _selectedCategory,
    );

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'phrase_cards.title'.tr(),
          style: const TextStyle(
            color: AppColors.textPrimary,
            fontSize: 17,
            fontWeight: FontWeight.w700,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          'phrase_cards.subtitle'.tr(),
          style: const TextStyle(color: AppColors.textSecondary, fontSize: 12),
        ),
        const SizedBox(height: 10),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: ['all', 'transport', 'food', 'health', 'official'].map((
              category,
            ) {
              final selected = _selectedCategory == category;
              return Padding(
                padding: const EdgeInsets.only(right: 8),
                child: ChoiceChip(
                  label: Text('phrase_cards.categories.$category'.tr()),
                  selected: selected,
                  labelStyle: TextStyle(
                    color: selected
                        ? AppColors.primaryDark
                        : AppColors.textPrimary,
                    fontWeight: FontWeight.w600,
                  ),
                  selectedColor: AppColors.primaryLight.withValues(alpha: 0.16),
                  backgroundColor: AppColors.surface,
                  side: BorderSide(
                    color: selected ? AppColors.primaryLight : AppColors.border,
                  ),
                  onSelected: (_) =>
                      setState(() => _selectedCategory = category),
                ),
              );
            }).toList(),
          ),
        ),
        const SizedBox(height: 8),
        ...phrases.map((phrase) {
          final translation =
              phrase.translations[locale] ?? phrase.translations['en']!;
          return Card(
            elevation: 0,
            color: AppColors.surface,
            margin: const EdgeInsets.only(bottom: 8),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(14),
              side: const BorderSide(color: AppColors.border),
            ),
            child: Padding(
              padding: const EdgeInsets.fromLTRB(14, 12, 8, 12),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          phrase.turkish,
                          style: const TextStyle(
                            color: AppColors.textPrimary,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 3),
                        Text(
                          phrase.pronunciation,
                          style: const TextStyle(
                            color: AppColors.textHint,
                            fontSize: 12,
                          ),
                        ),
                        const SizedBox(height: 5),
                        Text(
                          translation,
                          style: const TextStyle(
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ),
                  IconButton(
                    tooltip: 'phrase_cards.copy'.tr(),
                    onPressed: () async {
                      await Clipboard.setData(
                        ClipboardData(text: phrase.turkish),
                      );
                      if (context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(
                            content: Text('phrase_cards.copied'.tr()),
                            duration: const Duration(seconds: 1),
                          ),
                        );
                      }
                    },
                    icon: const Icon(
                      Icons.copy_rounded,
                      color: AppColors.primary,
                      size: 19,
                    ),
                  ),
                ],
              ),
            ),
          );
        }),
      ],
    );
  }
}
