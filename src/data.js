window.LESEWELT_DATA = {
  meta: {
    title: 'LeseWelt 3D',
    saveKey: 'lesewelt_3d_github_pro_v1',
    version: '4.0.0-github-pro'
  },
  locations: {
    start: { x: 0, z: 12, name: 'Startplatz' },
    lukas: { x: 3, z: 5, name: 'Lukas' },
    wohnzimmer: { x: -22, z: 6, name: 'das Wohnzimmer' },
    kueche: { x: -10, z: 6, name: 'die Küche' },
    bad: { x: 2, z: 6, name: 'das Badezimmer' },
    schlafzimmer: { x: -22, z: -8, name: 'das Schlafzimmer' },
    garten: { x: -10, z: -22, name: 'der Garten' },
    schule: { x: 28, z: -8, name: 'die Schule' },
    bibliothek: { x: 46, z: -10, name: 'die Bibliothek' },
    cafe: { x: 20, z: 24, name: 'das Café' },
    bahnhof: { x: -44, z: 30, name: 'der Bahnhof' },
    markt: { x: 42, z: 26, name: 'der Markt' },
    park: { x: -40, z: -32, name: 'der Park' },
    museum: { x: 12, z: -38, name: 'das Museum' },
    rathaus: { x: -48, z: -2, name: 'das Rathaus' },
    final: { x: 0, z: -42, name: 'Reflexionsplatz' }
  },
  quests: [
    { phase: 'Modeling', target: 'lukas', title: 'Temui Lukas', text: 'Mulai dari Startplatz dan temui Lukas. Ia akan memberi contoh cara membaca petunjuk spasial.', hint: 'Ikuti penanda kuning di dekat plaza.', reward: 20 },
    { phase: 'Inquiry', target: 'kueche', title: 'Cari die Küche', text: 'Ich habe Hunger. Ich möchte kochen. Die Küche ist zwischen dem Wohnzimmer und dem Badezimmer.', hint: 'zwischen = di antara. Cari ruangan di antara Wohnzimmer dan Badezimmer.', reward: 35, reading: 'kueche' },
    { phase: 'Inquiry', target: 'wohnzimmer', title: 'Cari das Wohnzimmer', text: 'Das Wohnzimmer ist links von der Küche und vor dem Schlafzimmer.', hint: 'links von = di sebelah kiri; vor = di depan.', reward: 35, reading: 'wohnung' },
    { phase: 'Constructivism', target: 'bad', title: 'Temukan das Badezimmer', text: 'Das Badezimmer ist rechts von der Küche. Es ist klein, hell und sauber.', hint: 'rechts von = di sebelah kanan.', reward: 35 },
    { phase: 'Constructivism', target: 'schlafzimmer', title: 'Temukan das Schlafzimmer', text: 'Das Schlafzimmer liegt hinter dem Wohnzimmer. Dort stehen ein Bett und ein Schrank.', hint: 'hinter = di belakang.', reward: 35, reading: 'schlafzimmer' },
    { phase: 'Inquiry', target: 'garten', title: 'Pergi ke der Garten', text: 'Der Garten ist hinter der Küche. Im Garten gibt es Bäume, Blumen und eine Bank.', hint: 'Keluar dari area rumah menuju taman belakang.', reward: 40 },
    { phase: 'Learning Community', target: 'schule', title: 'Jelajahi die Schule', text: 'Die Schule ist neben der Bibliothek und gegenüber dem Museum.', hint: 'Cari bangunan sekolah di distrik timur.', reward: 45, reading: 'schule' },
    { phase: 'Questioning', target: 'bibliothek', title: 'Kunjungi die Bibliothek', text: 'Die Bibliothek ist rechts von der Schule. Sie ist ruhig und modern.', hint: 'Bangunan perpustakaan ada di kanan area sekolah.', reward: 45, reading: 'bibliothek' },
    { phase: 'Landeskunde', target: 'cafe', title: 'Cari das Café', text: 'Das Café liegt auf dem Stadtplatz, nicht weit vom Markt. Es ist gemütlich.', hint: 'Café berada di dekat plaza dan jalan batu.', reward: 45, reading: 'cafe' },
    { phase: 'Landeskunde', target: 'bahnhof', title: 'Pergi ke der Bahnhof', text: 'Der Bahnhof ist links vom Rathaus und neben der langen Straße.', hint: 'Cari area barat laut dekat rel kecil.', reward: 45 },
    { phase: 'Inquiry', target: 'museum', title: 'Cari das Museum', text: 'Das Museum liegt gegenüber der Schule und vor dem Reflexionsplatz.', hint: 'gegenüber = berseberangan/dihadapan.', reward: 50, reading: 'museum' },
    { phase: 'Vocabulary', target: 'vocab', title: 'Kumpulkan 8 Kartu Kosakata', text: 'Temukan kartu kosakata yang tersebar di kota. Kartu membantu memahami teks tanpa kamus.', hint: 'Kartu berwarna emas tersebar dekat bangunan dan pohon.', reward: 80, requiredVocab: 8 },
    { phase: 'Reflection', target: 'final', title: 'Refleksi Akhir', text: 'Datang ke Reflexionsplatz untuk menyelesaikan pengalaman belajar CTL.', hint: 'Reflexionsplatz berada di selatan plaza utama.', reward: 100 }
  ],
  readings: {
    wohnung: {
      tag: 'Beschreibender Text - Die Wohnung',
      title: 'Meine Wohnung', icon: '🏠',
      text: 'Meine Wohnung ist modern und hell. Das Wohnzimmer ist <b>links von</b> der Küche. Hinter dem Wohnzimmer liegt das Schlafzimmer. Das Badezimmer ist klein, aber sauber. Neben der Wohnung gibt es einen Garten mit Blumen und Bäumen.',
      vocab: ['hell = terang', 'links von = di sebelah kiri', 'hinter = di belakang', 'sauber = bersih', 'neben = di samping'],
      quiz: [
        { q: 'Wo liegt das Wohnzimmer?', options: ['Links von der Küche', 'Hinter dem Badezimmer', 'Neben der Schule'], answer: 0 },
        { q: 'Was gibt es neben der Wohnung?', options: ['einen Bahnhof', 'einen Garten', 'ein Museum'], answer: 1 },
        { q: 'Wie ist das Badezimmer?', options: ['klein und sauber', 'laut und dunkel', 'groß und alt'], answer: 0 }
      ]
    },
    kueche: {
      tag: 'Inquiry Text - Küche', title: 'Die Küche', icon: '🍳',
      text: 'Die Küche ist zwischen dem Wohnzimmer und dem Badezimmer. Sie ist nicht sehr groß, aber praktisch. In der Küche stehen ein Tisch, zwei Stühle, ein Herd und ein Kühlschrank. Am Morgen kocht Lukas Tee in der Küche.',
      vocab: ['zwischen = di antara', 'praktisch = praktis', 'der Herd = kompor', 'der Kühlschrank = kulkas'],
      quiz: [
        { q: 'Wo ist die Küche?', options: ['Zwischen Wohnzimmer und Badezimmer', 'Hinter dem Garten', 'Neben dem Bahnhof'], answer: 0 },
        { q: 'Was kocht Lukas am Morgen?', options: ['Kaffee', 'Tee', 'Suppe'], answer: 1 }
      ]
    },
    schlafzimmer: {
      tag: 'Spatial Text - Schlafzimmer', title: 'Das Schlafzimmer', icon: '🛏️',
      text: 'Das Schlafzimmer ist hinter dem Wohnzimmer. Es ist ruhig und gemütlich. In der Mitte steht ein Bett. Links vom Bett steht ein kleiner Tisch. Vor dem Fenster steht eine Pflanze.',
      vocab: ['ruhig = tenang', 'gemütlich = nyaman', 'in der Mitte = di tengah', 'vor = di depan'],
      quiz: [
        { q: 'Wo liegt das Schlafzimmer?', options: ['Hinter dem Wohnzimmer', 'Neben dem Café', 'Vor dem Markt'], answer: 0 },
        { q: 'Was steht vor dem Fenster?', options: ['eine Pflanze', 'ein Auto', 'ein Herd'], answer: 0 }
      ]
    },
    schule: {
      tag: 'Beschreibender Text - Die Schule', title: 'Die Schule', icon: '🏫',
      text: 'Die Schule ist groß und modern. Sie liegt neben der Bibliothek und gegenüber dem Museum. Vor der Schule gibt es einen Hof. Auf dem Hof sprechen die Schüler Deutsch und lesen kurze Texte.',
      vocab: ['gegenüber = berseberangan', 'der Hof = halaman', 'kurze Texte = teks pendek'],
      quiz: [
        { q: 'Wo liegt die Schule?', options: ['Neben der Bibliothek', 'Hinter dem Bahnhof', 'Zwischen Café und Markt'], answer: 0 },
        { q: 'Was machen die Schüler auf dem Hof?', options: ['Sie sprechen Deutsch', 'Sie schlafen', 'Sie kochen'], answer: 0 }
      ]
    },
    bibliothek: {
      tag: 'Reading & Viewing', title: 'Die Bibliothek', icon: '📚',
      text: 'Die Bibliothek ist rechts von der Schule. Sie hat große Fenster und viele Bücher. Innen ist es ruhig. Die Schüler lesen dort Texte über Häuser, Städte und Sehenswürdigkeiten.',
      vocab: ['rechts von = di sebelah kanan', 'das Fenster = jendela', 'viele Bücher = banyak buku'],
      quiz: [
        { q: 'Wo ist die Bibliothek?', options: ['Rechts von der Schule', 'Links vom Garten', 'Hinter der Küche'], answer: 0 },
        { q: 'Wie ist es in der Bibliothek?', options: ['ruhig', 'laut', 'dunkel'], answer: 0 }
      ]
    },
    cafe: {
      tag: 'Landeskunde', title: 'Das Café', icon: '☕',
      text: 'Das Café ist klein, warm und gemütlich. Es liegt am Stadtplatz, neben dem Markt. Vor dem Café stehen Tische und Stühle. Viele Menschen trinken Kaffee und lesen Zeitung.',
      vocab: ['gemütlich = nyaman', 'der Stadtplatz = alun-alun', 'die Zeitung = koran'],
      quiz: [
        { q: 'Wo liegt das Café?', options: ['am Stadtplatz', 'im Badezimmer', 'hinter der Schule'], answer: 0 },
        { q: 'Was stehen vor dem Café?', options: ['Tische und Stühle', 'Bett und Schrank', 'Herd und Kühlschrank'], answer: 0 }
      ]
    },
    museum: {
      tag: 'Descriptive Text', title: 'Das Museum', icon: '🏛️',
      text: 'Das Museum ist alt, schön und interessant. Es liegt gegenüber der Schule. Im Museum gibt es Bilder, Modelle und Karten. Die Besucher lernen viel über Geschichte und Kultur.',
      vocab: ['alt = tua', 'schön = indah', 'die Geschichte = sejarah', 'die Kultur = budaya'],
      quiz: [
        { q: 'Wie ist das Museum?', options: ['alt, schön und interessant', 'klein, nass und laut', 'dunkel und leer'], answer: 0 },
        { q: 'Was lernen die Besucher?', options: ['Geschichte und Kultur', 'nur Sport', 'nur Kochen'], answer: 0 }
      ]
    }
  },
  vocab: [
    { id: 'neben', de: 'neben', idn: 'di samping', x: -6, z: 18 },
    { id: 'zwischen', de: 'zwischen', idn: 'di antara', x: -10, z: 10 },
    { id: 'vor', de: 'vor', idn: 'di depan', x: 6, z: 20 },
    { id: 'hinter', de: 'hinter', idn: 'di belakang', x: -22, z: -16 },
    { id: 'links', de: 'links von', idn: 'di sebelah kiri', x: -30, z: 5 },
    { id: 'rechts', de: 'rechts von', idn: 'di sebelah kanan', x: 9, z: 5 },
    { id: 'gegenueber', de: 'gegenüber', idn: 'berseberangan', x: 18, z: -28 },
    { id: 'hell', de: 'hell', idn: 'terang', x: -47, z: 0 },
    { id: 'ruhig', de: 'ruhig', idn: 'tenang', x: 44, z: -20 },
    { id: 'gross', de: 'groß', idn: 'besar', x: 33, z: -1 },
    { id: 'klein', de: 'klein', idn: 'kecil', x: 3, z: -2 },
    { id: 'sauber', de: 'sauber', idn: 'bersih', x: 8, z: 8 },
    { id: 'garten', de: 'der Garten', idn: 'taman', x: -15, z: -30 },
    { id: 'schule', de: 'die Schule', idn: 'sekolah', x: 27, z: -18 },
    { id: 'bibliothek', de: 'die Bibliothek', idn: 'perpustakaan', x: 48, z: -2 },
    { id: 'wohnung', de: 'die Wohnung', idn: 'tempat tinggal', x: -17, z: 16 }
  ]
};
