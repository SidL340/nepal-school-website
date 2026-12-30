# Firebase Security Rules Setup

## IMPORTANT — Publish These Rules in Firebase Console

> **URGENT Privacy Fix:** The previous wildcard rule (`allow read: if true;` on `/{document=**}`) exposes the new `inquiries` inbox (parent/student names, phone numbers, emails, and messages) to the public. Replace it with the rules below right away.
>
> **CRITICAL Auth Check:** Because `firebase-config.js` contains the public Web API key, go to **Firebase Console → Authentication → Settings → User actions** and **uncheck "Enable create (sign-up)"**. If non-admin accounts are ever enabled, tighten `isAdmin()` below to a custom claim or verified email allowlist (e.g., `request.auth.token.email_verified == true && request.auth.token.email in ['admin@nepalssb.edu.np']`).

### Firestore Database Rules
1. Go to [Firebase Console](https://console.firebase.google.com) → project **nepal-school-website**
2. Click **Firestore Database → Rules**
3. Replace with the rules below and click **Publish**:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    function isAuthenticated() { return request.auth != null; }
    // Disable public sign-up in Authentication -> Settings -> User actions,
    // AND replace with your verified admin email(s) below so NO ONE ELSE can write or read secrets:
    function isAdmin() {
      return isAuthenticated() &&
        request.auth.token.email_verified == true &&
        request.auth.token.email in ['nepalsecondaryschool.bdn@gmail.com'];
    }

    function hasRequiredFields(data, fields) { return data.keys().hasAll(fields); }
    function hasOnlyAllowedFields(data, fields) { return data.keys().hasOnly(fields); }
    function areImmutableFieldsUnchanged(fields) {
      return !request.resource.data.diff(resource.data).affectedKeys().hasAny(fields);
    }
    function isValidString(val, minLen, maxLen) {
      return val is string && val.size() >= minLen && val.size() <= maxLen;
    }
    function isValidNonEmptyString(val, minTrimLen, maxLen) {
      return val is string && val.trim().size() >= minTrimLen && val.size() <= maxLen;
    }
    function isValidOptionalString(data, field, minLen, maxLen) {
      return !(field in data) || isValidString(data[field], minLen, maxLen);
    }
    function isValidOptionalBool(data, field) { return !(field in data) || data[field] is bool; }
    function isValidOptionalOrder(data, field) {
      return !(field in data) || (data[field] is int && data[field] >= 0 && data[field] <= 10000);
    }
    function isValidOptionalTimestamp(data, field) {
      return !(field in data) || data[field] is timestamp;
    }
    function isValidEmail(email) {
      return email is string && email.size() <= 254 &&
        email.matches("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$");
    }
    function isValidOptionalEmail(data, field) {
      return !(field in data) || data[field] == "" || isValidEmail(data[field]);
    }
    function isValidHttpUrl(url) {
      return url is string && url.size() <= 1000 &&
        url.matches("^https?://[a-zA-Z0-9.-]+(:[0-9]+)?([/?#].*)?$");
    }
    function isValidOptionalHttpUrl(data, field) {
      return !(field in data) || data[field] == "" || isValidHttpUrl(data[field]);
    }
    function isValidLocalMediaPath(url) {
      return url is string && url.size() <= 1000 &&
        url.matches("^/?(images|notices)/[a-zA-Z0-9._/ %-]+$") &&
        !url.matches(".*\\.\\..*");
    }
    function isValidMediaUrl(url) { return isValidHttpUrl(url) || isValidLocalMediaPath(url); }
    function isValidOptionalMediaUrl(data, field) {
      return !(field in data) || data[field] == "" || isValidMediaUrl(data[field]);
    }
    function isValidResultFileUrl(url) {
      return url is string && url.size() <= 1000 && (
        url.matches("^https://[a-zA-Z0-9.-]+(:[0-9]+)?([/?#].*)?$") ||
        isValidLocalMediaPath(url)
      );
    }
    function isValidOptionalStat(data, field) {
      return !(field in data) || isValidString(data[field], 0, 40) ||
        (data[field] is int && data[field] >= 0 && data[field] <= 1000000);
    }
    function isValidHeroSlide(slide) {
      return slide is map &&
        hasOnlyAllowedFields(slide, ['url', 'caption']) &&
        'url' in slide && isValidMediaUrl(slide.url) &&
        isValidOptionalString(slide, 'caption', 0, 200);
    }
    function isValidHeroSlides(data) {
      return !('heroSlides' in data) || (
        data.heroSlides is list && data.heroSlides.size() <= 10 &&
        (data.heroSlides.size() < 1 || isValidHeroSlide(data.heroSlides[0])) &&
        (data.heroSlides.size() < 2 || isValidHeroSlide(data.heroSlides[1])) &&
        (data.heroSlides.size() < 3 || isValidHeroSlide(data.heroSlides[2])) &&
        (data.heroSlides.size() < 4 || isValidHeroSlide(data.heroSlides[3])) &&
        (data.heroSlides.size() < 5 || isValidHeroSlide(data.heroSlides[4])) &&
        (data.heroSlides.size() < 6 || isValidHeroSlide(data.heroSlides[5])) &&
        (data.heroSlides.size() < 7 || isValidHeroSlide(data.heroSlides[6])) &&
        (data.heroSlides.size() < 8 || isValidHeroSlide(data.heroSlides[7])) &&
        (data.heroSlides.size() < 9 || isValidHeroSlide(data.heroSlides[8])) &&
        (data.heroSlides.size() < 10 || isValidHeroSlide(data.heroSlides[9]))
      );
    }
    function isValidSchoolSettings(data) {
      return hasOnlyAllowedFields(data, [
          'name', 'nameNe', 'tagline', 'ticker', 'tickerNe', 'ticker2', 'ticker2Ne',
          'address', 'province', 'phone', 'estd',
          'email1', 'email2', 'facebook1', 'facebook2',
          'about', 'aboutNe', 'logoUrl', 'bgUrl', 'heroSlides',
          'mapsUrl', 'mapCoords', 'mapCoordsDms', 'mapEmbedUrl',
          'statStudents', 'statStudentsSuffix', 'statStudentsLabel',
          'statStaff', 'statStaffSuffix', 'statStaffLabel',
          'statPassRate', 'statPassRateSuffix', 'statPassRateLabel',
          'statYears', 'statYearsSuffix', 'statYearsLabel'
        ]) &&
        isValidOptionalString(data, 'name', 0, 200) &&
        isValidOptionalString(data, 'nameNe', 0, 200) &&
        isValidOptionalString(data, 'tagline', 0, 300) &&
        isValidOptionalString(data, 'ticker', 0, 500) &&
        isValidOptionalString(data, 'tickerNe', 0, 500) &&
        isValidOptionalString(data, 'ticker2', 0, 500) &&
        isValidOptionalString(data, 'ticker2Ne', 0, 500) &&
        isValidOptionalString(data, 'address', 0, 300) &&
        isValidOptionalString(data, 'province', 0, 300) &&
        isValidOptionalString(data, 'phone', 0, 40) &&
        isValidOptionalString(data, 'estd', 0, 40) &&
        isValidOptionalEmail(data, 'email1') &&
        isValidOptionalEmail(data, 'email2') &&
        isValidOptionalHttpUrl(data, 'facebook1') &&
        isValidOptionalHttpUrl(data, 'facebook2') &&
        isValidOptionalString(data, 'about', 0, 10000) &&
        isValidOptionalString(data, 'aboutNe', 0, 10000) &&
        isValidOptionalMediaUrl(data, 'logoUrl') &&
        isValidOptionalMediaUrl(data, 'bgUrl') &&
        isValidHeroSlides(data) &&
        isValidOptionalHttpUrl(data, 'mapsUrl') &&
        isValidOptionalString(data, 'mapCoords', 0, 120) &&
        isValidOptionalString(data, 'mapCoordsDms', 0, 120) &&
        (!('mapEmbedUrl' in data) || data.mapEmbedUrl == "" ||
          (data.mapEmbedUrl is string && data.mapEmbedUrl.size() <= 1500 &&
           data.mapEmbedUrl.matches("^https://(www\\.google\\.com/maps/embed|maps\\.google\\.com/maps).*$"))) &&
        isValidOptionalStat(data, 'statStudents') &&
        isValidOptionalString(data, 'statStudentsSuffix', 0, 15) &&
        isValidOptionalString(data, 'statStudentsLabel', 0, 60) &&
        isValidOptionalStat(data, 'statStaff') &&
        isValidOptionalString(data, 'statStaffSuffix', 0, 15) &&
        isValidOptionalString(data, 'statStaffLabel', 0, 60) &&
        isValidOptionalStat(data, 'statPassRate') &&
        isValidOptionalString(data, 'statPassRateSuffix', 0, 15) &&
        isValidOptionalString(data, 'statPassRateLabel', 0, 60) &&
        isValidOptionalStat(data, 'statYears') &&
        isValidOptionalString(data, 'statYearsSuffix', 0, 15) &&
        isValidOptionalString(data, 'statYearsLabel', 0, 60);
    }
    function isValidPrincipalSettings(data) {
      return hasOnlyAllowedFields(data, ['name', 'title', 'email', 'message', 'photoUrl']) &&
        isValidOptionalString(data, 'name', 0, 200) &&
        isValidOptionalString(data, 'title', 0, 200) &&
        isValidOptionalEmail(data, 'email') &&
        isValidOptionalString(data, 'message', 0, 10000) &&
        isValidOptionalMediaUrl(data, 'photoUrl');
    }
    function isValidNotice(data) {
      let validCategories = [
        'Admissions', 'Admission', 'Exam', 'Exams', 'Result',
        'Holiday', 'Meeting', 'General', 'Urgent', 'Notice',
        'Class', 'Important', 'Splash', 'Other'
      ];
      return hasOnlyAllowedFields(data, [
          'title', 'titleEn', 'date', 'endDate', 'category', 'style',
          'description', 'descriptionEn',
          'important', 'isSplash', 'imageUrl', 'createdAt'
        ]) &&
        hasRequiredFields(data, ['title']) &&
        isValidNonEmptyString(data.title, 1, 2000) &&
        isValidOptionalString(data, 'titleEn', 0, 2000) &&
        isValidOptionalString(data, 'date', 0, 40) &&
        isValidOptionalString(data, 'endDate', 0, 40) &&
        (!('category' in data) || (data.category is string && data.category in validCategories)) &&
        isValidOptionalString(data, 'style', 0, 40) &&
        isValidOptionalString(data, 'description', 0, 10000) &&
        isValidOptionalString(data, 'descriptionEn', 0, 10000) &&
        isValidOptionalBool(data, 'important') &&
        isValidOptionalBool(data, 'isSplash') &&
        isValidOptionalMediaUrl(data, 'imageUrl') &&
        isValidOptionalTimestamp(data, 'createdAt');
    }
    function isValidStaff(data) {
      return hasOnlyAllowedFields(data, [
          'name', 'role', 'qualification', 'subject',
          'position', 'isTeachingStaff', 'photoUrl', 'order', 'createdAt'
        ]) &&
        hasRequiredFields(data, ['name']) &&
        isValidNonEmptyString(data.name, 1, 150) &&
        isValidOptionalString(data, 'role', 0, 150) &&
        isValidOptionalString(data, 'qualification', 0, 200) &&
        isValidOptionalString(data, 'subject', 0, 200) &&
        isValidOptionalString(data, 'position', 0, 200) &&
        isValidOptionalBool(data, 'isTeachingStaff') &&
        isValidOptionalMediaUrl(data, 'photoUrl') &&
        isValidOptionalOrder(data, 'order') &&
        isValidOptionalTimestamp(data, 'createdAt');
    }
    function isValidCommitteeMember(data) {
      return hasOnlyAllowedFields(data, [
          'name', 'role', 'contact', 'isChairperson',
          'photoUrl', 'order', 'createdAt'
        ]) &&
        hasRequiredFields(data, ['name']) &&
        isValidNonEmptyString(data.name, 1, 150) &&
        isValidOptionalString(data, 'role', 0, 150) &&
        isValidOptionalString(data, 'contact', 0, 60) &&
        isValidOptionalBool(data, 'isChairperson') &&
        isValidOptionalMediaUrl(data, 'photoUrl') &&
        isValidOptionalOrder(data, 'order') &&
        isValidOptionalTimestamp(data, 'createdAt');
    }
    function isValidGalleryItem(data) {
      let validCategories = ['Building', 'Lab', 'Classroom', 'Events', 'Sports', 'Ground', 'Other'];
      return hasOnlyAllowedFields(data, ['imageUrl', 'url', 'caption', 'category', 'createdAt']) &&
        isValidOptionalMediaUrl(data, 'imageUrl') &&
        isValidOptionalMediaUrl(data, 'url') &&
        (('imageUrl' in data && isValidMediaUrl(data.imageUrl)) ||
         ('url' in data && isValidMediaUrl(data.url))) &&
        isValidOptionalString(data, 'caption', 0, 500) &&
        (!('category' in data) || (data.category is string && data.category in validCategories)) &&
        isValidOptionalTimestamp(data, 'createdAt');
    }
    function isValidResult(data) {
      return hasOnlyAllowedFields(data, [
          'title', 'classLevel', 'examType', 'year',
          'fileUrl', 'publishedDate', 'notes', 'createdAt'
        ]) &&
        hasRequiredFields(data, ['title', 'classLevel', 'examType', 'year', 'fileUrl']) &&
        isValidNonEmptyString(data.title, 1, 200) &&
        isValidNonEmptyString(data.classLevel, 1, 60) &&
        isValidNonEmptyString(data.examType, 1, 60) &&
        (isValidNonEmptyString(data.year, 4, 20) || (data.year is int && data.year >= 2000 && data.year <= 2200)) &&
        isValidResultFileUrl(data.fileUrl) &&
        isValidOptionalString(data, 'publishedDate', 0, 40) &&
        isValidOptionalString(data, 'notes', 0, 2000) &&
        isValidOptionalTimestamp(data, 'createdAt');
    }
    function isValidInquiry(data) {
      let validSubjects = ['Admission', 'Academics', 'Notices', 'General'];
      let validStatuses = ['new', 'read', 'replied', 'resolved', 'archived'];
      return hasOnlyAllowedFields(data, ['name', 'contact', 'subject', 'message', 'status', 'createdAt']) &&
        hasRequiredFields(data, ['name', 'contact', 'subject', 'message', 'status', 'createdAt']) &&
        isValidNonEmptyString(data.name, 1, 120) &&
        isValidNonEmptyString(data.contact, 5, 160) &&
        data.subject is string && data.subject in validSubjects &&
        isValidNonEmptyString(data.message, 3, 3000) &&
        data.status is string && data.status in validStatuses &&
        data.createdAt is timestamp;
    }

    match /settings/school {
      allow read: if true;
      allow create, update: if isAdmin() && isValidSchoolSettings(request.resource.data);
      allow delete: if false;
    }
    match /settings/principal {
      allow read: if true;
      allow create, update: if isAdmin() && isValidPrincipalSettings(request.resource.data);
      allow delete: if false;
    }
    match /settings/theme {
      allow read: if true;
      allow create, update: if isAdmin();
      allow delete: if false;
    }
    // STRICTLY PRIVATE: TOTP 2FA secret, SHA-256 backup hashes, allowedEmails list
    match /settings/security {
      allow read, create, update: if isAdmin();
      allow delete: if false;
    }
    match /events/{eventId} {
      allow read: if true;
      allow create, update, delete: if isAdmin();
    }
    match /customSections/{secId} {
      allow read: if true;
      allow create, update, delete: if isAdmin();
    }
    match /notices/{noticeId} {
      allow read: if true;
      allow create: if isAdmin() && isValidNotice(request.resource.data) &&
        'createdAt' in request.resource.data && request.resource.data.createdAt == request.time;
      allow update: if isAdmin() && isValidNotice(request.resource.data) &&
        areImmutableFieldsUnchanged(['createdAt']);
      allow delete: if isAdmin();
    }
    match /staff/{staffId} {
      allow read: if true;
      allow create: if isAdmin() && isValidStaff(request.resource.data) &&
        (!('createdAt' in request.resource.data) || request.resource.data.createdAt == request.time);
      allow update: if isAdmin() && isValidStaff(request.resource.data) &&
        areImmutableFieldsUnchanged(['createdAt']);
      allow delete: if isAdmin();
    }
    match /committee/{memberId} {
      allow read: if true;
      allow create: if isAdmin() && isValidCommitteeMember(request.resource.data) &&
        (!('createdAt' in request.resource.data) || request.resource.data.createdAt == request.time);
      allow update: if isAdmin() && isValidCommitteeMember(request.resource.data) &&
        areImmutableFieldsUnchanged(['createdAt']);
      allow delete: if isAdmin();
    }
    match /gallery/{photoId} {
      allow read: if true;
      allow create: if isAdmin() && isValidGalleryItem(request.resource.data) &&
        'imageUrl' in request.resource.data && isValidMediaUrl(request.resource.data.imageUrl) &&
        'createdAt' in request.resource.data && request.resource.data.createdAt == request.time;
      allow update: if isAdmin() && isValidGalleryItem(request.resource.data) &&
        areImmutableFieldsUnchanged(['createdAt']);
      allow delete: if isAdmin();
    }
    match /results/{resultId} {
      allow read: if true;
      allow create: if isAdmin() && isValidResult(request.resource.data) &&
        'createdAt' in request.resource.data && request.resource.data.createdAt == request.time;
      allow update: if isAdmin() && isValidResult(request.resource.data) &&
        areImmutableFieldsUnchanged(['createdAt']);
      allow delete: if isAdmin();
    }
    match /inquiries/{inquiryId} {
      allow read: if isAdmin();
      allow create: if isValidInquiry(request.resource.data) &&
        request.resource.data.status == 'new' &&
        request.resource.data.createdAt == request.time;
      allow update: if isAdmin() && isValidInquiry(request.resource.data) &&
        areImmutableFieldsUnchanged(['name', 'contact', 'subject', 'message', 'createdAt']);
      allow delete: if isAdmin();
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### Additional Security Notes
- **Anti-spam for `inquiries`:** Firestore Rules cannot rate-limit anonymous writes. Consider enabling **Firebase App Check** (reCAPTCHA v3) on Firestore to deter bot spam.
- **Public result sheets:** Only upload notice-board-style result PDFs (symbol number / GPA / grade) — avoid PDFs containing home addresses, phone numbers, dates of birth, or citizenship numbers.
- **Rules Playground test before publishing:** anonymous `read`/`list` on `inquiries` → Deny; anonymous `create` valid `inquiries` (`status: 'new'`) → Allow; anonymous `create` with `status: 'resolved'` or extra field → Deny; authenticated `read` on `inquiries` → Allow; anonymous `write` on `results` → Deny.
- **Legacy docs caveat:** If an older document in Firestore has an undocumented field, updating it will fail with `permission-denied` until that field is removed or added to `hasOnlyAllowedFields`.
