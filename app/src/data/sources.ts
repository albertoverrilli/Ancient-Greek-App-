/**
 * Where each lesson example word turns up: in ancient texts, and in later
 * philosophers who take up that same Greek word (not a translation of it).
 *
 * Each entry is [who, where, context]. `where` is a standard citation
 * (Diels–Kranz numbers for the Presocratics, Stephanus pages for Plato,
 * Bekker pages for Aristotle) or, for later writers, the work and year.
 * When a passage has no name of its own, the context says what was being
 * discussed. Only well-attested uses are listed; an empty `later` means no
 * notable later thinker builds on the Greek word itself.
 */
export type Cite = [who: string, where: string, ctx: string]
export interface WordSources {
  ancient: Cite[]
  later: Cite[]
}

export const SOURCES: Record<string, WordSources> = {
  ἀρχή: {
    ancient: [
      ['Anaximander', 'DK 12 A9 (Simplicius, Phys. 24.13)', 'said to be the first to call the boundless (ἄπειρον) the ἀρχή of things'],
      ['Aristotle', 'Metaphysics A.3, 983b', 'the first philosophers looked for the ἀρχαί of all things in matter: for Thales, water'],
      ['Aristotle', 'Metaphysics Δ.1, 1012b34', 'his dictionary entry on the senses of ἀρχή: starting point, source, ruling office'],
      ['Gospel of John', '1:1', 'Ἐν ἀρχῇ ἦν ὁ λόγος, “in the beginning was the word”'],
    ],
    later: [
      ['Heidegger', 'On the Essence and Concept of Φύσις (1939)', 'ἀρχή as an origin that keeps governing what springs from it'],
      ['Arendt', 'The Human Condition (1958), §24', 'ἄρχειν means both to begin and to rule'],
      ['Schürmann', 'Heidegger on Being and Acting: From Principles to Anarchy (1982)', 'the end of the ἀρχή as founding principle'],
      ['Derrida', 'Archive Fever (1995)', 'opens on the double sense of arkhē: commencement and commandment'],
      ['Agamben', 'The Use of Bodies (2014), epilogue', 'destituent power and the split ἀρχή of Western politics'],
    ],
  },
  ἀλήθεια: {
    ancient: [
      ['Parmenides', 'DK 28 B1.29', 'the goddess promises “the unshaken heart of well-rounded Truth” (Ἀληθείης)'],
      ['Plato', 'Phaedrus 248b', 'souls strive to see “the plain of truth” (τὸ ἀληθείας πεδίον)'],
      ['Aristotle', 'Metaphysics α.1, 993b20', 'philosophy is rightly called the knowledge of truth'],
    ],
    later: [
      ['Heidegger', 'Being and Time (1927), §44', 'reads ἀ-λήθεια as unconcealment'],
      ['Heidegger', 'Plato’s Doctrine of Truth (1940)', 'in the cave, ἀλήθεια turns into correctness of seeing'],
      ['Friedländer', 'Plato, vol. 1 (1954)', 'first accepts, later disputes, Heidegger’s etymology'],
      ['Gadamer', 'Truth and Method (1960)', 'truth as something that happens in art and conversation'],
      ['Foucault', 'The Courage of Truth (1984)', 'the alēthēs bios, the true life of the Cynics'],
    ],
  },
  ἕν: {
    ancient: [
      ['Parmenides', 'DK 28 B8.6', 'what is, is “now all together, one (ἕν), continuous”'],
      ['Heraclitus', 'DK 22 B50', 'listening to the λόγος, it is wise to agree that all is one (ἓν πάντα εἶναι)'],
      ['Plato', 'Parmenides 137c–142a', 'the first hypothesis: “if the one is”'],
      ['Plotinus', 'Enneads VI.9', 'the treatise “On the Good, or the One”'],
    ],
    later: [
      ['Hölderlin, Hegel', 'Tübingen circle, c. 1791', 'take up Ἓν καὶ Πᾶν, “one and all”, as a motto'],
      ['Heidegger', 'Logos (Heraclitus, Fragment B50) (1951)', 'ἕν as the unifying that gathers all'],
    ],
  },
  τέλος: {
    ancient: [
      ['Aristotle', 'Physics II.2, 194a', 'nature is an end (τέλος) and that for the sake of which'],
      ['Aristotle', 'Nicomachean Ethics I.1, 1094a', 'every art and inquiry aims at some good; the ends differ'],
      ['Aristotle', 'Metaphysics Δ.16, 1021b', 'the complete (τέλειον) is what has reached its end'],
    ],
    later: [
      ['Husserl', 'The Crisis of European Sciences (1936), §6', 'the telos of European humanity born in Greek philosophy'],
      ['Heidegger', 'The Question Concerning Technology (1954)', 'τέλος is not aim but what bounds and completes'],
      ['Derrida', 'The Ends of Man (1968)', 'end as goal and as finish'],
      ['MacIntyre', 'After Virtue (1981), ch. 5, 14', 'ethics without a human τέλος cannot hold together'],
    ],
  },
  ψυχή: {
    ancient: [
      ['Heraclitus', 'DK 22 B45', 'you will not find the limits of the soul, so deep is its λόγος'],
      ['Plato', 'Phaedo 105c–107a', 'the final argument for the soul’s immortality'],
      ['Aristotle', 'De Anima II.1, 412a27', 'the soul is the first actuality of a natural body that has life'],
      ['Aristotle', 'De Anima III.8, 431b21', 'the soul is in a way all beings'],
    ],
    later: [
      ['Heidegger', 'Being and Time (1927), §4', 'cites De Anima III.8: the soul is in a way all beings'],
      ['Patočka', 'Plato and Europe (1973)', 'care for the soul as the heritage of Europe'],
      ['Foucault', 'The Hermeneutics of the Subject (1982)', 'in the Alcibiades, the self to be cared for is the ψυχή'],
    ],
  },
  τέχνη: {
    ancient: [
      ['Aeschylus', 'Prometheus Bound 506', '“all arts (τέχναι) came to mortals from Prometheus”'],
      ['Plato', 'Gorgias 465a', 'cookery is no τέχνη but a knack, since it gives no account'],
      ['Aristotle', 'Nicomachean Ethics VI.4, 1140a', 'a productive state together with true reasoning'],
    ],
    later: [
      ['Heidegger', 'The Question Concerning Technology (1954)', 'τέχνη as a mode of revealing, not of making'],
      ['Foucault', 'The Hermeneutics of the Subject (1982)', 'the technē tou biou, the art of living'],
      ['Stiegler', 'Technics and Time, 1 (1994)', 'the human as constituted by τέχνη from the start'],
    ],
  },
  ἰδέα: {
    ancient: [
      ['Plato', 'Republic VI, 507b', 'the many beautiful things are seen; the ἰδέα is thought, not seen'],
      ['Plato', 'Republic VII, 517b–c', 'the ἰδέα of the Good, seen last and with difficulty'],
    ],
    later: [
      ['Kant', 'Critique of Pure Reason (1781), A313/B370', 'returns to Plato’s word to name the ideas of reason'],
      ['Heidegger', 'Plato’s Doctrine of Truth (1940)', 'ἰδέα as the look that a thing offers'],
      ['Gadamer', 'The Idea of the Good in Platonic-Aristotelian Philosophy (1978)', 'what Plato and Aristotle share on the Good'],
    ],
  },
  φύσις: {
    ancient: [
      ['Heraclitus', 'DK 22 B123', 'φύσις κρύπτεσθαι φιλεῖ, “nature loves to hide”'],
      ['Empedocles', 'DK 31 B8', 'there is no φύσις (birth) of mortal things, only mixing and parting'],
      ['Aristotle', 'Physics II.1, 192b', 'nature is a source of motion and rest in what it belongs to'],
    ],
    later: [
      ['Heidegger', 'Introduction to Metaphysics (1935)', 'φύσις as what emerges from itself and abides'],
      ['Heidegger', 'On the Essence and Concept of Φύσις (1939)', 'a close reading of Physics B.1'],
      ['Hadot', 'The Veil of Isis (2004)', 'the history of “nature loves to hide”'],
    ],
  },
  λόγος: {
    ancient: [
      ['Heraclitus', 'DK 22 B1', 'this λόγος holds always, yet people fail to understand it'],
      ['Heraclitus', 'DK 22 B50', '“listening not to me but to the λόγος”'],
      ['Aristotle', 'Politics I.2, 1253a', 'of all animals only the human has λόγος'],
      ['Stoics', 'Diogenes Laertius VII.134–136', 'god as the λόγος in matter; the seminal reasons (σπερματικοὶ λόγοι)'],
      ['Gospel of John', '1:1', '“In the beginning was the λόγος”'],
    ],
    later: [
      ['Hegel', 'Science of Logic (1812)', 'logic as the λόγος of God before creation'],
      ['Heidegger', 'Being and Time (1927), §7B', 'λόγος as letting something be seen'],
      ['Heidegger', 'Logos (Heraclitus, Fragment B50) (1951)', 'λόγος as gathering'],
      ['Gadamer', 'Truth and Method (1960), Part III', 'λόγος and the linguistic nature of understanding'],
      ['Derrida', 'Of Grammatology (1967)', 'logocentrism: speech and reason ranked above writing'],
    ],
  },
  ὄν: {
    ancient: [
      ['Plato', 'Sophist 244a', '“what do you mean when you say ὄν?”'],
      ['Aristotle', 'Metaphysics Γ.1, 1003a21', 'a science of τὸ ὂν ᾗ ὄν, being as being'],
      ['Aristotle', 'Metaphysics Z.1, 1028b2–4', 'the question “what is being?” asked of old and always'],
    ],
    later: [
      ['Brentano', 'On the Several Senses of Being in Aristotle (1862)', 'sorts the senses of τὸ ὄν; the book that set Heidegger going'],
      ['Heidegger', 'Being and Time (1927), epigraph', 'opens with Sophist 244a'],
    ],
  },
  ὕλη: {
    ancient: [
      ['Aristotle', 'Physics II.3, 194b24', 'the cause “out of which”: the bronze of the statue'],
      ['Aristotle', 'Metaphysics Z.3, 1029a20', 'matter in itself is neither something nor so much'],
      ['Plotinus', 'Enneads II.4', 'the treatise “On Matter”'],
    ],
    later: [
      ['Husserl', 'Ideas I (1913), §85', 'sensuous ὕλη and intentional μορφή; “hyletic” data'],
      ['Heidegger', 'The Origin of the Work of Art (1935–36)', 'the matter–form pair and where it comes from'],
      ['Simondon', 'Individuation (1958/64)', 'a critique of hylomorphism'],
    ],
  },
  δύναμις: {
    ancient: [
      ['Plato', 'Sophist 247e', 'proposed mark of what is: δύναμις, the power to act or be acted on'],
      ['Aristotle', 'Metaphysics Δ.12, 1019a', 'the senses of δύναμις'],
      ['Aristotle', 'Metaphysics Θ.1–9', 'the full treatment of potentiality and actuality'],
    ],
    later: [
      ['Heidegger', 'Aristotle’s Metaphysics Θ 1–3 (1931)', 'δύναμις as being-capable'],
      ['Agamben', 'On Potentiality (1986)', 'potentiality to not-be as the key to freedom'],
      ['Agamben', 'Homo Sacer (1995)', 'sovereignty as potentiality that keeps itself'],
    ],
  },
  ζωή: {
    ancient: [
      ['Aristotle', 'De Anima II.2, 413a', 'ζωή: self-nourishment, growth and decay'],
      ['Gospel of John', '1:4', '“in him was ζωή, and the life was the light of humans”'],
    ],
    later: [
      ['Kerényi', 'Dionysos: Archetypal Image of Indestructible Life (1976)', 'ζωή against βίος'],
      ['Arendt', 'The Human Condition (1958)', 'bare life against βίος, a life with a story'],
      ['Agamben', 'Homo Sacer (1995), introduction', 'ζωή against βίος: bare life'],
    ],
  },
  φωνή: {
    ancient: [
      ['Aristotle', 'De Interpretatione 1, 16a3', 'spoken sounds are symbols of affections in the soul'],
      ['Aristotle', 'De Anima II.8, 420b', 'voice is a sound made by an ensouled being'],
      ['Aristotle', 'Politics I.2, 1253a10', 'animals have φωνή for pleasure and pain; only humans have λόγος'],
    ],
    later: [
      ['Derrida', 'Voice and Phenomenon (1967)', 'phonocentrism: the voice as presence'],
      ['Agamben', 'Language and Death (1982)', 'the Voice between φωνή and λόγος'],
      ['Dolar', 'A Voice and Nothing More (2006)', 'Aristotle’s φωνή against λόγος, read through Lacan'],
    ],
  },
  βίος: {
    ancient: [
      ['Plato', 'Apology 38a', '“the unexamined βίος is not worth living”'],
      ['Aristotle', 'Nicomachean Ethics I.5, 1095b', 'three lives: of pleasure, of politics, of contemplation'],
      ['Diogenes Laertius', 'Lives of Eminent Philosophers (3rd c. CE)', 'the Βίοι, a philosopher’s life as evidence of his teaching'],
    ],
    later: [
      ['Arendt', 'The Human Condition (1958)', 'the βίος πολιτικός'],
      ['Foucault', 'The Courage of Truth (1984)', 'βίος as material for an art of existence'],
      ['Agamben', 'Homo Sacer (1995)', 'βίος, the qualified life of the city'],
    ],
  },
  δόξα: {
    ancient: [
      ['Parmenides', 'DK 28 B1.30', 'the opinions of mortals, in which there is no true trust'],
      ['Plato', 'Republic V, 477–478', 'δόξα sits between knowledge and ignorance'],
      ['Plato', 'Theaetetus 187b–201c', 'is knowledge true δόξα? The wax block and the aviary'],
    ],
    later: [
      ['Husserl', 'Ideas I (1913), §103–104', 'doxic positing; Urdoxa, the primal belief'],
      ['Arendt', 'Socrates (1954)', 'δόξα as how the world opens to me, “it seems to me”'],
      ['Bourdieu', 'Outline of a Theory of Practice (1972)', 'doxa: what goes without saying in a society'],
      ['Barthes', 'Roland Barthes by Roland Barthes (1975)', 'the Doxa, public opinion as a voice of nature'],
    ],
  },
  δίκη: {
    ancient: [
      ['Hesiod', 'Works and Days 213–285', 'δίκη against ὕβρις; Zeus’ daughter Dike'],
      ['Anaximander', 'DK 12 B1', 'things “pay penalty (δίκη) and retribution to one another”'],
      ['Heraclitus', 'DK 22 B80', '“strife is justice” (δίκην ἔριν)'],
      ['Parmenides', 'DK 28 B1.14', 'avenging Dike keeps the keys to the gates of night and day'],
    ],
    later: [
      ['Nietzsche', 'Philosophy in the Tragic Age of the Greeks (1873)', 'Anaximander’s penalty for coming to be'],
      ['Heidegger', 'The Anaximander Fragment (1946)', 'δίκη as order, “Fug”'],
      ['Derrida', 'Specters of Marx (1993), ch. 1', 'questions Heidegger’s reading of δίκη'],
    ],
  },
  κόσμος: {
    ancient: [
      ['Heraclitus', 'DK 22 B30', '“this κόσμος, the same for all, no god or man made”'],
      ['Pythagoras', 'Diogenes Laertius VIII.48', 'said to be the first to call the universe κόσμος'],
      ['Plato', 'Gorgias 508a', 'sky and earth, gods and humans are held together by order: so it is called κόσμος'],
      ['Plato', 'Timaeus 29a', 'the κόσμος is the most beautiful of things that have come to be'],
    ],
    later: [
      ['Humboldt', 'Kosmos (1845–62)', 'the universe as an ordered and beautiful whole'],
      ['Heidegger', 'On the Essence of Ground (1929)', 'a history of the word κόσμος from Heraclitus to Kant'],
    ],
  },
  κίνησις: {
    ancient: [
      ['Plato', 'Sophist 254d', 'κίνησις and rest among the greatest kinds'],
      ['Aristotle', 'Physics III.1, 201a10', 'motion: the actuality of what is potential, as such'],
    ],
    later: [
      ['Heidegger', 'Basic Concepts of Aristotelian Philosophy (1924)', 'κίνησις as the basic character of being'],
      ['Patočka', 'lectures on the “movement of existence” (1960s–70s)', 'human life understood through Aristotle’s κίνησις'],
    ],
  },
  λήθη: {
    ancient: [
      ['Hesiod', 'Theogony 227', 'Lethe, a child of Strife'],
      ['Plato', 'Republic X, 621a', 'souls cross the plain of Λήθη and drink from the river of Unmindfulness'],
      ['Plato', 'Phaedrus 248c', 'a soul weighed down by forgetfulness (λήθη) loses its wings'],
    ],
    later: [
      ['Heidegger', 'Parmenides (1942–43)', 'λήθη as the concealment within ἀλήθεια'],
      ['Weinrich', 'Lethe: The Art and Critique of Forgetting (1997)', 'a cultural history of forgetting'],
    ],
  },
  μορφή: {
    ancient: [
      ['Aristotle', 'Physics II.1, 193a30', 'nature is also the μορφή and form, rather than the matter'],
      ['Aristotle', 'Metaphysics Z.3, 1029a3', 'the shape (μορφή) of the form, as against matter and the compound'],
    ],
    later: [
      ['Husserl', 'Ideas I (1913), §85', 'intentional μορφή forming sensuous ὕλη'],
      ['Heidegger', 'The Origin of the Work of Art (1935–36)', 'the matter–form scheme'],
      ['Simondon', 'Individuation (1958/64)', 'against the hylomorphic scheme'],
    ],
  },
  μῦθος: {
    ancient: [
      ['Plato', 'Republic II, 377a–c', 'which μῦθοι may be told to children'],
      ['Plato', 'Phaedo 114d', 'a risk worth taking: the closing μῦθος of the soul’s journey'],
      ['Aristotle', 'Poetics 6, 1450a38', 'the plot (μῦθος) is the soul of tragedy'],
    ],
    later: [
      ['Heidegger', 'What Is Called Thinking? (1951–52)', 'μῦθος and λόγος are not opposed in early thought'],
      ['Ricoeur', 'Time and Narrative, vol. 1 (1983)', 'Aristotle’s μῦθος as emplotment'],
    ],
  },
  νοῦς: {
    ancient: [
      ['Anaxagoras', 'DK 59 B12', 'νοῦς is unlimited, self-ruling, mixed with nothing'],
      ['Aristotle', 'De Anima III.5, 430a', 'the intellect that makes all things'],
      ['Aristotle', 'Metaphysics Λ.9, 1074b34', 'divine thought is thinking of thinking'],
      ['Plotinus', 'Enneads V.1', 'Intellect, the second hypostasis'],
    ],
    later: [
      ['Hegel', 'Encyclopaedia (1830), end', 'closes with Metaphysics Λ.7 on νοῦς, quoted in Greek'],
      ['Brentano', 'The Psychology of Aristotle (1867)', 'the νοῦς ποιητικός'],
      ['Heidegger', 'Plato’s Sophist (1924–25)', 'νοῦς as direct seeing'],
    ],
  },
  νῦν: {
    ancient: [
      ['Parmenides', 'DK 28 B8.5', 'it never was nor will be, since it is now (νῦν) all together'],
      ['Aristotle', 'Physics IV.10–13, 218a–222b', 'the now: limit of time and what makes it continuous'],
      ['Paul', 'Romans 3:26', 'ἐν τῷ νῦν καιρῷ, “in the now-time”'],
    ],
    later: [
      ['Heidegger', 'Being and Time (1927), §81', 'ordinary time as a sequence of nows'],
      ['Derrida', 'Ousia and Grammē (1968)', 'on Heidegger’s footnote about Aristotle’s νῦν'],
      ['Agamben', 'The Time That Remains (2000)', 'Paul’s ho nyn kairos, messianic time'],
    ],
  },
  πόλις: {
    ancient: [
      ['Sophocles', 'Antigone 370', 'ὑψίπολις ἄπολις: high in the city, cast out of it'],
      ['Plato', 'Republic II, 369a', 'founding a πόλις in speech to see justice writ large'],
      ['Aristotle', 'Politics I.2, 1253a', 'the human is by nature a political animal'],
    ],
    later: [
      ['Heidegger', 'Introduction to Metaphysics (1935)', 'reads the Antigone chorus; πόλις as the site of history'],
      ['Arendt', 'The Human Condition (1958), §27', 'the πόλις as organized remembrance'],
      ['Strauss', 'The City and Man (1964)', 'political philosophy as the question of the πόλις'],
    ],
  },
  πάθος: {
    ancient: [
      ['Aristotle', 'De Interpretatione 1, 16a3', 'spoken words are symbols of affections (παθήματα) in the soul'],
      ['Aristotle', 'Rhetoric II.1, 1378a', 'the emotions (πάθη) as what changes judgement'],
      ['Zeno of Citium', 'Diogenes Laertius VII.110', 'πάθος as an irrational, excessive impulse'],
    ],
    later: [
      ['Nietzsche', 'On the Genealogy of Morality (1887), I.2', 'the pathos of distance'],
      ['Heidegger', 'Being and Time (1927), §29', 'Rhetoric II as the first hermeneutic of moods'],
    ],
  },
  σοφία: {
    ancient: [
      ['Heraclitus', 'DK 22 B41', 'the wise (τὸ σοφόν) is one thing: to know the thought that steers all'],
      ['Plato', 'Apology 23a', 'human wisdom is worth little or nothing'],
      ['Aristotle', 'Metaphysics A.1–2, 982a', 'σοφία is knowledge of first causes'],
      ['Aristotle', 'Nicomachean Ethics VI.7, 1141a', 'σοφία as νοῦς together with ἐπιστήμη'],
    ],
    later: [
      ['Heidegger', 'What Is Philosophy? (1955)', 'φιλοσοφία as answering to τὸ σοφόν'],
      ['Hadot', 'What Is Ancient Philosophy? (1995)', 'σοφία as a way of life the philosopher only loves'],
    ],
  },
  τόπος: {
    ancient: [
      ['Plato', 'Phaedrus 247c', 'the place beyond the heavens (ὑπερουράνιος τόπος)'],
      ['Aristotle', 'Physics IV.4, 212a20', 'place is the innermost unmoved boundary of the container'],
    ],
    later: [
      ['Heidegger', 'Art and Space (1969)', 'place before space'],
      ['Casey', 'The Fate of Place (1997)', 'from Aristotle’s τόπος to modern space'],
    ],
  },
  γῆ: {
    ancient: [
      ['Thales', 'Aristotle, De Caelo II.13, 294a28', 'the earth (γῆ) rests on water like a log'],
      ['Plato', 'Timaeus 55d–56a', 'the cube is given to earth, the most stable body'],
      ['Aristotle', 'De Caelo II.14', 'the earth is a sphere at the centre'],
    ],
    later: [],
  },
  γένεσις: {
    ancient: [
      ['Plato', 'Timaeus 27d–28a', 'what always is and has no γένεσις, against what becomes and never is'],
      ['Aristotle', 'On Generation and Corruption (Περὶ γενέσεως καὶ φθορᾶς)', 'coming to be, against alteration'],
    ],
    later: [
      ['Husserl', 'Analyses Concerning Passive Synthesis (1920s)', 'genetic phenomenology: how meaning comes to be'],
      ['Derrida', 'The Problem of Genesis in Husserl’s Philosophy (1954)', 'his first book'],
    ],
  },
  ζῷον: {
    ancient: [
      ['Plato', 'Timaeus 30b', 'the cosmos is a living being (ζῷον), with soul and mind'],
      ['Aristotle', 'Politics I.2, 1253a', 'πολιτικὸν ζῷον; the living being that has λόγος'],
    ],
    later: [
      ['Heidegger', 'Being and Time (1927), §10', 'ζῷον λόγον ἔχον behind animal rationale'],
      ['Arendt', 'The Human Condition (1958), §4', 'zōon politikon and its Latin mistranslation'],
      ['Derrida', 'The Animal That Therefore I Am (2006)', 'the ζῷον and the line drawn between human and animal'],
    ],
  },
  θεός: {
    ancient: [
      ['Xenophanes', 'DK 21 B23', 'one god (εἷς θεός), greatest, like mortals neither in body nor thought'],
      ['Heraclitus', 'DK 22 B67', 'god is day night, winter summer, war peace'],
      ['Aristotle', 'Metaphysics Λ.7, 1072b30', 'god is a living being, eternal, most good'],
    ],
    later: [
      ['Hegel', 'Encyclopaedia (1830), end', 'quotes Λ.7 in Greek: “for this is ὁ θεός”'],
      ['Heidegger', 'Identity and Difference (1957)', 'onto-theo-logy: how the θεός entered philosophy'],
    ],
  },
  θεωρία: {
    ancient: [
      ['Herodotus', 'Histories I.30', 'Solon travels “for the sake of θεωρίη”, to see the world'],
      ['Aristotle', 'Nicomachean Ethics X.7, 1177a', 'θεωρία is the highest happiness'],
    ],
    later: [
      ['Husserl', 'The Vienna Lecture (1935)', 'the theoretical attitude born in Greece'],
      ['Heidegger', 'Science and Reflection (1954)', 'θεωρία from θέα and ὁράω: looking at the look'],
      ['Gadamer', 'In Praise of Theory (1983)', 'θεωρία as taking part, as at a festival'],
    ],
  },
  ἕξις: {
    ancient: [
      ['Aristotle', 'Categories 8, 8b27', 'ἕξις (lasting state) against διάθεσις (passing condition)'],
      ['Aristotle', 'Nicomachean Ethics II.5, 1105b', 'virtue is a ἕξις, not a feeling or capacity'],
    ],
    later: [
      ['Heidegger', 'Basic Concepts of Aristotelian Philosophy (1924)', 'ἕξις as being composed toward something'],
      ['Bourdieu', 'Outline of a Theory of Practice (1972)', 'bodily hexis: posture as a social habit'],
      ['Agamben', 'The Use of Bodies (2014)', 'ἕξις and use'],
    ],
  },
  ἔργον: {
    ancient: [
      ['Hesiod', 'Works and Days (Ἔργα καὶ Ἡμέραι)', 'work as the lot of humans'],
      ['Plato', 'Republic I, 352e', 'the ἔργον of each thing is what only it, or it best, can do'],
      ['Aristotle', 'Nicomachean Ethics I.7, 1097b24', 'the function argument: what is the ἔργον of a human?'],
    ],
    later: [
      ['Humboldt (W. von)', 'On Language (1836)', 'language is no ἔργον (work) but ἐνέργεια (activity)'],
      ['Heidegger', 'The Origin of the Work of Art (1935–36)', 'the work, ἔργον, sets up a world'],
      ['Agamben', 'The Work of Man (2007)', 'a human being without ἔργον'],
    ],
  },
  φιλία: {
    ancient: [
      ['Plato', 'Lysis', 'what is the φίλον? The dialogue ends unresolved'],
      ['Aristotle', 'Nicomachean Ethics VIII–IX', 'three kinds of φιλία; the friend is another self'],
    ],
    later: [
      ['Derrida', 'The Politics of Friendship (1994)', '“O friends, there is no friend”'],
      ['Agamben', 'The Friend (2004)', 'friendship as con-sentiment of existing'],
    ],
  },
  χρόνος: {
    ancient: [
      ['Anaximander', 'DK 12 B1', '“according to the ordering of χρόνος”'],
      ['Plato', 'Timaeus 37d', 'time is a moving image of eternity'],
      ['Aristotle', 'Physics IV.11, 219b1', 'time is the number of motion by before and after'],
    ],
    later: [
      ['Heidegger', 'Being and Time (1927), §81', 'comments on Aristotle’s definition'],
      ['Deleuze', 'The Logic of Sense (1969), series 23', 'Chronos against Aion'],
      ['Agamben', 'The Time That Remains (2000)', 'χρόνος against καιρός'],
    ],
  },
  ψεῦδος: {
    ancient: [
      ['Plato', 'Sophist 260c–264b', 'how a false statement (ψεῦδος) can be possible'],
      ['Aristotle', 'Metaphysics Θ.10, 1051b', 'true and false in combining and separating'],
    ],
    later: [
      ['Heidegger', 'Being and Time (1927), §7B, §44', 'ψεύδεσθαι as covering up'],
    ],
  },
  αἰτία: {
    ancient: [
      ['Plato', 'Phaedo 96a–99d', 'Socrates’ search for the αἰτία, and his disappointment with Anaxagoras'],
      ['Aristotle', 'Physics II.3, 194b–195a', 'the four causes'],
      ['Aristotle', 'Metaphysics A.3, 983a', 'wisdom is knowledge of first causes (αἰτίαι)'],
    ],
    later: [
      ['Heidegger', 'The Question Concerning Technology (1954)', 'the four causes as ways of being responsible'],
    ],
  },
  αἰών: {
    ancient: [
      ['Heraclitus', 'DK 22 B52', 'αἰών is a child at play, moving pieces: the kingdom is a child’s'],
      ['Plato', 'Timaeus 37d', 'time as a moving image of αἰών'],
      ['Aristotle', 'De Caelo I.9, 279a', 'αἰών from ἀεὶ ὤν, “always being”'],
    ],
    later: [
      ['Nietzsche', 'Philosophy in the Tragic Age of the Greeks (1873)', 'the world as a game of Aion'],
      ['Heidegger', 'The Principle of Reason (1955–56)', 'closes on B52'],
      ['Deleuze', 'The Logic of Sense (1969), series 23', 'Aion, the time of pure events'],
    ],
  },
  εἶναι: {
    ancient: [
      ['Parmenides', 'DK 28 B2.3', 'the way “that it is, and cannot not be”'],
      ['Parmenides', 'DK 28 B3', 'τὸ γὰρ αὐτὸ νοεῖν ἐστίν τε καὶ εἶναι'],
    ],
    later: [
      ['Heidegger', 'Introduction to Metaphysics (1935)', 'the grammar and etymology of εἶναι'],
      ['Kahn', 'The Verb “Be” in Ancient Greek (1973)', 'the uses of εἶναι, mapped'],
    ],
  },
  εἶδος: {
    ancient: [
      ['Plato', 'Republic X, 596a–b', 'one εἶδος for each set of many things with the same name'],
      ['Aristotle', 'Metaphysics Z.7, 1032b1', 'by εἶδος I mean the essence of each thing'],
    ],
    later: [
      ['Husserl', 'Ideas I (1913), §3', 'the eidos and seeing essences (eidetic reduction)'],
      ['Heidegger', 'Plato’s Doctrine of Truth (1940)', 'εἶδος as the look'],
    ],
  },
  μοῖρα: {
    ancient: [
      ['Homer', 'Iliad 16.849', 'destructive μοῖρα killed Patroclus'],
      ['Parmenides', 'DK 28 B8.37', 'Μοῖρα has bound what is to be whole and unmoved'],
      ['Plato', 'Republic X, 617c', 'the three Μοῖραι, daughters of Necessity'],
    ],
    later: [
      ['Heidegger', 'Moira (Parmenides VIII, 34–41) (1952)', 'the dispensing that grants being'],
    ],
  },
  οἰκείωσις: {
    ancient: [
      ['Chrysippus', 'Diogenes Laertius VII.85', 'an animal’s first impulse is toward its own preservation'],
      ['Hierocles', 'Elements of Ethics; Stobaeus IV.27.23', 'concentric circles of concern, drawn inward'],
    ],
    later: [
      ['Striker', 'The Role of Oikeiosis in Stoic Ethics (1983)', 'how Stoic ethics grows from self-concern'],
    ],
  },
  οὐσία: {
    ancient: [
      ['Plato', 'Republic VI, 509b', 'the Good is beyond οὐσία (ἐπέκεινα τῆς οὐσίας)'],
      ['Aristotle', 'Categories 5, 2a11', 'primary οὐσία: this man, this horse'],
      ['Aristotle', 'Metaphysics Z.1, 1028b4', '“what is being?” amounts to “what is οὐσία?”'],
      ['Council of Nicaea', 'Creed, 325 CE', 'the Son is ὁμοούσιος, “of the same οὐσία”, as the Father'],
    ],
    later: [
      ['Heidegger', 'Being and Time (1927), §6', 'οὐσία means παρουσία, presence'],
      ['Derrida', 'Ousia and Grammē (1968)', 'οὐσία and the metaphysics of presence'],
      ['Levinas', 'Otherwise than Being (1974)', 'takes up “beyond οὐσία”'],
    ],
  },
  'τὸ αὐτό': {
    ancient: [
      ['Parmenides', 'DK 28 B3', '“for the same (τὸ αὐτό) is thinking and being”'],
      ['Plato', 'Sophist 254e', 'the same (ταὐτόν) and the other among the greatest kinds'],
    ],
    later: [
      ['Heidegger', 'Identity and Difference (1957)', 'reads τὸ αὐτό in B3 as belonging-together'],
    ],
  },
  θαυμάζειν: {
    ancient: [
      ['Plato', 'Theaetetus 155d', 'wonder (τὸ θαυμάζειν) is the philosopher’s feeling'],
      ['Aristotle', 'Metaphysics A.2, 982b12', 'through wondering people began to philosophise'],
    ],
    later: [
      ['Heidegger', 'Basic Questions of Philosophy (1937–38)', 'θαυμάζειν as the basic mood of the first beginning'],
      ['Heidegger', 'What Is Philosophy? (1955)', 'wonder as ἀρχή'],
      ['Arendt', 'The Life of the Mind (1978)', 'thaumazein and the start of thinking'],
    ],
  },
  εὐδαιμονία: {
    ancient: [
      ['Democritus', 'DK 68 B170', 'εὐδαιμονίη lives in the soul'],
      ['Aristotle', 'Nicomachean Ethics I.7, 1098a16', 'activity of soul in accordance with virtue, in a complete life'],
    ],
    later: [
      ['Kant', 'Metaphysics of Morals (1797), preface', 'rejects eudaemonism as the euthanasia of morals'],
      ['Anscombe', 'Modern Moral Philosophy (1958)', 'calls for ethics built again on flourishing'],
      ['Nussbaum', 'The Fragility of Goodness (1986)', 'εὐδαιμονία exposed to luck'],
    ],
  },
  υἱός: {
    ancient: [
      ['Gospel of Mark', '1:11', '“you are my υἱός, the beloved”'],
      ['Council of Nicaea', 'Creed, 325 CE', 'the Son (υἱός) as of one being with the Father'],
    ],
    later: [],
  },
  ἁρμονία: {
    ancient: [
      ['Heraclitus', 'DK 22 B51', 'a backward-turning ἁρμονίη, as of the bow and the lyre'],
      ['Heraclitus', 'DK 22 B54', 'unseen ἁρμονίη is stronger than seen'],
      ['Philolaus', 'DK 44 B6', 'limiters and unlimiteds bound by ἁρμονία'],
      ['Plato', 'Phaedo 85e–86d', 'Simmias: is the soul an ἁρμονία of the body?'],
    ],
    later: [],
  },
  ὑποκείμενον: {
    ancient: [
      ['Aristotle', 'Categories 2, 1a20', 'said of a subject, and in a subject (ὑποκείμενον)'],
      ['Aristotle', 'Metaphysics Z.3, 1028b36', 'the substrate as a candidate for οὐσία'],
    ],
    later: [
      ['Heidegger', 'The Age of the World Picture (1938)', 'ὑποκείμενον, subiectum, subject: man becomes the subject'],
      ['Heidegger', 'The Origin of the Work of Art (1935–36)', 'the thing as bearer of properties'],
    ],
  },
  ῥῆμα: {
    ancient: [
      ['Plato', 'Sophist 262a', 'a statement weaves an ὄνομα with a ῥῆμα'],
      ['Aristotle', 'De Interpretatione 3, 16b6', 'a ῥῆμα signifies time as well'],
    ],
    later: [
      ['Heidegger', 'Introduction to Metaphysics (1935), ch. 2', 'the grammar of “being”: ὄνομα and ῥῆμα'],
    ],
  },
  'τὰ ὄντα': {
    ancient: [
      ['Homer', 'Iliad 1.70', 'Calchas knew τά τ’ ἐόντα τά τ’ ἐσσόμενα, what is, will be, and was'],
      ['Anaximander', 'DK 12 B1', 'whence τοῖς οὖσι, for beings, is their coming to be'],
    ],
    later: [
      ['Heidegger', 'The Anaximander Fragment (1946)', 'reads Calchas’ τὰ ἐόντα alongside Anaximander'],
    ],
  },
  πρᾶξις: {
    ancient: [
      ['Aristotle', 'Nicomachean Ethics VI.5, 1140b6', 'the end of πρᾶξις is acting well itself'],
      ['Aristotle', 'Poetics 6, 1449b24', 'tragedy is the imitation of a πρᾶξις'],
    ],
    later: [
      ['Marx', 'Theses on Feuerbach (1845)', 'Praxis: the point is to change the world'],
      ['Arendt', 'The Human Condition (1958), ch. 5', 'action as πρᾶξις'],
      ['Gadamer', 'Reason in the Age of Science (1976)', 'hermeneutics as practical philosophy'],
    ],
  },
  ἀΐδιος: {
    ancient: [
      ['Aristotle', 'Physics VIII.1, 250b–252b', 'whether motion is everlasting (ἀΐδιος)'],
      ['Aristotle', 'Metaphysics Θ.8, 1050b7', 'everlasting things are prior to perishable ones'],
    ],
    later: [],
  },
  ἄγγελος: {
    ancient: [
      ['Homer', 'Iliad 2.786', 'swift Iris comes as ἄγγελος from Zeus'],
      ['Gospel of Luke', '2:10', 'the ἄγγελος to the shepherds: “fear not”'],
    ],
    later: [],
  },
  ἀνάγκη: {
    ancient: [
      ['Parmenides', 'DK 28 B8.30', 'mighty Ἀνάγκη holds what is in the bonds of a limit'],
      ['Plato', 'Timaeus 47e–48a', 'the world is a mixture of νοῦς persuading ἀνάγκη'],
      ['Plato', 'Republic X, 616c', 'the spindle of Necessity'],
    ],
    later: [
      ['Freud', 'Civilization and Its Discontents (1930)', 'Eros and Ananke as the parents of civilization'],
    ],
  },
  ἔλεγχος: {
    ancient: [
      ['Plato', 'Gorgias 470c–475e', 'Socrates’ refutation of Polus'],
      ['Plato', 'Sophist 230d', 'ἔλεγχος as the greatest purification'],
    ],
    later: [
      ['Vlastos', 'The Socratic Elenchus (1983)', 'what Socratic refutation can prove'],
    ],
  },
  ἄπειρον: {
    ancient: [
      ['Anaximander', 'DK 12 A9, B1', 'the ἄπειρον as source of all things'],
      ['Aristotle', 'Physics III.4–8', 'the infinite exists only potentially'],
      ['Plato', 'Philebus 16c, 23c', 'all things are of limit and the unlimited'],
    ],
    later: [
      ['Heidegger', 'The Anaximander Fragment (1946)', 'why he leaves the ἄπειρον sentence out'],
    ],
  },
  ἀπορία: {
    ancient: [
      ['Plato', 'Meno 80a', 'Socrates as a stingray that numbs: Meno’s ἀπορία'],
      ['Aristotle', 'Metaphysics B.1, 995a24', 'going through the ἀπορίαι first, as untying a knot'],
    ],
    later: [
      ['Kofman', 'Beyond Aporia? (1983)', 'ἀπορία and πόρος in Plato'],
      ['Derrida', 'Aporias (1993)', 'death and the impassable'],
    ],
  },
  ἀνάμνησις: {
    ancient: [
      ['Plato', 'Meno 81c–86b', 'learning is recollection; the slave boy and the square'],
      ['Plato', 'Phaedo 72e–77a', 'recollection of the Equal itself'],
      ['Aristotle', 'On Memory 2, 451a–b', 'ἀνάμνησις as searching for a memory'],
    ],
    later: [
      ['Lyotard', 'The Inhuman (1988)', 'anamnesis as working through what was never inscribed'],
    ],
  },
  ἀπόφανσις: {
    ancient: [
      ['Aristotle', 'De Interpretatione 4–5, 17a2–8', 'only the statement (λόγος ἀποφαντικός) is true or false'],
    ],
    later: [
      ['Husserl', 'Formal and Transcendental Logic (1929)', 'apophantic logic, the logic of judgments'],
      ['Heidegger', 'Being and Time (1927), §33', 'the apophantic “as” against the hermeneutic “as”'],
    ],
  },
  ἀπόδειξις: {
    ancient: [
      ['Herodotus', 'Histories, proem', 'this is the ἀπόδεξις (showing forth) of his inquiry'],
      ['Aristotle', 'Posterior Analytics I.2, 71b17', 'ἀπόδειξις is a syllogism that produces knowledge'],
    ],
    later: [],
  },
  διαλεκτική: {
    ancient: [
      ['Plato', 'Republic VII, 532a–534e', 'dialectic as the coping-stone of studies'],
      ['Plato', 'Sophist 253d', 'dividing by kinds is the dialectician’s knowledge'],
      ['Aristotle', 'Topics I.1, 100a', 'reasoning from accepted opinions'],
    ],
    later: [
      ['Kant', 'Critique of Pure Reason (1781)', 'the Transcendental Dialectic: illusions of reason'],
      ['Hegel', 'Science of Logic (1812–16)', 'dialectic as the movement of the concept'],
      ['Gadamer', 'Plato’s Dialectical Ethics (1931)', 'dialectic as conversation'],
      ['Adorno', 'Negative Dialectics (1966)', 'dialectics without synthesis'],
    ],
  },
  διάνοια: {
    ancient: [
      ['Plato', 'Republic VI, 511d–e', 'διάνοια, the third segment of the divided line'],
      ['Plato', 'Sophist 263e', 'thinking is the soul’s silent dialogue with itself'],
    ],
    later: [
      ['Arendt', 'The Life of the Mind (1978)', 'thinking as the silent dialogue of Sophist 263e'],
    ],
  },
  ἐνέργεια: {
    ancient: [
      ['Aristotle', 'Metaphysics Θ.6–8, 1048a–1051a', 'ἐνέργεια is prior to δύναμις'],
      ['Aristotle', 'Nicomachean Ethics I.7, 1098a16', 'the human good is an ἐνέργεια of the soul'],
    ],
    later: [
      ['Gregory Palamas', 'Triads (c. 1340)', 'God’s ἐνέργειαι, distinct from his οὐσία'],
      ['Humboldt (W. von)', 'On Language (1836)', 'language is ἐνέργεια, not ἔργον'],
      ['Heidegger', 'Aristotle’s Metaphysics Θ 1–3 (1931)', 'ἐνέργεια as being-at-work'],
      ['Agamben', 'The Use of Bodies (2014)', 'ἐνέργεια and use'],
    ],
  },
  ἐντελέχεια: {
    ancient: [
      ['Aristotle', 'De Anima II.1, 412a27', 'the soul is the first ἐντελέχεια of a living body'],
      ['Aristotle', 'Physics III.1, 201a10', 'motion defined as an ἐντελέχεια'],
    ],
    later: [
      ['Leibniz', 'Monadology (1714), §18', 'monads may be called entelechies'],
      ['Heidegger', 'On the Essence and Concept of Φύσις (1939)', 'having-itself-in-its-end'],
    ],
  },
  ἐπιστήμη: {
    ancient: [
      ['Plato', 'Theaetetus 145e–210b', 'what is ἐπιστήμη? Three answers, all refuted'],
      ['Aristotle', 'Nicomachean Ethics VI.3, 1139b', 'knowledge of what cannot be otherwise'],
    ],
    later: [
      ['Foucault', 'The Order of Things (1966)', 'the épistémè of an age'],
    ],
  },
  ἐπιμέλεια: {
    ancient: [
      ['Plato', 'Apology 29d–e', 'are you not ashamed to care for money and not for your soul?'],
      ['Plato', 'Alcibiades I, 127e', 'ἐπιμελεῖσθαι ἑαυτοῦ, to take care of oneself'],
    ],
    later: [
      ['Patočka', 'Plato and Europe (1973)', 'care for the soul'],
      ['Foucault', 'The Hermeneutics of the Subject (1982)', 'epimeleia heautou, care of the self'],
    ],
  },
  κατηγορία: {
    ancient: [
      ['Aristotle', 'Categories 4, 1b25', 'the ten categories: substance, quantity, quality…'],
      ['Aristotle', 'Metaphysics Δ.7, 1017a22', 'being is said in as many ways as the categories'],
    ],
    later: [
      ['Kant', 'Critique of Pure Reason (1781), A80/B106', 'the table of categories, after Aristotle'],
      ['Peirce', 'On a New List of Categories (1867)', 'three categories instead of ten'],
      ['Heidegger', 'Being and Time (1927), §9', 'existentials against categories'],
    ],
  },
  μεταβολή: {
    ancient: [
      ['Aristotle', 'Physics V.1, 224b', 'kinds of μεταβολή: generation, destruction, motion'],
      ['Aristotle', 'Metaphysics Λ.2, 1069b', 'change is from opposite to opposite'],
    ],
    later: [],
  },
  μέθοδος: {
    ancient: [
      ['Plato', 'Phaedrus 270c–d', 'the μέθοδος of Hippocrates applied to the soul'],
      ['Aristotle', 'Nicomachean Ethics I.1, 1094a1', 'every art and every μέθοδος aims at some good'],
    ],
    later: [
      ['Gadamer', 'Truth and Method (1960)', 'truth that method cannot reach'],
      ['Heidegger', 'The Nature of Language (1957–58)', 'μέθοδος as the way (ὁδός) we follow'],
    ],
  },
  παρουσία: {
    ancient: [
      ['Plato', 'Phaedo 100d', 'the beautiful is beautiful by the παρουσία of Beauty'],
      ['Gospel of Matthew', '24:27', 'the παρουσία of the Son of Man'],
    ],
    later: [
      ['Heidegger', 'Being and Time (1927), §6', 'οὐσία as παρουσία'],
      ['Derrida', 'Of Grammatology (1967)', 'the metaphysics of presence'],
      ['Agamben', 'The Time That Remains (2000)', 'Paul’s παρουσία'],
    ],
  },
  παράδειγμα: {
    ancient: [
      ['Plato', 'Timaeus 28a–29b', 'the maker looks to an eternal παράδειγμα'],
      ['Plato', 'Statesman 277d–279b', 'weaving as the παράδειγμα of statesmanship'],
      ['Aristotle', 'Rhetoric I.2, 1356b', 'the example as rhetorical induction'],
    ],
    later: [
      ['Kuhn', 'The Structure of Scientific Revolutions (1962)', 'paradigms and their shifts'],
      ['Agamben', 'The Signature of All Things (2008)', '“What is a paradigm?”'],
    ],
  },
  προαίρεσις: {
    ancient: [
      ['Aristotle', 'Nicomachean Ethics III.2, 1111b', 'choice is voluntary but not all the voluntary is chosen'],
      ['Epictetus', 'Discourses I.1', 'only our προαίρεσις is up to us'],
    ],
    later: [
      ['Hadot', 'The Inner Citadel (1992)', 'Marcus Aurelius and Epictetus’ προαίρεσις'],
    ],
  },
  πρόοδος: {
    ancient: [
      ['Proclus', 'Elements of Theology, props. 25–39', 'remaining, procession (πρόοδος), return'],
      ['Plotinus', 'Enneads V.2', 'all comes forth from the One without diminishing it'],
    ],
    later: [
      ['Beierwaltes', 'Proklos (1965)', 'the triad of remaining, procession, return'],
    ],
  },
  συμβεβηκός: {
    ancient: [
      ['Aristotle', 'Metaphysics Δ.30, 1025a14', 'what belongs to something, but neither necessarily nor usually'],
      ['Aristotle', 'Metaphysics E.2, 1026b', 'there is no science of the accidental'],
    ],
    later: [
      ['Brentano', 'On the Several Senses of Being in Aristotle (1862)', 'the first sense: being κατὰ συμβεβηκός'],
    ],
  },
  συλλογισμός: {
    ancient: [
      ['Aristotle', 'Prior Analytics I.1, 24b18', 'a λόγος in which, some things laid down, something else follows'],
      ['Aristotle', 'Topics I.1, 100a25', 'the same definition, applied to dialectic'],
    ],
    later: [
      ['Kant', 'The False Subtlety of the Four Syllogistic Figures (1762)', 'only the first figure is needed'],
    ],
  },
  ποίησις: {
    ancient: [
      ['Plato', 'Symposium 205b–c', 'every passing from not-being into being is ποίησις'],
      ['Aristotle', 'Nicomachean Ethics VI.4, 1140a', 'ποίησις differs from πρᾶξις'],
      ['Aristotle', 'Poetics', 'Περὶ ποιητικῆς: tragedy, plot, imitation'],
    ],
    later: [
      ['Heidegger', 'The Question Concerning Technology (1954)', 'ποίησις as bringing-forth'],
      ['Arendt', 'The Human Condition (1958)', 'work as fabrication'],
      ['Agamben', 'The Man Without Content (1970)', '“Poiesis and Praxis”'],
    ],
  },
  χρῆμα: {
    ancient: [
      ['Protagoras', 'DK 80 B1 (Plato, Theaetetus 152a)', 'of all χρήματα the measure is man'],
      ['Anaxagoras', 'DK 59 B1', 'all χρήματα were together'],
    ],
    later: [
      ['Heidegger', 'Nietzsche, vol. 4 (1940)', 'reads Protagoras: χρήματα as things in use'],
    ],
  },
  λέγειν: {
    ancient: [
      ['Parmenides', 'DK 28 B6.1', 'χρὴ τὸ λέγειν τε νοεῖν τ’ ἐὸν ἔμμεναι'],
      ['Heraclitus', 'DK 22 B50', 'listening to the λόγος'],
    ],
    later: [
      ['Heidegger', 'Logos (Heraclitus, Fragment B50) (1951)', 'λέγειν as laying out and gathering'],
      ['Heidegger', 'What Is Called Thinking? (1951–52)', 'reads B6 word by word'],
    ],
  },
  νοεῖν: {
    ancient: [
      ['Parmenides', 'DK 28 B3', 'the same is νοεῖν and being'],
      ['Aristotle', 'De Anima III.4, 429a', 'thinking is like perceiving: being affected by the thinkable'],
    ],
    later: [
      ['Heidegger', 'Introduction to Metaphysics (1935)', 'νοεῖν as apprehending'],
      ['Heidegger', 'What Is Called Thinking? (1951–52)', 'νοεῖν as taking to heart'],
    ],
  },
}

const NFC = new Map(Object.entries(SOURCES).map(([k, v]) => [k.normalize('NFC'), v]))
export const sourcesFor = (greek: string): WordSources | undefined => NFC.get(greek.normalize('NFC'))
