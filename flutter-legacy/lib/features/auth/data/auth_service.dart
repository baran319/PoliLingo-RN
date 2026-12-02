import 'dart:typed_data';

import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_storage/firebase_storage.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

final authServiceProvider = Provider<AuthService>((ref) {
  return AuthService(
    FirebaseAuth.instance,
    FirebaseStorage.instance,
    FirebaseFirestore.instance,
  );
});

class AuthService {
  AuthService(this._firebaseAuth, this._firebaseStorage, this._firestore);

  final FirebaseAuth _firebaseAuth;
  final FirebaseStorage _firebaseStorage;
  final FirebaseFirestore _firestore;

  Future<void> signIn({required String email, required String password}) async {
    await _firebaseAuth.signInWithEmailAndPassword(
      email: email.trim(),
      password: password,
    );
  }

  Future<void> register({
    required String firstName,
    required String lastName,
    required String email,
    required String password,
    required String country,
    required String university,
    required String city,
  }) async {
    final credential = await _firebaseAuth.createUserWithEmailAndPassword(
      email: email.trim(),
      password: password,
    );
    final fullName = '${firstName.trim()} ${lastName.trim()}'.trim();
    final user = credential.user;
    if (user == null) {
      throw StateError('Firebase did not return the created user.');
    }

    await user.updateDisplayName(fullName);
    await _firestore.collection('users').doc(user.uid).set({
      'uid': user.uid,
      'firstName': firstName.trim(),
      'lastName': lastName.trim(),
      'displayName': fullName,
      'email': email.trim(),
      'country': country,
      'university': university,
      'city': city,
      'photoURL': null,
      'createdAt': FieldValue.serverTimestamp(),
      'updatedAt': FieldValue.serverTimestamp(),
    });
  }

  Future<void> updateProfilePhoto({
    required Uint8List bytes,
    required String contentType,
  }) async {
    final user = _firebaseAuth.currentUser;
    if (user == null) {
      throw StateError(
        'A signed-in user is required to upload a profile photo.',
      );
    }

    final photo = await _firebaseStorage
        .ref()
        .child('profile_photos/${user.uid}/profile')
        .putData(bytes, SettableMetadata(contentType: contentType));
    final photoUrl = await photo.ref.getDownloadURL();
    await user.updatePhotoURL(photoUrl);
    await _firestore.collection('users').doc(user.uid).set({
      'photoURL': photoUrl,
      'updatedAt': FieldValue.serverTimestamp(),
    }, SetOptions(merge: true));
  }

  Future<void> sendPasswordResetEmail(String email) {
    return _firebaseAuth.sendPasswordResetEmail(email: email.trim());
  }

  static String errorMessage(FirebaseAuthException error) {
    return switch (error.code) {
      'email-already-in-use' => 'auth.err_email_exists',
      'invalid-email' => 'auth.err_invalid_email',
      'user-disabled' => 'auth.err_disabled',
      'user-not-found' ||
      'wrong-password' ||
      'invalid-credential' => 'auth.err_credentials',
      'weak-password' => 'auth.err_weak_password',
      'too-many-requests' => 'auth.err_too_many',
      'network-request-failed' => 'auth.err_network',
      'operation-not-allowed' => 'auth.err_not_enabled',
      _ => 'auth.err_generic',
    };
  }
}
