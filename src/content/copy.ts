/**
 * Centralized, localization-ready UX copy for ClarityLab Diagnostics.
 * Structured by journey area to support future English / Tamil localization.
 */

export type SupportedLocale = 'en' | 'ta';

export const copy = {
  actions: {
    getStarted: 'Get Started',
    continue: 'Continue',
    skip: 'Skip',
    verifyNumber: 'Verify Number',
    exploreTests: 'Explore Tests',
    viewDetails: 'View Details',
    addTest: 'Add Test',
    added: 'Added',
    remove: 'Remove',
    selectDate: 'Select Date',
    chooseTime: 'Choose Time',
    confirmBooking: 'Confirm Booking',
    payNow: 'Pay Now',
    viewBooking: 'View Booking',
    viewReport: 'View Report',
    downloadReport: 'Download Report',
    shareReport: 'Share Report',
    saveChanges: 'Save Changes',
    contactSupport: 'Contact Support',
    tryAgain: 'Try Again',
    backToHome: 'Back to Home',
  },

  errors: {
    generic: 'Something went wrong. Please try again.',
    offline: "You're offline. Check your internet connection and try again.",
    otpMismatch: "The OTP doesn't match. Please check it and try again.",
    otpExpired: 'This code has expired. Tap Resend code to get a new one.',
    invalidPhone: 'Please enter a valid 10-digit mobile number.',
    bookingFailed: "We couldn't complete your booking. Please try again.",
    paymentUnverified:
      "We couldn't verify your payment yet. Please check your booking status before trying again.",
    reportDownloadFailed: "Your report couldn't be downloaded. Please try again.",
    catalogueLoadFailed: "Couldn't load diagnostic tests. Please try again.",
    bookingsLoadFailed: "Couldn't load your bookings. Please try again.",
    reportsLoadFailed: "Couldn't load your reports. Please try again.",
    testLoadFailed: "Couldn't load test details. Please try again.",
    bookingLoadFailed: "Couldn't load booking details. Please try again.",
    reportLoadFailed: "Couldn't load this report. Please try again.",
  },

  onboarding: {
    footerNote: 'Private Patient Portal • Sample Demo Mode',
    slides: [
      {
        id: 'slide_1',
        badge: 'Our Own Lab',
        title: 'Accurate testing, handled in our own lab',
        description:
          'Every sample is tested inside ClarityLab’s own facility, with no outside handoffs or delays.',
      },
      {
        id: 'slide_2',
        badge: 'Flexible Collection',
        title: 'Visit our centre or book home collection',
        description:
          'Pick a convenient date and time slot, and follow every step of your sample’s progress.',
      },
      {
        id: 'slide_3',
        badge: 'Verified Reports',
        title: 'Clear lab reports you can share anytime',
        description:
          'View pathologist-verified results with reference ranges and download a PDF to share with your doctor.',
      },
    ],
  },

  auth: {
    loginTitle: 'Sign in',
    loginSubtitle: 'Enter your mobile number to continue.',
    phoneLabel: 'Mobile Number',
    phonePlaceholder: 'Enter 10-digit mobile number',
    demoPickerLink: 'Use a demo account',
    demoPickerTitle: 'Choose a demo patient',
    demoPickerSubtitle: 'Sample accounts with preloaded bookings and reports',
    otpHeaderTitle: 'Verify your number',
    otpHeaderSubtitle: '6-digit code',
    otpHeading: 'Enter verification code',
    otpSentPrefix: 'Sent to',
    otpChangeNumber: 'Change',
    otpResendReady: 'Resend code',
    otpAutoFill: 'Fill demo code',
    otpSentToast: 'Demo verification code sent',
    loginSuccessToast: 'Signed in successfully',
    registerHeaderTitle: 'Your Profile',
    registerIntro:
      'Add your details once so your test bookings and lab reports show the right information.',
    registerPersonalHeading: 'Personal Details',
    registerAddressHeading: 'Home Collection Address (Optional)',
    registerAddressHelper: 'Used as your default address if you choose home sample collection.',
    registerSubmit: 'Save & Continue',
    registerSuccessToast: 'Your profile is ready',
  },

  home: {
    searchPlaceholder: 'Search tests, profiles, or conditions',
    heroBadge: 'Centre Visit & Home Collection',
    heroTitle: 'Book trusted diagnostic tests',
    heroDescription:
      'Save 10% automatically on 3 or more tests, with step-by-step sample tracking.',
    quickNav: {
      exploreTests: 'Explore Tests',
      myBookings: 'My Bookings',
      myReports: 'My Reports',
    },
    upcomingTitle: 'Upcoming Appointment',
    categoriesTitle: 'Test Categories',
    popularTitle: 'Popular Tests',
    recentReportTitle: 'Recent Lab Report',
    noReportsTitle: 'Your reports will appear here',
    noReportsDesc:
      'Once your test results are verified, you can view and download them here.',
  },

  tests: {
    title: 'Diagnostic Tests',
    searchPlaceholder: 'Search by test name, code, or condition',
    sortTitle: 'Sort Tests',
    emptyTitle: 'No matching tests found',
    emptyDesc: 'Try a different keyword or switch back to all categories.',
    resetFilters: 'Show All Tests',
    nonDiagnosticNotice:
      'Reference ranges are general adult guidelines for understanding only. Always discuss your verified report with your doctor.',
  },

  cart: {
    title: 'Selected Tests',
    emptyTitle: 'No tests selected yet',
    emptyDesc: 'Explore our diagnostic tests and add the ones you need to book a visit.',
    addMore: 'Add More Tests',
    clearTitle: 'Remove all selected tests?',
    clearDesc: 'You can add tests again anytime from the catalogue.',
    clearConfirm: 'Clear All',
    continueToBooking: 'Select Date & Time',
  },

  booking: {
    title: 'Book Appointment',
    steps: ['Collection', 'Date & Time', 'Patient Details'],
    collectionHeading: 'How should we collect your sample?',
    collectionSubheading: 'Visit our diagnostic centre or request a trained technician at home.',
    centreVisitTitle: 'Visit the centre',
    centreVisitDesc: 'Walk in at ClarityLab',
    homeCollectionTitle: 'Home collection',
    homeCollectionDesc: 'Technician visits your home',
    dateHeading: 'Select Date',
    slotHeading: 'Choose Time',
    patientHeading: 'Patient Details',
    patientSubheading: 'Prefilled from your profile. Edit if you are booking for someone else.',
    rebookingNote:
      'Need to change your slot later? You can cancel before sample collection and book a new time.',
  },

  checkout: {
    title: 'Review & Pay',
    subtitle: 'Booking Summary',
    demoNoticeTitle: 'Demo payment mode',
    demoNoticeBody:
      'No real money is charged. Confirming creates a sample booking and payment record for demonstration.',
    reviewHeading: 'Booking Summary',
    paymentHeading: 'Payment Method',
    confirmedTitle: 'Booking Confirmed',
    confirmedSubtitlePrefix: 'Your appointment is scheduled under booking',
    payAtCentreLabel: 'Pay at centre',
    paidDemoLabel: 'Paid (Demo)',
  },

  appointments: {
    title: 'My Bookings',
    subtitle: 'Follow your appointment and sample progress in our lab',
    emptyUpcomingTitle: "You don't have any appointments yet",
    emptyUpcomingDesc: 'Book a diagnostic test to get started.',
    emptyOtherDesc: 'No bookings found in this category.',
    cancelTitle: 'Cancel this booking?',
    cancelDesc:
      'Your time slot will be released. If you paid online in demo mode, a refund will be recorded.',
    cancelConfirm: 'Cancel Booking',
    keepBooking: 'Keep Booking',
    rescheduleNote:
      'To choose another time, cancel this booking before sample collection and schedule a new slot.',
  },

  reports: {
    title: 'My Reports',
    subtitle: 'Reports are shared after our pathologist checks and verifies your results',
    emptyTitle: 'Your reports will appear here',
    emptyDesc:
      'Once your test results are ready and verified, you can view and download them here.',
    lockedTitle: 'Your report is being verified',
    lockedDesc:
      'Our pathologist is checking your test results. You will be able to view and download the PDF as soon as verification finishes.',
    viewTimelineCta: 'Track Lab Progress',
  },

  notifications: {
    title: 'Notifications',
    markAllRead: 'Mark all read',
    emptyTitle: "You're all caught up",
    emptyDesc:
      'Updates on your appointments, sample tracking, and verified reports will appear here.',
  },

  profile: {
    title: 'Profile',
    logoutTitle: 'Log out of ClarityLab?',
    logoutDesc: 'Your bookings and verified reports will remain saved on this device.',
    logoutConfirm: 'Log Out',
    staySignedIn: 'Stay Signed In',
    preferencesTitle: 'Notification Preferences',
    preferencesSubtitle: 'Choose which updates you receive',
    supportTitle: 'Help & Support',
  },
} as const;
