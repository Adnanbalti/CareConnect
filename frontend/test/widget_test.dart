import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:myapp/main.dart';

void main() {
  testWidgets('App launches without crashing', (WidgetTester tester) async {
    // Build the app
    await tester.pumpWidget(MyApp());

    // Allow splash screen / async init to settle
    await tester.pump(const Duration(seconds: 1));

    // Verify the app renders something (not blank)
    expect(find.byType(MaterialApp), findsOneWidget);
  });

  testWidgets('Login screen has email and password fields', (WidgetTester tester) async {
    await tester.pumpWidget(MyApp());
    await tester.pumpAndSettle(const Duration(seconds: 4)); // wait past splash

    // Should show login screen for unauthenticated user
    expect(find.byType(TextField), findsWidgets);
  });
}