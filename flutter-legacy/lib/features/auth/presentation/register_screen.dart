import 'package:flutter/material.dart';
import 'package:easy_localization/easy_localization.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';
import '../data/auth_service.dart';
import '../../../app/theme/app_theme.dart';

class _UniversityOption {
  const _UniversityOption(this.name, this.city);

  final String name;
  final String city;

  @override
  String toString() => name;
}

class _SearchablePickerSheet<T> extends StatefulWidget {
  const _SearchablePickerSheet({
    required this.title,
    required this.options,
    required this.label,
    required this.selected,
  });

  final String title;
  final List<T> options;
  final String Function(T) label;
  final T selected;

  @override
  State<_SearchablePickerSheet<T>> createState() =>
      _SearchablePickerSheetState<T>();
}

class _SearchablePickerSheetState<T> extends State<_SearchablePickerSheet<T>> {
  final _searchController = TextEditingController();
  String _query = '';

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final filteredOptions = widget.options
        .where(
          (option) => widget
              .label(option)
              .toLowerCase()
              .contains(_query.trim().toLowerCase()),
        )
        .toList();
    final height = MediaQuery.sizeOf(context).height * 0.75;

    return SafeArea(
      child: SizedBox(
        height: height,
        child: Padding(
          padding: EdgeInsets.only(
            left: 20,
            right: 20,
            top: 20,
            bottom: MediaQuery.viewInsetsOf(context).bottom + 12,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(widget.title, style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 16),
              TextField(
                controller: _searchController,
                autofocus: true,
                decoration: InputDecoration(
                  hintText: 'auth.search_options'.tr(),
                  prefixIcon: const Icon(Icons.search_rounded),
                  border: const OutlineInputBorder(),
                ),
                onChanged: (value) => setState(() => _query = value),
              ),
              const SizedBox(height: 12),
              Expanded(
                child: filteredOptions.isEmpty
                    ? Center(child: Text('auth.no_options_found'.tr()))
                    : ListView.builder(
                        itemCount: filteredOptions.length,
                        itemBuilder: (context, index) {
                          final option = filteredOptions[index];
                          final isSelected = option == widget.selected;
                          return ListTile(
                            title: Text(widget.label(option)),
                            trailing: isSelected
                                ? const Icon(Icons.check_rounded)
                                : null,
                            onTap: () => Navigator.of(context).pop(option),
                          );
                        },
                      ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class RegisterScreen extends ConsumerStatefulWidget {
  const RegisterScreen({super.key});

  @override
  ConsumerState<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends ConsumerState<RegisterScreen> {
  final _formKey = GlobalKey<FormState>();
  final _firstNameController = TextEditingController();
  final _lastNameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _cityController = TextEditingController(text: 'Istanbul');
  final _imagePicker = ImagePicker();
  Uint8List? _profilePhotoBytes;
  String? _profilePhotoMimeType;
  _UniversityOption _selectedUniversity = _universities.first;
  String _selectedCountry = 'Germany';
  bool _obscure = true;
  bool _loading = false;

  static const List<_UniversityOption> _universities = [
    _UniversityOption('Istanbul University', 'Istanbul'),
    _UniversityOption('Istanbul Technical University', 'Istanbul'),
    _UniversityOption('Bogazici University', 'Istanbul'),
    _UniversityOption('Marmara University', 'Istanbul'),
    _UniversityOption('Yildiz Technical University', 'Istanbul'),
    _UniversityOption('Koç University', 'Istanbul'),
    _UniversityOption('Sabancı University', 'Istanbul'),
    _UniversityOption('Middle East Technical University', 'Ankara'),
    _UniversityOption('Ankara University', 'Ankara'),
    _UniversityOption('Hacettepe University', 'Ankara'),
    _UniversityOption('Gazi University', 'Ankara'),
    _UniversityOption('Bilkent University', 'Ankara'),
    _UniversityOption('Ege University', 'Izmir'),
    _UniversityOption('Dokuz Eylul University', 'Izmir'),
    _UniversityOption('Anadolu University', 'Eskisehir'),
    _UniversityOption('Eskisehir Technical University', 'Eskisehir'),
    _UniversityOption('Akdeniz University', 'Antalya'),
    _UniversityOption('Erciyes University', 'Kayseri'),
    _UniversityOption('Karadeniz Technical University', 'Trabzon'),
    _UniversityOption('Cukurova University', 'Adana'),
    _UniversityOption('Other', ''),
  ];

  static const List<String> _countries = [
    'Afghanistan',
    'Algeria',
    'Azerbaijan',
    'Bangladesh',
    'Brazil',
    'China',
    'Egypt',
    'France',
    'Germany',
    'India',
    'Indonesia',
    'Iran',
    'Iraq',
    'Italy',
    'Kazakhstan',
    'Kenya',
    'Lebanon',
    'Malaysia',
    'Morocco',
    'Nepal',
    'Nigeria',
    'Pakistan',
    'Russia',
    'Saudi Arabia',
    'Somalia',
    'Spain',
    'South Korea',
    'Sudan',
    'Syria',
    'Turkey',
    'Tunisia',
    'Turkmenistan',
    'Ukraine',
    'Uzbekistan',
    'United Kingdom',
    'United States',
    'Other',
  ];

  @override
  void dispose() {
    _firstNameController.dispose();
    _lastNameController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _cityController.dispose();
    super.dispose();
  }

  Future<T?> _showSearchablePicker<T>({
    required String title,
    required List<T> options,
    required String Function(T) label,
    required T selected,
  }) {
    return showModalBottomSheet<T>(
      context: context,
      isScrollControlled: true,
      builder: (context) => _SearchablePickerSheet<T>(
        title: title,
        options: options,
        label: label,
        selected: selected,
      ),
    );
  }

  Future<void> _selectUniversity() async {
    final university = await _showSearchablePicker<_UniversityOption>(
      title: 'auth.university'.tr(),
      options: _universities,
      label: (option) => option.name,
      selected: _selectedUniversity,
    );
    if (!mounted || university == null) return;
    setState(() {
      _selectedUniversity = university;
      _cityController.text = university.city;
    });
  }

  Future<void> _selectCountry() async {
    final country = await _showSearchablePicker<String>(
      title: 'auth.country'.tr(),
      options: _countries,
      label: (option) => option,
      selected: _selectedCountry,
    );
    if (!mounted || country == null) return;
    setState(() => _selectedCountry = country);
  }

  Future<void> _pickProfilePhoto() async {
    try {
      final image = await _imagePicker.pickImage(
        source: ImageSource.gallery,
        maxWidth: 1024,
        imageQuality: 85,
      );
      if (image == null) return;

      final bytes = await image.readAsBytes();
      if (!mounted) return;
      setState(() {
        _profilePhotoBytes = bytes;
        _profilePhotoMimeType = image.mimeType ?? 'image/jpeg';
      });
    } on PlatformException catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text((error.message ?? 'auth.gallery_error').tr())),
        );
      }
    }
  }

  Future<void> _register() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _loading = true);
    try {
      final authService = ref.read(authServiceProvider);
      await authService.register(
        firstName: _firstNameController.text,
        lastName: _lastNameController.text,
        email: _emailController.text,
        password: _passwordController.text,
        country: _selectedCountry,
        university: _selectedUniversity.name,
        city: _cityController.text.trim(),
      );
      if (_profilePhotoBytes != null) {
        try {
          await authService.updateProfilePhoto(
            bytes: _profilePhotoBytes!,
            contentType: _profilePhotoMimeType ?? 'image/jpeg',
          );
        } on FirebaseException catch (error) {
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text(
                  'auth.upload_photo_error'.tr(
                    namedArgs: {'error': error.message ?? error.code},
                  ),
                ),
              ),
            );
          }
        }
      }
      if (mounted) context.go('/home');
    } on FirebaseAuthException catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(AuthService.errorMessage(error).tr())),
        );
      }
    } on FirebaseException catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              'auth.profile_save_error'.tr(
                namedArgs: {'error': error.message ?? error.code},
              ),
            ),
          ),
        );
        if (FirebaseAuth.instance.currentUser != null) {
          context.go('/home');
        }
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_rounded),
          onPressed: () => context.go('/login'),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 24),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'auth.register_title'.tr(),
                style: TextStyle(
                  fontSize: 30,
                  fontWeight: FontWeight.w800,
                  color: AppColors.textPrimary,
                  letterSpacing: -1,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                'auth.register_subtitle'.tr(),
                style: TextStyle(fontSize: 15, color: AppColors.textSecondary),
              ),
              const SizedBox(height: 28),
              _buildLabel('auth.first_name'.tr()),
              TextFormField(
                controller: _firstNameController,
                decoration: InputDecoration(
                  hintText: 'auth.first_name_hint'.tr(),
                  prefixIcon: Icon(Icons.person_outline_rounded),
                ),
                validator: (value) => (value?.trim().isEmpty ?? true)
                    ? 'auth.enter_first_name'.tr()
                    : null,
              ),
              const SizedBox(height: 16),
              _buildLabel('auth.last_name'.tr()),
              TextFormField(
                controller: _lastNameController,
                textCapitalization: TextCapitalization.words,
                decoration: InputDecoration(
                  hintText: 'auth.last_name_hint'.tr(),
                  prefixIcon: Icon(Icons.person_outline_rounded),
                ),
                validator: (value) => (value?.trim().isEmpty ?? true)
                    ? 'auth.enter_last_name'.tr()
                    : null,
              ),
              const SizedBox(height: 16),
              _buildLabel('auth.profile_photo_optional'.tr()),
              Row(
                children: [
                  CircleAvatar(
                    radius: 36,
                    backgroundColor: AppColors.surfaceVariant,
                    backgroundImage: _profilePhotoBytes == null
                        ? null
                        : MemoryImage(_profilePhotoBytes!),
                    child: _profilePhotoBytes == null
                        ? const Icon(
                            Icons.person_outline_rounded,
                            size: 32,
                            color: AppColors.textHint,
                          )
                        : null,
                  ),
                  const SizedBox(width: 16),
                  OutlinedButton.icon(
                    onPressed: _loading ? null : _pickProfilePhoto,
                    icon: const Icon(Icons.add_a_photo_outlined),
                    label: Text(
                      _profilePhotoBytes == null
                          ? 'auth.choose_photo'.tr()
                          : 'auth.change_photo'.tr(),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              _buildLabel('auth.email'.tr()),
              TextFormField(
                controller: _emailController,
                keyboardType: TextInputType.emailAddress,
                autofillHints: const [AutofillHints.email],
                decoration: InputDecoration(
                  hintText: 'auth.email_hint'.tr(),
                  prefixIcon: Icon(Icons.email_outlined),
                ),
                validator: (value) {
                  final email = value?.trim() ?? '';
                  if (email.isEmpty || !email.contains('@')) {
                    return 'auth.invalid_email'.tr();
                  }
                  return null;
                },
              ),
              const SizedBox(height: 16),
              _buildLabel('auth.password'.tr()),
              TextFormField(
                controller: _passwordController,
                obscureText: _obscure,
                autofillHints: const [AutofillHints.newPassword],
                decoration: InputDecoration(
                  hintText: 'auth.password_hint'.tr(),
                  prefixIcon: const Icon(Icons.lock_outline_rounded),
                  suffixIcon: IconButton(
                    icon: Icon(
                      _obscure
                          ? Icons.visibility_outlined
                          : Icons.visibility_off_outlined,
                    ),
                    onPressed: () => setState(() => _obscure = !_obscure),
                  ),
                ),
                validator: (value) =>
                    (value?.length ?? 0) < 6 ? 'auth.password_min'.tr() : null,
              ),
              const SizedBox(height: 16),
              _buildLabel('auth.university'.tr()),
              InkWell(
                onTap: _loading ? null : _selectUniversity,
                borderRadius: BorderRadius.circular(14),
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 14,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.surfaceVariant,
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: AppColors.border),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: Text(
                          _selectedUniversity.name,
                          style: const TextStyle(fontSize: 16),
                        ),
                      ),
                      const Icon(Icons.search_rounded),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),
              _buildLabel('auth.city'.tr()),
              TextFormField(
                controller: _cityController,
                readOnly: _selectedUniversity.city.isNotEmpty,
                textCapitalization: TextCapitalization.words,
                decoration: InputDecoration(
                  hintText: 'auth.city_hint'.tr(),
                  prefixIcon: const Icon(Icons.location_city_outlined),
                  suffixIcon: _selectedUniversity.city.isNotEmpty
                      ? const Icon(Icons.lock_outline_rounded, size: 18)
                      : null,
                ),
                validator: (value) => (value?.trim().isEmpty ?? true)
                    ? 'auth.city_required'.tr()
                    : null,
              ),
              const SizedBox(height: 16),
              _buildLabel('auth.country'.tr()),
              InkWell(
                onTap: _loading ? null : _selectCountry,
                borderRadius: BorderRadius.circular(14),
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 14,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.surfaceVariant,
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: AppColors.border),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: Text(
                          _selectedCountry,
                          style: const TextStyle(fontSize: 16),
                        ),
                      ),
                      const Icon(Icons.search_rounded),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 28),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _loading ? null : _register,
                  child: _loading
                      ? const SizedBox(
                          width: 22,
                          height: 22,
                          child: CircularProgressIndicator(
                            color: Colors.white,
                            strokeWidth: 2,
                          ),
                        )
                      : Text('auth.register'.tr()),
                ),
              ),
              const SizedBox(height: 20),
              Wrap(
                alignment: WrapAlignment.center,
                spacing: 4,
                children: [
                  Text(
                    'auth.have_account'.tr(),
                    style: TextStyle(color: AppColors.textSecondary),
                  ),
                  GestureDetector(
                    onTap: () => context.go('/login'),
                    child: Text(
                      'auth.sign_in'.tr(),
                      style: TextStyle(
                        color: AppColors.primary,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 32),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildLabel(String text) => Padding(
    padding: const EdgeInsets.only(bottom: 8),
    child: Text(
      text,
      style: const TextStyle(
        fontSize: 13,
        fontWeight: FontWeight.w600,
        color: AppColors.textSecondary,
        letterSpacing: 0.3,
      ),
    ),
  );
}
