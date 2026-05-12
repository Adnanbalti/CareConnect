import 'package:flutter/material.dart';
import '../services/payment_service.dart';

class DebugPaymentTestScreen extends StatefulWidget {
  const DebugPaymentTestScreen({super.key});

  @override
  _DebugPaymentTestScreenState createState() => _DebugPaymentTestScreenState();
}

class _DebugPaymentTestScreenState extends State<DebugPaymentTestScreen> {
  Map<String, dynamic>? paymentInfo;
  bool loading = false;

  // Fix 1: Use instance of PaymentService instead of static call
  final PaymentService _paymentService = PaymentService();

  Future<void> testPaymentCalculation() async {
    setState(() => loading = true);

    try {
      final result = await _paymentService.calculatePaymentPreview(
        type: 'donate',
        distance: 10.0,
        deliveryOption: 'Paid Delivery',
      );

      // Fix 2: Null-safe access on result map
      if (!mounted) return;
      setState(() {
        paymentInfo = result?['paymentInfo'] as Map<String, dynamic>?;
      });
    } catch (e) {
      // Fix 3: mounted check before using context across async gap
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error: $e'), backgroundColor: Colors.red),
      );
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Payment Debug Test'),
        backgroundColor: Colors.blue,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            ElevatedButton(
              onPressed: loading ? null : testPaymentCalculation,
              child: loading
                  ? const CircularProgressIndicator()
                  : const Text('Test Payment Calculation'),
            ),
            const SizedBox(height: 20),
            if (paymentInfo != null) ...[
              const Text(
                'Payment Info:',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 10),
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.grey[100],
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Fixed Amount: ${paymentInfo!['fixedAmount']} PKR'),
                    Text('Delivery Charges: ${paymentInfo!['deliveryCharges']} PKR'),
                    Text('Total Amount: ${paymentInfo!['totalAmount']} PKR'),
                    Text('Distance: ${paymentInfo!['distance']} km'),
                    Text('Delivery Option: ${paymentInfo!['deliveryOption']}'),
                    Text('Requires Payment: ${paymentInfo!['requiresPayment']}'),
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}