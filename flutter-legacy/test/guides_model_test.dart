import 'package:flutter_test/flutter_test.dart';
import 'package:polilingo/features/guides/presentation/guides_screen.dart';

void main() {
  group('guide catalog', () {
    test('every guide has unique IDs, progress keys, steps, and sources', () {
      final guideIds = mockGuides.map((guide) => guide.id).toSet();
      final progressKeys = mockGuides.map((guide) => guide.progressKey).toSet();

      expect(guideIds.length, mockGuides.length);
      expect(progressKeys.length, mockGuides.length);
      for (final guide in mockGuides) {
        expect(guide.steps, isNotEmpty, reason: guide.title);
        expect(guide.documents, isNotEmpty, reason: guide.title);
        expect(guide.sources, isNotEmpty, reason: guide.title);
        expect(
          guide.sources.every(
            (source) => Uri.parse(source.url).scheme == 'https',
          ),
          isTrue,
          reason: guide.title,
        );
      }
    });

    test('existing home progress keys remain shared with guides', () {
      expect(
        mockGuides.firstWhere((guide) => guide.id == '1').progressKey,
        'residencePermit',
      );
      expect(
        mockGuides.firstWhere((guide) => guide.id == '2').progressKey,
        'bankAccount',
      );
      expect(
        mockGuides.firstWhere((guide) => guide.id == '3').progressKey,
        'universityRegistration',
      );
    });
  });
}
