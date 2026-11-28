import 'package:flutter_test/flutter_test.dart';
import 'package:ninja_app/main.dart';

void main() {
  testWidgets('NinjaGameApp basic smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const NinjaGameApp());
    expect(find.byType(NinjaGameApp), findsOneWidget);
  });
}
