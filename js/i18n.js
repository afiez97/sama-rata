// English + Bahasa Melayu (Malaysia). The chosen language is a per-browser
// preference kept in localStorage; the first visit follows the browser's
// language (Malay → ms, anything else → en).
const STORAGE_KEY = 'sama_rata_lang';
export const LANGS = ['en', 'ms'];

const DICT = {
  en: {
    'app.tagline': 'Split trip costs fairly with your group. No sign‑up, just a link.',
    'start.title': 'Start a trip',
    'start.name': 'Trip name',
    'start.namePh': 'e.g. Langkawi 2026',
    'start.currency': 'Currency',
    'start.create': 'Create trip',
    'start.or': 'or',
    'start.joinLabel': 'Have a trip code?',
    'start.join': 'Join trip',
    'start.codeError': 'Enter the 4-digit trip code.',
    'start.yourTrips': 'Your trips',
    'start.removeTrip': 'Remove {name} from your trips',
    'start.code': 'code {code}',
    'start.myTrip': 'My Trip',

    'install.button': 'Install app',
    'install.ios': 'Tap the Share icon, then "Add to Home Screen".',
    'install.unavailable': 'Look for "Install App" or "Add to Home Screen" in your browser menu.',
    'install.banner': 'Install Sama Rata for one-tap access next time.',
    'install.bannerIos': 'Add Sama Rata to your Home Screen: tap Share, then "Add to Home Screen".',
    'install.install': 'Install',

    'notFound.title': 'Trip not found',
    'notFound.body': "This link doesn't match a trip we know about. It may have been reset, or the link may be incomplete.",
    'notFound.cta': 'Start a new trip',

    'common.dismiss': 'Dismiss',
    'common.close': 'Close',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.copied': 'Copied!',
    'common.copyFailed': 'Copy failed',
    'common.removed': 'removed',
    'common.you': 'You',
    'common.youObj': 'you',
    'common.and': 'and',
    'common.back': 'Back',
    'common.refresh': 'Refresh',
    'common.language': 'Language',

    'trip.code': 'Trip code {code}',
    'trip.people.one': '1 person',
    'trip.people.other': '{n} people',
    'trip.total': 'Total {amount}',
    'trip.invite': 'Invite friends',

    'nav.label': 'Main navigation',
    'nav.summary': 'Summary',
    'nav.expenses': 'Expenses',
    'nav.add': 'Add expense',
    'nav.members': 'Members',
    'nav.settings': 'Settings',

    'summary.noMembersTitle': 'Add your group first',
    'summary.noMembersBody': 'Add everyone on the trip, then log who paid for what.',
    'summary.noMembersCta': 'Add members',
    'summary.whoTitle': 'Who are you?',
    'summary.whoBody': 'Pick your name to see what you owe, and to whom.',
    'summary.whoCta': 'Pick my name',

    'hero.label': 'Your status',
    'hero.youAre': 'You ({name})',
    'hero.owe': 'You owe',
    'hero.getBack': 'You get back',
    'hero.settled': "You're all square",
    'hero.settledBody': "You don't owe anyone and nobody owes you.",
    'hero.payTo': 'Pay {name}',
    'hero.payToSub': 'Bank transfer or cash',
    'hero.from': 'From {name}',
    'hero.fromSub': '{name} will pay you',
    'hero.markPaid': "I've paid",
    'hero.undo': 'Undo',
    'hero.paidNote': "You've marked this as paid",
    'level.owe': 'Owe',
    'level.even': 'Even',
    'level.get': 'Get back',
    'hero.why': 'Why?',
    'hero.noExpensesTitle': 'No expenses yet',
    'hero.noExpensesBody': 'Tap + to log the first one. Balances show up here.',

    'transfers.title': 'Who pays whom',
    'transfers.progress': '{done} / {total} done',
    'transfers.row': '{from} pays {to}',
    'transfers.rowYouPay': 'You pay {to}',
    'transfers.rowPaysYou': '{from} pays you',
    'transfers.pending': 'Not paid yet',
    'transfers.yourTurn': 'Your turn',
    'transfers.done': 'Done',
    'transfers.mark': 'Mark {from} as paid',
    'transfers.unmark': 'Mark {from} as not paid',
    'transfers.note': 'Worked out so the group makes as few transfers as possible.',
    'transfers.none': 'Everyone is settled up. No transfers needed.',

    'balances.title': "Each person's balance",
    'balances.receive': 'Gets back',
    'balances.pay': 'Owes',
    'balances.settled': 'Settled',
    'balances.details': "See how {name}'s balance is worked out",

    'expenses.title': 'Expenses',
    'expenses.count.one': '1 item',
    'expenses.count.other': '{n} items',
    'expenses.myPaid': 'Money you paid',
    'expenses.myShare': 'Your share',
    'filter.label': 'Filter expenses',
    'filter.all': 'All',
    'filter.mine': 'I paid',
    'filter.involved': 'Involves me',
    'expenses.paidBy': '{name} paid',
    'expenses.youPaid': 'You paid',
    'expenses.splitAll': 'split by everyone ({n})',
    'expenses.splitN': 'split by {n}',
    'expenses.splitOne': 'for {name} only',
    'expenses.yourShare': 'Your share {amount}',
    'expenses.owedToYou': 'Others owe you {amount}',
    'expenses.notInvolved': 'Not involved',
    'expenses.receipt': 'Receipt',
    'expenses.viewReceipt': 'View receipt: {desc}',
    'expenses.edit': 'Edit {desc}',
    'expenses.empty': 'No expenses yet. Tap + to add one.',
    'expenses.emptyFilter': 'Nothing matches this filter.',
    'date.today': 'Today',
    'date.yesterday': 'Yesterday',

    'members.title': 'Members',
    'members.addLabel': 'New member name',
    'members.addPh': 'Add a name',
    'members.add': 'Add',
    'members.remove': 'Remove {name}',
    'members.confirmRemove': 'Remove {name} from the trip?',
    'members.removeYes': 'Remove',
    'members.empty': 'No members yet. Add the first one.',
    'members.removedNote': 'Removed members who already had expenses stay in the totals, so the math stays correct.',
    'members.removedTitle': 'Removed',

    'sheet.addTitle': 'Add expense',
    'sheet.editTitle': 'Edit expense',
    'sheet.amount': 'How much?',
    'sheet.desc': 'What for?',
    'sheet.descPh': 'e.g. Seafood dinner',
    'sheet.category': 'Category',
    'sheet.payer': 'Whose money?',
    'sheet.payerHint': '(pick one)',
    'sheet.split': 'Split with whom?',
    'sheet.selectAll': 'Everyone',
    'sheet.splitError': 'Pick at least one person to split with.',
    'sheet.amountError': 'Enter an amount above zero.',
    'sheet.descError': 'Say what this was for.',
    'sheet.payerError': 'Pick who paid.',
    'sheet.needMembers': 'Add members before logging an expense.',
    'sheet.previewOwe': '{payer} paid {total}. {names} each owe {to} {share}.',
    'sheet.previewSelf': '{payer} paid {total} just for themselves. Nobody owes anything.',
    'sheet.previewSelfYou': 'You paid {total} just for yourself. Nobody owes anything.',
    'sheet.receipt': 'Snap receipt',
    'sheet.optional': '(optional)',
    'sheet.receiptChosen': 'Receipt photo ready',
    'sheet.receiptCurrent': 'Current receipt',
    'sheet.receiptRemove': 'Remove receipt',
    'sheet.receiptRemoved': 'Receipt will be removed when you save.',
    'sheet.receiptReplace': 'Snap a new photo to replace it',
    'sheet.saveAdd': 'Save expense',
    'sheet.saveEdit': 'Save changes',
    'sheet.delete': 'Delete expense',
    'sheet.confirmDelete': 'Delete this expense for everyone?',
    'sheet.confirmDeleteYes': 'Yes, delete',
    'sheet.removedPayer': 'The original payer was removed. Pick someone else.',

    'cat.food': 'Food',
    'cat.stay': 'Stay',
    'cat.transport': 'Transport',
    'cat.fuel': 'Fuel & tolls',
    'cat.activity': 'Activity',
    'cat.shopping': 'Shopping',
    'cat.other': 'Other',

    'identity.title': 'Who are you on this trip?',
    'identity.body': 'Pick your name so the app can tell you what you owe, and to whom.',
    'identity.legend': 'Pick your name',
    'identity.notListed': "My name isn't here, add it",
    'identity.namePh': 'Your name',
    'identity.add': 'Add',
    'identity.continue': 'Continue as {name}',
    'identity.pickFirst': 'Pick your name',
    'identity.skip': 'Not now',
    'identity.note': 'Saved on this device only. Change it any time in Settings.',

    'breakdown.titleYou': 'How your balance works',
    'breakdown.title': "How {name}'s balance works",
    'breakdown.paidOut': 'Money paid out',
    'breakdown.minusShare': 'Minus share of expenses',
    'breakdown.resultOwe': 'Short by',
    'breakdown.resultGet': 'Overpaid by',
    'breakdown.resultSettled': 'All square',
    'breakdown.paidFor': 'Paid for',
    'breakdown.paidForEmpty': "Hasn't paid for anything yet.",
    'breakdown.paidForSub.one': 'For 1 person',
    'breakdown.paidForSub.other': 'For {n} people',
    'breakdown.shares': 'Share of each expense',
    'breakdown.sharesEmpty': 'Not part of any expense yet.',
    'breakdown.shareSub': '{payer} paid {total} ÷ {n}',
    'breakdown.so': 'So',
    'breakdown.why': 'Why not pay whoever paid each bill? The app combines everyone\'s debts so the group makes as few transfers as possible. The totals stay the same.',

    'settings.title': 'Settings',
    'settings.me': 'You are',
    'settings.theme': 'Appearance',
    'theme.system': 'Auto',
    'theme.light': 'Light',
    'theme.dark': 'Dark',
    'theme.darkMode': 'Dark mode',
    'settings.meNone': 'Not set',
    'settings.change': 'Change',
    'settings.trip': 'Trip details',
    'settings.trackPayments': 'Track who has paid',
    'settings.trackHint': 'Lets the group tick off each transfer once it is paid in real life.',
    'settings.saved': 'Saved',
    'settings.share': 'Invite & share',
    'settings.invite': 'Invite people',
    'settings.myTrips': 'Back to my trips',
    'settings.danger': 'Danger zone',
    'settings.reset': 'Reset trip',
    'settings.resetBody': 'This permanently deletes every member and expense on this trip. The link keeps working, but all data is gone. This cannot be undone.',
    'settings.resetYes': 'Yes, reset everything',

    'invite.title': 'Invite friends',
    'invite.body': 'Send the link, let them scan the QR code, or have them type the code on the start screen.',
    'invite.code': 'Trip code',
    'invite.link': 'Share link',
    'invite.share': 'Share link',
    'invite.copyLink': 'Copy link',
    'invite.copyCode': 'Copy code',
    'invite.shareText': 'Join our trip "{name}" on Sama Rata',

    'receipt.title': 'Receipt: {desc}',
    'receipt.full': 'Full size',
    'receipt.alt': 'Receipt for {desc}',

    'errors.network': 'Network error. Please check your connection and try again.',
    'errors.unexpected': 'Unexpected server response.',
    'errors.request': 'Request failed.',
    'errors.receiptUpload': "Expense saved, but the receipt didn't upload: {msg} Edit the expense to try again.",
    'errors.receiptType': 'Receipt must be a photo (JPEG, PNG or WebP).',
    'errors.receiptRead': "Couldn't read that photo. Try taking it again or use a JPEG or PNG.",
    'errors.receiptBig': 'That photo is too large even after shrinking. Try a closer, simpler shot.',
  },

  ms: {
    'app.tagline': 'Kongsi kos trip dengan adil bersama kumpulan. Tiada daftar, hanya satu pautan.',
    'start.title': 'Mula trip',
    'start.name': 'Nama trip',
    'start.namePh': 'cth. Langkawi 2026',
    'start.currency': 'Mata wang',
    'start.create': 'Cipta trip',
    'start.or': 'atau',
    'start.joinLabel': 'Ada kod trip?',
    'start.join': 'Sertai trip',
    'start.codeError': 'Masukkan kod trip 4 digit.',
    'start.yourTrips': 'Trip anda',
    'start.removeTrip': 'Buang {name} dari senarai trip anda',
    'start.code': 'kod {code}',
    'start.myTrip': 'Trip Saya',

    'install.button': 'Pasang app',
    'install.ios': 'Tekan ikon Kongsi, kemudian "Add to Home Screen".',
    'install.unavailable': 'Cari "Install App" atau "Add to Home Screen" dalam menu pelayar anda.',
    'install.banner': 'Pasang Sama Rata supaya boleh buka dengan sekali tekan.',
    'install.bannerIos': 'Tambah Sama Rata ke Skrin Utama: tekan Kongsi, kemudian "Add to Home Screen".',
    'install.install': 'Pasang',

    'notFound.title': 'Trip tidak dijumpai',
    'notFound.body': 'Pautan ini tidak sepadan dengan mana-mana trip. Mungkin trip telah diset semula, atau pautan tidak lengkap.',
    'notFound.cta': 'Mula trip baru',

    'common.dismiss': 'Tutup',
    'common.close': 'Tutup',
    'common.cancel': 'Batal',
    'common.save': 'Simpan',
    'common.copied': 'Disalin!',
    'common.copyFailed': 'Gagal salin',
    'common.removed': 'dibuang',
    'common.you': 'Anda',
    'common.youObj': 'anda',
    'common.and': 'dan',
    'common.back': 'Kembali',
    'common.refresh': 'Muat semula',
    'common.language': 'Bahasa',

    'trip.code': 'Kod trip {code}',
    'trip.people.one': '1 orang',
    'trip.people.other': '{n} orang',
    'trip.total': 'Jumlah {amount}',
    'trip.invite': 'Jemput kawan',

    'nav.label': 'Navigasi utama',
    'nav.summary': 'Ringkasan',
    'nav.expenses': 'Belanja',
    'nav.add': 'Tambah belanja',
    'nav.members': 'Ahli',
    'nav.settings': 'Tetapan',

    'summary.noMembersTitle': 'Tambah ahli kumpulan dulu',
    'summary.noMembersBody': 'Tambah semua orang dalam trip, kemudian catat siapa bayar apa.',
    'summary.noMembersCta': 'Tambah ahli',
    'summary.whoTitle': 'Anda siapa?',
    'summary.whoBody': 'Pilih nama anda untuk lihat berapa anda kena bayar, dan kepada siapa.',
    'summary.whoCta': 'Pilih nama saya',

    'hero.label': 'Status anda',
    'hero.youAre': 'Anda ({name})',
    'hero.owe': 'Anda kena bayar',
    'hero.getBack': 'Anda akan terima',
    'hero.settled': 'Anda dah selesai',
    'hero.settledBody': 'Anda tak berhutang dan tiada siapa berhutang dengan anda.',
    'hero.payTo': 'Bayar kepada {name}',
    'hero.payToSub': 'Transfer bank atau tunai',
    'hero.from': 'Daripada {name}',
    'hero.fromSub': '{name} akan bayar anda',
    'hero.markPaid': 'Saya dah bayar',
    'hero.undo': 'Batal',
    'hero.paidNote': 'Anda dah tanda sebagai dibayar',
    'level.owe': 'Kena bayar',
    'level.even': 'Sama rata',
    'level.get': 'Akan terima',
    'hero.why': 'Kenapa?',
    'hero.noExpensesTitle': 'Belum ada belanja',
    'hero.noExpensesBody': 'Tekan + untuk catat yang pertama. Baki akan keluar di sini.',

    'transfers.title': 'Siapa bayar siapa',
    'transfers.progress': '{done} / {total} selesai',
    'transfers.row': '{from} bayar {to}',
    'transfers.rowYouPay': 'Anda bayar {to}',
    'transfers.rowPaysYou': '{from} bayar anda',
    'transfers.pending': 'Belum bayar',
    'transfers.yourTurn': 'Giliran anda',
    'transfers.done': 'Selesai',
    'transfers.mark': 'Tanda {from} dah bayar',
    'transfers.unmark': 'Tanda {from} belum bayar',
    'transfers.note': 'Dikira supaya kumpulan buat transfer paling sedikit.',
    'transfers.none': 'Semua dah selesai. Tiada transfer diperlukan.',

    'balances.title': 'Baki setiap orang',
    'balances.receive': 'Akan terima',
    'balances.pay': 'Kena bayar',
    'balances.settled': 'Selesai',
    'balances.details': 'Lihat kiraan baki {name}',

    'expenses.title': 'Belanja',
    'expenses.count.one': '1 item',
    'expenses.count.other': '{n} item',
    'expenses.myPaid': 'Duit anda keluar',
    'expenses.myShare': 'Bahagian anda',
    'filter.label': 'Tapis belanja',
    'filter.all': 'Semua',
    'filter.mine': 'Saya bayar',
    'filter.involved': 'Melibatkan saya',
    'expenses.paidBy': '{name} bayar',
    'expenses.youPaid': 'Anda bayar',
    'expenses.splitAll': 'kongsi semua ({n})',
    'expenses.splitN': 'kongsi {n} orang',
    'expenses.splitOne': 'untuk {name} sahaja',
    'expenses.yourShare': 'Bahagian anda {amount}',
    'expenses.owedToYou': 'Orang lain hutang anda {amount}',
    'expenses.notInvolved': 'Tak terlibat',
    'expenses.receipt': 'Resit',
    'expenses.viewReceipt': 'Lihat resit: {desc}',
    'expenses.edit': 'Ubah {desc}',
    'expenses.empty': 'Belum ada belanja. Tekan + untuk tambah.',
    'expenses.emptyFilter': 'Tiada belanja yang sepadan dengan tapisan ini.',
    'date.today': 'Hari ini',
    'date.yesterday': 'Semalam',

    'members.title': 'Ahli',
    'members.addLabel': 'Nama ahli baru',
    'members.addPh': 'Tambah nama',
    'members.add': 'Tambah',
    'members.remove': 'Buang {name}',
    'members.confirmRemove': 'Buang {name} dari trip?',
    'members.removeYes': 'Buang',
    'members.empty': 'Belum ada ahli. Tambah yang pertama.',
    'members.removedNote': 'Ahli yang dibuang tetapi sudah ada belanja kekal dalam kiraan supaya jumlahnya tepat.',
    'members.removedTitle': 'Dibuang',

    'sheet.addTitle': 'Tambah belanja',
    'sheet.editTitle': 'Ubah belanja',
    'sheet.amount': 'Berapa?',
    'sheet.desc': 'Untuk apa?',
    'sheet.descPh': 'cth. Makan malam seafood',
    'sheet.category': 'Kategori',
    'sheet.payer': 'Duit siapa?',
    'sheet.payerHint': '(pilih seorang)',
    'sheet.split': 'Kongsi dengan siapa?',
    'sheet.selectAll': 'Semua',
    'sheet.splitError': 'Pilih sekurang-kurangnya seorang untuk berkongsi.',
    'sheet.amountError': 'Masukkan jumlah lebih daripada sifar.',
    'sheet.descError': 'Nyatakan belanja ini untuk apa.',
    'sheet.payerError': 'Pilih siapa yang bayar.',
    'sheet.needMembers': 'Tambah ahli dahulu sebelum catat belanja.',
    'sheet.previewOwe': '{payer} bayar {total}. {names} masing-masing hutang {to} {share}.',
    'sheet.previewSelf': '{payer} bayar {total} untuk diri sendiri. Tiada hutang.',
    'sheet.previewSelfYou': 'Anda bayar {total} untuk diri sendiri. Tiada hutang.',
    'sheet.receipt': 'Snap resit',
    'sheet.optional': '(pilihan)',
    'sheet.receiptChosen': 'Gambar resit sedia',
    'sheet.receiptCurrent': 'Resit semasa',
    'sheet.receiptRemove': 'Buang resit',
    'sheet.receiptRemoved': 'Resit akan dibuang bila anda simpan.',
    'sheet.receiptReplace': 'Snap gambar baru untuk ganti',
    'sheet.saveAdd': 'Simpan belanja',
    'sheet.saveEdit': 'Simpan perubahan',
    'sheet.delete': 'Padam belanja',
    'sheet.confirmDelete': 'Padam belanja ini untuk semua orang?',
    'sheet.confirmDeleteYes': 'Ya, padam',
    'sheet.removedPayer': 'Pembayar asal telah dibuang. Pilih orang lain.',

    'cat.food': 'Makan',
    'cat.stay': 'Penginapan',
    'cat.transport': 'Pengangkutan',
    'cat.fuel': 'Minyak & tol',
    'cat.activity': 'Aktiviti',
    'cat.shopping': 'Beli-belah',
    'cat.other': 'Lain-lain',

    'identity.title': 'Anda siapa dalam trip ni?',
    'identity.body': 'Pilih nama anda supaya app boleh beritahu berapa anda kena bayar, dan kepada siapa.',
    'identity.legend': 'Pilih nama anda',
    'identity.notListed': 'Nama saya tiada, tambah',
    'identity.namePh': 'Nama anda',
    'identity.add': 'Tambah',
    'identity.continue': 'Teruskan sebagai {name}',
    'identity.pickFirst': 'Pilih nama anda',
    'identity.skip': 'Bukan sekarang',
    'identity.note': 'Disimpan dalam peranti ini sahaja. Boleh tukar bila-bila di Tetapan.',

    'breakdown.titleYou': 'Kiraan baki anda',
    'breakdown.title': 'Kiraan baki {name}',
    'breakdown.paidOut': 'Duit keluar',
    'breakdown.minusShare': 'Tolak bahagian dalam belanja',
    'breakdown.resultOwe': 'Kurang bayar',
    'breakdown.resultGet': 'Terlebih bayar',
    'breakdown.resultSettled': 'Seimbang',
    'breakdown.paidFor': 'Bayar untuk',
    'breakdown.paidForEmpty': 'Belum bayar apa-apa lagi.',
    'breakdown.paidForSub.one': 'Untuk 1 orang',
    'breakdown.paidForSub.other': 'Untuk {n} orang',
    'breakdown.shares': 'Bahagian dalam setiap belanja',
    'breakdown.sharesEmpty': 'Belum terlibat dalam mana-mana belanja.',
    'breakdown.shareSub': '{payer} bayar {total} ÷ {n}',
    'breakdown.so': 'Jadi',
    'breakdown.why': 'Kenapa tak bayar terus kepada orang yang bayar setiap bil? App gabungkan semua hutang supaya kumpulan buat transfer paling sedikit. Jumlahnya tetap sama.',

    'settings.title': 'Tetapan',
    'settings.me': 'Anda ialah',
    'settings.theme': 'Paparan',
    'theme.system': 'Auto',
    'theme.light': 'Cerah',
    'theme.dark': 'Gelap',
    'theme.darkMode': 'Mod gelap',
    'settings.meNone': 'Belum pilih',
    'settings.change': 'Tukar',
    'settings.trip': 'Butiran trip',
    'settings.trackPayments': 'Jejak siapa dah bayar',
    'settings.trackHint': 'Kumpulan boleh tanda setiap transfer bila dah dibayar.',
    'settings.saved': 'Disimpan',
    'settings.share': 'Jemput & kongsi',
    'settings.invite': 'Jemput orang',
    'settings.myTrips': 'Kembali ke senarai trip',
    'settings.danger': 'Zon bahaya',
    'settings.reset': 'Set semula trip',
    'settings.resetBody': 'Ini memadam semua ahli dan belanja dalam trip ini secara kekal. Pautan masih berfungsi, tetapi semua data hilang. Tindakan ini tidak boleh dibatalkan.',
    'settings.resetYes': 'Ya, set semula semua',

    'invite.title': 'Jemput kawan',
    'invite.body': 'Hantar pautan, minta mereka imbas kod QR, atau taip kod di skrin mula.',
    'invite.code': 'Kod trip',
    'invite.link': 'Pautan',
    'invite.share': 'Kongsi pautan',
    'invite.copyLink': 'Salin pautan',
    'invite.copyCode': 'Salin kod',
    'invite.shareText': 'Sertai trip "{name}" di Sama Rata',

    'receipt.title': 'Resit: {desc}',
    'receipt.full': 'Saiz penuh',
    'receipt.alt': 'Resit untuk {desc}',

    'errors.network': 'Ralat rangkaian. Semak sambungan anda dan cuba lagi.',
    'errors.unexpected': 'Respons pelayan tidak dijangka.',
    'errors.request': 'Permintaan gagal.',
    'errors.receiptUpload': 'Belanja disimpan, tetapi resit gagal dimuat naik: {msg} Ubah belanja untuk cuba lagi.',
    'errors.receiptType': 'Resit mestilah gambar (JPEG, PNG atau WebP).',
    'errors.receiptRead': 'Gambar itu tidak dapat dibaca. Cuba ambil semula atau guna JPEG atau PNG.',
    'errors.receiptBig': 'Gambar itu masih terlalu besar selepas dikecilkan. Cuba ambil gambar lebih dekat.',
  },
};

// Server messages are English; these are shown in Malay when ms is active.
const SERVER_MS = {
  'A member with this name is already on the trip.': 'Nama ini sudah ada dalam trip.',
  'No trip matches that code.': 'Tiada trip dengan kod itu.',
  'Enter the 4-digit trip code.': 'Masukkan kod trip 4 digit.',
  'Too many attempts. Please wait a few minutes and try again.': 'Terlalu banyak cubaan. Tunggu beberapa minit dan cuba lagi.',
  'Something went wrong. Please try again.': 'Ada masalah. Sila cuba lagi.',
  'Trip not found.': 'Trip tidak dijumpai.',
  'Expense not found.': 'Belanja tidak dijumpai.',
  'Member not found.': 'Ahli tidak dijumpai.',
  'Receipt not found.': 'Resit tidak dijumpai.',
  'Payer must be an active member of this trip.': 'Pembayar mestilah ahli aktif trip ini.',
  'Every selected participant must be an active member of this trip.': 'Setiap orang yang dipilih mestilah ahli aktif trip ini.',
  'That photo is too large. Please try a smaller one.': 'Gambar itu terlalu besar. Cuba gambar yang lebih kecil.',
  'Receipt must be a JPEG, PNG or WebP photo.': 'Resit mestilah gambar JPEG, PNG atau WebP.',
  'The photo did not upload. Please try again.': 'Gambar gagal dimuat naik. Sila cuba lagi.',
  'Could not create a trip link, please try again.': 'Pautan trip gagal dicipta, sila cuba lagi.',
  'Could not create a trip code, please try again.': 'Kod trip gagal dicipta, sila cuba lagi.',
};

function detectLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (LANGS.includes(saved)) return saved;
  } catch {
    // Storage blocked: fall through to the browser language.
  }
  const nav = (navigator.language || 'en').toLowerCase();
  return nav.startsWith('ms') ? 'ms' : 'en';
}

let current = detectLang();

export function getLang() {
  return current;
}

export function setLang(lang) {
  if (!LANGS.includes(lang)) return;
  current = lang;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Not persisted this time; the choice still applies until reload.
  }
  applyStaticTranslations();
}

/** BCP 47 locale for dates and numbers. */
export function locale() {
  return current === 'ms' ? 'ms-MY' : 'en-MY';
}

export function t(key, vars = {}) {
  const template = DICT[current][key] ?? DICT.en[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, name) => (name in vars ? String(vars[name]) : `{${name}}`));
}

/** Picks key.one or key.other by count and fills {n}. */
export function tn(key, n, vars = {}) {
  return t(`${key}.${n === 1 ? 'one' : 'other'}`, { n, ...vars });
}

/** "A", "A and B", "A, B and C" in the active language. */
export function joinNames(names) {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} ${t('common.and')} ${names[names.length - 1]}`;
}

export function translateServerMessage(message) {
  if (current === 'ms' && SERVER_MS[message]) return SERVER_MS[message];
  return message;
}

/**
 * Fills static markup: data-i18n (text), data-i18n-placeholder,
 * data-i18n-aria (aria-label) and data-i18n-title.
 */
export function applyStaticTranslations(root = document) {
  document.documentElement.lang = current === 'ms' ? 'ms' : 'en';
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
  root.querySelectorAll('[data-lang-option]').forEach((el) => {
    el.setAttribute('aria-pressed', String(el.dataset.langOption === current));
  });
}
