/**
 * Game Sub interface strings: English, Persian and every other language.
 *
 * English is the chrome and the default; the Persian table is the same product
 * spoken in Persian. Any language in ./flow.js's UI_LANGUAGES can be chosen: a
 * language whose words are not written here is translated from the English
 * table by the Aigameria backend the first time it is chosen, and its words
 * are kept on this device; a language the backend cannot translate stays in
 * English and the ready screen says so. Keys are used by src/main.js,
 * src/subtitle/live.js and by data-i18n attributes in index.html.
 */
const STRINGS = {
  en: {
    tagline: 'Universal game translator',
    docTitle: 'petrosub',
    docDescription:
      'petrosub reads the game picture and shows the translated line: subtitles on this screen, in the language you chose.',
    liveSection: 'Live translation',
    brand: 'PETROSUB',
    mainMenu: 'Main menu',
    menuStart: 'START SESSION',
    menuShare: 'SHARE SCREEN',
    menuShot: 'READ SCREENSHOT',
    menuType: 'TYPE A LINE',
    menuHistory: 'HISTORY',
    menuOptions: 'DISPLAY & OPTIONS',
    menuExit: 'EXIT',
    menuNoteStart: 'Continue where you left off: your setup, then the live subtitle screen.',
    menuNoteShare: 'Share the game screen: the picture is read here and the line is translated.',
    menuNoteShot: 'Pick a screenshot of the game; its line is read and translated.',
    menuNoteType: 'Type one line from the game and translate it into your language.',
    menuNoteHistory: 'Every line translated in this session, with the backend that answered.',
    menuNoteOptions: 'The display window and the settings of PETROSUB.',
    menuNoteExit: 'Leave PETROSUB and return to Aigameria.',
    optionsDisplay: 'DISPLAY WINDOW',
    optionsSettings: 'SETTINGS',
    optionsBack: 'BACK TO MENU',
    optionsNoteDisplay: 'The pairing code and the second window that shows the lines.',
    optionsNoteSettings: 'Language, voice, game and music of PETROSUB.',
    optionsNoteBack: 'Return to the main menu.',
    musicLabel: 'Music',
    stepOf: 'Step {n} of {total}',
    askLanguage: 'Choose your language',
    hintLanguage: 'The application speaks this language. What the game says is chosen later.',
    languageNote: 'Any language can be chosen; a language the backend cannot translate reads English.',
    langBusy: 'Translating the application words…',
    langFallback:
      'The backend did not translate the application words for this language: the interface is in English.',
    askPlatform: 'Where do you play?',
    hintPlatform: 'The platform decides which connections this build can offer next.',
    askConnection: 'How do we see the game?',
    hintConnection: 'The game picture is read here; only the text leaves this device.',
    askTarget: 'What language should we translate into?',
    hintTarget: 'The game is translated into this language, independently of the interface.',
    askSubtitle: 'Where do you want to see the translation?',
    hintSubtitle: 'The subtitle is the screen. Everything else stays out of its way.',
    askVoice: 'Where do you want to hear it?',
    hintVoice: 'This choice is independent of where the subtitle appears.',
    readyTitle: 'You’re ready.',
    eyebrowReady: 'Ready',
    readyHint: 'The game keeps running. PETROSUB reads the picture and shows the line.',
    startTranslating: 'START TRANSLATING',
    editSetup: 'Edit setup',
    back: 'Back',
    next: 'Next',
    continue: 'Continue',
    close: 'Close',
    done: 'Done',
    searchPh: 'Search',
    searchEmpty: 'Nothing matches that.',
    groupWorks: 'Works on this device',
    groupUnavailable: 'Not possible from this page',
    guideOpen: 'Second-account guide',
    guideTitle: 'Play on a second account',
    guideLead:
      'Remote Play takes the controller as soon as you sign in with your main account. A second account only watches the picture, and the game stays in your hands.',
    guideStep1: 'Make a free account on playstation.com with another email.',
    guideStep2:
      'On the PS5, add it with Add User as a regular user, not a guest, and sign in once; Settings → System → Remote Play must be on.',
    guideStep3:
      'In Sony’s own Remote Play app, sign in with that second account and stream this PS5.',
    guideStep4:
      'Start the game with your main account on the PS5, then bring that picture here with Share this screen.',
    guideSafe: 'Your password never reaches this page: the sign-in happens in Sony’s own app.',
    stateWorks: 'works',
    stateSetup: 'needs setup',
    stateUnavailable: 'not here',
    summaryPlatform: 'Platform',
    summaryConnection: 'Connection',
    summaryTarget: 'Language',
    summarySubtitle: 'Subtitle',
    summaryVoice: 'Voice',
    ui_en: 'English',
    ui_fa: 'فارسی',
    platPs5: 'PlayStation 5',
    platPs4: 'PlayStation 4',
    platXbox: 'Xbox',
    platSwitch: 'Nintendo Switch',
    platPc: 'Windows PC',
    platMac: 'macOS',
    platAndroid: 'Android',
    platAndroidTv: 'Android TV',
    platCloud: 'Cloud gaming',
    platOther: 'Other device',
    connScreen: 'Share this screen',
    connScreenConsole: 'A mirrored console picture on this device, read every 2 seconds.',
    connScreenDesktop: 'The window the game runs in, read every 2 seconds.',
    connScreenMobile: 'This device’s own screen, read every 2 seconds.',
    connScreenTv: 'A picture already mirrored on this device.',
    connScreenCloud: 'The cloud player window on this device.',
    connScreenOther: 'A window on this device that already shows the game.',
    connShot: 'Read a screenshot',
    connPsn: 'PSN sign-in (Remote Play)',
    connPsnNote:
      'Sony gives a page no PSN sign-in, and Remote Play pairing is the console’s own protocol.',
    connShotConsole: 'Capture one frame of the console picture and pick it here.',
    connShotTv: 'Capture one frame of the TV picture and pick it here.',
    connConsoleLink: 'Link the console',
    connConsoleLinkNote: 'No console hands a page its video or audio.',
    connCaptureCard: 'Capture card',
    connCaptureCardNote: 'A capture card needs a native app; a page cannot open one.',
    connNoScreen: 'This browser has no screen capture; read a screenshot instead.',
    connNoImages: 'This browser cannot decode a picture.',
    outScreen: 'This screen',
    outScreenNote: 'Full screen, over the picture.',
    outSecond: 'A second window on this device',
    outSecondNote: 'The same lines in a window you can put on another display.',
    outSecondSetup: 'No local channel here; open this page in a second tab.',
    outTv: 'A TV, by mirroring this screen',
    outTvNote: 'Open the display window, then mirror this screen to the TV with AirPlay or Google Cast.',
    outRelay: 'Another device, on its own browser',
    outRelayNote: 'A page reaches only its own browser; that needs a relay.',
    voiceOff: 'Subtitles only',
    voiceOffNote: 'Nothing is spoken.',
    voiceDevice: 'This device’s speaker',
    voiceDeviceNote: 'The translated line is read aloud here.',
    voiceHeadphones: 'Headphones on this device',
    voiceHeadphonesNote: 'The same audio, routed by the device.',
    voiceDeviceSetup: 'Needs a voice for the target here, or a voice server address.',
    voiceOther: 'Another device',
    voiceOtherNote: 'A page cannot send its audio to another device.',
    liveNoPicture: 'No picture yet',
    liveIdleHint:
      'Share the game screen or pick a screenshot. Nothing is recorded, and no video leaves this device.',
    liveEmpty: 'Waiting for the first line…',
    liveSourceStopped: 'The source stopped sending lines.',
    livePause: 'Pause',
    liveResume: 'Resume',
    liveHistory: 'History',
    liveDisplay: 'Display',
    liveExit: 'Exit',
    liveSettings: 'Settings',
    liveShortHint: 'The picture stays on your screen; only the text leaves this device.',
    liveType: 'Type a line',
    liveTypeTitle: 'One line from the game',
    liveVoice: 'Voice input',
    liveVoiceStop: 'Stop recording',
    liveVoiceCancel: 'Cancel voice',
    liveCorrect: 'Correct',
    voiceListening: 'Recording your voice… Tap Stop recording.',
    voiceWait: 'Listening to your recording…',
    voiceCancel: 'Voice cancelled.',
    voiceDenied: 'Microphone permission was denied. Allow it to speak a line.',
    voiceMissing: 'No microphone was found on this device.',
    voiceBusy: 'The microphone is in use by another app or could not be read.',
    voiceRecorder: 'This browser cannot record audio.',
    voiceSecure: 'Microphone recording needs https or localhost.',
    voiceUnsupported: 'This browser has no microphone recording.',
    voiceEmpty: 'Nothing was said in the recording.',
    voiceFail: 'The voice could not be heard; try again.',
    correctTitle: 'Correct the translation',
    correctSource: 'Original line',
    correctTarget: 'Your correction',
    correctSave: 'Save correction',
    correctReset: 'Remove correction',
    correctSaved: 'Correction saved for this line.',
    correctResetDone: 'Correction removed; the next translation uses the backend.',
    correctEmpty: 'Write the corrected line first.',
    installIosNote:
      'On iPhone: tap Share, then Add to Home Screen. It then opens full screen, without the browser.',
    statusReady: 'READY',
    statusConnecting: 'CONNECTING',
    statusListening: 'LISTENING',
    statusTranslating: 'TRANSLATING',
    statusPaused: 'PAUSED',
    statusOffline: 'OFFLINE',
    statusUnsupported: 'UNSUPPORTED',
    statusError: 'ERROR',
    historyTitle: 'Dialogue history',
    historyEmpty: 'Nothing translated yet.',
    historyClear: 'Clear',
    displayTitle: 'Second display',
    displayNote: 'Open the address below on this device: it shows these lines full screen.',
    displayMirrorNote:
      'Mirror this screen to the TV with AirPlay or Google Cast: the TV shows the display window.',
    displayOpen: 'Open display',
    displayCode: 'Pairing code',
    settingsTitle: 'Settings',
    setTextLang: 'Text on screen',
    setTarget: 'Translation language',
    setSize: 'Subtitle size',
    setVoice: 'Spoken translation',
    setVoiceInput: 'Voice input language',
    voiceInputEn: 'English (microphone)',
    voiceInputFa: 'Persian (microphone)',
    setSound: 'Music',
    setGame: 'Game',
    setClear: 'Clear local data',
    setCleared: 'Cleared. Setup and preferences are gone; reload to start again.',
    setWorks: 'What works here',
    soundOn: 'Music on',
    soundOff: 'Music off',
    volume: 'Music volume',
    gameSearch: 'Search all games',
    gameSearchPh: 'Type a game title',
    gameCount: '{n} of {total} games',
    gameEmpty: 'No game matches that title. Clear the search to see all games.',
    gameLoading: 'Reading the games from the Aigameria server…',
    gameLoadFail: 'The Aigameria server did not answer with the games; the list is empty.',
    gameNone: 'Not chosen',
    ocrEng: 'English',
    ocrJpn: 'Japanese',
    ocrKor: 'Korean',
    ocrChi: 'Chinese (simplified)',
    ocrRus: 'Russian',
    ocrAra: 'Arabic',
    ocrFas: 'Persian',
    ocrDeu: 'German',
    ocrFra: 'French',
    ocrSpa: 'Spanish',
    aa: 'Subtitle size',
    sizeS: 'Small',
    sizeM: 'Medium',
    sizeL: 'Large',
    trLabel: 'One English line from the game',
    trPh: 'Type or paste one line',
    trRun: 'Translate',
    trSpeak: 'Speak',
    trBusy: 'Translating…',
    trEmpty: 'Type a line first.',
    trTooLong: 'This line is too long. Keep it under 500 bytes.',
    trFail: 'The Aigameria backend did not answer. Check the connection and try again.',
    trQuota: 'The translation limit was reached for now. Try again later.',
    trBlocked: 'The Aigameria backend refused that line. Try again in a moment.',
    trOffline: 'No connection: the line is queued and will be translated when the connection returns.',
    trQueued: '{n} line(s) queued until the connection returns.',
    trRecovered: '{n} queued line(s) recovered.',
    trViaBackend: 'Translated by the Aigameria backend.',
    ttsFail: 'The voice server did not return audio, so nothing was spoken.',
    trNoVoice: 'No voice for this language was found on this device, so nothing was spoken.',
    trNoSpeech: 'Speech is not available in this browser.',
    subShare: 'Share screen',
    subStop: 'Stop reading',
    subFile: 'Read a screenshot',
    subIdle: 'Nothing is being read yet.',
    subDeny: 'Screen sharing was refused or closed.',
    subNativeNote:
      'Recording this screen. Open the game in Remote Play (or the Xbox app): every new line shows here and over the game.',
    subSecure: 'Screen capture needs https or localhost.',
    subOcrLoading: 'Loading the OCR engine; the first use downloads it.',
    subOcrFail: 'The OCR engine did not load. Check the connection and try again.',
    subNoText: 'No text was found in that frame.',
    subSame: 'The same lines are still on screen.',
    subRead: '{n} new line translated in {ms} ms.',
    subEmpty: 'No subtitle yet.',
    subImageFail: 'That image could not be read.',
    subDisplayBlocked: 'The display window was blocked. Allow pop-ups for this page.',
    subLineFail: 'Translation failed for this line.',
    subWaiting: 'Waiting for the subtitle source…',
    subNoChannel:
      'This browser cannot open the local channel. Open the display in the same browser.',
    capsTitle: 'What works on this device',
    subCapsReady: 'works',
    subCapsSetup: 'needs setup',
    subCapsUnsupported: 'not possible',
    capScreen: 'Screen capture',
    capImage: 'A screenshot you pick',
    capOcr: 'OCR engine (Tesseract, WASM)',
    capTranslate: 'Translation',
    capSubtitles: 'Subtitles on this screen',
    capDisplay: 'A second window on this device',
    capRelay: 'Subtitles on another device',
    capOverlay: 'Overlay over another app',
    capGameAudio: 'Game audio capture',
    capTvClient: 'Android TV client',
    capTts: 'Spoken translation',
    capPsn: 'PSN sign-in (Remote Play, a second account)'
  },
  fa: {
    tagline: 'مترجم همه‌کارهٔ بازی',
    docTitle: 'پتروساب',
    docDescription:
      'پتروساب تصویر بازی را می‌خواند و خط ترجمه‌شده را نشان می‌دهد: زیرنویس روی همین صفحه، به زبانی که انتخاب کردید.',
    liveSection: 'ترجمهٔ زنده',
    brand: 'پتروساب',
    mainMenu: 'منوی اصلی',
    menuStart: 'شروع جلسه',
    menuShare: 'اشتراک صفحه',
    menuShot: 'خواندن تصویر',
    menuType: 'تایپ یک جمله',
    menuHistory: 'تاریخچه',
    menuOptions: 'نمایشگر و تنظیمات',
    menuExit: 'خروج',
    menuNoteStart: 'از همان‌جا که بودید ادامه دهید: راه‌اندازی شما، بعد صفحهٔ زیرنویس زنده.',
    menuNoteShare: 'صفحهٔ بازی را به اشتراک بگذارید: تصویر اینجا خوانده و خط ترجمه می‌شود.',
    menuNoteShot: 'یک تصویر از بازی انتخاب کنید؛ خطش خوانده و ترجمه می‌شود.',
    menuNoteType: 'یک جمله از بازی را تایپ کنید و به زبانتان ترجمه کنید.',
    menuNoteHistory: 'هر خطی که در این جلسه ترجمه شد، با بکی که پاسخ داد.',
    menuNoteOptions: 'پنجرهٔ نمایشگر و تنظیمات پتروساب.',
    menuNoteExit: 'از پتروساب بیرون بروید و به Aigameria برگردید.',
    optionsDisplay: 'پنجرهٔ نمایشگر',
    optionsSettings: 'تنظیمات',
    optionsBack: 'بازگشت به منو',
    optionsNoteDisplay: 'کد جفت‌سازی و پنجرهٔ دومی که خطوط را نشان می‌دهد.',
    optionsNoteSettings: 'زبان، صدا، بازی و موسیقی پتروساب.',
    optionsNoteBack: 'بازگشت به منوی اصلی.',
    musicLabel: 'موسیقی',
    stepOf: 'گام {n} از {total}',
    askLanguage: 'زبان خود را انتخاب کنید',
    hintLanguage: 'برنامه با این زبان حرف می‌زند. زبان خود بازی در گام بعدی انتخاب می‌شود.',
    languageNote: 'هر زبانی را می‌شود انتخاب کرد؛ زبانی را که بک ترجمه نکند، انگلیسی می‌خواند.',
    langBusy: 'واژه‌های برنامه در حال ترجمه…',
    langFallback:
      'بک واژه‌های برنامه را برای این زبان ترجمه نکرد: رابط کاربری انگلیسی است.',
    askPlatform: 'کجا بازی می‌کنید؟',
    hintPlatform: 'پلتفرم تعیین می‌کند که کدام روش‌های اتصال پیشنهاد شوند.',
    askConnection: 'تصویر بازی را چطور ببینیم؟',
    hintConnection: 'تصویر بازی روی همین دستگاه خوانده می‌شود؛ فقط متن از دستگاه بیرون می‌رود.',
    askTarget: 'ترجمه به چه زبانی باشد؟',
    hintTarget: 'بازی به این زبان ترجمه می‌شود، مستقل از زبان برنامه.',
    askSubtitle: 'زیرنویس را کجا ببینید؟',
    hintSubtitle: 'زیرنویس، خودِ صفحه است؛ بقیه سر راه آن نمی‌ایستند.',
    askVoice: 'صدا را کجا بشنوید؟',
    hintVoice: 'این انتخاب از جای زیرنویس جدا است.',
    readyTitle: 'آماده‌اید.',
    eyebrowReady: 'آماده',
    readyHint: 'بازی به کار خود ادامه می‌دهد. پتروساب تصویر را می‌خواند و خط را نشان می‌دهد.',
    startTranslating: 'شروع ترجمه',
    editSetup: 'ویرایش راه‌اندازی',
    back: 'قبلی',
    next: 'بعدی',
    continue: 'ادامه',
    close: 'بستن',
    done: 'پایان',
    searchPh: 'جست‌وجو',
    searchEmpty: 'چیزی با این نام پیدا نشد.',
    groupWorks: 'روی این دستگاه کار می‌کند',
    groupUnavailable: 'از این صفحه ممکن نیست',
    guideOpen: 'راهنمای اکانت دوم',
    guideTitle: 'با اکانت دوم بازی کنید',
    guideLead:
      'اگر با اکانت اصلی وارد شوید، Remote Play کنترلر را از شما می‌گیرد. اکانت دوم فقط تصویر را می‌بیند و بازی در دست خودتان می‌ماند.',
    guideStep1: 'در playstation.com با ایمیل دیگر یک اکانت مجانی بسازید.',
    guideStep2:
      'روی PS5 آن را با Add User به‌عنوان کاربر معمولی (نه مهمان) اضافه کنید و یک بار وارد شوید؛ Settings → System → Remote Play باید روشن باشد.',
    guideStep3: 'در اپ Remote Play خود سونی با همان اکانت دوم وارد شوید و این PS5 را پخش کنید.',
    guideStep4:
      'بازی را با اکانت اصلی روی PS5 شروع کنید، بعد همان تصویر را با Share this screen به اینجا بیاورید.',
    guideSafe: 'رمز شما هرگز به این صفحه نمی‌رسد: ورود در اپ خود سونی انجام می‌شود.',
    stateWorks: 'کار می‌کند',
    stateSetup: 'نیازمند راه‌اندازی',
    stateUnavailable: 'ممکن نیست',
    summaryPlatform: 'پلتفرم',
    summaryConnection: 'اتصال',
    summaryTarget: 'زبان',
    summarySubtitle: 'زیرنویس',
    summaryVoice: 'صدا',
    ui_en: 'English',
    ui_fa: 'فارسی',
    platPs5: 'PlayStation 5',
    platPs4: 'PlayStation 4',
    platXbox: 'Xbox',
    platSwitch: 'Nintendo Switch',
    platPc: 'رایانهٔ ویندوز',
    platMac: 'macOS',
    platAndroid: 'اندروید',
    platAndroidTv: 'اندروید TV',
    platCloud: 'بازی ابری',
    platOther: 'دستگاه دیگر',
    connScreen: 'این صفحه را به اشتراک بگذار',
    connScreenConsole: 'تصویر آینه‌شدهٔ کنسول روی این دستگاه، هر ۲ ثانیه خوانده می‌شود.',
    connScreenDesktop: 'پنجره‌ای که بازی در آن اجرا می‌شود، هر ۲ ثانیه خوانده می‌شود.',
    connScreenMobile: 'صفحهٔ همین دستگاه، هر ۲ ثانیه خوانده می‌شود.',
    connScreenTv: 'تصویری که از قبل روی این دستگاه آینه شده است.',
    connScreenCloud: 'پنجرهٔ پخش ابری روی این دستگاه.',
    connScreenOther: 'پنجره‌ای روی این دستگاه که بازی را نشان می‌دهد.',
    connShot: 'خواندن یک تصویر',
    connPsn: 'ورود PSN (Remote Play)',
    connPsnNote:
      'سونی به یک صفحه ورود PSN نمی‌دهد و جفت‌سازی Remote Play پروتکل خود کنسول است.',
    connShotConsole: 'یک فریم از تصویر کنسول بگیرید و اینجا انتخاب کنید.',
    connShotTv: 'یک فریم از تصویر تلویزیون بگیرید و اینجا انتخاب کنید.',
    connConsoleLink: 'اتصال به کنسول',
    connConsoleLinkNote: 'هیچ کنسولی تصویر یا صدایش را به یک صفحه نمی‌دهد.',
    connCaptureCard: 'کارت کپچر',
    connCaptureCardNote: 'کارت کپچر به اپ بومی نیاز دارد؛ یک صفحه نمی‌تواند آن را باز کند.',
    connNoScreen: 'این مرورگر ضبط صفحه ندارد؛ به‌جایش یک تصویر بخوانید.',
    connNoImages: 'این مرورگر نمی‌تواند تصویر را بخواند.',
    outScreen: 'همین صفحه',
    outScreenNote: 'تمام صفحه، روی تصویر.',
    outSecond: 'پنجرهٔ دوم روی همین دستگاه',
    outSecondNote: 'همان خطوط در پنجره‌ای که می‌توانید روی نمایشگر دیگری بگذارید.',
    outSecondSetup: 'این مرورگر کانال محلی ندارد؛ صفحه را در زبانهٔ دومی باز کنید.',
    outTv: 'تلویزیون، با آینه‌کردن صفحه',
    outTvNote: 'پنجرهٔ نمایشگر را باز کنید و این صفحه را با AirPlay یا Google Cast روی تلویزیون آینه کنید.',
    outRelay: 'دستگاه دیگر، با مرورگر خودش',
    outRelayNote: 'یک صفحه فقط پنجره‌های مرورگر خودش را می‌بیند؛ رله لازم است.',
    voiceOff: 'فقط زیرنویس',
    voiceOffNote: 'چیزی خوانده نمی‌شود.',
    voiceDevice: 'بلندگوی همین دستگاه',
    voiceDeviceNote: 'خط ترجمه همین‌جا با صدا خوانده می‌شود.',
    voiceHeadphones: 'هدفون روی همین دستگاه',
    voiceHeadphonesNote: 'همان صدا، با مسیریابی خود دستگاه.',
    voiceDeviceSetup: 'به صدای این زبان روی این دستگاه یا نشانی سرور صدا نیاز دارد.',
    voiceOther: 'دستگاه دیگر',
    voiceOtherNote: 'یک صفحه نمی‌تواند صدایش را به دستگاه دیگری بفرستد.',
    liveNoPicture: 'هنوز تصویری نیست',
    liveIdleHint:
      'صفحهٔ بازی را به اشتراک بگذارید یا یک تصویر انتخاب کنید. چیزی ضبط نمی‌شود و تصویری از این دستگاه بیرون نمی‌رود.',
    liveEmpty: 'در انتظار اولین خط…',
    liveSourceStopped: 'منبع، فرستادن خطوط را متوقف کرد.',
    livePause: 'توقف',
    liveResume: 'ادامه',
    liveHistory: 'تاریخچه',
    liveDisplay: 'نمایشگر',
    liveExit: 'خروج',
    liveSettings: 'تنظیمات',
    liveShortHint: 'تصویر روی صفحهٔ شما می‌ماند؛ فقط متن از دستگاه بیرون می‌رود.',
    liveType: 'تایپ یک جمله',
    liveTypeTitle: 'یک جمله از بازی',
    liveVoice: 'ورودی صدا',
    liveVoiceStop: 'پایان ضبط',
    liveVoiceCancel: 'لغو صدا',
    liveCorrect: 'اصلاح',
    voiceListening: 'صدای شما ضبط می‌شود… پایان ضبط را بزنید.',
    voiceWait: 'به ضبط شما گوش داده می‌شود…',
    voiceCancel: 'صدا لغو شد.',
    voiceDenied: 'اجازهٔ میکروفون رد شد. برای گفتن یک خط اجازه دهید.',
    voiceMissing: 'میکروفونی روی این دستگاه پیدا نشد.',
    voiceBusy: 'میکروفون در برنامهٔ دیگری است یا خوانده نشد.',
    voiceRecorder: 'این مرورگر نمی‌تواند صدا ضبط کند.',
    voiceSecure: 'ضبط صدا به https یا localhost نیاز دارد.',
    voiceUnsupported: 'این مرورگر ضبط میکروفون ندارد.',
    voiceEmpty: 'در ضبط چیزی گفته نشد.',
    voiceFail: 'صدا شنیده نشد؛ دوباره امتحان کنید.',
    correctTitle: 'اصلاح ترجمه',
    correctSource: 'خط اصلی',
    correctTarget: 'اصلاح شما',
    correctSave: 'ذخیرهٔ اصلاح',
    correctReset: 'حذف اصلاح',
    correctSaved: 'اصلاح برای این خط ذخیره شد.',
    correctResetDone: 'اصلاح حذف شد؛ ترجمهٔ بعدی از بک‌اند استفاده می‌کند.',
    correctEmpty: 'اول متن اصلاح‌شده را بنویسید.',
    installIosNote:
      'روی آیفون: Share را بزنید و بعد Add to Home Screen. برنامه تمام‌صفحه و بدون مرورگر باز می‌شود.',
    statusReady: 'آماده',
    statusConnecting: 'در حال اتصال',
    statusListening: 'در حال خواندن',
    statusTranslating: 'در حال ترجمه',
    statusPaused: 'متوقف',
    statusOffline: 'بی‌اتصال',
    statusUnsupported: 'پشتیبانی نمی‌شود',
    statusError: 'خطا',
    historyTitle: 'تاریخچهٔ گفت‌وگو',
    historyEmpty: 'هنوز چیزی ترجمه نشده است.',
    historyClear: 'پاک کردن',
    displayTitle: 'نمایشگر دوم',
    displayNote: 'نشانی زیر را روی این دستگاه باز کنید: خطوط را تمام‌صفحه نشان می‌دهد.',
    displayMirrorNote:
      'این صفحه را با AirPlay یا Google Cast روی تلویزیون آینه کنید: تلویزیون پنجرهٔ نمایشگر را نشان می‌دهد.',
    displayOpen: 'باز کردن نمایشگر',
    displayCode: 'کد جفت‌سازی',
    settingsTitle: 'تنظیمات',
    setTextLang: 'متن روی صفحه',
    setTarget: 'زبان ترجمه',
    setSize: 'اندازهٔ زیرنویس',
    setVoice: 'ترجمهٔ صوتی',
    setVoiceInput: 'زبان ورودی صدا',
    voiceInputEn: 'انگلیسی (میکروفون)',
    voiceInputFa: 'فارسی (میکروفون)',
    setSound: 'موسیقی',
    setGame: 'بازی',
    setClear: 'پاک کردن داده‌های محلی',
    setCleared: 'پاک شد. راه‌اندازی و ترجیح‌ها رفت؛ برای شروع دوباره صفحه را نو کنید.',
    setWorks: 'چه چیزی اینجا کار می‌کند',
    soundOn: 'موسیقی روشن',
    soundOff: 'موسیقی خاموش',
    volume: 'بلندی موسیقی',
    gameSearch: 'جست‌وجو در همهٔ بازی‌ها',
    gameSearchPh: 'نام بازی را تایپ کنید',
    gameCount: '{n} از {total} بازی',
    gameEmpty: 'هیچ بازی‌ای با این نام پیدا نشد. جست‌وجو را پاک کنید تا همه دیده شوند.',
    gameLoading: 'بازی‌ها از سرور Aigameria خوانده می‌شوند…',
    gameLoadFail: 'سرور Aigameria فهرست بازی‌ها را برنگرداند؛ فهرست خالی است.',
    gameNone: 'انتخاب نشده',
    ocrEng: 'انگلیسی',
    ocrJpn: 'ژاپنی',
    ocrKor: 'کره‌ای',
    ocrChi: 'چینی (ساده)',
    ocrRus: 'روسی',
    ocrAra: 'عربی',
    ocrFas: 'فارسی',
    ocrDeu: 'آلمانی',
    ocrFra: 'فرانسوی',
    ocrSpa: 'اسپانیایی',
    aa: 'اندازهٔ زیرنویس',
    sizeS: 'کوچک',
    sizeM: 'متوسط',
    sizeL: 'بزرگ',
    trLabel: 'یک جملهٔ انگلیسی از بازی',
    trPh: 'یک جمله را تایپ یا اینجا بگذارید',
    trRun: 'ترجمه',
    trSpeak: 'خواندن',
    trBusy: 'در حال ترجمه…',
    trEmpty: 'ابتدا یک جمله تایپ کنید.',
    trTooLong: 'این جمله خیلی طولانی است. کمتر از ۵۰۰ بایت نگه دارید.',
    trFail: 'بک Aigameria پاسخ نداد. اتصال را بررسی کنید و دوباره امتحان کنید.',
    trQuota: 'سقف ترجمه فعلاً پر شده است. بعداً دوباره امتحان کنید.',
    trBlocked: 'بک Aigameria آن جمله را رد کرد. لحظه‌ای بعد دوباره امتحان کنید.',
    trOffline: 'اتصال نیست: خط در صف می‌ماند و با برگشتن اتصال ترجمه می‌شود.',
    trQueued: '{n} خط تا برگشتن اتصال در صف است.',
    trRecovered: '{n} خط صف‌شده بازیابی شد.',
    trViaBackend: 'ترجمه از بک Aigameria.',
    ttsFail: 'سرور صدا فایلی برنگرداند، پس چیزی خوانده نشد.',
    trNoVoice: 'صدای این زبان روی این دستگاه پیدا نشد، پس چیزی خوانده نشد.',
    trNoSpeech: 'خواندن با صدا در این مرورگر در دسترس نیست.',
    subShare: 'اشتراک صفحه',
    subStop: 'توقف خواندن',
    subFile: 'خواندن یک تصویر',
    subIdle: 'هنوز چیزی خوانده نمی‌شود.',
    subDeny: 'اشتراک صفحه رد شد یا بسته شد.',
    subNativeNote:
      'در حال ضبط همین صفحه. بازی را در Remote Play (یا اپ Xbox) باز کنید: هر خط تازه اینجا و روی تصویر بازی نشان داده می‌شود.',
    subSecure: 'ضبط تصویر به https یا localhost نیاز دارد.',
    subOcrLoading: 'موتور OCR بارگذاری می‌شود؛ بار اول دانلود می‌شود.',
    subOcrFail: 'موتور OCR بارگذاری نشد. اتصال را بررسی کنید و دوباره امتحان کنید.',
    subNoText: 'در آن تصویر متنی پیدا نشد.',
    subSame: 'همان خطوط هنوز روی صفحه هستند.',
    subRead: '{n} خط تازه در {ms} میلی‌ثانیه ترجمه شد.',
    subEmpty: 'هنوز زیرنویسی نیست.',
    subImageFail: 'آن تصویر خوانده نشد.',
    subDisplayBlocked: 'پنجرهٔ نمایشگر باز نشد. پنجره‌های بازشو را برای این صفحه اجازه دهید.',
    subLineFail: 'ترجمهٔ این خط انجام نشد.',
    subWaiting: 'در انتظار منبع زیرنویس…',
    subNoChannel: 'این مرورگر کانال محلی را باز نمی‌کند. نمایشگر را در همان مرورگر باز کنید.',
    capsTitle: 'چه چیزی روی این دستگاه کار می‌کند',
    subCapsReady: 'کار می‌کند',
    subCapsSetup: 'نیاز به تنظیم',
    subCapsUnsupported: 'ممکن نیست',
    capScreen: 'ضبط صفحه',
    capImage: 'تصویری که انتخاب می‌کنید',
    capOcr: 'موتور OCR (Tesseract، WASM)',
    capTranslate: 'ترجمه',
    capSubtitles: 'زیرنویس روی این صفحه',
    capDisplay: 'پنجرهٔ دوم روی این دستگاه',
    capRelay: 'زیرنویس روی دستگاه دیگر',
    capOverlay: 'نمایش روی اپ دیگر',
    capGameAudio: 'ضبط صدای بازی',
    capTvClient: 'اپ اندروید TV',
    capTts: 'ترجمهٔ صوتی',
    capPsn: 'ورود PSN (Remote Play، حساب دوم)'
  }
};

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
/* Right-to-left scripts: the interface and the subtitle lines in these. */
const RTL = new Set(['ar', 'dv', 'fa', 'he', 'ku', 'ps', 'sd', 'ug', 'ur', 'yi']);
const WORDS_KEY = 'petrosub.words.';
let current = 'en';

/** Accepts any language code; its table, when one is written, is used. */
export function setLang(lang) {
  current = String(lang || 'en').toLowerCase() || 'en';
}

/** The interface language in use, which decides the direction of the page. */
export function lang() {
  return current;
}

/** The direction of the interface: an RTL language is written right to left. */
export function langDir(language = current) {
  return RTL.has(String(language || '').toLowerCase()) ? 'rtl' : 'ltr';
}

/** True when this language's interface words are written on this device. */
export function hasWords(language) {
  return Object.prototype.hasOwnProperty.call(STRINGS, String(language || '').toLowerCase());
}

/** The English table's keys and words, in order, for the backend to translate. */
export function englishKeys() {
  return Object.keys(STRINGS.en);
}

export function englishWords() {
  return Object.keys(STRINGS.en).map((key) => STRINGS.en[key]);
}

/**
 * Keeps the backend's translated words for one language: the array is in the
 * same order as `englishKeys()`. A shorter or longer answer, or one with an
 * empty string where English has words, is refused rather than filled in.
 */
export function adoptWords(language, translated) {
  const code = String(language || '').toLowerCase();
  const keys = Object.keys(STRINGS.en);
  if (!code || !Array.isArray(translated) || translated.length !== keys.length) return false;
  if (translated.some((word) => typeof word !== 'string' || !word.trim())) return false;
  const table = {};
  keys.forEach((key, index) => {
    table[key] = translated[index].trim();
  });
  STRINGS[code] = table;
  try {
    localStorage.setItem(WORDS_KEY + code, JSON.stringify(table));
  } catch (error) {
    /* storage off: the words stay for this visit only */
  }
  return true;
}

/** Reads the words kept for one language from an earlier visit. */
export function restoreWords(language) {
  const code = String(language || '').toLowerCase();
  if (!code || code === 'en' || hasWords(code)) return;
  try {
    const saved = JSON.parse(localStorage.getItem(WORDS_KEY + code) || 'null');
    if (!saved || typeof saved !== 'object') return;
    const table = {};
    let found = 0;
    Object.keys(STRINGS.en).forEach((key) => {
      const word = typeof saved[key] === 'string' ? saved[key].trim() : '';
      if (word) found += 1;
      table[key] = word || STRINGS.en[key];
    });
    if (found) STRINGS[code] = table;
  } catch (error) {
    /* nothing readable was kept on this device */
  }
}

/** Looks up a string in the current language; {name} placeholders take vars. */
export function t(key, vars = {}) {
  const table = STRINGS[current] || STRINGS.en;
  let text = table[key] ?? STRINGS.en[key] ?? key;
  for (const [name, value] of Object.entries(vars)) {
    const shown = current === 'fa' ? String(value).replace(/\d/g, (d) => FA_DIGITS[d]) : String(value);
    text = text.split(`{${name}}`).join(shown);
  }
  return text;
}

/** Writes translated text into every element marked with a data-i18n attribute. */
export function applyTranslations(root) {
  root.querySelectorAll('[data-i18n]').forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-ph]').forEach((node) => {
    node.placeholder = t(node.dataset.i18nPh);
  });
  root.querySelectorAll('[data-i18n-label]').forEach((node) => {
    node.setAttribute('aria-label', t(node.dataset.i18nLabel));
  });
  root.querySelectorAll('[data-i18n-content]').forEach((node) => {
    node.setAttribute('content', t(node.dataset.i18nContent));
  });
}
