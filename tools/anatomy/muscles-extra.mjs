/* ──────────────────────────────────────────────────────────────────────────
   Músculos acrescentados em dez/2026. A BodyParts3D tem-nos quase todos; o
   atlas só usava 14 grupos e o corpo ficava sem antebraços, cara, adutores,
   perna da frente nem pés. Cada entrada traz a malha (match) e o texto.
   M(key, pt, en, fn_pt, fn_en, loc_pt, loc_en, match, more, exclude)
   ────────────────────────────────────────────────────────────────────────── */
const L = '^(left |right )?';
export const EXTRA_DETAILS = {};
const M = (key, pt, en, fn_pt, fn_en, loc_pt, loc_en, match, more, exclude) => {
  EXTRA_DETAILS[key] = more;
  return { system: 'muscular', key, pt, en, fn_pt, fn_en, loc_pt, loc_en, facts_pt: [], facts_en: [], match, exclude };
};

export const EXTRA_MUSCLES = [
  /* ── cabeça e pescoço ── */
  M('mimica', 'Músculos da mímica', 'Muscles of facial expression', 'Puxam a pele da cara: sorrir, franzir, piscar, assobiar.', 'Pull on the facial skin: smiling, frowning, blinking, whistling.', 'Cara e testa', 'Face and forehead',
    '(frontalis|orbicularis|zygomaticus|levator labii|levator anguli|depressor (labii|anguli|septi)|risorius|mentalis|buccinator|nasalis|procerus|corrugator)', {
      how: ['São os únicos músculos que, em vez de moverem ossos, puxam a pele. Prendem-se nos ossos da cara e terminam na derme, por isso cada contração desenha uma ruga ou uma expressão. São todos comandados pelo mesmo nervo, o facial.',
        'They are the only muscles that pull on skin rather than bone. They arise from the facial bones and end in the dermis, so each contraction draws a wrinkle or an expression. All are driven by a single nerve, the facial nerve.'],
      parts: [['Frontal', 'Levanta as sobrancelhas e enruga a testa.', 'Frontalis', 'Raises the eyebrows and wrinkles the forehead.'], ['Orbicular dos olhos', 'Anel que fecha as pálpebras.', 'Orbicularis oculi', 'A ring that shuts the eyelids.'], ['Zigomáticos', 'Puxam os cantos da boca para cima: o sorriso.', 'Zygomaticus major & minor', 'Lift the corners of the mouth: the smile.'], ['Orbicular da boca', 'Fecha e projeta os lábios.', 'Orbicularis oris', 'Closes and purses the lips.'], ['Bucinador', 'Encosta a bochecha aos dentes ao mastigar.', 'Buccinator', 'Presses the cheek against the teeth when chewing.']],
      health: [['Paralisia de Bell', 'Metade da cara fica sem força de um dia para o outro por inflamação do nervo facial; a maioria recupera, mas exige avaliação urgente para excluir um AVC.', 'Bell’s palsy', 'Half the face goes weak within a day from facial-nerve inflammation; most recover, but urgent assessment is needed to rule out a stroke.']],
      related: ['masseter', 'temporal', 'palpebras', 'cranio'] }),
  M('temporal', 'Temporal', 'Temporalis', 'Fecha a boca e puxa a mandíbula para trás.', 'Closes the mouth and pulls the jaw back.', 'Lado da cabeça', 'Side of the head',
    '(' + L + 'temporalis$|temporoparietalis|occipitalis|aponeurosis of epicranius|pterygoid$)', {
      how: ['Tem a forma de um leque sobre a têmpora e passa por trás do osso da maçã do rosto até à mandíbula. Com os dedos nas têmporas sente-se a contrair quando apertas os dentes. Aqui aparece com os pterigoides, que movem a mandíbula para os lados, e com a touca fibrosa do couro cabeludo.',
        'It fans out over the temple and passes behind the cheekbone down to the jaw. Put your fingers on your temples and you feel it bulge when you clench. It is shown with the pterygoids, which swing the jaw sideways, and the fibrous cap of the scalp.'],
      parts: [['Temporal', 'O leque da têmpora.', 'Temporalis', 'The fan over the temple.'], ['Pterigoides', 'Dois músculos profundos que movem a mandíbula para os lados e para a frente.', 'Pterygoids', 'Two deep muscles that slide the jaw sideways and forward.'], ['Aponevrose epicraniana', 'Lâmina de tendão que liga a testa à nuca.', 'Epicranial aponeurosis', 'A sheet of tendon joining forehead and nape.']],
      health: [['Cefaleia de tensão', 'Dor em faixa à volta da cabeça, muitas vezes com têmporas doridas.', 'Tension headache', 'A band-like pain round the head, often with sore temples.'], ['Bruxismo', 'Ranger os dentes a dormir sobrecarrega este músculo.', 'Bruxism', 'Grinding the teeth in sleep overloads this muscle.']],
      related: ['masseter', 'mandibula', 'mimica'] }),
  M('pescoco', 'Músculos do pescoço', 'Neck muscles', 'Seguram e viram a cabeça, e movem a laringe ao engolir.', 'Hold and turn the head, and move the larynx when you swallow.', 'Pescoço', 'Neck',
    '(scalenus|splenius|hyoid$|digastric|sternothyroid|longus colli|rectus capitis|semispinalis capitis|semispinalis cervicis|longus capitis|levator scapulae)', {
      how: ['Atrás, o esplénio e os semiespinhais impedem a cabeça, que pesa cerca de 5 kg, de cair para a frente. De lado, os escalenos inclinam o pescoço e levantam as primeiras costelas ao inspirar fundo. À frente, os músculos ligados ao hioide sobem e descem a laringe a cada gole.',
        'At the back, the splenius and semispinalis stop the head, about 5 kg, from falling forward. At the sides the scalenes tilt the neck and lift the first ribs in a deep breath. In front, the muscles attached to the hyoid raise and lower the larynx with every swallow.'],
      nums: [['~5 kg', 'pesa a cabeça', 'weight of the head']],
      parts: [['Escalenos', 'Lados do pescoço; entre eles passam os nervos do braço.', 'Scalenes', 'Sides of the neck; the nerves of the arm pass between them.'], ['Esplénios', 'Endireitam e rodam a cabeça.', 'Splenius', 'Straighten and turn the head.'], ['Levantador da omoplata', 'Sobe o ombro; fica tenso ao segurar o telefone.', 'Levator scapulae', 'Hikes the shoulder; gets tight cradling a phone.'], ['Supra e infra-hioideus', 'Movem o hioide e a laringe.', 'Supra- & infrahyoid muscles', 'Move the hyoid and larynx.']],
      health: [['Torcicolo', 'Contração dolorosa que prende a cabeça para um lado; costuma passar em dias.', 'Wry neck', 'A painful spasm that fixes the head to one side; usually gone in days.']],
      related: ['ecm', 'trapezio', 'hioide', 'laringe'] }),

  /* ── tronco ── */
  M('serratil', 'Serrátil anterior', 'Serratus anterior', 'Cola a omoplata às costelas e empurra-a para a frente.', 'Holds the shoulder blade against the ribs and drives it forward.', 'Lado do tórax', 'Side of the chest',
    'serratus anterior', {
      how: ['Nasce em dedos nas primeiras 8 ou 9 costelas e passa por baixo da omoplata. Ao empurrar uma porta ou dar um soco, leva o ombro para a frente; ao levantar o braço acima da cabeça, roda a omoplata.',
        'It arises as finger-like slips from the upper 8 or 9 ribs and runs under the shoulder blade. When you push a door or punch it drives the shoulder forward; when you raise the arm overhead it rotates the shoulder blade.'],
      health: [['Omoplata alada', 'Se o nervo torácico longo falha, a omoplata descola das costas ao empurrar uma parede.', 'Winged scapula', 'If the long thoracic nerve fails, the shoulder blade lifts off the back when pushing a wall.']],
      related: ['omoplata', 'costelas', 'peitoral'] }),
  M('obliquos', 'Oblíquos e transverso', 'Obliques & transversus', 'Rodam e inclinam o tronco, e apertam a barriga como uma cinta.', 'Twist and bend the trunk, and squeeze the belly like a corset.', 'Lados da barriga', 'Sides of the belly',
    '(external oblique|internal oblique|transversus abdominis)', {
      how: ['São três lâminas sobrepostas com as fibras cruzadas, como contraplacado. O oblíquo externo desce em direção ao umbigo, o interno cruza-o e o transverso dá a volta na horizontal. Juntos aumentam a pressão no abdómen para tossir, levantar pesos ou dar à luz.',
        'They are three stacked sheets with crossed fibres, like plywood. The external oblique runs down toward the navel, the internal one crosses it and the transversus wraps round horizontally. Together they raise abdominal pressure for coughing, lifting or giving birth.'],
      parts: [['Oblíquo externo', 'A camada de fora.', 'External oblique', 'The outer layer.'], ['Oblíquo interno', 'A camada do meio.', 'Internal oblique', 'The middle layer.'], ['Transverso', 'A camada funda, a "cinta" natural.', 'Transversus abdominis', 'The deep layer, the natural corset.']],
      health: [['Hérnia inguinal', 'Uma ansa do intestino sai por um ponto fraco na virilha; mais comum nos homens.', 'Inguinal hernia', 'A loop of bowel pushes through a weak spot in the groin; more common in men.']],
      related: ['abdominal', 'costelas', 'pelve'] }),
  M('intercostais', 'Intercostais e peitoral menor', 'Intercostals & pectoralis minor', 'Abrem e fecham as costelas a cada respiração.', 'Open and close the ribs with every breath.', 'Entre as costelas', 'Between the ribs',
    '(intercostal muscle$|pectoralis minor|subclavius$|levatores costarum|serratus posterior)', {
      how: ['Preenchem os espaços entre as costelas. Os externos levantam-nas ao inspirar; os internos baixam-nas ao soprar com força. O peitoral menor, debaixo do maior, puxa a omoplata para a frente e para baixo.',
        'They fill the gaps between the ribs. The external ones lift the ribs as you breathe in; the internal ones lower them when you blow out hard. The pectoralis minor, under the major, pulls the shoulder blade forward and down.'],
      related: ['costelas', 'diafragma', 'pulmoes', 'peitoral'] }),
  M('romboides', 'Romboides', 'Rhomboids', 'Aproximam as omoplatas da coluna.', 'Pull the shoulder blades toward the spine.', 'Entre as omoplatas', 'Between the shoulder blades',
    'rhomboid', {
      how: ['Dois músculos inclinados, por baixo do trapézio, ligam a coluna ao bordo da omoplata. Trabalham quando puxas os ombros para trás ou remas.',
        'Two slanting muscles under the trapezius join the spine to the edge of the shoulder blade. They work when you draw your shoulders back or row.'],
      related: ['trapezio', 'omoplata', 'coluna'] }),
  M('eretores', 'Eretores da espinha', 'Erector spinae', 'Mantêm as costas direitas e travam o corpo ao dobrar.', 'Keep the back upright and brake the body as you bend.', 'Ao longo da coluna', 'Along the spine',
    '(iliocostalis|longissimus|^(left |right )spinalis (thoracis|cervicis)|semispinalis thoracis|multifidus)', {
      how: ['Três colunas de músculo correm da bacia à nuca de cada lado da coluna. Quando te inclinas para a frente são eles que controlam a descida, e depois puxam o tronco para cima. Junto às vértebras, o multífido estabiliza cada articulação.',
        'Three columns of muscle run from pelvis to nape on each side of the spine. As you lean forward they control the descent, then pull the trunk back up. Close to the vertebrae, the multifidus steadies each joint.'],
      parts: [['Iliocostal', 'A coluna de fora.', 'Iliocostalis', 'The outer column.'], ['Longuíssimo', 'A coluna do meio, a mais comprida.', 'Longissimus', 'The middle column, the longest.'], ['Espinhal', 'A coluna de dentro.', 'Spinalis', 'The inner column.'], ['Multífido', 'Feixes curtos e fundos entre vértebras.', 'Multifidus', 'Short deep bundles between vertebrae.']],
      health: [['Lombalgia', 'A dor lombar é a principal causa de incapacidade no mundo; quase sempre melhora com movimento.', 'Low back pain', 'Low back pain is the world’s leading cause of disability; it nearly always improves with movement.']],
      care: ['Levantar pesos dobrando os joelhos e fortalecer o tronco protege as costas.', 'Lifting with bent knees and a stronger trunk protects the back.'],
      related: ['coluna', 'grandedorsal', 'medula'] }),
  M('iliopsoas', 'Iliopsoas', 'Iliopsoas', 'Levanta a coxa: o motor de cada passo.', 'Lifts the thigh: the engine of every step.', 'Da coluna à anca', 'From the spine to the hip',
    '(iliacus|psoas major|quadratus lumborum)', {
      how: ['O psoas sai das vértebras lombares, o ilíaco forra a bacia por dentro, e os dois juntam-se num tendão que prende no fémur. É o flexor mais forte da anca. O quadrado lombar, ao lado, inclina o tronco e nivela a bacia.',
        'The psoas leaves the lumbar vertebrae, the iliacus lines the inside of the pelvis, and both join in one tendon on the femur. It is the strongest hip flexor. The quadratus lumborum beside it bends the trunk sideways and levels the pelvis.'],
      parts: [['Psoas maior', 'O lombinho, nos animais.', 'Psoas major', 'The tenderloin, in animals.'], ['Ilíaco', 'Forra a face interna da bacia.', 'Iliacus', 'Lines the inner face of the pelvis.'], ['Quadrado lombar', 'Entre a bacia e a última costela.', 'Quadratus lumborum', 'Between the pelvis and the last rib.']],
      related: ['coluna', 'pelve', 'femur', 'quadriceps'] }),

  /* ── ombro e braço ── */
  M('coifa', 'Coifa dos rotadores', 'Rotator cuff', 'Centra a cabeça do úmero no ombro e roda o braço.', 'Centres the head of the humerus in the shoulder and rotates the arm.', 'Omoplata', 'Shoulder blade',
    '(supraspinatus|infraspinatus|subscapularis|teres (major|minor))', {
      how: ['O ombro é a articulação mais móvel do corpo porque o encaixe é raso. Quatro músculos envolvem a cabeça do úmero e mantêm-na no sítio enquanto os músculos grandes a movem. O redondo maior não faz parte da coifa, mas trabalha ao lado e aparece aqui também.',
        'The shoulder is the body’s most mobile joint because its socket is shallow. Four muscles wrap the head of the humerus and keep it in place while the big muscles move it. The teres major is not part of the cuff but works beside it, so it is shown here too.'],
      nums: [['4', 'músculos', 'muscles']],
      parts: [['Supraespinhoso', 'Começa a elevação do braço.', 'Supraspinatus', 'Starts raising the arm.'], ['Infraespinhoso e redondo menor', 'Rodam o braço para fora.', 'Infraspinatus & teres minor', 'Turn the arm outward.'], ['Subescapular', 'Roda para dentro; fica entre a omoplata e as costelas.', 'Subscapularis', 'Turns it inward; lies between shoulder blade and ribs.']],
      health: [['Rotura da coifa', 'Dor ao levantar o braço, sobretudo de noite; mais frequente depois dos 60.', 'Rotator cuff tear', 'Pain raising the arm, especially at night; more frequent after 60.']],
      related: ['deltoide', 'omoplata', 'umero'] }),
  M('braquial', 'Braquial', 'Brachialis', 'O flexor mais forte do cotovelo, por baixo do bíceps.', 'The strongest elbow flexor, under the biceps.', 'Braço, em profundidade', 'Upper arm, deep',
    '(' + L + 'brachialis$|coracobrachialis)', {
      how: ['Prende-se no cúbito, que não roda, por isso dobra o cotovelo com a mesma força com a palma para cima ou para baixo. O coracobraquial, mais acima, aproxima o braço do corpo.',
        'It attaches to the ulna, which does not rotate, so it bends the elbow with the same force palm up or palm down. The coracobrachialis, higher up, draws the arm to the body.'],
      related: ['biceps', 'umero', 'radio_ulna'] }),
  M('flexores_antebraco', 'Flexores do antebraço', 'Forearm flexors', 'Fecham a mão e dobram o punho.', 'Close the hand and bend the wrist.', 'Frente do antebraço', 'Front of the forearm',
    '(flexor carpi|flexor digitorum (superficialis|profundus)|flexor pollicis longus|palmaris longus|pronator|flexor retinaculum)', {
      how: ['Quase toda a força da mão vem daqui: os músculos estão no antebraço e puxam os dedos por tendões compridos, como cordas de marioneta. Mexe os dedos e vês os tendões a deslizar no punho.',
        'Almost all the hand’s strength comes from here: the muscles sit in the forearm and pull the fingers through long tendons, like puppet strings. Wiggle your fingers and you see the tendons slide at the wrist.'],
      parts: [['Flexores dos dedos', 'Superficial e profundo, um tendão por dedo cada um.', 'Finger flexors', 'Superficial and deep, one tendon per finger each.'], ['Flexores do carpo', 'Dobram o punho.', 'Carpal flexors', 'Bend the wrist.'], ['Pronadores', 'Viram a palma para baixo.', 'Pronators', 'Turn the palm down.'], ['Retináculo dos flexores', 'A faixa que faz o teto do túnel cárpico.', 'Flexor retinaculum', 'The band that roofs the carpal tunnel.']],
      health: [['Síndrome do túnel cárpico', 'O nervo mediano fica apertado no punho: formigueiro nos dedos, sobretudo de noite.', 'Carpal tunnel syndrome', 'The median nerve is squeezed at the wrist: tingling fingers, mainly at night.'], ['Epitrocleíte', 'Dor por dentro do cotovelo, o "cotovelo do golfista".', 'Medial epicondylitis', 'Pain on the inner elbow, "golfer’s elbow".']],
      related: ['extensores_antebraco', 'musculos_mao', 'radio_ulna', 'nervos'] }),
  M('extensores_antebraco', 'Extensores do antebraço', 'Forearm extensors', 'Abrem a mão e levantam o punho.', 'Open the hand and lift the wrist.', 'Costas do antebraço', 'Back of the forearm',
    '(extensor carpi|extensor digitorum$|extensor digiti minimi|extensor pollicis|extensor indicis|abductor pollicis longus|brachioradialis|supinator)', {
      how: ['Nascem quase todos no mesmo ponto, por fora do cotovelo, e chegam às costas dos dedos. Trabalham mesmo quando fechas a mão: mantêm o punho direito para os flexores terem força.',
        'Nearly all start from the same spot on the outer elbow and reach the backs of the fingers. They work even when you grip: they hold the wrist straight so the flexors have power.'],
      parts: [['Braquiorradial', 'O relevo do lado do polegar.', 'Brachioradialis', 'The bulge on the thumb side.'], ['Extensor dos dedos', 'Quatro tendões visíveis nas costas da mão.', 'Extensor digitorum', 'Four tendons visible on the back of the hand.'], ['Extensores do polegar', 'Desenham a "tabaqueira anatómica".', 'Thumb extensors', 'Outline the "anatomical snuffbox".'], ['Supinador', 'Vira a palma para cima.', 'Supinator', 'Turns the palm up.']],
      health: [['Epicondilite', 'Dor por fora do cotovelo, o "cotovelo de tenista", por movimentos repetidos.', 'Lateral epicondylitis', 'Pain on the outer elbow, "tennis elbow", from repeated movement.']],
      related: ['flexores_antebraco', 'musculos_mao', 'radio_ulna'] }),
  M('musculos_mao', 'Músculos da mão', 'Hand muscles', 'Dão o movimento fino: a pinça, escrever, tocar.', 'Give fine movement: pinching, writing, playing.', 'Palma da mão', 'Palm of the hand',
    '(abductor pollicis brevis|flexor pollicis brevis|adductor pollicis|opponens pollicis|opponens digiti minimi of (left|right) hand|(abductor digiti minimi|flexor digiti minimi brevis) of (left|right) hand|(lumbricals|interossei) of (left|right) hand)', {
      how: ['Os músculos pequenos da palma não dão força, dão precisão. A almofada do polegar permite tocar com ele em todos os outros dedos, a oponência, que torna possível agarrar uma agulha.',
        'The small muscles of the palm give precision rather than power. The thumb pad lets it touch every other finger, opposition, which is what makes picking up a needle possible.'],
      parts: [['Eminência tenar', 'A almofada do polegar.', 'Thenar eminence', 'The thumb pad.'], ['Lumbricais', 'Dobram os dedos pela base mantendo as pontas direitas.', 'Lumbricals', 'Bend the fingers at the base with straight tips.'], ['Interósseos', 'Afastam e juntam os dedos.', 'Interossei', 'Spread and close the fingers.']],
      related: ['mao', 'flexores_antebraco', 'extensores_antebraco', 'vasos_maos'] }),

  /* ── anca e coxa ── */
  M('gluteo_medio', 'Glúteo médio e tensor da fáscia lata', 'Gluteus medius & tensor fasciae latae', 'Mantêm a bacia nivelada quando estás num só pé.', 'Keep the pelvis level when you stand on one foot.', 'Lado da anca', 'Side of the hip',
    '(gluteus medius|gluteus minimus|tensor fasciae latae|iliotibial tract)', {
      how: ['Em cada passo há um momento em que só um pé está no chão. O glúteo médio e o mínimo desse lado impedem a bacia de cair para o outro. O tensor puxa a banda iliotibial, uma faixa de tendão que desce pela coxa até ao joelho.',
        'In every step there is a moment with only one foot on the ground. The gluteus medius and minimus on that side stop the pelvis dropping to the other. The tensor pulls the iliotibial band, a strap of tendon that runs down the thigh to the knee.'],
      health: [['Síndrome da banda iliotibial', 'Dor por fora do joelho, comum em corredores.', 'IT band syndrome', 'Pain on the outer knee, common in runners.']],
      related: ['gluteo', 'pelve', 'femur'] }),
  M('rotadores_anca', 'Rotadores profundos da anca', 'Deep hip rotators', 'Rodam a coxa para fora e estabilizam a anca.', 'Turn the thigh outward and steady the hip.', 'Debaixo dos glúteos', 'Under the gluteal muscles',
    '(piriformis|obturator (internus|externus)$|gemellus|quadratus femoris)', {
      how: ['Seis músculos curtos, em leque, ligam a bacia ao topo do fémur. O nervo ciático, o mais grosso do corpo, passa mesmo por baixo do piramidal.',
        'Six short muscles fan from the pelvis to the top of the femur. The sciatic nerve, the thickest in the body, passes right under the piriformis.'],
      health: [['Síndrome do piramidal', 'O músculo irrita o nervo ciático: dor na nádega que desce pela perna.', 'Piriformis syndrome', 'The muscle irritates the sciatic nerve: buttock pain running down the leg.']],
      related: ['gluteo', 'pelve', 'nervos'] }),
  M('adutores', 'Adutores', 'Adductors', 'Fecham as pernas e estabilizam a bacia ao andar.', 'Close the legs and steady the pelvis as you walk.', 'Face interna da coxa', 'Inner thigh',
    '(' + L + 'adductor (longus|brevis|magnus|minimus)$|gracilis|pectineus)', {
      how: ['Cinco músculos descem do púbis ao fémur em leque. Trabalham ao mudar de direção, chutar com a parte de dentro do pé ou montar a cavalo.',
        'Five muscles fan down from the pubis to the femur. They work when you change direction, kick with the inside of the foot or ride a horse.'],
      parts: [['Adutor magno', 'O maior; também estende a anca.', 'Adductor magnus', 'The largest; also extends the hip.'], ['Adutor longo e curto', 'À frente do magno.', 'Adductor longus & brevis', 'In front of the magnus.'], ['Grácil', 'Comprido e fino, chega ao joelho.', 'Gracilis', 'Long and thin, reaching the knee.'], ['Pectíneo', 'O mais alto, junto à virilha.', 'Pectineus', 'The highest, by the groin.']],
      health: [['Distensão da virilha', 'Lesão típica do futebol, ao esticar ou travar de repente.', 'Groin strain', 'A typical football injury from sudden stretching or stopping.']],
      related: ['femur', 'pelve', 'quadriceps', 'sartorio'] }),

  /* ── perna e pé ── */
  M('tibial_anterior', 'Tibial anterior e extensores', 'Tibialis anterior & toe extensors', 'Levantam a ponta do pé para não tropeçares.', 'Lift the front of the foot so you do not trip.', 'Frente da perna', 'Front of the lower leg',
    '(tibialis anterior|extensor hallucis longus|extensor digitorum longus|fibularis tertius)', {
      how: ['Sente-se ao lado da canela quando levantas a ponta do pé. A cada passo ergue o pé no ar e depois trava a descida, para o calcanhar pousar sem bater.',
        'You feel it beside the shin when you lift your toes. In every step it raises the foot through the air, then brakes it so the heel lands without slapping.'],
      parts: [['Tibial anterior', 'O maior, encostado à canela.', 'Tibialis anterior', 'The largest, against the shin.'], ['Extensor longo do hálux', 'Levanta o dedo grande.', 'Extensor hallucis longus', 'Lifts the big toe.'], ['Extensor longo dos dedos', 'Levanta os outros quatro.', 'Extensor digitorum longus', 'Lifts the other four.']],
      health: [['Pé pendente', 'Se o nervo fibular falha, a ponta do pé arrasta ao andar.', 'Foot drop', 'If the fibular nerve fails, the toes drag when walking.']],
      related: ['tibia_fibula', 'pe', 'gemeos', 'fibulares'] }),
  M('fibulares', 'Fibulares (peroniais)', 'Fibularis muscles', 'Viram a planta do pé para fora e protegem o tornozelo.', 'Turn the sole outward and protect the ankle.', 'Lado de fora da perna', 'Outer lower leg',
    'fibularis (longus|brevis)', {
      how: ['Os tendões passam por trás do osso de fora do tornozelo, como numa roldana. Quando o pé começa a torcer para dentro, são eles que reagem.',
        'Their tendons pass behind the outer ankle bone like a pulley. When the foot starts to roll inward, they are the ones that react.'],
      health: [['Entorse do tornozelo', 'Fibulares fortes e treino de equilíbrio reduzem o risco de repetir.', 'Ankle sprain', 'Strong fibularis muscles and balance training cut the risk of a repeat.']],
      related: ['tibia_fibula', 'pe', 'tibial_anterior'] }),
  M('perna_profundos', 'Músculos profundos da perna', 'Deep leg muscles', 'Seguram o arco do pé e dobram os dedos.', 'Hold up the arch of the foot and curl the toes.', 'Por baixo dos gémeos', 'Under the calf',
    '(tibialis posterior|flexor digitorum longus|flexor hallucis longus|popliteus|plantaris$)', {
      how: ['Ficam entre os gémeos e os ossos. Os tendões dão a volta por trás do osso de dentro do tornozelo e entram na planta do pé. O poplíteo, atrás do joelho, "destranca-o" quando começas a dobrar a perna esticada.',
        'They lie between the calf and the bones. Their tendons turn behind the inner ankle bone and enter the sole. The popliteus, behind the knee, "unlocks" it as you start to bend a straight leg.'],
      health: [['Pé plano adquirido', 'Se o tendão do tibial posterior cede, o arco do pé cai.', 'Adult flatfoot', 'If the tibialis posterior tendon gives way, the arch collapses.']],
      related: ['gemeos', 'pe', 'tibia_fibula'] }),
  M('musculos_pe', 'Músculos do pé', 'Foot muscles', 'Mantêm o arco e adaptam o pé ao chão.', 'Support the arch and adapt the foot to the ground.', 'Planta e peito do pé', 'Sole and top of the foot',
    '(abductor hallucis|flexor hallucis brevis|adductor hallucis|flexor digitorum brevis|flexor accessorius|extensor (digitorum|hallucis) brevis|of (left|right) foot$|long plantar ligament)', {
      how: ['A planta tem quatro camadas de músculos pequenos sob uma lâmina resistente, a fáscia plantar. Funcionam como uma mola: o arco achata ao pousar e devolve parte da energia ao empurrar.',
        'The sole has four layers of small muscles beneath a tough sheet, the plantar fascia. They act as a spring: the arch flattens on landing and gives back part of the energy at push-off.'],
      nums: [['4', 'camadas na planta', 'layers in the sole']],
      health: [['Fascite plantar', 'Dor no calcanhar nos primeiros passos da manhã.', 'Plantar fasciitis', 'Heel pain with the first steps in the morning.']],
      related: ['pe', 'vasos_pes', 'perna_profundos'] }, 'phalanx|bone|artery|vein'),
];
