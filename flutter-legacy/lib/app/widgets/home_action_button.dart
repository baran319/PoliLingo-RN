import 'package:easy_localization/easy_localization.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class HomeActionButton extends StatelessWidget {
  const HomeActionButton({super.key, this.color});

  final Color? color;

  @override
  Widget build(BuildContext context) {
    return IconButton(
      tooltip: 'nav.home'.tr(),
      onPressed: () => context.go('/home'),
      icon: Icon(Icons.home_outlined, color: color),
    );
  }
}
