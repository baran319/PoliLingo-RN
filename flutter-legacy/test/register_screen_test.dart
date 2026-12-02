import 'package:easy_localization/easy_localization.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:polilingo/features/auth/presentation/register_screen.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('selecting a university updates the city', (
    WidgetTester tester,
  ) async {
    tester.view.physicalSize = const Size(411, 891);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    await tester.pumpWidget(
      EasyLocalization(
        supportedLocales: const [Locale('en')],
        fallbackLocale: const Locale('en'),
        startLocale: const Locale('en'),
        path: 'assets/translations',
        child: Builder(
          builder: (context) => ProviderScope(
            child: MaterialApp(
              localizationsDelegates: context.localizationDelegates,
              supportedLocales: context.supportedLocales,
              locale: context.locale,
              home: const RegisterScreen(),
            ),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    final currentUniversity = find.text('Istanbul University');
    await tester.ensureVisible(currentUniversity);
    await tester.tap(currentUniversity);
    await tester.pumpAndSettle();

    await tester.enterText(find.byType(TextField).last, 'Ankara University');
    await tester.pumpAndSettle();
    await tester.tap(find.text('Ankara University').last);
    await tester.pumpAndSettle();

    expect(find.text('Ankara University'), findsOneWidget);
    expect(
      tester
          .widget<TextFormField>(
            find.byWidgetPredicate(
              (widget) =>
                  widget is TextFormField &&
                  widget.controller?.text == 'Ankara',
            ),
          )
          .controller
          ?.text,
      'Ankara',
    );
  });
}
