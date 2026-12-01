/**
 * The learning path. Each lesson introduces a handful of "items" (a letter,
 * a combination, or a word piece), then drills them with listening, reading
 * and speaking exercises.
 *
 *  show   what is displayed
 *  say    the text sent to the speech engine for this item's audio
 *         (letters are voiced inside a short syllable so you hear the sound,
 *         not the letter's name)
 *  name / greekName / meaning   labels shown under the symbol
 *  hint   plain-English pronunciation tip
 *  examples  real words (preferably from the philosophy vocab) using the item
 */
export interface LessonItem {
  show: string
  say: string
  /** English name, shown under the symbol (alpha, rough breathing, alpha + iota) */
  name?: string
  /** the letter's name in Greek (ἄλφα) */
  greekName?: string
  /** for word pieces: what the prefix or ending means */
  meaning?: string
  hint: string
  examples: string[]
}

export interface Lesson {
  id: string
  title: string
  blurb: string
  items: LessonItem[]
  /** words to practise speaking at the end of the lesson */
  speak: string[]
}

export interface Unit {
  id: string
  title: string
  lessons: Lesson[]
}

/** Meanings for lesson example words that are not in the philosophy vocabulary. */
export const LESSON_GLOSSES: Record<string, string> = {
  υἱός: 'son',
  ῥῆμα: 'word, saying, verb',
  ἀΐδιος: 'everlasting, eternal',
  ἄγγελος: 'messenger, angel',
}

export const UNITS: Unit[] = [
  {
    id: 'alphabet',
    title: 'Sounds of the alphabet',
    lessons: [
      {
        id: 'vowels',
        title: 'The seven vowels',
        blurb: 'Greek has two kinds of e (ε, η) and two kinds of o (ο, ω). The first of each is short, the second long and open.',
        items: [
          { show: 'α', say: 'ἀ', name: 'alpha', greekName: 'ἄλφα', hint: '"a" as in father (short)', examples: ['ἀρχή', 'ἀλήθεια'] },
          { show: 'ε', say: 'ἐ', name: 'epsilon', greekName: 'ἒ ψιλόν', hint: '"e" as in bet (always short)', examples: ['ἕν', 'τέλος'] },
          { show: 'η', say: 'ἠ', name: 'eta', greekName: 'ἦτα', hint: 'long, open "ay": like "air" without the r', examples: ['ψυχή', 'τέχνη'] },
          { show: 'ι', say: 'ἰ', name: 'iota', greekName: 'ἰῶτα', hint: '"ee" as in machine', examples: ['ἰδέα', 'φύσις'] },
          { show: 'ο', say: 'ὀ', name: 'omicron', greekName: 'ὂ μικρόν', hint: '"o" as in the start of "obey" (short)', examples: ['λόγος', 'ὄν'] },
          { show: 'υ', say: 'ὐ', name: 'upsilon', greekName: 'ὖ ψιλόν', hint: 'French "u" / German "ü": say "ee" with rounded lips', examples: ['ὕλη', 'δύναμις'] },
          { show: 'ω', say: 'ὠ', name: 'omega', greekName: 'ὦ μέγα', hint: 'long open "aw" as in "saw"', examples: ['ζωή', 'φωνή'] },
        ],
        speak: ['ἰδέα', 'λόγος', 'ψυχή', 'ζωή'],
      },
      {
        id: 'easy-consonants',
        title: 'Familiar consonants',
        blurb: 'These look and sound much like their English cousins.',
        items: [
          { show: 'β', say: 'βα', name: 'beta', greekName: 'βῆτα', hint: '"b" as in bat', examples: ['βίος'] },
          { show: 'δ', say: 'δα', name: 'delta', greekName: 'δέλτα', hint: '"d" as in dog', examples: ['δόξα', 'δίκη'] },
          { show: 'κ', say: 'κα', name: 'kappa', greekName: 'κάππα', hint: '"k" as in kite', examples: ['κόσμος', 'κίνησις'] },
          { show: 'λ', say: 'λα', name: 'lambda', greekName: 'λάμβδα', hint: '"l" as in lamp', examples: ['λόγος', 'λήθη'] },
          { show: 'μ', say: 'μα', name: 'mu', greekName: 'μῦ', hint: '"m" as in man', examples: ['μορφή', 'μῦθος'] },
          { show: 'ν', say: 'να', name: 'nu', greekName: 'νῦ', hint: '"n" as in net (looks like an English v!)', examples: ['νοῦς', 'νῦν'] },
          { show: 'π', say: 'πα', name: 'pi', greekName: 'πῖ', hint: '"p" as in pet', examples: ['πόλις', 'πάθος'] },
          { show: 'σ ς', say: 'σα', name: 'sigma', greekName: 'σίγμα', hint: '"s" as in sun; written ς at the end of a word', examples: ['σοφία', 'λόγος'] },
          { show: 'τ', say: 'τα', name: 'tau', greekName: 'ταῦ', hint: '"t" as in top', examples: ['τέλος', 'τόπος'] },
        ],
        speak: ['δόξα', 'κόσμος', 'πόλις', 'τέλος'],
      },
      {
        id: 'tricky-consonants',
        title: 'Tricky consonants',
        blurb: 'These look misleading (ρ is r, χ is not x) or have no single English letter.',
        items: [
          { show: 'γ', say: 'γα', name: 'gamma', greekName: 'γάμμα', hint: 'hard "g" as in go (never "j")', examples: ['γῆ', 'γένεσις'] },
          { show: 'ζ', say: 'ζα', name: 'zeta', greekName: 'ζῆτα', hint: '"dz" as in adze (some teachers say "zd" or plain "z")', examples: ['ζωή', 'ζῷον'] },
          { show: 'θ', say: 'θα', name: 'theta', greekName: 'θῆτα', hint: '"th" as in thin', examples: ['θεός', 'θεωρία'] },
          { show: 'ξ', say: 'ξα', name: 'xi', greekName: 'ξῖ', hint: '"ks" as in axe', examples: ['δόξα', 'ἕξις'] },
          { show: 'ρ', say: 'ρα', name: 'rho', greekName: 'ῥῶ', hint: 'rolled or tapped "r" (it looks like a p!)', examples: ['ἀρχή', 'ἔργον'] },
          { show: 'φ', say: 'φα', name: 'phi', greekName: 'φῖ', hint: '"f" as in fun', examples: ['φύσις', 'φιλία'] },
          { show: 'χ', say: 'χα', name: 'chi', greekName: 'χῖ', hint: '"kh" as in Scottish loch / German Bach', examples: ['ψυχή', 'χρόνος'] },
          { show: 'ψ', say: 'ψα', name: 'psi', greekName: 'ψῖ', hint: '"ps" as in lapse, even at the start of a word', examples: ['ψυχή', 'ψεῦδος'] },
        ],
        speak: ['θεός', 'φύσις', 'χρόνος', 'ψυχή'],
      },
      {
        id: 'diphthongs',
        title: 'Diphthongs',
        blurb: 'Two vowels glided together in one syllable. ου is the odd one: a single "oo".',
        items: [
          { show: 'αι', say: 'αἰ', name: 'alpha + iota', hint: '"eye" as in aisle', examples: ['αἰτία', 'αἰών'] },
          { show: 'ει', say: 'εἰ', name: 'epsilon + iota', hint: '"ay" as in eight', examples: ['εἶναι', 'εἶδος'] },
          { show: 'οι', say: 'οἰ', name: 'omicron + iota', hint: '"oy" as in oil', examples: ['μοῖρα', 'οἰκείωσις'] },
          { show: 'ου', say: 'οὐ', name: 'omicron + upsilon', hint: '"oo" as in food', examples: ['οὐσία', 'νοῦς'] },
          { show: 'αυ', say: 'αὐ', name: 'alpha + upsilon', hint: '"ow" as in how', examples: ['τὸ αὐτό', 'θαυμάζειν'] },
          { show: 'ευ', say: 'εὐ', name: 'epsilon + upsilon', hint: '"eh-oo" run together (many say "yoo" as in feud)', examples: ['εὐδαιμονία', 'ψεῦδος'] },
          { show: 'υι', say: 'υἱ', name: 'upsilon + iota', hint: '"ü" + "ee" (rare)', examples: ['υἱός'] },
        ],
        speak: ['εἶναι', 'οὐσία', 'αἰτία', 'εὐδαιμονία'],
      },
      {
        id: 'breathings',
        title: 'Breathings and iota subscript',
        blurb: 'Every word starting with a vowel has a breathing mark. ἁ (rough, opening to the right) adds an "h"; ἀ (smooth) adds nothing.',
        items: [
          { show: 'ἀ', say: 'ἀ', name: 'smooth breathing', hint: 'no sound: just the vowel', examples: ['ἀρχή', 'ἀλήθεια'] },
          { show: 'ἁ', say: 'ἁ', name: 'rough breathing', hint: 'put an "h" in front: "ha"', examples: ['ἁρμονία', 'ἕν'] },
          { show: 'ὑ', say: 'ὑ', name: 'rough υ', hint: 'initial υ always has a rough breathing: "hü"', examples: ['ὕλη', 'ὑποκείμενον'] },
          { show: 'ῥ', say: 'ῥα', name: 'rough ρ', hint: 'initial ρ always has a rough breathing; just say "r"', examples: ['ῥῆμα'] },
          { show: 'ᾳ ῃ ῳ', say: 'ζῷον', name: 'iota subscript', hint: 'the little ι under the vowel is silent (in Erasmian); the vowel is long', examples: ['ζῷον'] },
        ],
        speak: ['ἀρχή', 'ἁρμονία', 'ὕλη', 'ἕν'],
      },
      {
        id: 'accents',
        title: 'Accents and stress',
        blurb: 'Greek has three accent marks: acute (ά), grave (ὰ) and circumflex (ᾶ). In Erasmian, all three just mean "stress this syllable".',
        items: [
          { show: 'ά', say: 'λόγος', name: 'acute', hint: 'stress the syllable: LO-gos', examples: ['λόγος', 'τέχνη'] },
          { show: 'ὰ', say: 'τὰ ὄντα', name: 'grave', hint: 'replaces a final acute before another word; stress it lightly', examples: ['τὰ ὄντα'] },
          { show: 'ᾶ', say: 'πρᾶξις', name: 'circumflex', hint: 'stress the syllable, and the vowel is long', examples: ['πρᾶξις', 'νοῦς'] },
          { show: 'ϊ ϋ', say: 'ἀΐδιος', name: 'diaeresis', hint: 'two dots: the vowels are said separately, not as a diphthong', examples: ['ἀΐδιος'] },
        ],
        speak: ['ἀλήθεια', 'ἐνέργεια', 'πρᾶξις', 'φαινόμενον'],
      },
      {
        id: 'gamma-nasal',
        title: 'Gamma before gutturals',
        blurb: 'Before γ, κ, ξ or χ, a γ is pronounced "ng". ἄγγελος is "ANG-ge-los", not "AG-ge-los".',
        items: [
          { show: 'γγ', say: 'ἄγγελος', name: 'gamma + gamma', hint: '"ng-g" as in finger', examples: ['ἄγγελος'] },
          { show: 'γκ', say: 'ἀνάγκη', name: 'gamma + kappa', hint: '"nk" as in ankle (ἀνάγκη is spelled with γκ)', examples: ['ἀνάγκη'] },
          { show: 'γχ', say: 'ἔλεγχος', name: 'gamma + chi', hint: '"ng-kh"', examples: ['ἔλεγχος'] },
        ],
        speak: ['ἀνάγκη', 'ἔλεγχος', 'ἄγγελος'],
      },
    ],
  },
  {
    id: 'pieces',
    title: 'Word pieces',
    lessons: [
      {
        id: 'prefixes-1',
        title: 'Prefixes I',
        blurb: 'Many philosophical words are a prefix plus a root. Learn the prefixes once and long words become easy.',
        items: [
          { show: 'ἀ-', say: 'ἀ', meaning: 'not, un-', hint: 'the "alpha privative": ἀ-λήθεια, un-forgetting', examples: ['ἀλήθεια', 'ἄπειρον', 'ἀπορία'] },
          { show: 'ἀνα-', say: 'ἀνα', meaning: 'up, again', hint: 'ah-nah', examples: ['ἀνάμνησις', 'ἀνάγκη'] },
          { show: 'ἀπο-', say: 'ἀπο', meaning: 'away from', hint: 'ah-po', examples: ['ἀπόφανσις', 'ἀπόδειξις'] },
          { show: 'δια-', say: 'δια', meaning: 'through', hint: 'dee-ah', examples: ['διαλεκτική', 'διάνοια'] },
          { show: 'ἐν- ἐμ-', say: 'ἐν', meaning: 'in', hint: 'en', examples: ['ἐνέργεια', 'ἐντελέχεια'] },
          { show: 'ἐπι-', say: 'ἐπι', meaning: 'upon, toward', hint: 'eh-pee', examples: ['ἐπιστήμη', 'ἐπιμέλεια'] },
        ],
        speak: ['ἀπόφανσις', 'διάνοια', 'ἐπιστήμη', 'ἄπειρον'],
      },
      {
        id: 'prefixes-2',
        title: 'Prefixes II',
        blurb: 'More prefixes that build the technical vocabulary.',
        items: [
          { show: 'κατα-', say: 'κατα', meaning: 'down, against', hint: 'kah-tah', examples: ['κατηγορία'] },
          { show: 'μετα-', say: 'μετα', meaning: 'after, with, change', hint: 'meh-tah', examples: ['μεταβολή', 'μέθοδος'] },
          { show: 'παρα-', say: 'παρα', meaning: 'beside', hint: 'pah-rah', examples: ['παρουσία', 'παράδειγμα'] },
          { show: 'προ-', say: 'προ', meaning: 'before, forth', hint: 'pro', examples: ['προαίρεσις', 'πρόοδος'] },
          { show: 'συν- συμ- συλ-', say: 'συν', meaning: 'with, together', hint: 'sün', examples: ['συμβεβηκός', 'συλλογισμός'] },
          { show: 'ὑπο-', say: 'ὑπο', meaning: 'under', hint: 'hü-po', examples: ['ὑποκείμενον'] },
        ],
        speak: ['παρουσία', 'μεταβολή', 'ὑποκείμενον', 'συμβεβηκός'],
      },
      {
        id: 'endings',
        title: 'Common endings',
        blurb: 'Endings tell you what kind of word you are looking at.',
        items: [
          { show: '-σις', say: 'σις', meaning: 'the act of …', hint: 'sis: φύσις, κίνησις', examples: ['κίνησις', 'ποίησις'] },
          { show: '-μα', say: 'μα', meaning: 'the result of …', hint: 'mah: πρᾶγμα, χρῆμα', examples: ['χρῆμα', 'παράδειγμα'] },
          { show: '-ία', say: 'ία', meaning: 'abstract noun', hint: 'EE-ah, usually stressed', examples: ['οὐσία', 'σοφία'] },
          { show: '-ειν', say: 'ειν', meaning: 'infinitive "to …"', hint: 'ayn: λέγειν, νοεῖν', examples: ['λέγειν', 'νοεῖν'] },
          { show: '-ικός -ική', say: 'ικός', meaning: '"-ic, -ical"', hint: 'ee-KOS: διαλεκτική', examples: ['διαλεκτική'] },
          { show: '-ον -ος', say: 'ον', meaning: 'neuter / masculine', hint: 'on, os', examples: ['ὄν', 'λόγος'] },
        ],
        speak: ['κίνησις', 'ποίησις', 'λέγειν', 'νοεῖν'],
      },
    ],
  },
]
