import 'dart:convert';

import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  test(
    'translation assets have matching keys and named placeholders',
    () async {
      const locales = ['en', 'tr', 'ar', 'ru', 'fr', 'es'];
      const completeCatalogLocales = ['en', 'tr', 'ar', 'ru'];
      const sharedFeatureNamespaces = [
        'city_guide.',
        'student_spots.',
        'phrase_cards.',
      ];
      final translations = <String, Map<String, String>>{};

      for (final locale in locales) {
        final json =
            jsonDecode(
                  await rootBundle.loadString(
                    'assets/translations/$locale.json',
                  ),
                )
                as Map<String, dynamic>;
        translations[locale] = _flattenTranslations(json);
      }

      final reference = translations['en']!;
      for (final locale in completeCatalogLocales.skip(1)) {
        final values = translations[locale]!;
        expect(values.keys.toSet(), reference.keys.toSet(), reason: locale);

        for (final entry in reference.entries) {
          expect(
            _placeholders(values[entry.key]!),
            _placeholders(entry.value),
            reason: '$locale:${entry.key}',
          );
        }
      }

      for (final locale in locales.where(
        (locale) => !completeCatalogLocales.contains(locale),
      )) {
        final values = translations[locale]!;
        final featureKeys = reference.keys
            .where((key) => sharedFeatureNamespaces.any(key.startsWith))
            .toSet();
        expect(
          values.keys.where(featureKeys.contains).toSet(),
          featureKeys,
          reason: '$locale feature translations',
        );

        for (final key in featureKeys) {
          expect(
            _placeholders(values[key]!),
            _placeholders(reference[key]!),
            reason: '$locale:$key',
          );
        }
      }
    },
  );
}

Map<String, String> _flattenTranslations(
  Map<String, dynamic> translations, [
  String prefix = '',
]) {
  final flattened = <String, String>{};

  for (final entry in translations.entries) {
    final key = prefix.isEmpty ? entry.key : '$prefix.${entry.key}';
    final value = entry.value;
    if (value is Map<String, dynamic>) {
      flattened.addAll(_flattenTranslations(value, key));
    } else if (value is String) {
      flattened[key] = value;
    } else {
      throw FormatException('Unsupported translation value for $key');
    }
  }

  return flattened;
}

Set<String> _placeholders(String value) => RegExp(
  r'\{([^{}]+)\}',
).allMatches(value).map((match) => match.group(1)!).toSet();
